const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app = express();
const postsPath = path.join(__dirname, 'data', 'blogs.json');
const adminKey = process.env.BLOG_ADMIN_KEY;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function readPosts() {
  try {
    return JSON.parse(fs.readFileSync(postsPath, 'utf8'));
  } catch {
    return [];
  }
}

function writePosts(posts) {
  fs.mkdirSync(path.dirname(postsPath), { recursive: true });
  fs.writeFileSync(postsPath, JSON.stringify(posts, null, 2));
}

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 100);
}

function requireAdmin(req, res, next) {
  if (!adminKey) {
    return res.status(503).json({ error: 'BLOG_ADMIN_KEY is not configured on the server.' });
  }
  if (req.get('x-blog-admin-key') !== adminKey) {
    return res.status(401).json({ error: 'Invalid owner key.' });
  }
  next();
}

function validatePost(body) {
  const title = String(body.title || '').trim();
  const content = String(body.content || '').trim();
  if (title.length < 5 || title.length > 140) return 'Title must be between 5 and 140 characters.';
  if (content.length < 20 || content.length > 50000) return 'Content must be between 20 and 50,000 characters.';
  return null;
}

function publicPost(post) {
  const { content, ...summary } = post;
  return { ...summary, excerpt: post.excerpt || content.replace(/[#*_`>\[\]]/g, '').slice(0, 180) };
}

app.get('/', (req, res) => res.json({ message: 'SDA API is running' }));

app.get('/api/blogs', (req, res) => {
  const posts = readPosts().filter((post) => post.status === 'published');
  res.json(posts.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)).map(publicPost));
});

app.get('/api/blogs/:slug', (req, res) => {
  const post = readPosts().find((item) => item.slug === req.params.slug && item.status === 'published');
  if (!post) return res.status(404).json({ error: 'Blog post not found.' });
  res.json(post);
});

app.post('/api/blogs', requireAdmin, (req, res) => {
  const validationError = validatePost(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  const posts = readPosts();
  const preferredSlug = makeSlug(req.body.slug || req.body.title);
  if (!preferredSlug) return res.status(400).json({ error: 'A valid title is required.' });
  if (posts.some((post) => post.slug === preferredSlug)) return res.status(409).json({ error: 'A post with this title already exists.' });

  const post = {
    id: `${Date.now()}`,
    slug: preferredSlug,
    title: String(req.body.title).trim(),
    category: String(req.body.category || 'Insights').trim().slice(0, 60),
    excerpt: String(req.body.excerpt || '').trim().slice(0, 240),
    content: String(req.body.content).trim(),
    status: 'published',
    publishedAt: new Date().toISOString(),
  };
  posts.push(post);
  writePosts(posts);
  res.status(201).json(post);
});

app.put('/api/blogs/:slug', requireAdmin, (req, res) => {
  const validationError = validatePost(req.body);
  if (validationError) return res.status(400).json({ error: validationError });
  const posts = readPosts();
  const index = posts.findIndex((post) => post.slug === req.params.slug);
  if (index === -1) return res.status(404).json({ error: 'Blog post not found.' });

  posts[index] = {
    ...posts[index],
    title: String(req.body.title).trim(),
    category: String(req.body.category || 'Insights').trim().slice(0, 60),
    excerpt: String(req.body.excerpt || '').trim().slice(0, 240),
    content: String(req.body.content).trim(),
    updatedAt: new Date().toISOString(),
  };
  writePosts(posts);
  res.json(posts[index]);
});

app.delete('/api/blogs/:slug', requireAdmin, (req, res) => {
  const posts = readPosts();
  const nextPosts = posts.filter((post) => post.slug !== req.params.slug);
  if (nextPosts.length === posts.length) return res.status(404).json({ error: 'Blog post not found.' });
  writePosts(nextPosts);
  res.status(204).end();
});

const geminiKey = process.env.GEMINI_API_KEY;
if (geminiKey) {
  const sdaSystemInstruction = [
    'You are the helpful sales and technical pre-qualification assistant for Smart Drives Automation (SDA), an industrial automation firm founded in 2018.',
    'SDA provides sales, integration, and service support for leading industrial automation and electrical brands:',
    '- Authorised channel partner for nVent HOFFMAN industrial enclosures (wall-mount, floor-standing, modular systems, stainless steel enclosures, IP55/IP66).',
    '- LV Switchgear & Control from Schneider Electric, Siemens, and ABB.',
    '- Automation & Control (PLCs, HMIs, SCADA, VFDs, drives, motion) from Siemens, Schneider Electric, Rockwell Automation, and ABB.',
    '- Custom-built Control Panels, Drive Panels (VFD), and LV Distribution / MCC Panels.',
    'Keep answers concise, practical, and friendly. Never invent specific prices, lead times, or stock availability; instead invite the visitor to submit an enquiry via the Contact Us page (/contact-us) for an accurate quotation.',
  ].join(' ');

  const model = new GoogleGenerativeAI(geminiKey).getGenerativeModel({
    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    systemInstruction: sdaSystemInstruction,
  });
  app.post('/api/chat', async (req, res) => {
    try {
      const prompt = String(req.body.input || '').trim();
      if (!prompt) return res.status(400).json({ error: 'Please enter a message.' });
      const result = await model.generateContent(prompt);
      res.json({ response: result.response.text() });
    } catch (error) {
      res.status(500).json({ error: 'Unable to generate a chat response.' });
    }
  });
}

const SITE_URL = (process.env.SITE_URL || 'https://sdrives.co.in').replace(/\/$/, '');
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'Smart Drives Automation <updates@sdrives.co.in>';
const SANITY_WEBHOOK_SECRET = process.env.SANITY_WEBHOOK_SECRET;
const RESEND_CONTACTS_URL = process.env.RESEND_AUDIENCE_ID
  ? `https://api.resend.com/audiences/${process.env.RESEND_AUDIENCE_ID}/contacts`
  : 'https://api.resend.com/contacts';

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

app.post('/api/subscribe', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!RESEND_API_KEY) {
    return res.status(503).json({ error: 'Newsletter signup is not configured on the server yet.' });
  }

  try {
    const response = await fetch(RESEND_CONTACTS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, unsubscribed: false }),
    });
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || 'Unable to save subscription.' });
    }
    res.status(201).json({
      message: "You're subscribed! You'll be notified whenever we publish new insights or products.",
    });
  } catch (error) {
    res.status(500).json({ error: 'Unable to complete subscription right now.' });
  }
});

app.post('/api/webhooks/sanity', async (req, res) => {
  if (!SANITY_WEBHOOK_SECRET || req.get('x-sanity-webhook-secret') !== SANITY_WEBHOOK_SECRET) {
    return res.status(401).json({ error: 'Unauthorized webhook request.' });
  }
  if (!RESEND_API_KEY) {
    return res.status(503).json({ error: 'Resend is not configured on the server.' });
  }

  const doc = req.body || {};
  const type = doc._type;
  if (type !== 'post' && type !== 'product') {
    return res.json({ skipped: true, reason: 'Unsupported document type.' });
  }

  const isBlog = type === 'post';
  const title = String(isBlog ? doc.title : doc.name || '').trim();
  const summary = String(isBlog ? doc.excerpt : doc.description || '').trim();
  if (!title) {
    return res.status(400).json({ error: 'Missing document title.' });
  }

  const targetUrl = isBlog
    ? `${SITE_URL}/blogs/${encodeURIComponent(doc.slug?.current || doc.slug || '')}`
    : `${SITE_URL}/${encodeURIComponent(doc.category || 'lvswitchgear')}`;

  const subject = isBlog
    ? `New Article: ${title} — Smart Drives Automation`
    : `New Product Lineup: ${title} — Smart Drives Automation`;

  const eyebrow = isBlog ? 'NEW SDA INSIGHT' : 'NEW PRODUCT LINEUP';
  const ctaLabel = isBlog ? 'Read Full Article →' : 'View Product →';

  try {
    const listRes = await fetch(RESEND_CONTACTS_URL, {
      headers: { Authorization: `Bearer ${RESEND_API_KEY}` },
    });
    const listData = await listRes.json();
    if (!listRes.ok) {
      return res.status(502).json({ error: listData.message || 'Unable to fetch subscribers.' });
    }

    const recipients = (listData.data || []).filter((c) => !c.unsubscribed && c.email).map((c) => c.email);
    if (recipients.length === 0) {
      return res.json({ sent: 0, message: 'No active subscribers yet.' });
    }

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#061525;color:#e8f0f7;border-radius:12px;">
        <p style="margin:0 0 8px;color:#2dd4bf;font-size:12px;font-weight:700;letter-spacing:0.12em;">${eyebrow}</p>
        <h1 style="margin:0 0 12px;color:#ffffff;font-size:24px;line-height:1.25;">${escapeHtml(title)}</h1>
        ${summary ? `<p style="margin:0 0 20px;color:#b8cce0;font-size:15px;line-height:1.6;">${escapeHtml(summary)}</p>` : ''}
        <a href="${targetUrl}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#2dd4bf;color:#041524;font-weight:700;text-decoration:none;">${ctaLabel}</a>
        <p style="margin:28px 0 0;padding-top:16px;border-top:1px solid rgba(125,211,252,0.2);color:#94a3b8;font-size:12px;">
          You received this update because you subscribed at <a href="${SITE_URL}" style="color:#2dd4bf;">sdrives.co.in</a>.
        </p>
      </div>
    `;

    let sent = 0;
    for (let i = 0; i < recipients.length; i += 100) {
      const batch = recipients.slice(i, i + 100).map((to) => ({
        from: RESEND_FROM_EMAIL,
        to,
        subject,
        html,
      }));
      const sendRes = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(batch),
      });
      if (sendRes.ok) {
        sent += batch.length;
      }
    }

    res.json({ sent, totalSubscribers: recipients.length });
  } catch (error) {
    res.status(500).json({ error: 'Unable to send notifications.' });
  }
});

const PORT = Number(process.env.PORT) || 3001;
if (require.main === module) {
  app.listen(PORT, () => console.log(`SDA API running on port ${PORT}`));
}

module.exports = app;

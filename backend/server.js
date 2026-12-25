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
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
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

const PORT = Number(process.env.PORT) || 3001;
if (require.main === module) {
  app.listen(PORT, () => console.log(`SDA API running on port ${PORT}`));
}

module.exports = app;

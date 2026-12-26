import { checkRateLimit } from './_guard.js';

const STUDIO_ALLOWED_ORIGINS = new Set([
  'https://sdrives.sanity.studio',
  'https://sdrives.co.in',
  'https://www.sdrives.co.in',
  'http://localhost:3333',
  'http://127.0.0.1:3333',
  'http://localhost:5173',
]);

const SDA_BRAND_CONTEXT = `Smart Drives Automation (SDA) in Korattur, Chennai (https://sdrives.co.in) — an authorised distributor and sales & service partner for nVent HOFFMAN enclosures, Schneider Electric, Siemens, ABB, Rockwell Automation, and Mitsubishi Electric.
IMPORTANT: SDA is an authorised distributor and solution/service partner (NOT a manufacturer of panels or equipment). Never invent prices or fake certifications.`;

const BLOG_WRITER_PROMPT = `You are a technical B2B content strategist writing for ${SDA_BRAND_CONTEXT}

From the user's topic, notes, and/or attached vendor PDF brochure, return ONLY valid JSON in this exact shape:
{
  "title": "Clear, SEO-friendly technical article title (50-90 chars)",
  "slug": "url-friendly-lowercase-slug",
  "category": "Short category (e.g. Enclosures & Protection, LV Switchgear, Automation & Drives, Energy Management, Company News)",
  "excerpt": "Compelling 1-2 sentence summary (max 200 chars) for the blog card and newsletter email",
  "imagePrompt": "Detailed 1-2 sentence photorealistic industrial scene description for a 16:9 blog cover image (NO text or logos in the image)",
  "sections": [
    {
      "heading": "Optional section heading (empty string for opening intro paragraph)",
      "paragraphs": ["Clear, practical paragraph 1...", "Paragraph 2..."],
      "bullets": ["Optional concise engineering takeaway or spec bullet"]
    }
  ],
  "linkedinPost": "Engaging 4-6 line LinkedIn post for Smart Drives Automation's company page with 3-5 relevant hashtags and a call to read the full article on sdrives.co.in",
  "whatsappBlurb": "Short, friendly 3-line WhatsApp update for Chennai industrial buyers / panel builders"
}

Rules:
- Write practically for plant engineers, OEMs, and panel builders in India (mention real specs, IP ratings, reliability, or energy efficiency when present).
- Create 4-5 well-structured sections (intro + 3-4 informative sections + short closing CTA inviting readers to request a quote at sdrives.co.in/contact-us).`;

const ASSIST_PROMPTS = {
  guide: `You are an editorial writing coach for ${SDA_BRAND_CONTEXT}
Review the author's current blog draft and return ONLY valid JSON:
{
  "summary": "2-sentence encouraging assessment of the draft's current angle and how to make it stronger for Chennai plant engineers / panel builders",
  "tips": ["3-4 specific, actionable suggestions (e.g. specs to mention, local Chennai/India context, distributor CTA)"],
  "suggestedSections": [
    {
      "heading": "Suggested next H2 heading",
      "paragraphs": ["1 concise starter paragraph the author can insert right away"],
      "bullets": ["Optional key technical takeaway bullet"]
    }
  ]
}`,

  continue: `You are a technical co-writer for ${SDA_BRAND_CONTEXT}
Continue writing the author's blog post naturally from where it currently ends, following any custom instruction they gave. Return ONLY valid JSON:
{
  "sections": [
    {
      "heading": "Next logical H2 heading (or empty string if continuing the current section)",
      "paragraphs": ["1-2 well-crafted technical paragraphs"],
      "bullets": ["Optional practical engineering bullets"]
    }
  ]
}`,

  metadata: `You are an SEO & B2B editor for ${SDA_BRAND_CONTEXT}
From the author's current draft, generate improved metadata and a cover image prompt. Return ONLY valid JSON:
{
  "title": "Clear SEO-friendly title (50-90 chars)",
  "slug": "url-friendly-lowercase-slug",
  "category": "Short category (max 40 chars)",
  "excerpt": "Compelling 1-2 sentence summary (max 200 chars)",
  "imagePrompt": "Detailed 1-2 sentence photorealistic industrial scene description for a 16:9 blog cover image (NO text or logos)"
}`,

  social: `You are a B2B social media strategist for ${SDA_BRAND_CONTEXT}
From the author's current blog draft, create ready-to-share promotional posts. Return ONLY valid JSON:
{
  "linkedinPost": "Engaging 4-6 line LinkedIn post with 3-5 relevant hashtags and a CTA to read the article on sdrives.co.in",
  "whatsappBlurb": "Short, friendly 3-line WhatsApp update for Chennai industrial buyers / panel builders"
}`,
};

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin && STUDIO_ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function cleanSlug(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 96);
}

async function callGeminiJson({ apiKey, model, systemPrompt, parts, maxOutputTokens = 2400 }) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens,
          temperature: 0.4,
        },
      }),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error?.message || 'Unable to generate content.');
    err.statusCode = 502;
    throw err;
  }

  const raw = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

export default async function handler(req, res) {
  setCors(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const origin = req.headers.origin;
  if (!origin || !STUDIO_ALLOWED_ORIGINS.has(origin)) {
    return res.status(403).json({ error: 'Forbidden origin. Open this tool from https://sdrives.sanity.studio.' });
  }

  if (!checkRateLimit(req, { key: 'generate-blog', max: 10, windowMs: 60_000 })) {
    return res.status(429).json({ error: 'Too many generation requests. Please wait a minute.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on Vercel.' });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const mode = String(req.body?.mode || 'full').trim();

  // --- INLINE BLOG EDITOR WRITING ASSISTANT MODE ---
  if (mode === 'assist') {
    const action = String(req.body?.action || 'guide').trim();
    const systemPrompt = ASSIST_PROMPTS[action];
    if (!systemPrompt) {
      return res.status(400).json({ error: 'Unsupported assist action.' });
    }

    const title = String(req.body?.title || '').trim().slice(0, 200);
    const category = String(req.body?.category || '').trim().slice(0, 80);
    const excerpt = String(req.body?.excerpt || '').trim().slice(0, 300);
    const bodyText = String(req.body?.bodyText || '').trim().slice(0, 8000);
    const instruction = String(req.body?.instruction || '').trim().slice(0, 1000);

    if (!title && !bodyText && !instruction) {
      return res.status(400).json({ error: 'Add a Title, some draft text, or an instruction first.' });
    }

    const userContext = [
      title ? `Current Title: ${title}` : 'Current Title: (not set yet)',
      category ? `Category: ${category}` : '',
      excerpt ? `Current Excerpt: ${excerpt}` : '',
      bodyText ? `Current Article Draft:\n${bodyText}` : 'Current Article Draft: (empty so far)',
      instruction ? `Author's Custom Instruction:\n${instruction}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const parsed = await callGeminiJson({
        apiKey,
        model,
        systemPrompt,
        parts: [{ text: userContext }],
        maxOutputTokens: 1800,
      });

      if (action === 'metadata') {
        return res.status(200).json({
          title: String(parsed.title || '').trim(),
          slug: cleanSlug(parsed.slug || parsed.title),
          category: String(parsed.category || 'Insights').trim().slice(0, 60),
          excerpt: String(parsed.excerpt || '').trim().slice(0, 240),
          imagePrompt: String(parsed.imagePrompt || '').trim(),
        });
      }

      if (action === 'social') {
        return res.status(200).json({
          linkedinPost: String(parsed.linkedinPost || '').trim(),
          whatsappBlurb: String(parsed.whatsappBlurb || '').trim(),
        });
      }

      if (action === 'continue') {
        return res.status(200).json({
          sections: Array.isArray(parsed.sections) ? parsed.sections : [],
        });
      }

      return res.status(200).json({
        summary: String(parsed.summary || '').trim(),
        tips: Array.isArray(parsed.tips) ? parsed.tips.map((t) => String(t)) : [],
        suggestedSections: Array.isArray(parsed.suggestedSections) ? parsed.suggestedSections : [],
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({ error: err.message || 'Unable to assist right now.' });
    }
  }

  // --- FULL BLOG GENERATOR MODE ---
  const topic = String(req.body?.topic || '').trim();
  const pdfBase64 = typeof req.body?.pdfBase64 === 'string' ? req.body.pdfBase64.trim() : '';
  const pdfName = String(req.body?.pdfName || 'brochure.pdf').trim();

  if (!topic && !pdfBase64) {
    return res.status(400).json({ error: 'Enter a topic/notes or upload a vendor PDF brochure.' });
  }

  if (topic.length > 4000) {
    return res.status(400).json({ error: 'Topic/notes are too long (max 4,000 characters).' });
  }

  if (pdfBase64.length > 4_200_000) {
    return res.status(413).json({ error: 'PDF is too large. Please upload a brochure under 3 MB.' });
  }

  const parts = [];
  if (pdfBase64) {
    parts.push({
      inline_data: {
        mime_type: 'application/pdf',
        data: pdfBase64,
      },
    });
  }

  const instructionText = [
    topic
      ? `Topic / Owner Notes:\n${topic}`
      : `Create a practical technical blog post summarizing the key buyer benefits and specifications from the attached brochure (${pdfName}).`,
    'Generate the structured JSON response now.',
  ].join('\n\n');
  parts.push({ text: instructionText });

  try {
    const parsed = await callGeminiJson({
      apiKey,
      model,
      systemPrompt: BLOG_WRITER_PROMPT,
      parts,
      maxOutputTokens: 2400,
    });

    return res.status(200).json({
      title: String(parsed.title || '').trim(),
      slug: cleanSlug(parsed.slug || parsed.title),
      category: String(parsed.category || 'Insights').trim().slice(0, 60),
      excerpt: String(parsed.excerpt || '').trim().slice(0, 240),
      imagePrompt: String(parsed.imagePrompt || '').trim(),
      sections: Array.isArray(parsed.sections) ? parsed.sections : [],
      linkedinPost: String(parsed.linkedinPost || '').trim(),
      whatsappBlurb: String(parsed.whatsappBlurb || '').trim(),
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ error: err.message || 'Unable to parse AI response. Please try again.' });
  }
}

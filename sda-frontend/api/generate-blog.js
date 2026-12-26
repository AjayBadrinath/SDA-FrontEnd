import { checkRateLimit } from './_guard.js';

const STUDIO_ALLOWED_ORIGINS = new Set([
  'https://sdrives.sanity.studio',
  'https://sdrives.co.in',
  'https://www.sdrives.co.in',
  'http://localhost:3333',
  'http://127.0.0.1:3333',
  'http://localhost:5173',
]);

const BLOG_WRITER_PROMPT = `You are a technical B2B content strategist writing for Smart Drives Automation (SDA) in Korattur, Chennai (https://sdrives.co.in) — an authorised distributor and sales & service partner for nVent HOFFMAN enclosures, Schneider Electric, Siemens, ABB, Rockwell Automation, and Mitsubishi Electric.

IMPORTANT: SDA is an authorised distributor and solution/service partner (NOT a manufacturer).

From the user's topic, notes, and/or attached vendor PDF brochure, return ONLY valid JSON in this exact shape:
{
  "title": "Clear, SEO-friendly technical article title (50-90 chars)",
  "slug": "url-friendly-lowercase-slug",
  "category": "Short category (e.g. Enclosures & Protection, LV Switchgear, Automation & Drives, Energy Management, Company News)",
  "excerpt": "Compelling 1-2 sentence summary (max 200 chars) for the blog card and newsletter email",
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
- Create 4-5 well-structured sections (intro + 3-4 informative sections + short closing CTA inviting readers to request a quote at sdrives.co.in/contact-us).
- Never invent specific prices or fake certifications.`;

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin && STUDIO_ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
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

  if (!checkRateLimit(req, { key: 'generate-blog', max: 6, windowMs: 60_000 })) {
    return res.status(429).json({ error: 'Too many generation requests. Please wait a minute.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on Vercel.' });
  }

  const topic = String(req.body?.topic || '').trim();
  const pdfBase64 = typeof req.body?.pdfBase64 === 'string' ? req.body.pdfBase64.trim() : '';
  const pdfName = String(req.body?.pdfName || 'brochure.pdf').trim();

  if (!topic && !pdfBase64) {
    return res.status(400).json({ error: 'Enter a topic/notes or upload a vendor PDF brochure.' });
  }

  if (topic.length > 4000) {
    return res.status(400).json({ error: 'Topic/notes are too long (max 4,000 characters).' });
  }

  // ~4 MB base64 cap to stay well within Vercel's 4.5 MB request body limit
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
    topic ? `Topic / Owner Notes:\n${topic}` : `Create a practical technical blog post summarizing the key buyer benefits and specifications from the attached brochure (${pdfName}).`,
    'Generate the structured JSON response now.',
  ].join('\n\n');
  parts.push({ text: instructionText });

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: BLOG_WRITER_PROMPT }] },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            maxOutputTokens: 2400,
            temperature: 0.4,
          },
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(502).json({ error: data.error?.message || 'Unable to generate blog draft.' });
    }

    const raw = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    return res.status(200).json({
      title: String(parsed.title || '').trim(),
      slug: String(parsed.slug || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 96),
      category: String(parsed.category || 'Insights').trim().slice(0, 60),
      excerpt: String(parsed.excerpt || '').trim().slice(0, 240),
      sections: Array.isArray(parsed.sections) ? parsed.sections : [],
      linkedinPost: String(parsed.linkedinPost || '').trim(),
      whatsappBlurb: String(parsed.whatsappBlurb || '').trim(),
    });
  } catch {
    return res.status(500).json({ error: 'Unable to parse AI response. Please try again.' });
  }
}

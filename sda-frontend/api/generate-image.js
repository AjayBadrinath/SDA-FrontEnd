import { checkRateLimit } from './_guard.js';

const STUDIO_ALLOWED_ORIGINS = new Set([
  'https://sdrives.sanity.studio',
  'https://sdrives.co.in',
  'https://www.sdrives.co.in',
  'http://localhost:3333',
  'http://127.0.0.1:3333',
  'http://localhost:5173',
]);

const ALLOWED_ASPECT_RATIOS = new Set(['16:9', '4:3', '1:1', '3:2']);

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin && STUDIO_ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function extractImageFromInteraction(data) {
  if (data?.output_image?.data) {
    return {
      data: data.output_image.data,
      mimeType: data.output_image.mime_type || 'image/png',
    };
  }

  const steps = Array.isArray(data?.steps) ? data.steps : [];
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    const content = Array.isArray(steps[i]?.content) ? steps[i].content : [];
    for (const part of content) {
      if (part?.type === 'image' && part?.data) {
        return {
          data: part.data,
          mimeType: part.mime_type || 'image/png',
        };
      }
    }
  }

  const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
  for (let i = outputs.length - 1; i >= 0; i -= 1) {
    const out = outputs[i];
    if (out?.type === 'image' && out?.data) {
      return {
        data: out.data,
        mimeType: out.mime_type || 'image/png',
      };
    }
  }

  return null;
}

async function callGeminiImage({ apiKey, model, prompt, aspectRatio }) {
  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': 'application/json',
      'Api-Revision': '2026-05-20',
    },
    body: JSON.stringify({
      model,
      input: prompt,
      response_format: {
        type: 'image',
        aspect_ratio: aspectRatio,
        image_size: '1K',
      },
    }),
  });

  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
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

  if (!checkRateLimit(req, { key: 'generate-image', max: 5, windowMs: 60_000 })) {
    return res.status(429).json({ error: 'Too many image requests. Please wait a minute.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on Vercel.' });
  }

  const rawPrompt = String(req.body?.prompt || '').trim();
  const title = String(req.body?.title || '').trim();
  const category = String(req.body?.category || 'Industrial Automation').trim();
  const requestedRatio = String(req.body?.aspectRatio || '16:9').trim();
  const aspectRatio = ALLOWED_ASPECT_RATIOS.has(requestedRatio) ? requestedRatio : '16:9';

  if (!rawPrompt && !title) {
    return res.status(400).json({ error: 'Provide a visual prompt or blog title to generate an image.' });
  }

  if (rawPrompt.length > 1500) {
    return res.status(400).json({ error: 'Image prompt is too long (max 1,500 characters).' });
  }

  const visualSubject = rawPrompt || `Editorial industrial engineering photograph illustrating "${title}" (${category})`;
  const fullPrompt = [
    visualSubject,
    'Style: Clean, modern B2B industrial engineering photography for a technical blog cover.',
    'Lighting: Crisp studio/factory lighting with subtle deep slate-navy and teal accent tones.',
    'Strict rule: Do NOT render any overlaid text, titles, logos, or watermarks in the image.',
  ].join(' ');

  const primaryModel = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-lite-image';
  const fallbackModel = 'gemini-nano-banana-2.1';

  try {
    let result = await callGeminiImage({
      apiKey,
      model: primaryModel,
      prompt: fullPrompt,
      aspectRatio,
    });

    if (!result.ok && primaryModel !== fallbackModel) {
      result = await callGeminiImage({
        apiKey,
        model: fallbackModel,
        prompt: fullPrompt,
        aspectRatio,
      });
    }

    if (!result.ok) {
      return res.status(502).json({
        error: result.data?.error?.message || 'Unable to generate image with Gemini.',
      });
    }

    const image = extractImageFromInteraction(result.data);
    if (!image?.data) {
      return res.status(502).json({ error: 'Gemini did not return an image. Try refining the prompt.' });
    }

    return res.status(200).json({
      imageBase64: image.data,
      mimeType: image.mimeType,
      alt: title ? `Cover visual for ${title}` : visualSubject.slice(0, 120),
    });
  } catch {
    return res.status(500).json({ error: 'Image generation failed. Please try again.' });
  }
}

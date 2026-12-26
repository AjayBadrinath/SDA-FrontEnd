import { checkRateLimit } from './_guard.js';

const STUDIO_ALLOWED_ORIGINS = new Set([
  'https://sdrives.sanity.studio',
  'https://sdrives.co.in',
  'https://www.sdrives.co.in',
  'http://localhost:3333',
  'http://127.0.0.1:3333',
  'http://localhost:5173',
]);

const ASPECT_DIMENSIONS = {
  '16:9': { width: 1024, height: 576 },
  '4:3': { width: 1024, height: 768 },
  '3:2': { width: 1056, height: 704 },
  '1:1': { width: 1024, height: 1024 },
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

async function generateWithHuggingFace({ token, prompt, width, height }) {
  const model = process.env.HF_IMAGE_MODEL || 'black-forest-labs/FLUX.1-schnell';
  const response = await fetch(
    `https://router.huggingface.co/hf-inference/models/${model}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'image/jpeg',
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          width,
          height,
          num_inference_steps: 4,
        },
      }),
    }
  );

  if (!response.ok) {
    let message = `Hugging Face error (${response.status})`;
    try {
      const errData = await response.json();
      message = errData?.error?.message || errData?.error || message;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  const contentType = response.headers.get('content-type') || 'image/jpeg';
  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');
  return { imageBase64: base64, mimeType: contentType.split(';')[0], provider: 'huggingface' };
}

async function generateWithPollinations({ prompt, width, height }) {
  const seed = Math.floor(Math.random() * 1_000_000);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Pollinations error (${response.status})`);
  }
  const contentType = response.headers.get('content-type') || 'image/jpeg';
  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');
  return { imageBase64: base64, mimeType: contentType.split(';')[0], provider: 'pollinations' };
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

  if (!checkRateLimit(req, { key: 'generate-image', max: 6, windowMs: 60_000 })) {
    return res.status(429).json({ error: 'Too many image requests. Please wait a minute.' });
  }

  const rawPrompt = String(req.body?.prompt || '').trim();
  const title = String(req.body?.title || '').trim();
  const category = String(req.body?.category || 'Industrial Automation').trim();
  const requestedRatio = String(req.body?.aspectRatio || '16:9').trim();
  const { width, height } = ASPECT_DIMENSIONS[requestedRatio] || ASPECT_DIMENSIONS['16:9'];

  if (!rawPrompt && !title) {
    return res.status(400).json({ error: 'Provide a visual prompt or blog title to generate an image.' });
  }

  if (rawPrompt.length > 1500) {
    return res.status(400).json({ error: 'Image prompt is too long (max 1,500 characters).' });
  }

  const visualSubject = rawPrompt || `Editorial industrial engineering photograph illustrating "${title}" (${category})`;
  const fullPrompt = [
    visualSubject,
    'Clean modern B2B industrial engineering photography for a technical blog cover, crisp factory lighting, subtle deep slate-navy and teal accent tones, photorealistic, high detail, no text, no watermarks, no logos.',
  ].join('. ');

  const hfToken = process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY;

  try {
    let result;
    if (hfToken) {
      result = await generateWithHuggingFace({
        token: hfToken,
        prompt: fullPrompt,
        width,
        height,
      });
    } else {
      result = await generateWithPollinations({
        prompt: fullPrompt,
        width,
        height,
      });
    }

    return res.status(200).json({
      imageBase64: result.imageBase64,
      mimeType: result.mimeType,
      provider: result.provider,
      alt: title ? `Cover visual for ${title}` : visualSubject.slice(0, 120),
    });
  } catch (err) {
    return res.status(502).json({
      error: hfToken
        ? err.message || 'Hugging Face image generation failed.'
        : 'Add a free HF_TOKEN in Vercel Environment Variables (from huggingface.co/settings/tokens) for reliable FLUX image generation.',
    });
  }
}

import { checkOrigin, checkRateLimit, verifyRecaptcha } from './_guard.js';

const SDA_SYSTEM_INSTRUCTION = [
  'You are the helpful sales and technical pre-qualification assistant for Smart Drives Automation (SDA), an industrial automation firm founded in 2018 in Chennai, India.',
  'SDA provides sales, integration, and service support for leading industrial automation and electrical brands:',
  '- Authorised channel partner for nVent HOFFMAN industrial enclosures (wall-mount, floor-standing, modular systems, stainless steel enclosures, IP55/IP66).',
  '- LV Switchgear & Control from Schneider Electric, Siemens, and ABB.',
  '- Automation & Control (PLCs, HMIs, SCADA, VFDs, drives, motion) from Siemens, Schneider Electric, Rockwell Automation, and ABB.',
  '- Custom-built Control Panels, Drive Panels (VFD), and LV Distribution / MCC Panels.',
  'Keep answers concise, practical, and friendly. Never invent specific prices, lead times, or stock availability; instead invite the visitor to submit an enquiry via the Contact Us page (/contact-us) for an accurate quotation.',
].join(' ');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!checkOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden origin.' });
  }

  if (!checkRateLimit(req, { key: 'chat', max: 10, windowMs: 60_000 })) {
    return res.status(429).json({ error: 'Too many messages. Please wait a minute and try again.' });
  }

  const captcha = await verifyRecaptcha(req.body?.recaptchaToken, 'chat');
  if (!captcha.ok) {
    return res.status(403).json({ error: captcha.error });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Assistant is not configured yet.' });
  }

  const prompt = String(req.body?.input || '').trim();
  if (!prompt) {
    return res.status(400).json({ error: 'Please enter a message.' });
  }
  if (prompt.length > 500) {
    return res.status(400).json({ error: 'Message is too long (maximum 500 characters).' });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SDA_SYSTEM_INSTRUCTION }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: 300,
          },
        }),
      }
    );
    const data = await response.json();
    if (!response.ok) {
      return res.status(502).json({ error: data.error?.message || 'Unable to generate a chat response.' });
    }
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    return res.status(200).json({ response: text || 'Sorry, I could not generate a reply.' });
  } catch {
    return res.status(500).json({ error: 'Unable to generate a chat response.' });
  }
}

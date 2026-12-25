import { checkOrigin, checkRateLimit, verifyRecaptcha } from './_guard.js';

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!checkOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden origin.' });
  }

  if (!checkRateLimit(req, { key: 'subscribe', max: 5, windowMs: 10 * 60_000 })) {
    return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
  }

  if (req.body?.botcheck) {
    return res.status(200).json({ message: 'Subscribed!' });
  }

  const captcha = await verifyRecaptcha(req.body?.recaptchaToken, 'subscribe');
  if (!captcha.ok) {
    return res.status(403).json({ error: captcha.error });
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!isValidEmail(email) || email.length > 200) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Newsletter signup is not configured on the server yet.' });
  }

  const contactsUrl = process.env.RESEND_AUDIENCE_ID
    ? `https://api.resend.com/audiences/${process.env.RESEND_AUDIENCE_ID}/contacts`
    : 'https://api.resend.com/contacts';

  try {
    const response = await fetch(contactsUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, unsubscribed: false }),
    });
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || 'Unable to save subscription.' });
    }
    return res.status(201).json({
      message: "You're subscribed! You'll be notified whenever we publish new insights or products.",
    });
  } catch {
    return res.status(500).json({ error: 'Unable to complete subscription right now.' });
  }
}

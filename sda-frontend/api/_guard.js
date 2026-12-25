const ALLOWED_ORIGINS = new Set([
  'https://sdrives.co.in',
  'https://www.sdrives.co.in',
  'https://sda-front-end1.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

const rateBuckets = new Map();

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function checkOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  const siteUrl = process.env.SITE_URL?.replace(/\/$/, '');
  return Boolean(siteUrl && origin === siteUrl);
}

export function checkRateLimit(req, { key, max, windowMs }) {
  const ip = getClientIp(req);
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  const timestamps = (rateBuckets.get(bucketKey) || []).filter((ts) => now - ts < windowMs);

  if (timestamps.length >= max) {
    rateBuckets.set(bucketKey, timestamps);
    return false;
  }

  timestamps.push(now);
  rateBuckets.set(bucketKey, timestamps);

  // Prevent unbounded memory growth on warm instances
  if (rateBuckets.size > 2000) {
    for (const [k, list] of rateBuckets.entries()) {
      if (list.every((ts) => now - ts >= windowMs)) rateBuckets.delete(k);
    }
  }
  return true;
}

export async function verifyRecaptcha(token, expectedAction) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    // Allow progressive rollout until RECAPTCHA_SECRET_KEY is configured in Vercel
    return { ok: true, skipped: true };
  }
  if (!token || typeof token !== 'string') {
    return { ok: false, error: 'Security verification failed. Please refresh and try again.' };
  }

  try {
    const body = new URLSearchParams({ secret, response: token });
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const data = await response.json();
    const minScore = Number(process.env.RECAPTCHA_MIN_SCORE || 0.5);

    if (!data.success) {
      return { ok: false, error: 'reCAPTCHA verification failed.' };
    }
    if (typeof data.score === 'number' && data.score < minScore) {
      return { ok: false, error: 'Request blocked by automated abuse protection.' };
    }
    if (expectedAction && data.action && data.action !== expectedAction) {
      return { ok: false, error: 'Invalid verification action.' };
    }
    return { ok: true, score: data.score };
  } catch {
    return { ok: false, error: 'Unable to verify reCAPTCHA right now.' };
  }
}

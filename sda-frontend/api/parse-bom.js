import { checkOrigin, checkRateLimit, verifyRecaptcha } from './_guard.js';

const BOM_SYSTEM_PROMPT = `You extract industrial electrical & automation Bills of Materials (BOMs) into structured JSON for Smart Drives Automation (an authorised distributor of nVent HOFFMAN, Schneider Electric, Siemens, ABB, Rockwell Automation, Mitsubishi Electric, Autonics, Honeywell, Fuji, Emerson, and Elmeasure).

Given messy user text (WhatsApp messages, emails, Excel rows, or part lists), return ONLY valid JSON in this exact shape:
{
  "items": [
    {
      "brand": "Normalized brand name or 'Any / Unspecified'",
      "item": "Short product name (e.g., Wall-Mount Enclosure, 3-Pole Contactor, VFD)",
      "partNumber": "Exact OEM part/model number if present, otherwise ''",
      "specs": "Ratings, dimensions, IP rating, voltage, kW/A specs if present, otherwise ''",
      "quantity": 1
    }
  ]
}

Rules:
- Normalize brand abbreviations: SE/Schneider -> Schneider Electric, nVent/Hoffman/Eldon -> nVent HOFFMAN, AB/Allen Bradley/Rockwell -> Rockwell Automation, Mitsu/Mitsubishi -> Mitsubishi Electric, ABB -> ABB, Siemens -> Siemens.
- Parse quantities as positive integers (default 1 if not specified).
- Keep maximum 40 items.
- Never invent part numbers that were not in the input.
- If the input contains no recognizable product/part items, return {"items": []}.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!checkOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden origin.' });
  }

  if (!checkRateLimit(req, { key: 'parse-bom', max: 8, windowMs: 60_000 })) {
    return res.status(429).json({ error: 'Too many BOM parse requests. Please wait a minute.' });
  }

  const captcha = await verifyRecaptcha(req.body?.recaptchaToken, 'parse_bom');
  if (!captcha.ok) {
    return res.status(403).json({ error: captcha.error });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'AI BOM parser is not configured yet.' });
  }

  const text = String(req.body?.text || '').trim();
  if (!text) {
    return res.status(400).json({ error: 'Please paste your BOM or part list first.' });
  }
  if (text.length > 3000) {
    return res.status(400).json({ error: 'Input is too long (maximum 3,000 characters).' });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: BOM_SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            maxOutputTokens: 1200,
            temperature: 0.1,
          },
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(502).json({ error: data.error?.message || 'Unable to parse BOM right now.' });
    }

    const raw = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    const items = Array.isArray(parsed?.items)
      ? parsed.items.slice(0, 40).map((row) => ({
          brand: String(row.brand || 'Unspecified').trim().slice(0, 80),
          item: String(row.item || '').trim().slice(0, 140),
          partNumber: String(row.partNumber || '').trim().slice(0, 80),
          specs: String(row.specs || '').trim().slice(0, 160),
          quantity: Math.max(1, Number.parseInt(row.quantity, 10) || 1),
        })).filter((row) => row.item || row.partNumber)
      : [];

    if (items.length === 0) {
      return res.status(422).json({ error: 'No product items could be detected. Try adding part names or specs.' });
    }

    return res.status(200).json({ items });
  } catch {
    return res.status(500).json({ error: 'Unable to parse BOM right now. Please try again.' });
  }
}

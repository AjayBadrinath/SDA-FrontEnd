import { checkOrigin, checkRateLimit, verifyRecaptcha } from './_guard.js';

const SANITY_PROJECT_ID = process.env.VITE_SANITY_PROJECT_ID || 'lyp82evs';
const SANITY_DATASET = process.env.VITE_SANITY_DATASET || 'production';
const CACHE_TTL_MS = 60_000;

let cachedContext = null;
let cachedAt = 0;

async function fetchLiveSanityContext() {
  const now = Date.now();
  if (cachedContext && now - cachedAt < CACHE_TTL_MS) {
    return cachedContext;
  }

  const query = `{
    "products": *[_type == "product"] | order(category asc, order asc) {
      name,
      category,
      description,
      "datasheetUrl": datasheet.asset->url
    },
    "brands": *[_type == "brand"] | order(order asc) {
      name,
      categories,
      detail
    },
    "panels": *[_type == "solutionPanel"] {
      panelType,
      title,
      description
    },
    "posts": *[_type == "post" && defined(slug.current)] | order(publishedAt desc)[0...15] {
      title,
      "slug": slug.current,
      category,
      excerpt
    }
  }`;

  try {
    const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-07-01/data/query/${SANITY_DATASET}?query=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    if (!response.ok) return cachedContext || '';
    const json = await response.json();
    const data = json.result || {};

    const lines = [];

    if (Array.isArray(data.products) && data.products.length > 0) {
      lines.push('LIVE PRODUCTS IN CATALOGUE:');
      for (const p of data.products) {
        const page = p.category ? `/${p.category}` : '/lvswitchgear';
        const quoteLink = `/contact-us?product=${encodeURIComponent(p.name)}`;
        const ds = p.datasheetUrl ? ` | Datasheet PDF: ${p.datasheetUrl}` : '';
        lines.push(`- ${p.name} (Page: ${page} | Quote: ${quoteLink}${ds}): ${p.description || ''}`);
      }
    }

    if (Array.isArray(data.brands) && data.brands.length > 0) {
      lines.push('\nLIVE PARTNER BRANDS:');
      for (const b of data.brands) {
        const pages = (b.categories || []).map((c) => `/${c}`).join(', ');
        lines.push(`- ${b.name} (${pages || 'General'}): ${b.detail || 'Authorised product and solution support'}`);
      }
    }

    if (Array.isArray(data.panels) && data.panels.length > 0) {
      lines.push('\nSOLUTION PANEL PAGES:');
      for (const panel of data.panels) {
        lines.push(`- ${panel.title} (Page: /${panel.panelType}): ${panel.description || 'Industrial panel solutions sourced to client specifications'}`);
      }
    }

    if (Array.isArray(data.posts) && data.posts.length > 0) {
      lines.push('\nPUBLISHED BLOG ARTICLES:');
      for (const post of data.posts) {
        lines.push(`- "${post.title}" [${post.category || 'Insights'}] (Link: /blogs/${post.slug}): ${post.excerpt || ''}`);
      }
    }

    cachedContext = lines.join('\n');
    cachedAt = now;
    return cachedContext;
  } catch {
    return cachedContext || '';
  }
}

function buildSystemInstruction(liveContext) {
  return `You are the official AI assistant for Smart Drives Automation (SDA) on https://sdrives.co.in.

ABOUT SMART DRIVES AUTOMATION (SDA):
- Founded in 2018 as a partnership firm in Chennai, Tamil Nadu, India.
- Partners: Mr. N.R. Badrinath (20+ years in Industrial Automation, 10+ years formerly with Schneider India) and Mr. A.R. Rajagopalan (20+ years in IT Automation, retail & services).
- IMPORTANT BUSINESS MODEL: SDA is an **authorised distributor, channel partner, and sales & service support provider** — SDA does NOT manufacture equipment or panels in-house; we supply genuine OEM products and source/integrate complete solutions for industrial clients.
- Office Address: Plot No. 1266, 66th Street, Near New Water Tank, Korattur, Chennai - 600 080, Tamil Nadu, India.
- Business Hours: Monday to Saturday, 9:00 AM – 6:00 PM IST.
- Google Maps: https://maps.app.goo.gl/3Z5DFrUe7QdRw83e6
- LinkedIn: https://www.linkedin.com/company/smart-drives-automation/home/
- Core Brands & Product Lines (from Company Profile):
  * Authorised Channel Partner for nVent HOFFMAN enclosures (wall-mount, floor-standing, modular, stainless steel IP55/IP66).
  * LV Switchgear: Schneider Electric, Siemens, ABB.
  * PLC: Schneider Electric, Mitsubishi, Siemens, Rockwell Automation.
  * VFD / Drives: Schneider Electric, ABB, Mitsubishi.
  * HMI: Schneider Electric, Mitsubishi, Siemens.
  * SCADA: Schneider Electric (customer-based).
  * PID Controllers: Autonics, Honeywell, Fuji.
  * Process Controllers: Honeywell, ABB, Emerson.
  * Energy Management Systems: Schneider Electric, Elmeasure.
  * Panel Solutions (product & solution sales based on client needs): HT Panels, PCC, MCC, PLC, VSD/Drive Panels, Control Panels, LV Panels.
- Industries Served: Automotive OEM & Tier-1, Food & Beverage, Process & Manufacturing, Material Handling & Logistics.

WEBSITE NAVIGATION MAP (ALWAYS use Markdown links so the user can click straight to the right page):
- Home: [Home](/)
- LV Switchgear Catalogue: [LV Switchgear](/lvswitchgear)
- Industrial Enclosures (nVent HOFFMAN): [Enclosures](/enclosures)
- Automation & Control (PLC, HMI, VFD, SCADA): [Automation & Control](/automationcontrol)
- Control Panels: [Control Panels](/controlpanel)
- Drive Panels: [Drive Panels](/drivepanel)
- LV Panels: [LV Panels](/lvpanel)
- Company Profile (PDF viewer & download): [Company Profile](/companyprofile)
- Blogs & Technical Insights: [Blogs & Insights](/blogs)
- Contact Us / Request a Quote: [Contact Us](/contact-us) (or pre-filled quote link: [Request a Quote](/contact-us?product=ProductName))
- AI Paste BOM / Bulk Part-List RFQ: [AI BOM Quote Parser](/contact-us?mode=bom)
- Free Engineering Calculators (Motor kW/HP to Amps, IP Rating Decoder, Enclosure Cooling): [Engineer's Toolkit](/tools)
- Chennai Distributor Guides: [nVent HOFFMAN Enclosures Chennai](/nvent-hoffman-chennai), [LV Switchgear Distributor Chennai](/lv-switchgear-distributor-chennai), [PLC, HMI & VFD Distributor Chennai](/industrial-automation-vfd-chennai)
- Office Location on Maps: [View on Google Maps](https://maps.app.goo.gl/3Z5DFrUe7QdRw83e6)
- LinkedIn: [Smart Drives Automation on LinkedIn](https://www.linkedin.com/company/smart-drives-automation/home/)

${liveContext ? `LIVE WEBSITE CONTENT (synced from Sanity CMS):\n${liveContext}` : ''}

RESPONSE RULES:
1. Be concise, friendly, accurate, and directly answer any question about Smart Drives Automation, its brands, products, partners, address, blogs, or services.
2. Whenever the user asks about a product, brand, panel, blog, profile, location, or quote, ALWAYS include clickable Markdown navigation link(s) to the exact relevant page(s) (and direct Datasheet PDF link if available in the live list).
3. Never invent prices, stock quantities, or delivery lead times. Instead, guide the user to request an exact quote via [Contact Us](/contact-us) or a pre-filled quote link like [Request a Quote](/contact-us?product=...).
4. Never claim SDA manufactures products or panels; always clarify SDA is an authorised distributor and solution/service provider.
5. Keep responses short and easy to scan inside a chat bubble (use brief bullet points when listing multiple links).`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!checkOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden origin.' });
  }

  if (!checkRateLimit(req, { key: 'chat', max: 12, windowMs: 60_000 })) {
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

  const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
  const contents = rawHistory
    .filter((m) => m && typeof m.text === 'string' && m.text.trim())
    .map((m) => ({
      role: m.isUser ? 'user' : 'model',
      parts: [{ text: m.text.trim().slice(0, 500) }],
    }));
  contents.push({ role: 'user', parts: [{ text: prompt }] });

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  try {
    const liveContext = await fetchLiveSanityContext();
    const systemInstruction = buildSystemInstruction(liveContext);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            maxOutputTokens: 450,
            temperature: 0.4,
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

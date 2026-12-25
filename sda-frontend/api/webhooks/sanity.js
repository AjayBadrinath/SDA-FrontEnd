function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const webhookSecret = process.env.SANITY_WEBHOOK_SECRET;
  if (!webhookSecret || req.headers['x-sanity-webhook-secret'] !== webhookSecret) {
    return res.status(401).json({ error: 'Unauthorized webhook request.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Resend is not configured on the server.' });
  }

  const doc = req.body || {};
  const type = doc._type;
  if (type !== 'post' && type !== 'product') {
    return res.status(200).json({ skipped: true, reason: 'Unsupported document type.' });
  }

  const isBlog = type === 'post';
  const title = String(isBlog ? doc.title : doc.name || '').trim();
  const summary = String(isBlog ? doc.excerpt : doc.description || '').trim();
  if (!title) {
    return res.status(400).json({ error: 'Missing document title.' });
  }

  const siteUrl = (process.env.SITE_URL || 'https://sdrives.co.in').replace(/\/$/, '');
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Smart Drives Automation <updates@sdrives.co.in>';
  const contactsUrl = process.env.RESEND_AUDIENCE_ID
    ? `https://api.resend.com/audiences/${process.env.RESEND_AUDIENCE_ID}/contacts`
    : 'https://api.resend.com/contacts';

  const targetUrl = isBlog
    ? `${siteUrl}/blogs/${encodeURIComponent(doc.slug?.current || doc.slug || '')}`
    : `${siteUrl}/${encodeURIComponent(doc.category || 'lvswitchgear')}`;

  const subject = isBlog
    ? `New Article: ${title} — Smart Drives Automation`
    : `New Product Lineup: ${title} — Smart Drives Automation`;

  const eyebrow = isBlog ? 'NEW SDA INSIGHT' : 'NEW PRODUCT LINEUP';
  const ctaLabel = isBlog ? 'Read Full Article →' : 'View Product →';

  try {
    const listRes = await fetch(contactsUrl, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const listData = await listRes.json();
    if (!listRes.ok) {
      return res.status(502).json({ error: listData.message || 'Unable to fetch subscribers.' });
    }

    const recipients = (listData.data || []).filter((c) => !c.unsubscribed && c.email).map((c) => c.email);
    if (recipients.length === 0) {
      return res.status(200).json({ sent: 0, message: 'No active subscribers yet.' });
    }

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#061525;color:#e8f0f7;border-radius:12px;">
        <p style="margin:0 0 8px;color:#2dd4bf;font-size:12px;font-weight:700;letter-spacing:0.12em;">${eyebrow}</p>
        <h1 style="margin:0 0 12px;color:#ffffff;font-size:24px;line-height:1.25;">${escapeHtml(title)}</h1>
        ${summary ? `<p style="margin:0 0 20px;color:#b8cce0;font-size:15px;line-height:1.6;">${escapeHtml(summary)}</p>` : ''}
        <a href="${targetUrl}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#2dd4bf;color:#041524;font-weight:700;text-decoration:none;">${ctaLabel}</a>
        <p style="margin:28px 0 0;padding-top:16px;border-top:1px solid rgba(125,211,252,0.2);color:#94a3b8;font-size:12px;">
          You received this update because you subscribed at <a href="${siteUrl}" style="color:#2dd4bf;">sdrives.co.in</a>.
        </p>
      </div>
    `;

    let sent = 0;
    for (let i = 0; i < recipients.length; i += 100) {
      const batch = recipients.slice(i, i + 100).map((to) => ({
        from: fromEmail,
        to,
        subject,
        html,
      }));
      const sendRes = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(batch),
      });
      if (sendRes.ok) {
        sent += batch.length;
      }
    }

    return res.status(200).json({ sent, totalSubscribers: recipients.length });
  } catch {
    return res.status(500).json({ error: 'Unable to send notifications.' });
  }
}

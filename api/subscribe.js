// Forwards email-gate signups to the GoHighLevel workflow (Inbound Webhook trigger).
// The webhook URL lives in the Vercel environment variable GHL_WEBHOOK_URL.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const email = String((req.body && req.body.email) || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Invalid email' });
  }

  const url = process.env.GHL_WEBHOOK_URL;
  if (!url) {
    console.error('GHL_WEBHOOK_URL is not set, lead not sent:', email);
    return res.status(500).json({ error: 'Not configured' });
  }

  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        source: 'objection-reframer',
        page: req.headers.referer || '',
      }),
    });
    if (!r.ok) {
      console.error('GHL webhook error', r.status);
      return res.status(502).json({ error: 'Could not save email' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('GHL webhook failed', e);
    return res.status(502).json({ error: 'Could not save email' });
  }
}

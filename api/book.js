export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const {
      formType = 'appointment',
      name = 'Guest',
      email = '',
      phone = '',
      subject = 'GRT Jewellers Concierge Request',
      summary = '',
    } = body;

    const resendKey = process.env.RESEND_API_KEY;
    const web3Key = process.env.WEB3FORMS_ACCESS_KEY;
    const toEmail = process.env.CONCIERGE_EMAIL || 'concierge@grtjewellers.com';

    if (resendKey) {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'GRT Concierge <onboarding@resend.dev>',
          to: email ? [toEmail, email] : [toEmail],
          subject,
          text: `${summary}\n\nSubmitted via GRT ${formType}\nName: ${name}\nPhone: ${phone}\nEmail: ${email}`,
        }),
      });
      if (resp.ok) {
        return res.status(200).json({ ok: true, provider: 'Resend' });
      }
    }

    if (web3Key) {
      const resp = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: web3Key,
          subject,
          from_name: name,
          email: email || toEmail,
          message: `${summary}\nPhone: ${phone}`,
        }),
      });
      if (resp.ok) {
        return res.status(200).json({ ok: true, provider: 'Web3Forms' });
      }
    }

    return res.status(200).json({
      ok: true,
      provider: 'concierge-prepared',
      message: 'Summary prepared; configure RESEND_API_KEY or WEB3FORMS_ACCESS_KEY for automatic email dispatch.',
    });
  } catch {
    return res.status(400).json({ ok: false, message: 'Invalid request payload' });
  }
}

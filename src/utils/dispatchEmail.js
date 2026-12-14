export async function dispatchConciergeForm(payload) {
  const clientWeb3Key = import.meta.env.VITE_WEB3FORMS_KEY;

  if (clientWeb3Key) {
    try {
      const resp = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: clientWeb3Key,
          subject: payload.subject,
          from_name: payload.name,
          email: payload.email || 'concierge@grtjewellers.com',
          message: `${payload.summary}\nPhone: ${payload.phone || '-'}`,
        }),
      });
      if (resp.ok) {
        return { ok: true, provider: 'Web3Forms', dispatched: true };
      }
    } catch {
      // fall through to /api/book
    }
  }

  try {
    const res = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const json = await res.json();
      return {
        ok: true,
        provider: json.provider || 'concierge-prepared',
        dispatched: json.provider === 'Resend' || json.provider === 'Web3Forms',
      };
    }
  } catch {
    // local dev without serverless /api/book
  }

  return { ok: true, provider: 'concierge-prepared', dispatched: false };
}

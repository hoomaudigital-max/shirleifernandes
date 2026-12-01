// Meta Conversion API (servidor) — estrutura pronta, INATIVA até configurar o token.
//
// Para ativar:
// 1. Na Vercel (projeto espaco-shirlei-fernandes > Settings > Environment Variables), criar:
//      META_PIXEL_ID=1569723975191940
//      META_CAPI_ACCESS_TOKEN=<token gerado no Gerenciador de Eventos da Meta>
//      META_TEST_EVENT_CODE=<opcional, só durante os testes>
// 2. Em /scripts/tracking.js, mudar capiEnabled para true e publicar.
//
// O token fica só no servidor. Os eventos chegam com o mesmo event_id do Pixel,
// e a Meta faz a deduplicação pelo par event_name + event_id.

const ALLOWED_EVENTS = new Set(['Contact', 'ViewContent', 'CheckoutClick']);
const ALLOWED_CUSTOM = new Set([
  'contact_method', 'button_id', 'button_location', 'button_type', 'page_path',
  'content_name', 'content_category', 'content_ids', 'content_type', 'value', 'currency',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'
]);
const ALLOWED_HOSTS = new Set(['www.shirleifernandes.com.br', 'shirleifernandes.com.br']);

function pickCustom(data) {
  const out = {};
  if (!data || typeof data !== 'object') return out;
  for (const [k, v] of Object.entries(data)) {
    if (!ALLOWED_CUSTOM.has(k)) continue;
    if (Array.isArray(v)) out[k] = v.slice(0, 5).map((x) => String(x).slice(0, 60));
    else if (typeof v === 'number') out[k] = v;
    else out[k] = String(v).slice(0, 100);
  }
  return out;
}

function sanitizeUrl(raw) {
  try {
    const u = new URL(raw);
    if (!ALLOWED_HOSTS.has(u.hostname)) return null;
    return `${u.origin}${u.pathname}`;
  } catch {
    return null;
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const token = process.env.META_CAPI_ACCESS_TOKEN;
  const pixelId = process.env.META_PIXEL_ID || '1569723975191940';
  if (!token) return res.status(202).json({ status: 'disabled' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return res.status(400).json({ error: 'invalid_json' }); }
  }
  body = body || {};

  const eventName = String(body.event_name || '');
  const eventId = String(body.event_id || '').slice(0, 64);
  const sourceUrl = sanitizeUrl(body.event_source_url);
  if (!ALLOWED_EVENTS.has(eventName) || !eventId || !sourceUrl) {
    return res.status(400).json({ error: 'invalid_event' });
  }

  const now = Math.floor(Date.now() / 1000);
  let eventTime = parseInt(body.event_time, 10);
  if (!eventTime || eventTime > now + 60 || eventTime < now - 7 * 24 * 3600) eventTime = now;

  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const userData = {
    client_ip_address: forwarded || undefined,
    client_user_agent: String(req.headers['user-agent'] || '').slice(0, 400) || undefined,
    fbp: body.fbp ? String(body.fbp).slice(0, 200) : undefined,
    fbc: body.fbc ? String(body.fbc).slice(0, 300) : undefined
  };

  const payload = {
    data: [{
      event_name: eventName,
      event_time: eventTime,
      event_id: eventId,
      action_source: 'website',
      event_source_url: sourceUrl,
      user_data: userData,
      custom_data: pickCustom(body.custom_data)
    }]
  };
  if (process.env.META_TEST_EVENT_CODE) payload.test_event_code = process.env.META_TEST_EVENT_CODE;

  try {
    const r = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    // Sem retentativa automática: evita conversões duplicadas.
    return res.status(r.ok ? 200 : 502).json({ status: r.ok ? 'sent' : 'meta_error' });
  } catch {
    return res.status(502).json({ status: 'network_error' });
  }
};

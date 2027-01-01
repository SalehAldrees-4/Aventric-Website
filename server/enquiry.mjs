// Optional server deployment. Never load this module or its secrets in the browser.
const origin = 'https://aventric.io';
const topics = new Set([
  'Custom Solutions', 'SaaS Products', 'General enquiry', 'Trellis',
  ...['Profit optimization','Business transparency','Profit assurance','Accountable execution']
    .map(label => 'Trellis · ' + label)
]);
const respond = (status) => new Response(status === 204 ? null : JSON.stringify({ok: status === 200}), {
  status, headers: {
    'Content-Type': 'application/json', 'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin'
  }
});

export async function handle(request, env, deliver = fetch) {
  if (new URL(request.url).pathname !== '/enquiry') return respond(404);
  if (request.headers.get('Origin') !== origin) return respond(403);
  if (request.method === 'OPTIONS') return respond(204);
  if (request.method !== 'POST') return respond(405);
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') return respond(415);
  if (!env.RESEND_API_KEY || !env.RESEND_FROM || !env.ENQUIRY_LIMITER?.limit) return respond(503);
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return respond(403);
  if (Number(request.headers.get('content-length')) > 8192) return respond(413);
  let body;
  try {
    if (!request.body) return respond(400);
    const reader = request.body.getReader();
    const buffer = new Uint8Array(8192);
    let size = 0;
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (chunk.value.length + size > buffer.length) {
        await reader.cancel();
        return respond(413);
      }
      buffer.set(chunk.value, size);
      size += chunk.value.length;
    }
    body = JSON.parse(new TextDecoder().decode(buffer.subarray(0,size)));
  } catch { return respond(400); }
  if (!topics.has(body?.topic)) return respond(400);
  const {name, org, email, message, topic} = body;
  const field = (value,max) => typeof value === 'string' && value.length <= max && !/[\r\n\0]/.test(value);
  if (!field(name,100) || !name.trim() || !field(org,120) ||
      !field(email,220) || !/^[^@<>\s,;]+@[^@<>\s,;]+\.[^@<>\s,;]+$/.test(email) ||
      typeof message !== 'string' || !message.trim() || message.length > 1200) return respond(400);
  try {
    if (!(await env.ENQUIRY_LIMITER.limit({key: ip})).success) return respond(429);
    const result = await deliver('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: {Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        from: env.RESEND_FROM, to: ['hello@aventric.io'], reply_to: email,
        subject: topic + ' — ' + (org.trim() || name),
        text: [message, '', name, org, email].join('\n')
      })
    });
    return respond(result.ok && (await result.json()).id ? 200 : 502);
  } catch { return respond(502); }
}
export default {fetch: (request, env) => handle(request, env)};

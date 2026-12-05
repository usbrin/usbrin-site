// Reusa o serviço de chaves do showroom de homologação. Sem armazenamento local.
const MAX_BODY_BYTES = 1024;

async function readBody(request) {
  const length = request.headers.get('Content-Length');
  if (length && Number(length) > MAX_BODY_BYTES) return null;
  if (!request.body) return '';

  const reader = request.body.getReader();
  const buffer = new Uint8Array(MAX_BODY_BYTES);
  let used = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      if (used + value.byteLength > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => {});
        return null;
      }
      buffer.set(value, used);
      used += value.byteLength;
    }
    return new TextDecoder('utf-8', {fatal: true}).decode(buffer.subarray(0, used));
  } finally {
    reader.releaseLock();
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/chave') return env.ASSETS.fetch(request);
    if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin)
      return new Response(null, {status: 403});
    let data;
    try {
      const body = await readBody(request);
      if (body === null) return new Response(null, {status: 413});
      data = JSON.parse(body);
    } catch {
      return new Response(null, {status: 400});
    }
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        Object.keys(data).some(key => key !== 'token') ||
        ('token' in data && typeof data.token !== 'string')) return new Response(null, {status: 400});
    const service = new URL('https://usbrin-studio-showroom-qa.usbrin-redes.workers.dev/chave');
    const result = await fetch(service, {
      method: 'POST', headers: {'Content-Type':'application/json', 'Origin':service.origin}, body: JSON.stringify(data), redirect: 'error'
    });
    return new Response(result.body, {status: result.status, headers: {
      'Content-Type':'application/json', 'Cache-Control':'no-store'
    }});
  }
};

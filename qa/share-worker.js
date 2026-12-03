// Reusa o serviço de chaves do showroom de homologação. Sem armazenamento local.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/chave') return env.ASSETS.fetch(request);
    if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin)
      return new Response(null, {status: 403});
    const body = await request.text();
    if (body.length > 1024) return new Response(null, {status: 413});
    let data;
    try { data = JSON.parse(body); } catch { return new Response(null, {status: 400}); }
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

// api/proxy.js  (Vercel Serverless Function)
export default async function handler(req, res) {
  try {
    const target = (req.query.url || '').toString();
    if (!target) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'Missing url parameter. Use /api/proxy?url=ENCODED_URL' }));
    }

    // SECURITY: lejo vetëm hostin tënd (ndrysho nëse duhet)
    const ALLOWED_HOST = 'linen-bat-886543.hostingersite.com';
    try {
      const u = new URL(target);
      if (u.hostname !== ALLOWED_HOST) {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.statusCode = 403;
        return res.end(JSON.stringify({ error: 'Host not allowed' }));
      }
    } catch (err) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'Invalid target URL' }));
    }

    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.statusCode = 204;
      return res.end();
    }

    const fetchRes = await fetch(target, { method: 'GET', headers: { 'Accept': 'application/json' } });
    const contentType = fetchRes.headers.get('content-type') || 'application/json';
    const body = contentType.includes('application/json') ? await fetchRes.json() : await fetchRes.text();

    res.setHeader('Access-Control-Allow-Origin', '*'); // për prodhim vendos domenin tënd
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (contentType) res.setHeader('Content-Type', contentType);
    res.statusCode = fetchRes.status;
    if (contentType.includes('application/json')) return res.end(JSON.stringify(body));
    return res.end(body);

  } catch (err) {
    console.error('proxy error:', err);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: 'Proxy fetch failed', details: String(err) }));
  }
}

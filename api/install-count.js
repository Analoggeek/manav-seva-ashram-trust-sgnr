'use strict';

// An Upstash Redis REST database is required for a shared, persistent counter.
// Only appinstalled events are counted. This cannot count unsupported browsers
// or prevent deliberate public endpoint abuse; it is an estimate, not an audit.
const KEY = 'manav-seva:pwa-install-count';
const SCRIPT = "if redis.call('SET', KEYS[2], '1', 'NX') then return redis.call('INCR', KEYS[1]) else return tonumber(redis.call('GET', KEYS[1]) or '0') end";

async function getBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 1024) throw new Error('too large');
  }
  return JSON.parse(body || '{}');
}
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}
module.exports = async function installCount(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return send(res, 405, { error: 'Method not allowed' });
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return send(res, 503, { error: 'Counter not configured' });
  let command = ['GET', KEY];
  if (req.method === 'POST') {
    let body;
    try { body = await getBody(req); } catch (_) { return send(res, 400, { error: 'Invalid request' }); }
    if (!body || typeof body.id !== 'string' || !/^[a-f0-9]{32}$/.test(body.id)) {
      return send(res, 400, { error: 'Invalid installation ID' });
    }
    command = ['EVAL', SCRIPT, '2', KEY, KEY + ':seen:' + body.id];
  }
  try {
    const response = await fetch(url, {
      method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(command), signal: AbortSignal.timeout(5000)
    });
    const result = await response.json();
    if (!response.ok || result.error) throw new Error('Storage request failed');
    const count = Number(result.result || 0);
    if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid counter');
    return send(res, 200, { count });
  } catch (_) {
    return send(res, 503, { error: 'Counter unavailable' });
  }
};

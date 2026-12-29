'use strict';

/* Vercel gallery, login and shared-session endpoints. */
const crypto = require('crypto');
const store = require('./github-gallery');

const SESSION_HOURS = 8;
const loginAttempts = new Map();

function adminId() {
  return process.env.ADMIN_ID || 'Admin';
}
function adminPassword() {
  return process.env.ADMIN_PASSWORD || '';
}
function sessionSecret() {
  return process.env.SESSION_SECRET || adminPassword();
}

function send(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  Object.keys(headers).forEach((key) => res.setHeader(key, headers[key]));
  res.end(body);
}

function unavailable(res) {
  return send(res, 503, {
    error: 'गैलरी अभी उपलब्ध नहीं है। स्थायी स्टोरेज की व्यवस्था की जा रही है।',
    storageUnavailable: true
  });
}

function safeError(res, error) {
  if (error && error.safe && Number.isInteger(error.status)) {
    return send(res, error.status, { error: error.message });
  }
  if (error && error.status === 404) {
    return send(res, 404, { error: 'तस्वीर नहीं मिली।' });
  }
  return unavailable(res);
}

async function readJson(req, limit) {
  let raw = req.body;
  if (raw === undefined || raw === null) {
    if (typeof req[Symbol.asyncIterator] !== 'function') raw = '{}';
    else {
      let text = '';
      for await (const chunk of req) {
        text += chunk.toString();
        if (Buffer.byteLength(text) > limit) {
          throw Object.assign(new Error('File too large'), { status: 413, safe: true });
        }
      }
      raw = text;
    }
  }
  if (Buffer.isBuffer(raw)) raw = raw.toString('utf8');
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    let size;
    try { size = Buffer.byteLength(JSON.stringify(raw)); } catch (_) {
      throw Object.assign(new Error('Invalid request'), { status: 400, safe: true });
    }
    if (size > limit) {
      throw Object.assign(new Error('File too large'), { status: 413, safe: true });
    }
    return raw;
  }
  if (typeof raw !== 'string') throw Object.assign(new Error('Invalid request'), { status: 400, safe: true });
  if (Buffer.byteLength(raw) > limit) {
    throw Object.assign(new Error('File too large'), { status: 413, safe: true });
  }
  try {
    const body = JSON.parse(raw || '{}');
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid body');
    return body;
  } catch (_) {
    throw Object.assign(new Error('Invalid request'), { status: 400, safe: true });
  }
}

function requestInfo(req) {
  let url;
  try { url = new URL(req.url || '/', 'http://localhost'); } catch (_) { url = new URL('/', 'http://localhost'); }
  const query = req.query || {};
  const pathname = url.pathname;
  let route = query.route || url.searchParams.get('route') || '';

  if (!route || route === 'unavailable') {
    if (pathname === '/api/session') route = 'session';
    else if (pathname === '/api/login') route = 'login';
    else if (pathname === '/api/logout') route = 'logout';
    else if (pathname === '/api/gallery') route = 'gallery';
    else if (pathname.startsWith('/api/gallery/')) route = 'galleryItem';
  }
  if (pathname.startsWith('/api/gallery/')) route = 'galleryItem';

  let id = query.id || url.searchParams.get('id') || '';
  if (!id) {
    const match = pathname.match(/^\/api\/gallery\/([^/]+)\/?$/);
    if (match) {
      try { id = decodeURIComponent(match[1]); } catch (_) { id = match[1]; }
    }
  }
  return { route, id, method: req.method || 'GET' };
}

function isHttps(req) {
  return (req.headers && req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https' ||
    Boolean(req.socket && req.socket.encrypted);
}

function sessionToken(req) {
  const cookies = req.headers && req.headers.cookie || '';
  const match = cookies.match(/(?:^|;\s*)session=([^;]+)/);
  return match ? match[1] : '';
}

function signature(payload) {
  return crypto.createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
}

function createSessionToken() {
  const payload = Buffer.from(JSON.stringify({
    exp: Date.now() + SESSION_HOURS * 3600 * 1000,
    nonce: crypto.randomBytes(16).toString('hex')
  })).toString('base64url');
  return payload + '.' + signature(payload);
}

function isAuthorized(req) {
  const token = sessionToken(req);
  const secret = sessionSecret();
  if (!token || !secret) return false;
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  const expected = Buffer.from(signature(parts[0]));
  const given = Buffer.from(parts[1]);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return false;
  try {
    const data = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    return Number.isFinite(data.exp) && data.exp > Date.now();
  } catch (_) {
    return false;
  }
}

function setSessionCookie(req, res, token) {
  const secure = isHttps(req) ? '; Secure' : '';
  res.setHeader('Set-Cookie',
    'session=' + token + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + SESSION_HOURS * 3600 + secure);
}

function clearSessionCookie(req, res) {
  const secure = isHttps(req) ? '; Secure' : '';
  res.setHeader('Set-Cookie',
    'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT' + secure);
}

function credentialsMatch(given, expected) {
  const left = Buffer.from(String(given || ''));
  const right = Buffer.from(String(expected || ''));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function requestIp(req) {
  const forwarded = req.headers && req.headers['x-forwarded-for'];
  return (forwarded || '').split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || 'unknown';
}

function loginAllowed(ip) {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || record.reset < now) {
    loginAttempts.set(ip, { count: 0, reset: now + 10 * 60 * 1000 });
    return true;
  }
  return record.count < 5;
}

function noteLoginFailure(ip) {
  const record = loginAttempts.get(ip) || { count: 0, reset: Date.now() + 10 * 60 * 1000 };
  record.count += 1;
  loginAttempts.set(ip, record);
}

function methodNotAllowed(res) {
  return send(res, 405, { error: 'Method not allowed' }, { Allow: 'GET, POST, DELETE' });
}

module.exports = async function status(req, res) {
  const info = requestInfo(req);

  if (info.route === 'session') {
    if (info.method !== 'GET') return methodNotAllowed(res);
    return send(res, 200, {
      authenticated: isAuthorized(req) && store.isConfigured(),
      configured: Boolean(adminPassword()),
      storageUnavailable: !store.isConfigured()
    });
  }

  if (info.route === 'logout') {
    if (info.method !== 'POST') return methodNotAllowed(res);
    clearSessionCookie(req, res);
    return send(res, 200, { ok: true });
  }

  if (info.route === 'login') {
    if (info.method !== 'POST') return methodNotAllowed(res);
    if (!adminPassword()) {
      return send(res, 503, { error: 'सर्वर पर एडमिन पासवर्ड सेट नहीं है।' });
    }
    if (!store.isConfigured()) return unavailable(res);
    const ip = requestIp(req);
    if (!loginAllowed(ip)) {
      return send(res, 429, { error: 'बहुत अधिक प्रयास। कृपया कुछ देर बाद कोशिश करें।' });
    }
    let body;
    try { body = await readJson(req, 1e5); } catch (error) { return safeError(res, error); }
    if (!credentialsMatch(body.id, adminId()) || !credentialsMatch(body.password, adminPassword())) {
      noteLoginFailure(ip);
      return send(res, 401, { error: 'एडमिन ID या पासवर्ड सही नहीं है।' });
    }
    setSessionCookie(req, res, createSessionToken());
    return send(res, 200, { ok: true });
  }

  if (info.route === 'gallery') {
    if (!['GET', 'POST'].includes(info.method)) return methodNotAllowed(res);
    if (!store.isConfigured()) return unavailable(res);
    if (info.method === 'POST' && !isAuthorized(req)) {
      return send(res, 401, { error: 'लॉगिन आवश्यक है।' });
    }
    try {
      if (info.method === 'GET') return send(res, 200, await store.listImages());
      const body = await readJson(req, 3.5e6);
      return send(res, 201, await store.uploadImage(body.image));
    } catch (error) {
      return safeError(res, error);
    }
  }

  if (info.route === 'galleryItem') {
    if (info.method !== 'DELETE') return methodNotAllowed(res);
    if (!isAuthorized(req)) return send(res, 401, { error: 'लॉगिन आवश्यक है।' });
    if (!store.isConfigured()) return unavailable(res);
    try {
      const removed = await store.deleteImage(info.id);
      if (!removed) return send(res, 404, { error: 'तस्वीर नहीं मिली।' });
      return send(res, 200, { ok: true });
    } catch (error) {
      return safeError(res, error);
    }
  }

  if (info.route === 'unavailable') return unavailable(res);
  return send(res, 404, { error: 'Not found' });
};

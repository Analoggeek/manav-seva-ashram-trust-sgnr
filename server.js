'use strict';

/**
 * मानव सेवा आश्रम ट्रस्ट — वेबसाइट सर्वर
 * Node.js 18+, कोई बाहरी निर्भरता नहीं।
 *
 * चलाने के लिए:
 *   ADMIN_ID='Admin' ADMIN_PASSWORD='strong-password' npm start
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const galleryStore = require('./api/github-gallery');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOAD_DIR = path.join(ROOT, 'data', 'uploads');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_ID = process.env.ADMIN_ID || 'Admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_HOURS = 8;

/* ---------------------------------------------------------------- helpers */

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.webmanifest', '.txt', '.svg']);

const PAGES = {
  '/': 'index.html',
  '/about': 'about.html',
  '/gallery': 'gallery.html',
  '/donate': 'donate.html',
  '/contact': 'contact.html',
  '/admin': 'admin.html'
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': [
    "default-src 'self'",
    "img-src 'self' data: blob: https://raw.githubusercontent.com",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "script-src 'self'",
    "connect-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'"
  ].join('; ')
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendText(res, status, text, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(text)
  });
  res.end(text);
}

function sendGalleryStoreError(res, error) {
  if (error && error.safe && Number.isInteger(error.status)) {
    return sendJson(res, error.status, { error: error.message });
  }
  if (error && error.status === 404) return sendJson(res, 404, { error: 'तस्वीर नहीं मिली।' });
  return sendJson(res, 503, {
    error: 'गैलरी अभी उपलब्ध नहीं है। स्थायी स्टोरेज की व्यवस्था की जा रही है।',
    storageUnavailable: true
  });
}

function isHttps(req) {
  return (req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
}

/* ---------------------------------------------------------------- sessions */

const sessions = new Map();
const loginAttempts = new Map();

function sessionToken(req) {
  const match = (req.headers.cookie || '').match(/(?:^|;\s*)session=([a-f0-9]{64})/);
  return match ? match[1] : '';
}

function isAuthorized(req) {
  const token = sessionToken(req);
  if (!token) return false;
  const expires = sessions.get(token);
  if (!expires || expires < Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function createSession(req, res) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_HOURS * 3600 * 1000);
  const secure = isHttps(req) ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_HOURS * 3600}${secure}`
  );
  return token;
}

function clearSession(req, res) {
  const token = sessionToken(req);
  if (token) sessions.delete(token);
  res.setHeader('Set-Cookie', 'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
}

setInterval(() => {
  const now = Date.now();
  for (const [token, expires] of sessions) if (expires < now) sessions.delete(token);
  for (const [ip, record] of loginAttempts) if (record.reset < now) loginAttempts.delete(ip);
}, 10 * 60 * 1000).unref();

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

function credentialsMatch(given, expected) {
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

/* ------------------------------------------------------------------ uploads */

function listGallery() {
  return fs
    .readdirSync(UPLOAD_DIR)
    .filter((name) => /^[a-f0-9-]+\.(jpg|webp)$/.test(name))
    .sort()
    .reverse()
    .map((name) => ({ id: name, url: '/uploads/' + name }));
}

function readJson(req, limit = 3.5e6) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('File too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(Object.assign(new Error('Invalid request'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

/* ------------------------------------------------------------------ routing */

function resolveStatic(pathname) {
  const base = pathname.startsWith('/uploads/') ? UPLOAD_DIR : PUBLIC_DIR;
  const name = pathname.startsWith('/uploads/') ? pathname.slice('/uploads/'.length) : pathname.slice(1);
  const file = path.resolve(base, decodeURIComponent(name));
  if (!file.startsWith(base + path.sep)) return null;
  return file;
}

function serveFile(req, res, file, { status = 200, cache = 'public, max-age=3600' } = {}) {
  let stat;
  try {
    stat = fs.statSync(file);
  } catch {
    return false;
  }
  if (!stat.isFile()) return false;

  const ext = path.extname(file).toLowerCase();
  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Cache-Control': cache,
    'Last-Modified': stat.mtime.toUTCString()
  };

  const wantsGzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  if (wantsGzip && COMPRESSIBLE.has(ext) && stat.size > 1024) {
    const body = zlib.gzipSync(fs.readFileSync(file));
    headers['Content-Encoding'] = 'gzip';
    headers['Vary'] = 'Accept-Encoding';
    headers['Content-Length'] = body.length;
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
    return true;
  }

  headers['Content-Length'] = stat.size;
  res.writeHead(status, headers);
  if (req.method === 'HEAD') {
    res.end();
    return true;
  }
  fs.createReadStream(file).pipe(res);
  return true;
}

function servePage(req, res, name, status = 200) {
  return serveFile(req, res, path.join(PUBLIC_DIR, name), {
    status,
    cache: 'no-cache'
  });
}

/* ------------------------------------------------------------------- server */

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((error) => {
    console.error('Request failed:', error);
    if (!res.headersSent) {
      sendJson(res, 500, { error: 'सर्वर में त्रुटि हुई।' });
    } else {
      res.end();
    }
  });
});

async function handleRequest(req, res) {
  const method = req.method;
  let url;

  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    return sendText(res, 400, 'Bad request');
  }

  let pathname = url.pathname;
  if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.replace(/\/+$/, '');

  /* -------- APIs */
  if (pathname === '/api/install-count') {
    return require('./api/install-count')(req, res);
  }

  if (pathname === '/api/gallery' && method === 'GET') {
    if (galleryStore.isConfigured()) {
      try {
        return sendJson(res, 200, await galleryStore.listImages());
      } catch (error) {
        return sendGalleryStoreError(res, error);
      }
    }
    return sendJson(res, 200, listGallery());
  }

  if (pathname === '/api/gallery' && method === 'POST') {
    if (!isAuthorized(req)) return sendJson(res, 401, { error: 'लॉगिन आवश्यक है।' });
    let body;
    try {
      body = await readJson(req);
    } catch (error) {
      return sendJson(res, error.status || 400, { error: 'अनुरोध पढ़ा नहीं जा सका।' });
    }
    if (galleryStore.isConfigured()) {
      try {
        return sendJson(res, 201, await galleryStore.uploadImage(body.image));
      } catch (error) {
        return sendGalleryStoreError(res, error);
      }
    }
    const match = String(body.image || '').match(/^data:image\/(jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return sendJson(res, 400, { error: 'केवल JPEG या WebP तस्वीरें स्वीकार की जाती हैं।' });
    const buffer = Buffer.from(match[2], 'base64');
    const isJpeg = match[1] === 'jpeg' && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255;
    const isWebp = match[1] === 'webp' && buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
    if (buffer.length > 2.5e6 || (!isJpeg && !isWebp)) {
      return sendJson(res, 400, { error: 'तस्वीर बहुत बड़ी या अमान्य है।' });
    }
    const extension = match[1] === 'webp' ? 'webp' : 'jpg';
    const id = Date.now() + '-' + crypto.randomBytes(5).toString('hex') + '.' + extension;
    fs.writeFileSync(path.join(UPLOAD_DIR, id), buffer);
    return sendJson(res, 201, { id, url: '/uploads/' + id });
  }

  if (pathname.startsWith('/api/gallery/') && method === 'DELETE') {
    if (!isAuthorized(req)) return sendJson(res, 401, { error: 'लॉगिन आवश्यक है।' });
    const id = pathname.split('/').pop();
    if (!/^[a-f0-9-]+\.(jpg|webp)$/.test(id)) return sendJson(res, 400, { error: 'अमान्य तस्वीर।' });
    if (galleryStore.isConfigured()) {
      try {
        const removed = await galleryStore.deleteImage(id);
        if (!removed) return sendJson(res, 404, { error: 'तस्वीर नहीं मिली।' });
        return sendJson(res, 200, { ok: true });
      } catch (error) {
        return sendGalleryStoreError(res, error);
      }
    }
    try {
      fs.unlinkSync(path.join(UPLOAD_DIR, id));
    } catch {
      return sendJson(res, 404, { error: 'तस्वीर नहीं मिली।' });
    }
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/login' && method === 'POST') {
    if (!ADMIN_PASSWORD) {
      return sendJson(res, 503, { error: 'सर्वर पर एडमिन पासवर्ड सेट नहीं है।' });
    }
    const ip = req.socket.remoteAddress || 'unknown';
    if (!loginAllowed(ip)) {
      return sendJson(res, 429, { error: 'बहुत अधिक प्रयास। कृपया कुछ देर बाद कोशिश करें।' });
    }
    let body;
    try {
      body = await readJson(req, 1e5);
    } catch (error) {
      return sendJson(res, error.status || 400, { error: 'अनुरोध पढ़ा नहीं जा सका।' });
    }
    const givenId = Buffer.from(String(body.id || ''));
    const expectedId = Buffer.from(ADMIN_ID);
    const givenPassword = Buffer.from(String(body.password || ''));
    const expectedPassword = Buffer.from(ADMIN_PASSWORD);
    if (!credentialsMatch(givenId, expectedId) || !credentialsMatch(givenPassword, expectedPassword)) {
      noteLoginFailure(ip);
      return sendJson(res, 401, { error: 'एडमिन ID या पासवर्ड सही नहीं है।' });
    }
    createSession(req, res);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/logout' && method === 'POST') {
    clearSession(req, res);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/session' && method === 'GET') {
    return sendJson(res, 200, {
      authenticated: isAuthorized(req),
      configured: Boolean(ADMIN_PASSWORD)
    });
  }

  if (pathname.startsWith('/api/')) {
    return sendJson(res, method === 'GET' ? 404 : 405, { error: 'Not found' });
  }

  if (method !== 'GET' && method !== 'HEAD') {
    return sendText(res, 405, 'Method not allowed');
  }

  /* -------- रोबोट्स */
  if (pathname === '/robots.txt') {
    return sendText(
      res,
      200,
      ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /api/', ''].join('\n')
    );
  }

  /* -------- पेज */
  if (PAGES[pathname]) {
    if (servePage(req, res, PAGES[pathname])) return;
  }

  /* -------- स्टैटिक फ़ाइलें */
  const file = resolveStatic(pathname);
  if (file) {
    const isUpload = pathname.startsWith('/uploads/');
    const ok = serveFile(req, res, file, {
      cache: isUpload ? 'public, max-age=604800' : 'public, max-age=3600'
    });
    if (ok) return;
  }

  /* -------- 404 */
  if (servePage(req, res, '404.html', 404)) return;
  sendText(res, 404, 'Not found');
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Website running on port ${PORT}`);
  if (!ADMIN_PASSWORD) {
    console.log('Note: ADMIN_PASSWORD is not set, so the gallery admin cannot be used (ADMIN_ID defaults to Admin).');
  }
});

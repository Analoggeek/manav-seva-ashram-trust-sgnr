'use strict';

/**
 * मानव सेवा आश्रम (ट्रस्ट) — static server
 * Node.js 18+, no external dependencies.
 *
 *   npm run build && npm start
 *
 * The site is generated into public/ by src/build.js. This server only serves
 * those files over clean URLs, with the right security and cache headers, and
 * keeps the SPA-free 404 / offline behaviour correct.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const admin = require('./src/admin');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOAD_DIR = path.join(ROOT, 'data', 'uploads');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff'
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.webmanifest', '.txt', '.xml', '.svg']);

/** Clean URL → generated file. Order matters only for readability. */
const ROUTES = {
  '/': 'index.html',
  '/about': 'about/index.html',
  '/activities': 'activities/index.html',
  '/get-involved': 'get-involved/index.html',
  '/gallery': 'gallery/index.html',
  '/admin': 'admin/index.html',
  '/contact': 'contact/index.html',
  '/donate': 'donate/index.html',
  '/faq': 'faq/index.html',
  '/offline': 'offline.html',
  '/404': '404.html',
  '/en': 'en/index.html',
  '/en/about': 'en/about/index.html',
  '/en/activities': 'en/activities/index.html',
  '/en/get-involved': 'en/get-involved/index.html',
  '/en/gallery': 'en/gallery/index.html',
  '/en/admin': 'en/admin/index.html',
  '/en/contact': 'en/contact/index.html',
  '/en/donate': 'en/donate/index.html',
  '/en/faq': 'en/faq/index.html',
  '/en/offline': 'en/offline.html',
  '/en/404': 'en/404.html'
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': [
    "default-src 'self'",
    "img-src 'self' data: blob:",
    "style-src 'self'",
    "font-src 'self'",
    "script-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'"
  ].join('; ')
};

function baseHeaders(extra = {}) {
  return { ...SECURITY_HEADERS, ...extra };
}

function sendText(res, status, text, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, baseHeaders({ 'Content-Type': type, 'Content-Length': Buffer.byteLength(text) }));
  res.end(text);
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(
    status,
    baseHeaders({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(body) })
  );
  res.end(body);
}

function cacheControl(filePath, pathname) {
  const ext = path.extname(filePath).toLowerCase();
  if (pathname === '/sw.js') return 'no-cache';
  if (ext === '.html') return 'no-cache';
  if (ext === '.woff2' || ext === '.woff') return 'public, max-age=31536000, immutable';
  if (['.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico'].includes(ext)) return 'public, max-age=604800';
  if (['.css', '.js'].includes(ext)) return 'public, max-age=3600';
  return 'public, max-age=3600';
}

function serveFile(req, res, file, { status = 200, cache } = {}) {
  let stat;
  try {
    stat = fs.statSync(file);
  } catch {
    return false;
  }
  if (!stat.isFile()) return false;

  const ext = path.extname(file).toLowerCase();
  const headers = baseHeaders({
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Cache-Control': cache || 'public, max-age=3600',
    'Last-Modified': stat.mtime.toUTCString()
  });

  const wantsGzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  if (wantsGzip && COMPRESSIBLE.has(ext) && stat.size > 900) {
    const body = zlib.gzipSync(fs.readFileSync(file));
    headers['Content-Encoding'] = 'gzip';
    headers.Vary = 'Accept-Encoding';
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

function resolveStatic(pathname) {
  const decoded = decodeURIComponent(pathname);
  const file = path.resolve(PUBLIC_DIR, '.' + path.posix.normalize(decoded));
  if (file !== PUBLIC_DIR && !file.startsWith(PUBLIC_DIR + path.sep)) return null;
  return file;
}

const server = http.createServer((req, res) => {
  Promise.resolve()
    .then(() => handle(req, res))
    .catch((error) => {
      console.error('Request failed:', error);
      if (!res.headersSent) sendText(res, 500, 'Internal server error');
      else res.end();
    });
});

function readJson(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function sendApi(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(
    status,
    baseHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Length': Buffer.byteLength(body)
    })
  );
  res.end(body);
}

/** Admin + gallery APIs. Returns true when the request was handled. */
async function handleApi(req, res, pathname) {
  if (!pathname.startsWith('/api/')) return false;
  const method = req.method;

  if (pathname === '/api/gallery' && method === 'GET') {
    sendApi(res, 200, { items: admin.listPublic(), configured: admin.configured });
    return true;
  }

  if (pathname === '/api/admin/session' && method === 'GET') {
    sendApi(res, 200, { authenticated: admin.isAuthorized(req), configured: admin.configured });
    return true;
  }

  if (pathname === '/api/admin/login' && method === 'POST') {
    const body = await readJson(req, 1e4).catch(() => ({}));
    const result = admin.login(req, res, body.password);
    sendApi(res, result.status, result.body);
    return true;
  }

  if (pathname === '/api/admin/logout' && method === 'POST') {
    const result = admin.logout(req, res);
    sendApi(res, result.status, result.body);
    return true;
  }

  if (pathname === '/api/admin/images' && method === 'POST') {
    if (!admin.isAuthorized(req)) return sendApi(res, 401, { error: 'लॉगिन आवश्यक है।' }), true;
    let body;
    try {
      body = await readJson(req, 4e6);
    } catch (error) {
      return sendApi(res, error.status || 400, { error: 'अनुरोध पढ़ा नहीं जा सका।' }), true;
    }
    const match = String(body.image || '').match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return sendApi(res, 400, { error: 'केवल JPEG तस्वीरें स्वीकार की जाती हैं।' }), true;
    try {
      const entry = admin.saveImage(Buffer.from(match[1], 'base64'), body);
      return sendApi(res, 201, { item: entry }), true;
    } catch (error) {
      return sendApi(res, error.status || 400, { error: error.message }), true;
    }
  }

  if (pathname.startsWith('/api/admin/images/') && method === 'DELETE') {
    if (!admin.isAuthorized(req)) return sendApi(res, 401, { error: 'लॉगिन आवश्यक है।' }), true;
    const id = decodeURIComponent(pathname.slice('/api/admin/images/'.length));
    try {
      return sendApi(res, 200, admin.removeImage(id)), true;
    } catch (error) {
      return sendApi(res, error.status || 400, { error: error.message }), true;
    }
  }

  if (pathname.startsWith('/api/')) {
    sendApi(res, 404, { error: 'Not found' });
    return true;
  }
  return false;
}

async function handle(req, res) {
  if (req.url.startsWith('/api/')) {
    const pathname = req.url.split('?')[0];
    try {
      if (await handleApi(req, res, pathname)) return;
    } catch (error) {
      console.error('API error:', error);
      if (!res.headersSent) sendApi(res, 500, { error: 'सर्वर में त्रुटि हुई।' });
      return;
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return sendText(res, 405, 'Method not allowed');
  }

  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    return sendText(res, 400, 'Bad request');
  }

  let pathname = url.pathname;
  if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.replace(/\/+$/, '') || '/';

  /* --- trailing-slash redirects keep one canonical URL per page --- */
  if (pathname !== '/' && url.pathname !== pathname && pathname !== '/en') {
    res.writeHead(301, baseHeaders({ Location: pathname + url.search }));
    return res.end();
  }

  /* --- robots & sitemap are generated files, served with a long enough cache --- */
  if (pathname === '/robots.txt' || pathname === '/sitemap.xml') {
    return serveFile(req, res, path.join(PUBLIC_DIR, pathname.slice(1)), { cache: 'public, max-age=600' });
  }

  /* --- English root without trailing slash --- */
  if (pathname === '/en/') pathname = '/en';

  /* --- clean routes --- */
  const mapped = ROUTES[pathname];
  if (mapped) {
    const file = path.join(PUBLIC_DIR, mapped);
    const notFound = pathname === '/404' || pathname === '/en/404';
    if (serveFile(req, res, file, { status: notFound ? 404 : 200, cache: 'no-cache' })) return;
    return sendText(res, 500, 'Build output missing. Run: npm run build');
  }

  /* --- generated .html requests redirect to the clean URL --- */
  if (pathname.endsWith('.html')) {
    const clean = pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '');
    if (ROUTES[clean || '/']) {
      res.writeHead(301, baseHeaders({ Location: (clean || '/') + url.search }));
      return res.end();
    }
  }

  /* --- uploaded gallery images (never cached as private form data) --- */
  if (pathname.startsWith('/uploads/')) {
    const rel = pathname.slice('/uploads/'.length);
    if (!/^\d{4}-\d{2}\/[a-z0-9-]+\.jpg$/.test(rel)) return sendText(res, 404, 'Not found');
    const file = path.join(UPLOAD_DIR, rel);
    if (serveFile(req, res, file, { cache: 'public, max-age=31536000, immutable' })) return;
    return sendText(res, 404, 'Not found');
  }

  /* --- static assets --- */
  const file = resolveStatic(pathname);
  if (file) {
    let isDir = false;
    try {
      isDir = fs.statSync(file).isDirectory();
    } catch {
      /* not a file */
    }
    if (!isDir && serveFile(req, res, file, { cache: cacheControl(file, pathname) })) return;
  }

  /* --- API surface: nothing to expose, be explicit about it --- */
  if (pathname.startsWith('/api/')) {
    return sendJson(res, 404, { error: 'Not found' });
  }

  /* --- 404 --- */
  const lang = pathname.startsWith('/en') ? 'en' : 'hi';
  const page = lang === 'en' ? 'en/404.html' : '404.html';
  if (serveFile(req, res, path.join(PUBLIC_DIR, page), { status: 404, cache: 'no-cache' })) return;
  sendText(res, 404, 'Not found');
}

server.listen(PORT, HOST, () => {
  console.log(`मानव सेवा आश्रम (ट्रस्ट) — http://localhost:${PORT}`);
  if (!fs.existsSync(path.join(PUBLIC_DIR, 'index.html'))) {
    console.warn('! public/index.html not found — run `npm run build` first.');
  }
});

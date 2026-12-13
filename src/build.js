'use strict';

/**
 * Static site + PWA generator.
 *
 *   node src/build.js           → writes into public/
 *
 * Every page is produced twice (Hindi at the root, English under /en/),
 * so the site works as plain static files on any host or CDN.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const config = require('./config');
const pages = require('./pages');
const { adminPage } = require('./adminPage');
const R = require('./render');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public');

const LANGS = { hi: require('./content/hi'), en: require('./content/en') };

const ROUTES = [
  ['home', '/', '/', pages.home],
  ['about', '/about', '/about', pages.about],
  ['activities', '/activities', '/activities', pages.activities],
  ['involved', '/get-involved', '/get-involved', pages.involved],
  ['gallery', '/gallery', '/gallery', pages.gallery],
  ['contact', '/contact', '/contact', pages.contact],
  ['donate', '/donate', '/donate', pages.donate],
  ['faq', '/faq', '/faq', pages.faq]
];

function write(relPath, contents) {
  const file = path.join(OUT, relPath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
  const bytes = Buffer.byteLength(contents);
  console.log(`  ${relPath.padEnd(30)} ${(bytes / 1024).toFixed(1)} kB`);
  return bytes;
}

function buildHtml() {
  console.log('\nPages');
  let total = 0;

  for (const [lang, c] of Object.entries(LANGS)) {
    for (const [key, hiPath, enPath, render] of ROUTES) {
      const url = lang === 'hi' ? hiPath : enPath === '/' ? '/en/' : '/en' + enPath;
      const rel = url === '/' ? 'index.html' : url.replace(/^\//, '').replace(/\/$/, '') + '/index.html';
      total += write(rel, render(c, lang));
    }

    // 404 + offline per language (served with the right status by server.js / host)
    total += write(
      lang === 'hi' ? '404.html' : 'en/404.html',
      pages.notFound(c, lang)
    );
    total += write(
      lang === 'hi' ? 'offline.html' : 'en/offline.html',
      pages.offline(c, lang)
    );
    // private admin page (noindex, not in the sitemap or the service worker)
    total += write(lang === 'hi' ? 'admin/index.html' : 'en/admin/index.html', adminPage(c, lang));
  }

  // /en with no trailing slash → redirect-friendly copy of the English home page
  total += write('en.html', LANGS.en ? pages.home(LANGS.en, 'en') : '');
  return total;
}

/* ----------------------------------------------------------- manifest */
function buildManifest() {
  console.log('\nManifest');
  const hi = LANGS.hi;
  const manifest = {
    id: '/',
    name: hi.name,
    short_name: hi.shortName,
    description: hi.pages.home.description,
    lang: 'hi',
    dir: 'ltr',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'portrait-primary',
    background_color: '#fdfaf3',
    theme_color: '#12503a',
    categories: ['education', 'social', 'nonprofit'],
    prefer_related_applications: false,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    shortcuts: [
      { name: hi.nav[1].label, short_name: hi.nav[1].short, url: '/about', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: hi.nav[4].label, short_name: hi.nav[4].short, url: '/contact', icons: [{ src: '/icon-192.png', sizes: '192x192' }] }
    ]
  };
  write('manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
}

/* ---------------------------------------------------------- assets list */
function listPublicAssets(dir = OUT, prefix = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const rel = prefix + '/' + entry.name;
    if (entry.isDirectory()) out.push(...listPublicAssets(path.join(dir, entry.name), rel));
    else if (/\.(css|js|png|jpg|jpeg|svg|woff2|webmanifest)$/.test(entry.name)) out.push(rel);
  }
  return out;
}

function fileForUrl(url) {
  const clean = url.split('?')[0].replace(/\/$/, '') || '/';
  const map = {
    '/': 'index.html',
    '/en': 'en/index.html',
    '/404': '404.html',
    '/offline': 'offline.html',
    '/en/404': 'en/404.html',
    '/en/offline': 'en/offline.html'
  };
  const rel = map[clean] || (clean.startsWith('/en/') ? clean.slice(4) + '/index.html' : clean.slice(1) + '/index.html');
  const candidates = [path.join(OUT, rel), path.join(OUT, clean.slice(1))];
  for (const candidate of candidates) {
    try {
      if (fs.statSync(candidate).isFile()) return candidate;
    } catch {
      /* try the next candidate */
    }
  }
  return null;
}

function buildServiceWorker() {
  console.log('\nService worker');
  const html = [];
  for (const [lang, , hiPath] of ROUTES.map(([k, h]) => [k, null, h])) {
    html.push(hiPath === '/' ? '/' : hiPath);
    html.push(hiPath === '/' ? '/en/' : '/en' + hiPath);
  }
  html.push('/404', '/offline', '/en/404', '/en/offline');

  const core = [
    ...html,
    '/assets/css/site.css',
    '/assets/js/app.js',
    '/manifest.webmanifest',
    '/emblem.png',
    '/icon-192.png',
    '/icon-512.png',
    '/favicon-32.png',
    '/apple-touch-icon.png',
    '/offline.html',
    '/fonts/mukta-devanagari-400-normal.woff2',
    '/fonts/mukta-devanagari-600-normal.woff2',
    '/fonts/mukta-devanagari-700-normal.woff2',
    '/fonts/tiro-devanagari-hindi-devanagari-400-normal.woff2'
  ];

  const assets = listPublicAssets()
    .filter(
      (p) =>
        !p.includes('/assets/img/og-cover') &&
        !p.includes('/assets/img/wordmark') &&
        !p.includes('emblem-160') &&
        !p.endsWith('sw.js') &&
        !p.endsWith('/emblem.png')
    )
    .map((p) => p.replace('/assets/img/emblem.png', '/emblem.png'));

  const files = Array.from(new Set([...core, ...assets])).sort();

  // Content hash -> cache version, so a deploy refreshes caches exactly once.
  const hash = crypto.createHash('sha256');
  for (const f of files) {
    const file = fileForUrl(f);
    if (file) hash.update(fs.readFileSync(file));
  }
  const VERSION = hash.digest('hex').slice(0, 10);

  const sw = `/* मानव सेवा आश्रम (ट्रस्ट) — service worker
 * Generated by src/build.js — do not edit by hand.
 *
 * Strategy
 *   • navigations : network-first, fall back to cache, then /offline
 *   • same-origin assets : stale-while-revalidate
 *   • nothing private is ever stored: /api/* and form POSTs are untouched
 */
const VERSION = '${VERSION}';
const CACHE = 'msa-' + VERSION;
const RUNTIME = 'msa-runtime-' + VERSION;

const PRECACHE = ${JSON.stringify(files, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        PRECACHE.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {
            /* one missing asset must not block the install */
          })
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE && k !== RUNTIME).map((k) => caches.delete(k))
      );
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      await self.clients.claim();
    })()
  );
});

const isPrivate = (url) =>
  url.pathname.startsWith('/api/') ||
  url.pathname.startsWith('/uploads/') ||
  url.pathname.startsWith('/admin');

const offlinePage = (lang) =>
  lang === 'en' ? '/en/offline' : '/offline';

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;            // never cache form posts
  if (url.origin !== self.location.origin) return; // no third-party caching
  if (isPrivate(url)) return;                      // never cache API responses

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const preload = await event.preloadResponse;
          const fresh = preload || (await fetch(request));
          const cache = await caches.open(RUNTIME);
          cache.put(request, fresh.clone());
          return fresh;
        } catch (error) {
          const cached = (await caches.match(request)) || (await caches.match(url.pathname));
          if (cached) return cached;
          const lang = url.pathname.startsWith('/en') ? 'en' : 'hi';
          const fallback = await caches.match(offlinePage(lang));
          if (fallback) return fallback;
          return new Response(
            '<!doctype html><meta charset="utf-8"><title>Offline</title><p>आप ऑफ़लाइन हैं / You are offline.</p>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      const network = fetch(request)
        .then(async (response) => {
          if (response && response.ok && response.type === 'basic') {
            const cache = await caches.open(RUNTIME);
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
`;

  write('sw.js', sw);
}

/* --------------------------------------------------------------- files */
function buildStaticFiles() {
  console.log('\nStatic files');

  // Netlify-style redirect for /en → /en/
  write(
    '_redirects',
    ['/en /en/ 301', '/*.html /* 301', ''].join('\n')
  );

  // Plain 404 for hosts that do not pick up 404.html automatically
  write('robots.txt', ['User-agent: *', 'Allow: /', 'Disallow: /api/', `Sitemap: ${config.site.url.replace(/\/$/, '')}/sitemap.xml`, ''].join('\n'));

  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemap.org/schemas/sitemap/0.9" xmlns:x="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.flatMap(([, hi, en]) => [
  `  <url><loc>${config.site.url.replace(/\/$/, '')}${hi}</loc><changefreq>monthly</changefreq></url>`,
  `  <url><loc>${config.site.url.replace(/\/$/, '')}${en === '/' ? '/en/' : '/en' + en}</loc><changefreq>monthly</changefreq></url>`
]).join('\n')}
</urlset>
`.replace('http://www.sitemap.org/schemas/sitemap/0.9"', 'http://www.sitemaps.org/schemas/sitemap/0.9"')
  );

  // .nojekyll keeps GitHub Pages from ignoring nothing; harmless elsewhere.
  write('.nojekyll', '');
}

/* ---------------------------------------------------------------- main */
function main() {
  console.log('Building मानव सेवा आश्रम (ट्रस्ट) site');
  const t0 = Date.now();
  buildHtml();
  buildManifest();
  buildStaticFiles();
  buildServiceWorker();
  console.log(`\nDone in ${Date.now() - t0} ms`);
}

main();

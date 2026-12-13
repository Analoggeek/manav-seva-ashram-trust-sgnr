'use strict';

const { esc, txt, raw, isPh } = require('./lib');
const config = require('./config');

/* ------------------------------------------------------------------ icons */
const ICONS = {
  home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1Z"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v6"/><circle cx="12" cy="7.9" r="1.1" fill="currentColor" stroke="none"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 8.1a4.1 4.1 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 20c.6-3.4 2.9-5.2 5.5-5.2s4.9 1.8 5.5 5.2"/><path d="M16 6.2a3 3 0 0 1 0 5.8M17.5 14.6c2 .5 3.3 2.2 3.7 5"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="m4 7 8 6 8-6"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9"/><circle cx="12" cy="16.8" r="1.1" fill="currentColor" stroke="none"/>',
  pin: '<path d="M12 21s6.5-6.2 6.5-11a6.5 6.5 0 1 0-13 0C5.5 14.8 12 21 12 21Z"/><circle cx="12" cy="10" r="2.4"/>',
  phone: '<path d="M7.2 3.8h2.4l1.4 3.7-1.9 1.4a10.6 10.6 0 0 0 4.9 4.9l1.4-1.9 3.7 1.4v2.4a2.2 2.2 0 0 1-2.4 2.2A14.6 14.6 0 0 1 5 6.2a2.2 2.2 0 0 1 2.2-2.4Z"/>',
  whatsapp: '<path d="M20 11.6A8 8 0 0 1 8.4 19L4 20.3l1.4-4.2A8 8 0 1 1 20 11.6Z"/><path d="M9 9.2c.3 2.1 3.1 4.9 5.2 5.1l.9-1.2 1.7.7v1.1c-2.6.7-6.7-2.7-7.3-5.5l1.1-.7Z" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
  box: '<path d="m12 3.5 7.5 4v9L12 20.5l-7.5-4v-9Z"/><path d="m4.8 7.7 7.2 4 7.2-4M12 11.7v8.8"/>',
  download: '<path d="M12 4v10.5"/><path d="m7.8 10.7 4.2 4 4.2-4"/><path d="M5 18.5h14"/>',
  arrow: '<path d="M5 12h13"/><path d="m12.5 6 5.5 6-5.5 6"/>',
  share: '<path d="M12 15V4"/><path d="m8 7.5 4-3.5 4 3.5"/><path d="M5 13v6.5h14V13"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  phone2: '<path d="M6.6 3.5h3l1.2 4-2 1.6a12.7 12.7 0 0 0 6.1 6.1l1.6-2 4 1.2v3a2.4 2.4 0 0 1-2.6 2.4A16.9 16.9 0 0 1 4.2 6.1a2.4 2.4 0 0 1 2.4-2.6Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.2"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 17 4.4-4.3a1.7 1.7 0 0 1 2.4 0l3 3M13.6 15.5l1.9-1.9a1.7 1.7 0 0 1 2.4 0l1.6 1.6"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.7 12h16.6M12 3.6c4.4 4.8 4.4 12 0 16.8M12 3.6c-4.4 4.8-4.4 12 0 16.8"/>'
};

function icon(name, cls = 'ico') {
  const body = ICONS[name] || ICONS.info;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

/* -------------------------------------------------------------- url helper */
const PATHS = {
  home: '/',
  about: '/about',
  activities: '/activities',
  involved: '/get-involved',
  gallery: '/gallery',
  contact: '/contact',
  donate: '/donate',
  faq: '/faq',
  notfound: '/404',
  offline: '/offline'
};

function urlFor(lang, key) {
  const base = PATHS[key] || '/';
  if (lang !== 'en') return base;
  return base === '/' ? '/en/' : '/en' + base;
}

/** Breadcrumb label for a page. */
function pageLabel(c, key) {
  const found = c.nav.find((n) => n.key === key);
  if (found) return found.label;
  if (key === 'donate') return c.pages.donate.title;
  return '';
}

/* --------------------------------------------------------------- fragments */
function brand(c, lang) {
  return `<a class="brand" href="${urlFor(lang, 'home')}">
  <img class="brand-mark" src="/emblem.png" width="44" height="47" alt="" decoding="async">
  <span class="brand-txt">
    <span class="brand-name">${esc(c.shortName)}</span>
    <span class="brand-sub">${lang === 'hi' ? '(ट्रस्ट) श्रीगंगानगर' : '(Trust), Sri Ganganagar'}</span>
  </span>
</a>`;
}

function header(c, lang, active) {
  const links = c.nav
    .map(
      (n) =>
        `<li><a href="${urlFor(lang, n.key)}"${n.key === active ? ' class="is-active" aria-current="page"' : ''}${
          n.short ? ` title="${esc(n.label)}"` : ''
        }>${esc(n.short || n.label)}</a></li>`
    )
    .join('\n          ');

  return `<header class="hdr" id="site-header">
  <div class="hdr-in">
    ${brand(c, lang)}
    <nav class="nav" id="site-nav" aria-label="${esc(c.ui.navAria)}">
      <ul>
          ${links}
        <li><a class="nav-donate" href="${urlFor(lang, 'donate')}"${active === 'donate' ? ' aria-current="page"' : ''}>${esc(
    c.cta.donate
  )}</a></li>
      </ul>
    </nav>
    <div class="hdr-act">
      <a class="lang" href="${lang === 'hi' ? '/en' : '/'}" hreflang="${c.switchLang}" lang="${c.switchLang}" aria-label="${esc(c.switchLabel)} — ${esc(
    c.switchAria
  )}">${icon('globe', 'ico lang-globe')}<span class="lang-txt">${esc(c.switchLabel)}</span></a>
      <button class="btn btn--install js-install" type="button" aria-haspopup="dialog" aria-controls="install-dialog" aria-label="${esc(
    c.ui.install
  )}">
        ${icon('download', 'ico')}<span class="btn-txt">${esc(c.ui.installShort)}</span>
      </button>
      <button class="burger js-menu" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="${esc(
        c.ui.menu
      )}">
        ${icon('menu', 'ico')}
      </button>
    </div>
  </div>
</header>`;
}

function bottomNav(c, lang, active) {
  const items = ['home', 'about', 'activities', 'gallery', 'contact']
    .map((key) => {
      const n = c.nav.find((x) => x.key === key);
      const on = key === active;
      return `<li><a href="${urlFor(lang, key)}"${on ? ' class="is-on" aria-current="page"' : ''}>${icon(
        n.icon,
        'ico bnav-ico'
      )}<span>${esc(n.short || n.label)}</span></a></li>`;
    })
    .join('\n    ');

  return `<nav class="bnav" aria-label="${esc(c.ui.bottomAria)}">
    <ul>
    ${items}
    </ul>
  </nav>`;
}

function footer(c, lang) {
  const navLinks = c.nav
    .map((n) => `<li><a href="${urlFor(lang, n.key)}">${esc(n.label)}</a></li>`)
    .join('\n          ');

  return `<footer class="ftr">
  <div class="wrap ftr-in">
    <div class="ftr-brand">
      <img src="/emblem.png" width="56" height="60" alt="" loading="lazy" decoding="async">
      <div>
        <p class="ftr-name">${esc(c.name)}</p>
        <p class="ftr-meta">${esc(c.ui.regNo)}: <b>${esc(config.registrationNumber)}</b></p>
        <p class="ftr-note">${esc(c.ui.footerNote)}</p>
      </div>
    </div>
    <nav class="ftr-col" aria-label="${esc(c.ui.quickLinks)}">
      <h2>${esc(c.ui.quickLinks)}</h2>
      <ul>
          ${navLinks}
        <li><a href="${urlFor(lang, 'donate')}">${esc(c.pages.donate.title)}</a></li>
      </ul>
    </nav>
    <div class="ftr-col ftr-install">
      <h2>${esc(c.ui.installTitle)}</h2>
      <p>${esc(c.ui.installBody)}</p>
      <button class="btn btn--ghost js-install" type="button" aria-haspopup="dialog" aria-controls="install-dialog">
        ${icon('download', 'ico')}<span>${esc(c.ui.install)}</span>
      </button>
      <a class="ftr-lang" href="${lang === 'hi' ? '/en' : '/'}" hreflang="${c.switchLang}" lang="${c.switchLang}">${esc(
    c.switchLabel
  )}</a>
    </div>
  </div>
  <div class="wrap ftr-base">
    <p>© <span class="js-year">2026</span> ${esc(c.name)} · ${esc(c.ui.footerRights)}</p>
    <p class="ftr-reg">${esc(c.ui.regNo)} <b>${esc(config.registrationNumber)}</b></p>
  </div>
</footer>`;
}

function installDialog(c) {
  const tabs = [
    ['android', c.ui.tabAndroid, c.ui.stepsAndroid, 'android'],
    ['ios', c.ui.tabIos, c.ui.stepsIos, 'ios'],
    ['desktop', c.ui.tabDesktop, c.ui.stepsDesktop, 'desktop']
  ];
  const tabBtns = tabs
    .map(
      ([id, label], i) =>
        `<button class="seat-tab" type="button" role="tab" id="seat-tab-${id}" aria-controls="seat-panel-${id}" aria-selected="${
          i === 0 ? 'true' : 'false'
        }" tabindex="${i === 0 ? '0' : '-1'}">${esc(label)}</button>`
    )
    .join('\n        ');
  const panels = tabs
    .map(
      ([id, , steps], i) =>
        `<div class="seat-panel" role="tabpanel" id="seat-panel-${id}" aria-labelledby="seat-tab-${id}"${
          i === 0 ? '' : ' hidden'
        }>
          <ol class="steps">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        </div>`
    )
    .join('\n        ');

  return `<dialog class="seat" id="install-dialog" aria-labelledby="seat-title">
  <div class="seat-head">
    <h2 id="seat-title">${esc(c.ui.dialogTitle)}</h2>
    <button class="seat-close js-dialog-close" type="button" aria-label="${esc(c.ui.close)}">${icon('close', 'ico')}</button>
  </div>
  <p class="seat-intro">${esc(c.ui.dialogIntro)}</p>
  <div class="seat-tabs" role="tablist" aria-label="${esc(c.ui.dialogTitle)}">
        ${tabBtns}
  </div>
        ${panels}
  <p class="seat-foot">${esc(c.ui.installNote)}</p>
  <button class="btn btn--solid seat-done js-dialog-close" type="button">${esc(c.ui.dialogClose)}</button>
</dialog>`;
}

function fabButtons(c, lang) {
  const onGallery = false;
  return `<div class="fabs">
  <button class="fab fab--install js-install" type="button" aria-haspopup="dialog" aria-controls="install-dialog" title="${esc(
    c.ui.installFab
  )}">
    ${icon('download', 'ico fab-ico')}
    <span class="fab-txt">${esc(c.ui.installFab)}</span>
  </button>
  <a class="fab fab--gallery" href="${urlFor(lang, 'gallery')}" title="${esc(c.ui.galleryFab)}">
    ${icon('image', 'ico fab-ico')}
    <span class="fab-txt">${esc(c.ui.galleryFab)}</span>
  </a>
</div>`;
}

/* ------------------------------------------------------------------ layout */
function layout({ c, lang, key, body, extraHead = '', bodyClass = '', jsonld = true, description, title }) {
  const canonical = `${config.site.url.replace(/\/$/, '')}${urlFor(lang, key)}`;
  const alt = lang === 'hi' ? 'en' : 'hi';
  const fullTitle =
    key === 'home'
      ? title || c.pages.home.title
      : `${title || c.pages[key].title} · ${c.name}`;

  return `<!DOCTYPE html>
<html lang="${c.htmlLang}" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#12503a">
<meta name="format-detection" content="telephone=no">
<link rel="canonical" href="${esc(canonical)}">
<link rel="alternate" hreflang="${alt}" href="${esc(
    config.site.url.replace(/\/$/, '') + urlFor(alt, key)
  )}">
<link rel="alternate" hreflang="x-default" href="${esc(config.site.url.replace(/\/$/, '') + urlFor('hi', key))}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(c.name)}">
<meta property="og:locale" content="${c.ogLocale}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(config.site.url.replace(/\/$/, '') + '/assets/img/og-cover.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(c.name)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(config.site.url.replace(/\/$/, '') + '/assets/img/og-cover.jpg')}">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="/favicon-64.png" sizes="64x64" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/fonts/mukta-devanagari-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/tiro-devanagari-hindi-devanagari-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonLd(c, lang))}</script>` : ''}
${extraHead}
</head>
<body class="${bodyClass}" data-lang="${lang}">
<a class="skip" href="#main">${esc(c.ui.skip)}</a>
${header(c, lang, key)}
<main id="main">
${body}
</main>
${footer(c, lang)}
${bottomNav(c, lang, key)}
${installDialog(c)}
${fabButtons(c, lang)}
<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
<script src="/assets/js/app.js" defer></script>
</body>
</html>
`;
}

function jsonLd(c, lang) {
  const cfg = config;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: c.name,
    alternateName: lang === 'hi' ? 'Manav Seva Ashram Trust' : 'मानव सेवा आश्रम (ट्रस्ट)',
    url: cfg.site.url,
    identifier: { '@type': 'PropertyValue', propertyID: 'Registration Number', value: cfg.registrationNumber },
    address: {
      '@type': 'PostalAddress',
      addressLocality: lang === 'hi' ? 'श्रीगंगानगर' : 'Sri Ganganagar',
      addressRegion: lang === 'hi' ? 'राजस्थान' : 'Rajasthan',
      addressCountry: 'IN'
    }
  };
  if (cfg.contact.phone) data.telephone = cfg.contact.phone;
  if (cfg.contact.email) data.email = cfg.contact.email;
  if (cfg.contact.addressLines.length) {
    data.address.streetAddress = cfg.contact.addressLines.join(', ');
  }
  return data;
}

/* ---------------------------------------------------------------- partials */
function pageHead(c, lang, opts) {
  return `<section class="phead">
    <div class="wrap">
      <nav class="crumb" aria-label="Breadcrumb">
        <a href="${urlFor(lang, 'home')}">${esc(c.ui.breadcrumb)}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${esc(opts.crumb)}</span>
      </nav>
      <p class="kicker">${esc(opts.kicker)}</p>
      <h1>${opts.titleHtml}</h1>
      ${opts.intro ? `<p class="phead-lead">${esc(opts.intro)}</p>` : ''}
    </div>
  </section>`;
}

function legend(c) {
  return `<div class="legend">
      ${icon('info', 'ico legend-ico')}
      <p><b>${esc(c.ui.noticeTitle)}</b> ${c.ui.placeholderLegend}</p>
    </div>`;
}

function sectionHead(c, { kicker, title, lead }) {
  return `<div class="sec-head">
      ${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ''}
      <h2>${title}</h2>
      ${lead ? `<p class="sec-lead">${esc(lead)}</p>` : ''}
    </div>`;
}

/** Renders a [label, value] row, handling the "reg" sentinel. */
function valueOf(c, v) {
  if (v === 'reg') {
    return `<span class="reg">${esc(config.registrationNumber)}</span>`;
  }
  return txt(v);
}

function defList(c, rows, cls = 'deflist') {
  return `<dl class="${cls}">
      ${rows
        .map(
          ([label, value]) => `<div class="def">
        <dt>${esc(label)}</dt>
        <dd>${valueOf(c, value)}</dd>
      </div>`
        )
        .join('\n      ')}
    </dl>`;
}

function installBlock(c, lang, { id = 'install-top', compact = false } = {}) {
  return `<section class="install" id="${id}" aria-labelledby="${id}-h">
    <div class="wrap install-in">
      <div class="install-copy">
        <p class="kicker">${esc(c.ui.installed)} · PWA</p>
        <h2 id="${id}-h">${esc(c.ui.installTitle)}</h2>
        <p>${esc(c.ui.installBody)}</p>
        <button class="btn btn--gold js-install" type="button" aria-haspopup="dialog" aria-controls="install-dialog">
          ${icon('download', 'ico')}<span>${esc(c.ui.install)}</span>
        </button>
        <p class="install-note">${esc(c.ui.installNote)}</p>
      </div>
      <div class="install-steps">
        <div class="step-card">
          <h3>${esc(c.ui.tabAndroid)}</h3>
          <ol>${c.ui.stepsAndroid.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        </div>
        <div class="step-card">
          <h3>${esc(c.ui.tabIos)}</h3>
          <ol>${c.ui.stepsIos.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        </div>
        ${
          compact
            ? ''
            : `<div class="step-card">
          <h3>${esc(c.ui.tabDesktop)}</h3>
          <ol>${c.ui.stepsDesktop.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        </div>`
        }
      </div>
    </div>
  </section>`;
}

module.exports = {
  icon,
  ICONS,
  urlFor,
  layout,
  pageHead,
  legend,
  sectionHead,
  defList,
  installBlock,
  valueOf,
  pageLabel,
  brand
};

/* ------------------------------------------------------ people & gallery */
const PEOPLE = require('./content/people');
const GALLERY = require('./content/gallery');

/** Phone → tel: link in a readable grouped format. */
function phoneLink(number) {
  const digits = String(number).replace(/\D/g, '');
  const shown = digits.length === 10 ? `${digits.slice(0, 5)}&nbsp;${digits.slice(5)}` : digits;
  return `<a class="tel" href="tel:+91${esc(digits)}">${shown}</a>`;
}

/** One person card: photo, name, role, doctor details, phones, bio. */
function personCard(c, person, { compact = false } = {}) {
  const bio = (c.peopleBios && c.peopleBios[person.id]) || '';
  const phones = (person.phones || []).map((p) => phoneLink(p)).join('');
  const meta = [person.qualification, person.note].filter(Boolean).map((m) => esc(m)).join(' · ');

  return `<article class="person${compact ? ' person--compact' : ''}" id="p-${esc(person.id)}">
  <div class="person-photo">
    <img src="${esc(person.photo)}" width="180" height="180" alt="${esc(person.name)}" loading="lazy" decoding="async">
  </div>
  <div class="person-body">
    <p class="person-role">${esc(person.role)}</p>
    <h3 class="person-name">${esc(person.name)}${
    person.alias ? ` <span class="person-alias">(${esc(person.alias)})</span>` : ''
  }</h3>
    ${meta ? `<p class="person-meta">${meta}</p>` : ''}
    ${person.speciality ? `<p class="person-spec">${esc(person.speciality)}</p>` : ''}
    ${bio ? `<p class="person-bio">${esc(bio)}</p>` : ''}
    ${phones ? `<p class="person-phones">${icon('phone', 'ico')}${phones}</p>` : ''}
  </div>
</article>`;
}

function peopleByGroup(c, groups) {
  return groups
    .map((group) => {
      const list = PEOPLE.filter((p) => p.group === group);
      if (!list.length) return '';
      const label = c.pages.about.peopleGroups[group] || group;
      return `<div class="people-group">
        <h3 class="people-group-title">${esc(label)}</h3>
        <div class="people-grid">
          ${list.map((p) => personCard(c, p)).join('\n          ')}
        </div>
      </div>`;
    })
    .join('\n      ');
}

/** Gallery grid + full-screen viewer dialog. */
function galleryBlock(c, lang, { limit = 0 } = {}) {
  const items = limit ? GALLERY.slice(0, limit) : GALLERY;
  const total = items.length;

  if (!total) {
    return `<div class="empty">
      <span class="empty-ico">${icon('image', 'ico')}</span>
      <h3>${esc(c.gallery.emptyTitle)}</h3>
      <p>${esc(c.gallery.emptyBody)}</p>
      <a class="btn btn--line" href="${urlFor(lang, 'contact')}">${esc(c.gallery.emptyCta)}</a>
    </div>`;
  }

  const cells = items
    .map(
      (item, i) => `<li class="shot">
        <button class="shot-btn" type="button" data-index="${i}" aria-haspopup="dialog" aria-controls="viewer">
          <img src="${esc(item.src)}" width="${item.width}" height="${item.height}"
            alt="${esc(item.title[lang] || item.title.hi)}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">
          <span class="shot-cap">
            <span class="shot-title">${esc(item.title[lang] || item.title.hi)}</span>
            ${item.date ? `<span class="shot-date">${esc(formatDate(item.date, lang))}</span>` : ''}
          </span>
        </button>
      </li>`
    )
    .join('\n        ');

  const slides = items
    .map(
      (item, i) => `<figure class="slide" data-slide="${i}"${i === 0 ? '' : ' hidden'}>
        <img src="${esc(item.src)}" width="${item.width}" height="${item.height}"
          alt="${esc(item.title[lang] || item.title.hi)}" loading="lazy" decoding="async">
        <figcaption class="slide-cap">
          <span class="slide-title">${esc(item.title[lang] || item.title.hi)}</span>
          ${item.note ? `<span class="slide-note">${esc(item.note[lang] || item.note.hi)}</span>` : ''}
        </figcaption>
      </figure>`
    )
    .join('\n      ');

  const data = JSON.stringify(
    items.map((item) => ({
      src: item.src,
      title: item.title[lang] || item.title.hi,
      note: item.note ? item.note[lang] || item.note.hi : '',
      date: item.date ? formatDate(item.date, lang) : ''
    }))
  ).replace(/</g, '\\u003c');

  return `<ul class="shots" data-gallery="${esc(data)}" data-limit="${limit}">
        ${cells}
      </ul>

      <dialog class="viewer" id="viewer" aria-labelledby="viewer-title">
        <div class="viewer-bar">
          <p class="viewer-count" id="viewer-title"><span class="js-viewer-index">1</span> / ${total}</p>
          <button class="viewer-close js-viewer-close" type="button" aria-label="${esc(c.ui.viewerClose)}">${icon(
    'close',
    'ico'
  )}</button>
        </div>
        <div class="viewer-stage">
          <button class="viewer-nav viewer-prev js-viewer-prev" type="button" aria-label="${esc(
            c.ui.viewerPrev
          )}">${icon('arrow', 'ico')}</button>
          <div class="viewer-frames">
      ${slides}
          </div>
          <button class="viewer-nav viewer-next js-viewer-next" type="button" aria-label="${esc(
            c.ui.viewerNext
          )}">${icon('arrow', 'ico')}</button>
        </div>
      </dialog>`;
}

function formatDate(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number);
  const monthsHi = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  const monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return lang === 'en' ? `${d} ${monthsEn[m - 1]} ${y}` : `${d} ${monthsHi[m - 1]} ${y}`;
}

module.exports.phoneLink = phoneLink;
module.exports.personCard = personCard;
module.exports.peopleByGroup = peopleByGroup;
module.exports.galleryBlock = galleryBlock;
module.exports.formatDate = formatDate;
module.exports.PEOPLE = PEOPLE;
module.exports.GALLERY = GALLERY;

'use strict';

const { esc, txt, isPh } = require('./lib');
const R = require('./render');
const config = require('./config');
const PEOPLE = require('./content/people');
const {
  icon,
  urlFor,
  pageHead,
  defList,
  sectionHead,
  installBlock,
  valueOf,
  peopleByGroup,
  personCard,
  galleryBlock,
  phoneLink
} = R;

/* ---------------------------------------------------------------- home */
function home(c, lang) {
  const p = c.pages.home;
  const cfg = config;

  const identity = defList(c, p.identity, 'deflist deflist--tight strip-dl');

  const points = p.aboutPoints
    .map(([t, b]) => `<li>${icon('check', 'ico pt-ico')}<span><b>${esc(t)}</b> ${esc(b)}</span></li>`)
    .join('\n        ');

  const services = p.services
    .map(
      (s) => `<article class="svc">
          <span class="svc-n">${esc(s.n)}</span>
          <h3>${txt(s.title)}</h3>
          <p>${txt(s.body)}</p>
        </article>`
    )
    .join('\n        ');

  const ways = p.involved
    .map(
      (w) => `<article class="card">
          <span class="card-ico">${icon(w.icon, 'ico')}</span>
          <h3>${esc(w.title)}</h3>
          <p>${esc(w.body)}${w.extra ? txt(w.extra) : ''}</p>
          ${w.link ? `<a class="lnk" href="${urlFor(lang, 'donate')}">${esc(w.link.label)}${icon('arrow', 'ico lnk-ico')}</a>` : ''}
        </article>`
    )
    .join('\n        ');

  const contactRows = p.contactRows
    .map(([k, v]) => `<div class="def"><dt>${esc(k)}</dt><dd>${valueOf(c, v)}</dd></div>`)
    .join('\n        ');

  const body = `
<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-copy">
      <p class="kicker">${esc(p.kicker)}</p>
      <h1>${p.titleHtml}</h1>
      <p class="hero-lead">${esc(p.lead)}</p>
      <div class="hero-actions">
        <a class="btn btn--solid" href="${urlFor(lang, 'about')}">${esc(c.cta.about)}${icon('arrow', 'ico lnk-ico')}</a>
        <a class="btn btn--line" href="${urlFor(lang, 'involved')}">${esc(c.cta.involved)}</a>
      </div>
      <p class="hero-note">${icon('info', 'ico hero-note-ico')}<span>${esc(p.note)}</span></p>
    </div>
    <div class="hero-side">
      <p class="seal-eyebrow">${esc(c.ui.regNo)}</p>
      <div class="seal">
        <img src="/assets/img/emblem.png" width="221" height="235" alt="${esc(c.name)} — ${esc(
    c.ui.regNo
  )} ${esc(cfg.registrationNumber)}" decoding="async" fetchpriority="high">
      </div>
      <p class="seal-cap">${esc(c.ui.regNo)}<b>${esc(cfg.registrationNumber)}</b></p>
    </div>
  </div>
</section>

<section class="strip" aria-label="${esc(p.identityTitle)}">
  <div class="wrap strip-in">
    ${identity}
  </div>
</section>

<section class="sec" id="about">
  <div class="wrap grid-2">
    <div>
      ${sectionHead(c, { kicker: p.aboutKicker, title: esc(p.aboutTitle) })}
      ${p.aboutBody.map((t) => `<p class="body-p">${t}</p>`).join('\n      ')}
      <a class="lnk" href="${urlFor(lang, 'about')}">${esc(c.cta.about)}${icon('arrow', 'ico lnk-ico')}</a>
    </div>
    <ul class="points">
        ${points}
    </ul>
  </div>
</section>

${installBlock(c, lang)}

<section class="sec" id="camp">
  <div class="wrap camp">
    <div class="camp-copy">
      <p class="kicker">${esc(c.pages.activities.title)}</p>
      <h2>${esc(p.campTitle)}</h2>
      <p class="body-p">${esc(p.campLead)}</p>
      <ul class="camp-list">
        ${p.campPoints.map((t) => `<li>${icon('check', 'ico pt-ico')}<span>${esc(t)}</span></li>`).join('\n        ')}
      </ul>
      <p class="sec-foot">${esc(p.campFoot)}</p>
    </div>
    <div class="camp-badge">
      <span class="camp-badge-top">${esc(c.pages.activities.eventTitle)}</span>
      <span class="camp-badge-day">13</span>
      <span class="camp-badge-month">${esc(c.pages.activities.events[0].month)} 2026</span>
      <span class="camp-badge-time">${esc(c.pages.activities.events[0].time)}</span>
      <a class="lnk" href="${urlFor(lang, 'activities')}">${esc(c.cta.activities)}${icon('arrow', 'ico lnk-ico')}</a>
    </div>
  </div>
</section>

<section class="sec sec--tint" id="services">
  <div class="wrap">
    ${sectionHead(c, { kicker: p.servicesKicker, title: esc(p.servicesTitle), lead: p.servicesLead })}
    <div class="svc-grid">
        ${services}
    </div>
    <p class="sec-foot">${esc(p.servicesFoot)} <a class="lnk" href="${urlFor(lang, 'activities')}">${esc(
    c.cta.activities
  )}${icon('arrow', 'ico lnk-ico')}</a></p>
  </div>
</section>

<section class="sec" id="join">
  <div class="wrap">
    ${sectionHead(c, { kicker: p.involvedKicker, title: esc(p.involvedTitle), lead: p.involvedLead })}
    <div class="card-grid">
        ${ways}
    </div>
  </div>
</section>

<section class="sec" id="team">
  <div class="wrap">
    ${sectionHead(c, { kicker: p.teamKicker, title: esc(p.teamTitle), lead: p.teamLead })}
    <div class="people-grid people-grid--home">
      ${PEOPLE.filter((x) => x.group === 'core').map((x) => personCard(c, x, { compact: true })).join('\n      ')}
    </div>
    <p class="sec-foot"><a class="lnk" href="${urlFor(lang, 'about')}#people">${esc(
    c.pages.about.peopleTitle
  )}${icon('arrow', 'ico lnk-ico')}</a></p>
  </div>
</section>

<section class="sec sec--tint" id="gallery">
  <div class="wrap">
    ${sectionHead(c, { kicker: p.galleryKicker, title: esc(p.galleryTitle), lead: p.galleryLead })}
    ${galleryBlock(c, lang, { limit: 3 })}
    <p class="sec-foot"><a class="lnk" href="${urlFor(lang, 'gallery')}">${esc(c.gallery.viewAll)}${icon(
    'arrow',
    'ico lnk-ico'
  )}</a></p>
  </div>
</section>

<section class="sec sec--green" id="contact">
  <div class="wrap grid-2">
    <div>
      ${sectionHead(c, { kicker: p.contactKicker, title: esc(p.contactTitle) })}
      <p class="body-p">${esc(p.contactBody)}</p>
      <a class="btn btn--gold" href="${urlFor(lang, 'contact')}">${esc(c.ui.contactUs)}${icon('arrow', 'ico lnk-ico')}</a>
    </div>
    <dl class="deflist deflist--inv">
        ${contactRows}
    </dl>
  </div>
</section>
`;

  return R.layout({
    c,
    lang,
    key: 'home',
    body,
    description: p.description,
    title: c.name
  });
}

/* --------------------------------------------------------------- about */
function about(c, lang) {
  const p = c.pages.about;

  const body = `
${pageHead(c, lang, { crumb: p.title, kicker: p.kicker, titleHtml: p.titleHtml, intro: p.intro })}

<section class="sec">
  <div class="wrap">
    ${R.legend(c)}
    <div class="grid-2 grid-2--top">
      <div>
        <h2 class="h3">${esc(p.identityTitle)}</h2>
        ${defList(c, p.identity, 'deflist strip-dl')}
      </div>
      <aside class="panel">
        <h2 class="h3">${esc(p.purposeTitle)}</h2>
        <p>${esc(p.purposeLead)}</p>
        <ul class="arrow-list">
          ${p.purposeItems.map((i) => `<li>${txt(i)}</li>`).join('\n          ')}
        </ul>
        <p class="panel-note">${esc(p.introNote)}</p>
      </aside>
    </div>
  </div>
</section>

<section class="sec sec--tint" id="land">
  <div class="wrap land">
    <div class="land-mark" aria-hidden="true">${icon('heart', 'ico')}</div>
    <div>
      <h2 class="h3">${esc(p.landTitle)}</h2>
      <p class="body-p">${esc(p.landBody)}</p>
    </div>
  </div>
</section>

<section class="sec" id="people">
  <div class="wrap">
    ${sectionHead(c, { title: esc(p.peopleTitle), lead: p.peopleLead })}
    ${peopleByGroup(c, ['core', 'medical', 'guest'])}
    <p class="sec-foot">${esc(p.peopleNote)}</p>
  </div>
</section>

<section class="sec sec--tint">
  <div class="wrap">
    ${sectionHead(c, { title: esc(p.docsTitle), lead: p.docsLead })}
    <div class="doc-grid">
      ${p.docs
        .map(
          ([label, v], i) => `<article class="doc">
          <span class="doc-ico">${icon('box', 'ico')}</span>
          <h3>${esc(label)}</h3>
          <p>${txt(v)}</p>
          <span class="doc-flag">${esc(c.ui.disabled)}</span>
        </article>`
        )
        .join('\n      ')}
    </div>
    <p class="sec-foot">${esc(p.docsNote)}</p>
  </div>
</section>

<section class="band">
  <div class="wrap band-in">
    <div>
      <h2>${esc(c.pages.involved.title)}</h2>
      <p>${esc(c.pages.involved.intro)}</p>
    </div>
    <a class="btn btn--gold" href="${urlFor(lang, 'involved')}">${esc(c.cta.involved)}${icon('arrow', 'ico lnk-ico')}</a>
  </div>
</section>
`;

  return R.layout({ c, lang, key: 'about', body, description: p.description, title: p.title });
}

/* ---------------------------------------------------------- activities */
function activities(c, lang) {
  const p = c.pages.activities;

  const services = p.services
    .map(
      (s) => `<article class="svc-block">
        <span class="svc-n">${esc(s.n)}</span>
        <h3>${txt(s.title)}</h3>
        <dl class="deflist deflist--tight">
          ${s.rows.map(([k, v]) => `<div class="def"><dt>${esc(k)}</dt><dd>${txt(v)}</dd></div>`).join('\n          ')}
        </dl>
      </article>`
    )
    .join('\n      ');

  const body = `
${pageHead(c, lang, { crumb: p.title, kicker: p.kicker, titleHtml: p.titleHtml, intro: p.intro })}

<section class="sec">
  <div class="wrap">
    ${R.legend(c)}
    <h2 class="h3">${esc(p.serviceTitle)}</h2>
    <div class="svc-list">
      ${services}
    </div>

    <blockquote class="pledge">
      <p>${esc(p.quote)}</p>
      <footer>${esc(p.quoteSource)}</footer>
    </blockquote>
  </div>
</section>

<section class="sec sec--tint" id="events">
  <div class="wrap">
    <h2 class="h3">${esc(p.eventTitle)}</h2>
    <div class="ev-list">
      ${p.events
        .map(
          (e) => `<article class="ev">
        <div class="ev-date">
          <span class="ev-day">${esc(e.day)}</span>
          <span class="ev-month">${esc(e.month)}</span>
          <span class="ev-year">${esc(e.year)}</span>
        </div>
        <div class="ev-body">
          <h3>${esc(e.title)}</h3>
          <p class="ev-time">${icon('clock', 'ico')}${esc(e.time)}</p>
          <p>${esc(e.body)}</p>
          <p class="ev-place">${icon('pin', 'ico')}${esc(e.place)}</p>
          ${e.tag ? `<p class="ev-tag">${esc(e.tag)}</p>` : ''}
        </div>
      </article>`
        )
        .join('\n      ')}
    </div>
    <div class="empty empty--after">
      <span class="empty-ico">${icon('clock', 'ico')}</span>
      <h3>${esc(p.eventEmptyTitle)}</h3>
      <p>${esc(p.eventEmptyBody)}</p>
      <a class="btn btn--line" href="${urlFor(lang, 'involved')}">${esc(p.eventEmptyCta)}${icon('arrow', 'ico lnk-ico')}</a>
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap band-in">
    <div>
      <h2>${esc(p.helpTitle)}</h2>
      <p>${esc(p.helpBody)}</p>
    </div>
    <a class="btn btn--gold" href="${urlFor(lang, 'contact')}">${esc(c.ui.contactUs)}${icon('arrow', 'ico lnk-ico')}</a>
  </div>
</section>
`;

  return R.layout({ c, lang, key: 'activities', body, description: p.description, title: p.title });
}

/* ------------------------------------------------------------ involved */
function involved(c, lang) {
  const p = c.pages.involved;

  const ways = p.ways
    .map(
      (w) => `<article class="way">
        <div class="way-head">
          <span class="svc-n">${esc(w.n)}</span>
          <h2>${esc(w.title)}</h2>
        </div>
        <p>${esc(w.body)}</p>
        <dl class="deflist deflist--tight">
          ${w.rows.map(([k, v]) => `<div class="def"><dt>${esc(k)}</dt><dd>${txt(v)}</dd></div>`).join('\n          ')}
        </dl>
        ${w.link ? `<a class="lnk" href="${urlFor(lang, 'donate')}">${esc(w.link.label)}${icon('arrow', 'ico lnk-ico')}</a>` : ''}
      </article>`
    )
    .join('\n      ');

  const body = `
${pageHead(c, lang, { crumb: p.title, kicker: p.kicker, titleHtml: p.titleHtml, intro: p.intro })}

<section class="sec">
  <div class="wrap">
    <div class="way-grid">
      ${ways}
    </div>

    <div class="alert">
      <span class="alert-ico">${icon('info', 'ico')}</span>
      <div>
        <h2 class="h4">${esc(p.noteTitle)}</h2>
        <p>${esc(p.noteBody)}</p>
      </div>
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap band-in">
    <div>
      <h2>${esc(p.contactTitle)}</h2>
      <p>${esc(p.contactBody)}</p>
    </div>
    <a class="btn btn--gold" href="${urlFor(lang, 'contact')}">${esc(c.ui.contactUs)}${icon('arrow', 'ico lnk-ico')}</a>
  </div>
</section>
`;

  return R.layout({ c, lang, key: 'involved', body, description: p.description, title: p.title });
}

/* ------------------------------------------------------------- contact */
function contact(c, lang) {
  const p = c.pages.contact;
  const cfg = config.contact;

  const actionFor = (card) => {
    switch (card.action) {
      case 'call':
        return cfg.phone
          ? `<a class="btn btn--solid btn--sm" href="tel:${esc(cfg.phone.replace(/[^\d+]/g, ''))}">${icon(
              'phone',
              'ico'
            )}${esc(c.ui.callNow)}</a>`
          : `<button class="btn btn--sm" type="button" disabled>${icon('phone', 'ico')}${esc(c.ui.disabled)}</button>`;
      case 'whatsapp':
        return cfg.whatsapp
          ? `<a class="btn btn--solid btn--sm" href="https://wa.me/${esc(
              cfg.whatsapp.replace(/[^\d]/g, '')
            )}" target="_blank" rel="noopener noreferrer">${icon('whatsapp', 'ico')}${esc(c.ui.callNow)}</a>`
          : `<button class="btn btn--sm" type="button" disabled>${icon('whatsapp', 'ico')}${esc(
              c.ui.disabled
            )}</button>`;
      case 'email':
        return cfg.email
          ? `<a class="btn btn--solid btn--sm" href="mailto:${esc(cfg.email)}">${icon('mail', 'ico')}${esc(
              c.ui.emailNow
            )}</a>`
          : `<button class="btn btn--sm" type="button" disabled>${icon('mail', 'ico')}${esc(c.ui.disabled)}</button>`;
      case 'directions':
        return cfg.mapQuery
          ? `<a class="btn btn--solid btn--sm" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(
              cfg.mapQuery
            )}" target="_blank" rel="noopener noreferrer">${icon('pin', 'ico')}${esc(
              c.ui.getDirections
            )}</a>`
          : `<button class="btn btn--sm" type="button" disabled>${icon('pin', 'ico')}${esc(c.ui.disabled)}</button>`;
      default:
        return '';
    }
  };

  const cards = p.cards
    .map(
      (card) => `<article class="ccard">
        <span class="ccard-ico">${icon(card.icon, 'ico')}</span>
        <h2>${esc(card.label)}</h2>
        <p class="ccard-val">${txt(card.value)}</p>
        ${actionFor(card)}
      </article>`
    )
    .join('\n      ');

  const body = `
${pageHead(c, lang, { crumb: p.title, kicker: p.kicker, titleHtml: p.titleHtml, intro: p.intro })}

<section class="sec">
  <div class="wrap">
    ${R.legend(c)}
    <div class="ccard-grid">
      ${cards}
    </div>

    <div class="phone-block" id="phones">
      <h2 class="h3">${esc(p.phoneTitle)}</h2>
      <p class="body-p">${esc(p.phoneLead)}</p>
      <ul class="phone-list">
        ${PEOPLE.filter((x) => (x.phones || []).length)
          .map(
            (x) => `<li>
          <span class="phone-who">
            <span class="phone-name">${esc(x.name)}</span>
            <span class="phone-role">${esc(x.role)}</span>
          </span>
          <span class="phone-nums">${x.phones.map((n) => phoneLink(n)).join('')}</span>
        </li>`
          )
          .join('\n        ')}
      </ul>
      <p class="contact-note">${esc(p.phoneNote)}</p>
    </div>
  </div>
</section>

<section class="sec sec--tint">
  <div class="wrap grid-2">
    <div>
      <h2 class="h3">${esc(p.visitTitle)}</h2>
      <p class="body-p">${esc(p.visitBody)}</p>
    </div>
    <div>
      <h2 class="h3">${esc(p.sendTitle)}</h2>
      <p class="body-p">${esc(p.sendBody)}</p>
      <ol class="steps steps--plain">
        ${p.sendStep.map((s) => `<li>${esc(s)}</li>`).join('\n        ')}
      </ol>
    </div>
  </div>
</section>
`;

  return R.layout({ c, lang, key: 'contact', body, description: p.description, title: p.title });
}

/* -------------------------------------------------------------- donate */
function donate(c, lang) {
  const p = c.pages.donate;
  const d = config.donation;
  const on = d.enabled && (d.upiId || d.accountNumber) && Boolean(d.accountNumber || d.upiId);

  const payBlock = on
    ? `<div class="pay">
        <h2 class="h3">${esc(p.bankTitle)}</h2>
        ${defList(
          c,
          [
            ['खाता नाम', d.accountName || p.bankRows[0][1]],
            ['बैंक', d.bankName || p.bankRows[1][1]],
            ['खाता संख्या', d.accountNumber || p.bankRows[2][1]],
            ['IFSC', d.ifsc || p.bankRows[3][1]],
            ['UPI आईडी', d.upiId || p.bankRows[4][1]]
          ].filter(Boolean)
        )}
        ${d.note ? `<p class="sec-foot">${esc(d.note)}</p>` : ''}
      </div>`
    : `<div class="pay pay--off">
        <div class="pay-head">
          <span class="pay-lock">${icon('info', 'ico')}</span>
          <h2 class="h3">${esc(p.statusTitle)}</h2>
        </div>
        <p>${esc(p.statusBody)}</p>
        <div class="pay-btns">
          <button class="btn btn--solid" type="button" disabled aria-describedby="pay-reason">${icon(
            'download',
            'ico'
          )}${esc(p.buttons.upi)}</button>
          <button class="btn" type="button" disabled aria-describedby="pay-reason">${icon('box', 'ico')}${esc(
            p.buttons.bank
          )}</button>
          <button class="btn" type="button" disabled aria-describedby="pay-reason">${icon('check', 'ico')}${esc(
            p.buttons.receipt
          )}</button>
        </div>
        <p class="pay-reason" id="pay-reason">${esc(c.ui.disabled)} — ${esc(p.statusBody)}</p>
      </div>`;

  const body = `
${pageHead(c, lang, { crumb: p.title, kicker: p.kicker, titleHtml: p.titleHtml, intro: p.intro })}

<section class="sec">
  <div class="wrap pay-wrap">
    ${payBlock}

    <div class="side-col">
      <div class="panel">
        <h2 class="h4">${esc(p.otherTitle)}</h2>
        <p>${esc(p.otherBody)}</p>
        <a class="lnk" href="${urlFor(lang, 'involved')}">${esc(p.otherLink.label)}${icon('arrow', 'ico lnk-ico')}</a>
      </div>
      <div class="panel">
        <h2 class="h4">${esc(p.taxTitle)}</h2>
        <p>${esc(p.taxBody)}</p>
      </div>
    </div>
  </div>
</section>

<section class="sec sec--tint">
  <div class="wrap">
    <h2 class="h3">${esc(p.safetyTitle)}</h2>
    <ul class="safety">
      ${p.safety.map((s) => `<li>${icon('check', 'ico pt-ico')}<span>${esc(s)}</span></li>`).join('\n      ')}
    </ul>
  </div>
</section>
`;

  return R.layout({ c, lang, key: 'donate', body, description: p.description, title: p.title });
}

/* ----------------------------------------------------------------- faq */
function faq(c, lang) {
  const p = c.pages.faq;

  const groups = p.groups
    .map(
      (g, gi) => `<div class="faq-group">
        <h2 class="h3">${esc(g.title)}</h2>
        ${g.items
          .map(
            (it, i) => `<details class="qa"${gi === 0 && i === 0 ? ' open' : ''}>
          <summary><span>${esc(it.q)}</span>${icon('arrow', 'ico qa-ico')}</summary>
          <div class="qa-a"><p>${it.a}</p></div>
        </details>`
          )
          .join('\n        ')}
      </div>`
    )
    .join('\n      ');

  const body = `
${pageHead(c, lang, { crumb: p.title, kicker: p.kicker, titleHtml: p.titleHtml, intro: p.intro })}

<section class="sec">
  <div class="wrap faq-wrap">
      ${groups}
  </div>
</section>

<section class="band">
  <div class="wrap band-in">
    <div>
      <h2>${esc(p.stillTitle)}</h2>
      <p>${esc(p.stillBody)}</p>
    </div>
    <a class="btn btn--gold" href="${urlFor(lang, 'contact')}">${esc(c.ui.contactUs)}${icon('arrow', 'ico lnk-ico')}</a>
  </div>
</section>
`;

  return R.layout({ c, lang, key: 'faq', body, description: p.description, title: p.title });
}

/* ---------------------------------------------------------------- gallery */
function gallery(c, lang) {
  const p = c.gallery;

  const body = `
${pageHead(c, lang, { crumb: p.title, kicker: p.kicker, titleHtml: p.titleHtml, intro: p.intro })}

<section class="sec">
  <div class="wrap">
    ${galleryBlock(c, lang)}
    <div class="gallery-foot">
      <p class="sec-foot">${esc(c.ui.viewerHint)}</p>
      <a class="lnk" href="${urlFor(lang, 'contact')}">${esc(c.gallery.emptyCta)}${icon('arrow', 'ico lnk-ico')}</a>
    </div>
  </div>
</section>
`;

  return R.layout({ c, lang, key: 'gallery', body, description: p.description, title: p.title });
}

/* ---------------------------------------------------------------- 404 */
function notFound(c, lang) {
  const p = c.notFound;
  const links = [
    ['home', c.nav[0].label],
    ['about', c.nav[1].label],
    ['activities', c.nav[2].label],
    ['contact', c.nav[4].label]
  ]
    .map(([k, label]) => `<a class="btn btn--line" href="${urlFor(lang, k)}">${esc(label)}</a>`)
    .join('\n        ');

  const body = `
<section class="err">
  <div class="wrap err-in">
    <p class="err-code" aria-hidden="true">${esc(p.code)}</p>
    <h1>${esc(p.heading)}</h1>
    <p class="err-body">${esc(p.body)}</p>
    <div class="err-actions">
        ${links}
    </div>
  </div>
</section>
`;

  return R.layout({ c, lang, key: 'home', body, description: p.description, title: p.title, jsonld: false });
}

/* ------------------------------------------------------------- offline */
function offline(c, lang) {
  const p = c.offline;

  const body = `
<section class="err">
  <div class="wrap err-in">
    <span class="err-ico">${icon('info', 'ico')}</span>
    <h1>${esc(p.heading)}</h1>
    <p class="err-body">${esc(c.ui.offlineBody)}</p>
    <div class="err-actions">
      <button class="btn btn--solid js-retry" type="button">${esc(c.ui.offlineRetry)}</button>
      <a class="btn btn--line" href="${urlFor(lang, 'home')}">${esc(c.ui.backHome)}</a>
    </div>
  </div>
</section>
`;

  return R.layout({
    c,
    lang,
    key: 'home',
    body,
    description: p.description,
    title: p.title,
    jsonld: false
  });
}

module.exports = { home, about, activities, involved, contact, donate, faq, gallery, notFound, offline };

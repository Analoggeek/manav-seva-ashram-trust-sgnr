'use strict';

/** A placeholder that is visibly marked in the UI until verified content arrives. */
const ph = (text) => ({ ph: text });
const isPh = (value) => Boolean(value) && typeof value === 'object' && typeof value.ph === 'string';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** Plain text (or a placeholder) rendered safely. */
function txt(value) {
  if (isPh(value)) return `<span class="ph">[${esc(value.ph)}]</span>`;
  if (value == null || value === '') return '';
  return esc(value);
}

/** Authored HTML (titles with <em>) — never used for user input. */
const raw = (html) => String(html == null ? '' : html);

module.exports = { ph, isPh, esc, txt, raw };

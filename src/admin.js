'use strict';

/**
 * गैलरी प्रबंधन — server side
 *
 * • यह पूरी तरह स्थिर वेबसाइट के साथ काम करता है: अपलोड data/uploads/ में जाते हैं।
 * • तस्वीरें ब्राउज़र में ही compress होकर JPEG बनकर आती हैं (client-side),
 *   सर्वर फिर उन्हें जाँचकर सुरक्षित नाम से लिखता है। कोई बाहरी लाइब्रेरी नहीं।
 * • ADMIN_PASSWORD सेट न हो तो लॉगिन बंद रहता है (डिफ़ॉल्ट रूप से सुरक्षित)।
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', 'data', 'uploads');
const META_FILE = path.join(UPLOAD_DIR, 'index.json');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_HOURS = 8;

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

/* ------------------------------------------------------------- meta store */
function readMeta() {
  try {
    const raw = fs.readFileSync(META_FILE, 'utf8');
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeMeta(list) {
  const tmp = META_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2));
  fs.renameSync(tmp, META_FILE);
}

/* --------------------------------------------------------------- sessions */
const sessions = new Map();
const attempts = new Map();

function cookieToken(req) {
  const match = (req.headers.cookie || '').match(/(?:^|;\s*)msa_admin=([a-f0-9]{64})/);
  return match ? match[1] : '';
}

function isAuthorized(req) {
  const token = cookieToken(req);
  if (!token) return false;
  const expires = sessions.get(token);
  if (!expires || expires < Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function isHttps(req) {
  return (req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
}

function login(req, res, password) {
  if (!ADMIN_PASSWORD) {
    return { status: 503, body: { error: 'सर्वर पर ADMIN_PASSWORD सेट नहीं है।' } };
  }
  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = attempts.get(ip);
  if (record && record.reset > now && record.count >= 5) {
    return { status: 429, body: { error: 'बहुत अधिक प्रयास। कुछ देर बाद कोशिश करें।' } };
  }
  const given = Buffer.from(String(password || ''));
  const expected = Buffer.from(ADMIN_PASSWORD);
  const ok = given.length === expected.length && crypto.timingSafeEqual(given, expected);
  if (!ok) {
    attempts.set(ip, { count: record && record.reset > now ? record.count + 1 : 1, reset: now + 10 * 60 * 1000 });
    return { status: 401, body: { error: 'पासवर्ड सही नहीं है।' } };
  }
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, now + SESSION_HOURS * 3600 * 1000);
  const secure = isHttps(req) ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `msa_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_HOURS * 3600}${secure}`
  );
  return { status: 200, body: { ok: true } };
}

function logout(req, res) {
  const token = cookieToken(req);
  if (token) sessions.delete(token);
  res.setHeader('Set-Cookie', 'msa_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
  return { status: 200, body: { ok: true } };
}

setInterval(() => {
  const now = Date.now();
  for (const [token, expires] of sessions) if (expires < now) sessions.delete(token);
  for (const [ip, record] of attempts) if (record.reset < now) attempts.delete(ip);
}, 10 * 60 * 1000).unref();

/* ---------------------------------------------------------------- capture */
const MAX_BYTES = 2.6e6; // ~2.6 MB per uploaded file

function sanitizeText(value, max = 300) {
  return String(value || '').replace(/[<>]/g, '').trim().slice(0, max);
}

/** Group id (yyyy-mm) used by the client to name files. */
function monthId(date = new Date()) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function saveImage(buffer, meta) {
  if (buffer.length > MAX_BYTES) throw Object.assign(new Error('तस्वीर 2.6 MB से बड़ी है।'), { status: 413 });
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
    throw Object.assign(new Error('केवल JPEG तस्वीरें स्वीकार की जाती हैं।'), { status: 415 });
  }
  const group = /^\d{4}-\d{2}$/.test(meta.group) ? meta.group : monthId();
  const dir = path.join(UPLOAD_DIR, group);
  fs.mkdirSync(dir, { recursive: true });

  const name = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}.jpg`;
  fs.writeFileSync(path.join(dir, name), buffer);

  const entry = {
    id: `${group}/${name}`,
    src: `/uploads/${group}/${name}`,
    width: Number(meta.width) || 0,
    height: Number(meta.height) || 0,
    bytes: buffer.length,
    createdAt: new Date().toISOString(),
    title: { hi: sanitizeText(meta.titleHi, 140), en: sanitizeText(meta.titleEn, 140) },
    note: { hi: sanitizeText(meta.noteHi, 300), en: sanitizeText(meta.noteEn, 300) }
  };

  const list = readMeta();
  list.unshift(entry);
  writeMeta(list);
  return entry;
}

function removeImage(id) {
  if (!/^\d{4}-\d{2}\/[a-z0-9-]+\.jpg$/.test(String(id))) {
    throw Object.assign(new Error('अमान्य तस्वीर।'), { status: 400 });
  }
  const list = readMeta();
  const next = list.filter((item) => item.id !== id);
  if (next.length === list.length) throw Object.assign(new Error('तस्वीर नहीं मिली।'), { status: 404 });
  try {
    fs.unlinkSync(path.join(UPLOAD_DIR, id));
  } catch {
    /* the file may already be gone — metadata is still cleaned up */
  }
  writeMeta(next);
  return { ok: true };
}

/** Public read-only feed used at build time and by the gallery page. */
function listPublic() {
  return readMeta().map((item) => ({
    id: item.id,
    src: item.src,
    width: item.width,
    height: item.height,
    date: (item.createdAt || '').slice(0, 10),
    title: item.title,
    note: item.note
  }));
}

module.exports = {
  isAuthorized,
  login,
  logout,
  saveImage,
  removeImage,
  listPublic,
  readMeta,
  MAX_BYTES,
  configured: Boolean(ADMIN_PASSWORD)
};

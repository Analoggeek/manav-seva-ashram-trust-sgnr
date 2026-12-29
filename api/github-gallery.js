'use strict';

/*
 * GitHub is used as the durable gallery store on Vercel. The token stays in
 * the serverless environment; it is never sent to the admin browser.
 */
const crypto = require('crypto');

const DIRECTORY = 'public/uploads';
const MAX_IMAGE_BYTES = 2.5e6;
const IMAGE_NAME = /^[a-f0-9-]+\.(jpg|webp)$/;

function config() {
  const slug = process.env.VERCEL_GIT_REPO_SLUG || '';
  const owner = process.env.VERCEL_GIT_REPO_OWNER || '';
  const inferredRepo = slug.includes('/') ? slug : [owner, slug].filter(Boolean).join('/');
  return {
    token: process.env.GITHUB_TOKEN || '',
    repo: process.env.GITHUB_REPO || inferredRepo,
    branch: process.env.GITHUB_BRANCH || 'main',
    api: (process.env.GITHUB_API_URL || 'https://api.github.com').replace(/\/+$/, '')
  };
}

function validRepo(repo) {
  return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo || '');
}

function isConfigured() {
  const current = config();
  if (!current.token || !validRepo(current.repo) || !current.branch) return false;
  try {
    const url = new URL(current.api);
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password;
  } catch (_) {
    return false;
  }
}

function httpError(status, message, safe = false) {
  const error = new Error(message || 'GitHub request failed');
  error.status = status;
  error.safe = safe;
  return error;
}

function encodedPath(path) {
  return path.split('/').map(encodeURIComponent).join('/');
}

async function request(method, path, { body, ref = false } = {}) {
  if (!isConfigured()) throw httpError(503);
  const current = config();
  const url = new URL(
    current.api + '/repos/' + current.repo.split('/').map(encodeURIComponent).join('/') +
    '/contents/' + encodedPath(path)
  );
  if (ref) url.searchParams.set('ref', current.branch);

  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: 'Bearer ' + current.token,
    'User-Agent': 'manav-seva-ashram-trust',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  if (body) headers['Content-Type'] = 'application/json';

  const response = await fetch(url.toString(), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000)
  });
  let data = null;
  try { data = await response.json(); } catch (_) { /* GitHub errors are not exposed to clients. */ }
  return { status: response.status, ok: response.ok, data };
}

function rawImageUrl(current, name) {
  return 'https://raw.githubusercontent.com/' +
    current.repo.split('/').map(encodeURIComponent).join('/') + '/' +
    encodeURIComponent(current.branch) + '/' + encodedPath(DIRECTORY) + '/' + encodeURIComponent(name);
}

function imageUrl(entry, current) {
  if (entry && typeof entry.download_url === 'string') {
    try {
      const url = new URL(entry.download_url);
      if (url.protocol === 'https:' && url.hostname === 'raw.githubusercontent.com') return url.toString();
    } catch (_) { /* Fall back to the repository's raw URL below. */ }
  }
  return rawImageUrl(current, entry.name);
}

async function listImages() {
  const result = await request('GET', DIRECTORY, { ref: true });
  if (result.status === 404) return [];
  if (!result.ok || !Array.isArray(result.data)) throw httpError(502);
  const current = config();
  return result.data
    .filter((entry) => entry && entry.type === 'file' && IMAGE_NAME.test(entry.name || ''))
    .map((entry) => ({ id: entry.name, url: imageUrl(entry, current) }))
    .sort((a, b) => (a.id < b.id ? 1 : a.id > b.id ? -1 : 0));
}

function parseImage(dataUrl) {
  const match = String(dataUrl || '').match(/^data:image\/(jpeg|webp);base64,([A-Za-z0-9+/]*={0,2})$/);
  if (!match || !match[2] || match[2].length % 4 !== 0) {
    throw httpError(400, 'केवल JPEG या WebP तस्वीरें स्वीकार की जाती हैं।', true);
  }
  const buffer = Buffer.from(match[2], 'base64');
  const isJpeg = match[1] === 'jpeg' && buffer.length >= 3 &&
    buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255;
  const isWebp = match[1] === 'webp' && buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES || (!isJpeg && !isWebp)) {
    throw httpError(400, 'तस्वीर बहुत बड़ी या अमान्य है।', true);
  }
  return { buffer, extension: match[1] === 'webp' ? 'webp' : 'jpg' };
}

async function uploadImage(dataUrl) {
  const image = parseImage(dataUrl);
  const current = config();
  const id = Date.now().toString(16) + '-' + crypto.randomBytes(5).toString('hex') + '.' + image.extension;
  const path = DIRECTORY + '/' + id;
  const result = await request('PUT', path, {
    body: {
      message: 'Add gallery image ' + id,
      content: image.buffer.toString('base64'),
      branch: current.branch
    }
  });
  if (result.status === 409 || result.status === 422) {
    throw httpError(409, 'तस्वीर अपलोड नहीं हो सकी।', true);
  }
  if (!result.ok) throw httpError(502);
  const content = result.data && result.data.content;
  return {
    id,
    url: content && content.name ? imageUrl(content, current) : rawImageUrl(current, id)
  };
}

async function deleteImage(id) {
  if (!IMAGE_NAME.test(id || '')) throw httpError(400, 'अमान्य तस्वीर।', true);
  const current = config();
  const path = DIRECTORY + '/' + id;
  const existing = await request('GET', path, { ref: true });
  if (existing.status === 404) return false;
  if (!existing.ok || !existing.data || existing.data.type !== 'file' ||
      existing.data.name !== id || !existing.data.sha) {
    throw httpError(502);
  }
  const result = await request('DELETE', path, {
    body: {
      message: 'Remove gallery image ' + id,
      sha: existing.data.sha,
      branch: current.branch
    }
  });
  if (result.status === 404) return false;
  if (!result.ok) throw httpError(502);
  return true;
}

module.exports = {
  DIRECTORY,
  MAX_IMAGE_BYTES,
  isConfigured,
  listImages,
  uploadImage,
  deleteImage
};

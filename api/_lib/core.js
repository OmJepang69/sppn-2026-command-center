// ============================================================================
// Inti server SPPN 2026 (Vercel Functions, Node.js)
// - Satu-satunya pihak yang boleh MENULIS ke Firebase (pakai kredensial server).
// - PIN peran disimpan sebagai hash scrypt di node rahasia (tidak bisa dibaca klien).
// - Sesi = token HMAC-SHA256 bertanda tangan + masa berlaku.
// File di folder berawalan "_" tidak dijadikan endpoint oleh Vercel.
// ============================================================================

import crypto from 'node:crypto';
import {
  ROLE_IDS,
  ROLE_LABELS,
  SECTION_KEYS,
  SECTION_TYPES,
  SECTION_MAX_BYTES,
  DEFAULT_SECTION_MAX_BYTES,
  canEditSection,
  canEditCustomMenuState,
  memberKeyOf,
  normWa,
  isValidWa,
  isSafeUrl,
  isSafeKey,
  isLimitedRole,
  canBusCheck
} from '../../shared/permissions.js';
import { msg, ROLE_LABELS_EN } from './i18n.js';

const DEFAULT_DB_URL = 'https://church-need-3d4d1-default-rtdb.asia-southeast1.firebasedatabase.app';
export const DB_URL = String(process.env.FIREBASE_DB_URL || DEFAULT_DB_URL).trim().replace(/\/+$/, '');
export const ROOM = String(process.env.SPPN_ROOM || 'SPPN2026').replace(/[^A-Za-z0-9_-]/g, '') || 'SPPN2026';
export const STATE_PATH = `sppn_v3/${ROOM}/state`;
// Node PRIVAT: tidak bisa dibaca klien (Rules root .read=false); hanya server dengan kredensial
export const PRIVATE_PATH = `sppn_v3_private/${ROOM}`;
export const SHEPHERD_PATH = `${PRIVATE_PATH}/shepherding`;
export const ACTIVITY_PATH = `${PRIVATE_PATH}/activity`;
export const PRESENCE_PATH = `${PRIVATE_PATH}/presence`;
// Nama pemuda tidak boleh ikut tercatat di log aktivitas publik
export const redactShepherdNote = (text) => String(text || '').replace(/(log pendampingan)(\s+pemuda)?\s*:[^•]*/gi, '$1 pemuda ');
const SECURE_PATH = `sppn_v3_secure/${ROOM}`;
const RL_PATH = `sppn_v3_rl/${ROOM}`;

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const LOGIN_MAX_FAILS = 8;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

// ---------------------------------------------------------------------------
// Konfigurasi & kredensial
// ---------------------------------------------------------------------------

function readServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const text = raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
    const sa = JSON.parse(text);
    if (sa.client_email && sa.private_key) {
      sa.private_key = String(sa.private_key).replace(/\\n/g, '\n');
      return sa;
    }
  } catch {
    // format tidak valid
  }
  return null;
}

const SERVICE_ACCOUNT = readServiceAccount();
const DB_SECRET = process.env.FIREBASE_DB_SECRET ? String(process.env.FIREBASE_DB_SECRET).trim() : '';

export function serverStatus() {
  const problems = [];
  const problemsEn = [];
  if (!SERVICE_ACCOUNT && !DB_SECRET) {
    problems.push('FIREBASE_SERVICE_ACCOUNT atau FIREBASE_DB_SECRET belum diatur');
    problemsEn.push('FIREBASE_SERVICE_ACCOUNT or FIREBASE_DB_SECRET is not set');
  }
  if (!/^https:\/\//.test(DB_URL)) {
    problems.push('FIREBASE_DB_URL tidak valid');
    problemsEn.push('FIREBASE_DB_URL is not valid');
  }
  return { ready: problems.length === 0, problems, problemsEn };
}

function sessionKey() {
  const explicit = process.env.SPPN_SESSION_SECRET;
  if (explicit && explicit.length >= 16) return explicit;
  // Turunan dari kredensial server (tetap rahasia), agar setup cukup 1-2 env var.
  const base = DB_SECRET || SERVICE_ACCOUNT?.private_key || '';
  return crypto.createHash('sha256').update(`sppn-session-v3:${base}`).digest('hex');
}

// Kunci anonim (HMAC rahasia server) — tidak dapat ditebak dari nama tanpa secret server
export function anonKey(text, len = 20) {
  return crypto.createHmac('sha256', sessionKey()).update(`anon:${text}`).digest('hex').slice(0, len);
}

// ---------------------------------------------------------------------------
// Firebase REST (dengan secret legacy atau OAuth service account)
// ---------------------------------------------------------------------------

let cachedAccessToken = null;

function b64url(input) {
  return Buffer.from(input).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}

async function getAccessToken() {
  if (cachedAccessToken && cachedAccessToken.exp - 60_000 > Date.now()) return cachedAccessToken.token;
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(
    JSON.stringify({
      iss: SERVICE_ACCOUNT.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600
    })
  );
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${claim}`);
  const signature = signer.sign(SERVICE_ACCOUNT.private_key).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claim}.${signature}`
    })
  });
  if (!res.ok) throw new Error(`Gagal mengambil token Google (${res.status})`);
  const json = await res.json();
  cachedAccessToken = { token: json.access_token, exp: Date.now() + (json.expires_in || 3600) * 1000 };
  return cachedAccessToken.token;
}

async function authQuery() {
  if (SERVICE_ACCOUNT) return `access_token=${encodeURIComponent(await getAccessToken())}`;
  return `auth=${encodeURIComponent(DB_SECRET)}`;
}

async function fb(method, path, { body, query = '' } = {}) {
  const url = `${DB_URL}/${path}.json?${await authQuery()}${query ? `&${query}` : ''}`;
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Firebase ${method} ${res.status}: ${text.slice(0, 160)}`);
  }
  return res.json();
}

export const fbGet = (path, query) => fb('GET', path, { query });
export const fbPatch = (path, body) => fb('PATCH', path, { body });
export const fbPut = (path, body) => fb('PUT', path, { body });

// ---------------------------------------------------------------------------
// Utilitas HTTP
// ---------------------------------------------------------------------------

export function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req, maxBytes = 1_500_000) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body || '{}');
    } catch {
      throw Object.assign(new Error('Format JSON tidak valid'), { status: 400, en: 'Invalid JSON format' });
    }
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw Object.assign(new Error('Payload terlalu besar'), { status: 413, en: 'Payload too large' });
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw Object.assign(new Error('Format JSON tidak valid'), { status: 400, en: 'Invalid JSON format' });
  }
}

export function clientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || String(req.headers['x-real-ip'] || '') || 'unknown';
}

export function allowMethods(req, res, methods) {
  if (!methods.includes(req.method)) {
    res.setHeader('Allow', methods.join(', '));
    send(res, 405, { error: msg(req, 'Metode tidak diizinkan', 'Method not allowed') });
    return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// PIN (hash scrypt) & inisialisasi
// ---------------------------------------------------------------------------

export function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  return { s: salt, h: hash };
}

function verifyPinHash(pin, rec) {
  if (!rec || !rec.s || !rec.h) return false;
  const calc = crypto.scryptSync(String(pin), rec.s, 32);
  const expected = Buffer.from(rec.h, 'hex');
  return expected.length === calc.length && crypto.timingSafeEqual(calc, expected);
}

export function validatePinFormat(pin) {
  const p = String(pin || '');
  return /^[A-Za-z0-9]{4,32}$/.test(p);
}

// Mengembalikan { pins: {roleId: {mode:'open'|'pin'|'locked', s,h}}, versions: {roleId:n} }
export async function loadSecure() {
  let secure = await fbGet(SECURE_PATH);
  if (!secure || !secure.pins) {
    const adminPin = process.env.SPPN_ADMIN_PIN;
    if (!validatePinFormat(adminPin)) {
      throw Object.assign(new Error('SPPN_ADMIN_PIN belum diatur di Vercel (min. 4 karakter huruf/angka).'), {
        status: 503,
        en: 'SPPN_ADMIN_PIN is not set in Vercel (min. 4 letters/numbers).'
      });
    }
    let preset = {};
    try {
      preset = process.env.SPPN_ROLE_PINS ? JSON.parse(process.env.SPPN_ROLE_PINS) : {};
    } catch {
      preset = {};
    }
    const pins = {};
    for (const roleId of ROLE_IDS) {
      if (roleId === 'koordinator') pins[roleId] = { mode: 'pin', ...hashPin(adminPin) };
      else if (roleId === 'peserta' && !preset.peserta) pins[roleId] = { mode: 'open' };
      else if (validatePinFormat(preset[roleId])) pins[roleId] = { mode: 'pin', ...hashPin(preset[roleId]) };
      else pins[roleId] = { mode: 'locked' };
    }
    const versions = Object.fromEntries(ROLE_IDS.map((r) => [r, 1]));
    secure = { pins, versions };
    await fbPatch(SECURE_PATH, secure);
  }
  secure.versions = secure.versions || {};
  secure.revoked = secure.revoked && typeof secure.revoked === 'object' ? secure.revoked : {};
  if (secure.rl) {
    // bersihkan data rate-limit versi lama yang dulu disimpan di node ini
    delete secure.rl;
    fbPatch(SECURE_PATH, { rl: null }).catch(() => {});
  }
  return secure;
}

// Koordinator menghapus anggota: sesi anggota tsb. yang terbit sebelum saat ini dicabut
export async function revokeMember(memberKey) {
  await fbPatch(SECURE_PATH, { [`revoked/${memberKey}`]: Date.now() });
}

// Bersihkan catatan pencabutan yang sudah lebih lama dari masa berlaku token
export async function pruneRevoked(secure) {
  const patch = {};
  for (const [k, t] of Object.entries(secure?.revoked || {})) {
    if (!t || Date.now() - t > SESSION_TTL_MS) patch[`revoked/${k}`] = null;
  }
  if (Object.keys(patch).length) await fbPatch(SECURE_PATH, patch);
}

export function publicRoleModes(secure) {
  return Object.fromEntries(ROLE_IDS.map((r) => [r, secure.pins?.[r]?.mode || 'locked']));
}

export async function updatePins(changes) {
  const secure = await loadSecure();
  const patch = {};
  for (const [roleId, value] of Object.entries(changes || {})) {
    if (!ROLE_IDS.includes(roleId)) continue;
    let rec;
    if (value === null || value === undefined) continue; // tidak diubah
    if (value === '__open__') {
      if (roleId === 'koordinator') continue; // koordinator wajib ber-PIN
      rec = { mode: 'open' };
    } else if (value === '__locked__') {
      if (roleId === 'koordinator') continue;
      rec = { mode: 'locked' };
    } else if (validatePinFormat(value)) {
      rec = { mode: 'pin', ...hashPin(value) };
    } else {
      throw Object.assign(new Error(`PIN ${ROLE_LABELS[roleId]} harus 4–32 karakter huruf/angka.`), {
        status: 400,
        en: `The PIN for ${ROLE_LABELS_EN[roleId] || ROLE_LABELS[roleId]} must be 4–32 letters/numbers.`
      });
    }
    patch[`pins/${roleId}`] = rec;
    patch[`versions/${roleId}`] = (Number(secure.versions?.[roleId]) || 1) + 1;
  }
  if (Object.keys(patch).length) await fbPatch(SECURE_PATH, patch);
  return loadSecure();
}

// ---------------------------------------------------------------------------
// Rate limit login (disimpan di node rahasia agar berlaku lintas instance)
// ---------------------------------------------------------------------------

function rlKey(ip, roleId) {
  return crypto.createHash('sha256').update(`${ip}|${roleId}`).digest('hex').slice(0, 32);
}

export async function checkLoginRate(ip, roleId) {
  const rec = await fbGet(`${RL_PATH}/${rlKey(ip, roleId)}`);
  if (rec && rec.t && Date.now() - rec.t < LOGIN_WINDOW_MS && rec.c >= LOGIN_MAX_FAILS) {
    const waitMin = Math.ceil((LOGIN_WINDOW_MS - (Date.now() - rec.t)) / 60000);
    return { blocked: true, waitMin, hasRecord: true };
  }
  return { blocked: false, hasRecord: Boolean(rec) };
}

export async function recordLoginFailure(ip, roleId) {
  const key = rlKey(ip, roleId);
  const rec = await fbGet(`${RL_PATH}/${key}`);
  const fresh = !rec || !rec.t || Date.now() - rec.t >= LOGIN_WINDOW_MS;
  await fbPut(`${RL_PATH}/${key}`, { c: fresh ? 1 : (rec.c || 0) + 1, t: fresh ? Date.now() : rec.t });
}

export async function clearLoginFailures(ip, roleId) {
  await fbPut(`${RL_PATH}/${rlKey(ip, roleId)}`, null);
}

export function checkPin(secure, roleId, pin) {
  const rec = secure.pins?.[roleId];
  if (!rec || rec.mode === 'locked') return { ok: false, reason: 'locked' };
  if (rec.mode === 'open') return { ok: true };
  return { ok: verifyPinHash(pin, rec), reason: 'wrong' };
}

// ---------------------------------------------------------------------------
// Token sesi
// ---------------------------------------------------------------------------

// Tag pendek dari nomor WhatsApp (HMAC, tidak bisa dibalik) — pemisah peserta bernama sama
export function waTag(wa) {
  return anonKey(`wa:${wa}`, 8);
}

export function issueToken({ roleId, name, version, wa = '' }) {
  const tag = roleId === 'peserta' && wa ? waTag(wa) : '';
  const payload = {
    r: roleId,
    n: name,
    mk: memberKeyOf(roleId, name, tag),
    ...(tag ? { w: tag, wa } : {}),
    v: version,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS
  };
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', sessionKey()).update(body).digest('base64url');
  return { token: `${body}.${sig}`, payload };
}

export function readToken(req) {
  const header = String(req.headers.authorization || '');
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', sessionKey()).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    if (!ROLE_IDS.includes(payload.r)) return null;
    return payload;
  } catch {
    return null;
  }
}

// Validasi token + cek versi PIN (sesi lama otomatis gugur saat PIN peran diganti)
export async function requireSession(req, res) {
  const payload = readToken(req);
  if (!payload) {
    send(res, 401, { error: msg(req, 'Sesi tidak valid atau kedaluwarsa. Silakan login ulang.', 'Your session is invalid or has expired. Please sign in again.') });
    return null;
  }
  const secure = await loadSecure();
  const currentVersion = Number(secure.versions?.[payload.r]) || 1;
  const mode = secure.pins?.[payload.r]?.mode;
  if (payload.v !== currentVersion || mode === 'locked') {
    send(res, 401, { error: msg(req, 'PIN peran telah diganti Koordinator. Silakan login ulang.', 'The Coordinator has changed the PIN for your role. Please sign in again.') });
    return null;
  }
  // Sesi peserta lama (sebelum ada nomor WhatsApp) diminta masuk ulang
  if (payload.r === 'peserta' && !payload.w) {
    send(res, 401, {
      error: msg(req, 'Panel peserta kini memakai nama + nomor WhatsApp agar peserta bernama sama tidak tertukar. Silakan masuk ulang.', 'The participant panel now uses name + WhatsApp number so participants with the same name are kept apart. Please sign in again.')
    });
    return null;
  }
  const revokedAt = Number(secure.revoked?.[payload.mk]) || 0;
  if (revokedAt && payload.iat <= revokedAt) {
    send(res, 401, { error: msg(req, 'Anda telah dikeluarkan dari daftar anggota oleh Koordinator.', 'The Coordinator has removed you from the member list.') });
    return null;
  }
  return { session: payload, secure };
}

// ---------------------------------------------------------------------------
// Sanitasi nilai sebelum disimpan
// ---------------------------------------------------------------------------

const MAX_DEPTH = 10;
const MAX_STRING = 20_000;
const URL_FIELD = /(url|href|link)$/i;

export function sanitizeValue(value, depth = 0, keyName = '') {
  if (depth > MAX_DEPTH) throw Object.assign(new Error('Struktur data terlalu dalam'), { status: 400, en: 'Data structure is too deep' });
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const s = value.slice(0, MAX_STRING);
    if (URL_FIELD.test(keyName) && s && !isSafeUrl(s)) return '';
    return s;
  }
  if (Array.isArray(value)) {
    if (value.length > 1000) throw Object.assign(new Error('Daftar terlalu panjang'), { status: 400, en: 'List is too long' });
    return value.map((v) => sanitizeValue(v, depth + 1, keyName));
  }
  if (typeof value === 'object') {
    const out = {};
    const entries = Object.entries(value);
    if (entries.length > 1500) throw Object.assign(new Error('Objek terlalu besar'), { status: 400, en: 'Object is too large' });
    for (const [k, v] of entries) {
      if (!isSafeKey(k)) continue;
      out[k] = sanitizeValue(v, depth + 1, k);
    }
    return out;
  }
  return null;
}

export function validateSection(path, value) {
  const type = SECTION_TYPES[path];
  if (type === 'array' && !Array.isArray(value)) throw Object.assign(new Error(`${path} harus berupa daftar`), { status: 400, en: `${path} must be a list` });
  if (type === 'object' && (typeof value !== 'object' || value === null || Array.isArray(value))) {
    throw Object.assign(new Error(`${path} harus berupa objek`), { status: 400, en: `${path} must be an object` });
  }
  const bytes = Buffer.byteLength(JSON.stringify(value));
  const max = SECTION_MAX_BYTES[path] || DEFAULT_SECTION_MAX_BYTES;
  if (bytes > max) throw Object.assign(new Error(`Data ${path} terlalu besar (${bytes} > ${max} byte)`), { status: 413, en: `${path} data is too large (${bytes} > ${max} bytes)` });
}

export function newId() {
  return `${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;
}

export {
  ROLE_IDS,
  ROLE_LABELS,
  SECTION_KEYS,
  canEditSection,
  canEditCustomMenuState,
  memberKeyOf,
  normWa,
  isValidWa,
  isSafeKey,
  isLimitedRole,
  canBusCheck,
  SECURE_PATH
};

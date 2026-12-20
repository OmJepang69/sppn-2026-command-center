// Data internal TIM yang bersifat pribadi — log aktivitas, daftar anggota (presence),
// dan log pendampingan pemuda — disimpan di node PRIVAT (Rules root .read=false).
// Klien tim membacanya lewat /api/team; publik hanya melihat penanda waktu meta/teamAt.
import {
  fbGet,
  fbPatch,
  fbPut,
  STATE_PATH,
  PRIVATE_PATH,
  SHEPHERD_PATH,
  ACTIVITY_PATH,
  PRESENCE_PATH,
  redactShepherdNote
} from './core.js';

export const ACTIVITY_KEEP = 80;
// Anggota terdaftar tetap tampil 30 hari sejak terakhir aktif (atau sampai dihapus Koordinator)
export const PRESENCE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

// Migrasi satu kali (aman dipanggil berulang): pindahkan activity, presence, dan
// shepherdingLogs dari node PUBLIK ke node PRIVAT, samarkan nama pemuda di log aktivitas.
let migrated = false;
export async function migrateTeamData() {
  if (migrated) return;
  const [marker, pubLogs, pubActivity, pubPresence] = await Promise.all([
    fbGet(`${PRIVATE_PATH}/meta/teamMigratedAt`),
    fbGet(`${STATE_PATH}/shepherdingLogs`),
    fbGet(`${STATE_PATH}/activity`),
    fbGet(`${STATE_PATH}/presence`)
  ]);
  if (marker && !pubLogs && !pubActivity && !pubPresence) {
    migrated = true;
    return;
  }
  const now = Date.now();
  const move = async (src, dest, map = (v) => v) => {
    if (!src || typeof src !== 'object') return;
    const existing = (await fbGet(dest, 'shallow=true')) || {};
    const patch = {};
    for (const [k, v] of Object.entries(src)) if (v && typeof v === 'object' && !existing[k]) patch[k] = map(v);
    if (Object.keys(patch).length) await fbPatch(dest, patch);
  };
  await move(pubLogs, SHEPHERD_PATH);
  await move(pubActivity, ACTIVITY_PATH, (a) => (typeof a.action === 'string' ? { ...a, action: redactShepherdNote(a.action).trim() } : a));
  await move(pubPresence, PRESENCE_PATH);
  // Samarkan juga log aktivitas privat yang sudah ada (mis. dari versi sebelumnya)
  const privActivity = (await fbGet(ACTIVITY_PATH)) || {};
  const redact = {};
  for (const [k, a] of Object.entries(privActivity)) {
    if (a && typeof a.action === 'string') {
      const clean = redactShepherdNote(a.action).trim();
      if (clean !== a.action) redact[`${k}/action`] = clean;
    }
  }
  if (Object.keys(redact).length) await fbPatch(ACTIVITY_PATH, redact);
  await fbPatch(STATE_PATH, { shepherdingLogs: null, activity: null, presence: null, 'meta/shepherdAt': null, 'meta/teamAt': now });
  await fbPut(`${PRIVATE_PATH}/meta/teamMigratedAt`, now);
  migrated = true;
}

// Rapikan: simpan 80 log aktivitas terbaru & hapus anggota yang tidak aktif > 30 hari
export async function pruneTeamData() {
  const [actKeys, presence] = await Promise.all([fbGet(ACTIVITY_PATH, 'shallow=true'), fbGet(PRESENCE_PATH)]);
  const list = Object.keys(actKeys || {}).sort();
  const patch = {};
  if (list.length > ACTIVITY_KEEP) for (const k of list.slice(0, list.length - ACTIVITY_KEEP)) patch[`activity/${k}`] = null;
  for (const [k, v] of Object.entries(presence || {})) {
    if (!v || !v.lastSeen || Date.now() - v.lastSeen > PRESENCE_TTL_MS) patch[`presence/${k}`] = null;
  }
  if (Object.keys(patch).length) await fbPatch(PRIVATE_PATH, patch);
}

export async function readTeamData() {
  const [logs, activity, presence] = await Promise.all([fbGet(SHEPHERD_PATH), fbGet(ACTIVITY_PATH), fbGet(PRESENCE_PATH)]);
  const byAt = (a, b) => (b.at || 0) - (a.at || 0);
  return {
    logs: Object.values(logs || {}).filter((x) => x && x.id).sort(byAt),
    activity: Object.values(activity || {})
      .filter((x) => x && x.id)
      .sort(byAt)
      .slice(0, ACTIVITY_KEEP),
    presence: presence && typeof presence === 'object' ? presence : {}
  };
}

// Catat kehadiran sendiri. Mengembalikan true bila status keanggotaan berubah
// (anggota baru / kembali online / keluar) agar penanda publik diperbarui.
export async function writePresence(session, offline = false) {
  const prev = await fbGet(`${PRESENCE_PATH}/${session.mk}`);
  const now = Date.now();
  await fbPut(`${PRESENCE_PATH}/${session.mk}`, { name: session.n, roleId: session.r, lastSeen: now, ...(offline ? { offline: true } : {}) });
  return !prev || Boolean(prev.offline) !== offline || now - (prev.lastSeen || 0) > 5 * 60_000;
}

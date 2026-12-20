// Migrasi satu kali: Log Pendampingan Pemuda dari node PUBLIK → node PRIVAT,
// lalu samarkan nama pemuda pada log aktivitas lama. Aman dipanggil berulang.
import { fbGet, fbPatch, fbPut, STATE_PATH, PRIVATE_PATH, SHEPHERD_PATH, redactShepherdNote } from './core.js';

let migrated = false;
export async function migratePublicLogs() {
  if (migrated) return;
  const marker = await fbGet(`${PRIVATE_PATH}/meta/shepherdMigratedAt`);
  const pub = await fbGet(`${STATE_PATH}/shepherdingLogs`);
  if (marker && !pub) {
    migrated = true;
    return;
  }
  const now = Date.now();
  if (pub && typeof pub === 'object') {
    const existing = (await fbGet(SHEPHERD_PATH, 'shallow=true')) || {};
    const move = {};
    for (const [k, v] of Object.entries(pub)) if (v && v.id && !existing[k]) move[k] = v;
    if (Object.keys(move).length) await fbPatch(SHEPHERD_PATH, move);
  }
  const statePatch = { shepherdingLogs: null, 'meta/shepherdAt': now };
  const activity = (await fbGet(`${STATE_PATH}/activity`)) || {};
  for (const [k, a] of Object.entries(activity)) {
    if (a && typeof a.action === 'string') {
      const clean = redactShepherdNote(a.action).trim();
      if (clean !== a.action) statePatch[`activity/${k}/action`] = clean;
    }
  }
  await fbPatch(STATE_PATH, statePatch);
  await fbPut(`${PRIVATE_PATH}/meta/shepherdMigratedAt`, now);
  migrated = true;
}

import { prayerChecked } from '../../shared/forms.js';

// Kalkulasi progres & ringkasan (murni, mudah diuji)
export function computeMetrics(shared, personal) {
  const allPacking = [...shared.packing, ...(personal.personalPacking || [])];
  const packedCount = allPacking.filter((i) => personal.packed[i.id]).length;
  const packingPct = allPacking.length ? Math.round((packedCount / allPacking.length) * 100) : 0;

  const doneSched = shared.schedule.filter((s) => personal.scheduleStatus[s.id] === 'done').length;
  const schedulePct = shared.schedule.length ? Math.round((doneSched / shared.schedule.length) * 100) : 0;

  const m = shared.ministry;
  const minDone =
    m.coordinator.tasks.filter((t) => t.done).length +
    m.musicChoir.tasks.filter((t) => t.done).length +
    m.camera.tasks.filter((t) => t.done).length +
    m.fttCorner.filter((c) => c.status === 'ready').length +
    m.musicChoir.songs.filter((s) => s.status === 'hafal').length +
    m.testimonies.filter((t) => t.status === 'ready').length +
    m.gt.members.filter((x) => x.ready).length;
  const minTotal =
    m.coordinator.tasks.length +
    m.musicChoir.tasks.length +
    m.camera.tasks.length +
    m.fttCorner.length +
    m.musicChoir.songs.length +
    m.testimonies.length +
    m.gt.members.length;
  const ministryPct = minTotal ? Math.round((minDone / minTotal) * 100) : 0;

  const pr = shared.prayer || { days: [], items: [] };
  let prayerChecks = 0;
  for (const d of pr.days) for (const it of pr.items) if (prayerChecked(personal, d.id, it.id)) prayerChecks += 1;
  const prayerSlots = pr.days.length * pr.items.length;
  const prayerPct = prayerSlots ? Math.round((prayerChecks / prayerSlots) * 100) : 0;
  const overallReadiness = Math.round((packingPct + ministryPct + (personal.prohibitedVerified ? 100 : 0)) / 3);

  const nextAgenda =
    shared.schedule.find((s) => personal.scheduleStatus[s.id] === 'active') ||
    shared.schedule.find((s) => !personal.scheduleStatus[s.id] || personal.scheduleStatus[s.id] === 'todo') ||
    shared.schedule[shared.schedule.length - 1] ||
    null;

  return {
    packedCount,
    totalPack: allPacking.length,
    packingPct,
    doneSched,
    totalSched: shared.schedule.length,
    schedulePct,
    minDone,
    minTotal,
    ministryPct,
    prayerChecks,
    prayerPct,
    overallReadiness,
    nextAgenda
  };
}

export function buildWhatsappReport(shared, metrics) {
  const m = shared.ministry;
  const cornerLines = m.fttCorner
    .map((c) => `  - ${c.item}: ${c.status === 'ready' ? '✅ Siap' : c.status === 'review' ? '🔍 Review' : c.status === 'draft' ? '📝 Proses' : '⏳ Belum'}${c.note ? ` (${c.note})` : ''}`)
    .join('\n');
  const songLines = m.musicChoir.songs.map((s) => `  - ${s.title}: ${s.status === 'hafal' ? '✅ Hafal' : s.status === 'proses' ? '🎵 Menghafal' : '⏳ Belum'}`).join('\n');
  const testLines = m.testimonies.map((t) => `  - ${t.gender}: ${t.name || '(belum diisi)'} [${t.status === 'ready' ? 'Siap' : 'Persiapan'}]`).join('\n');
  const gtReady = m.gt.members.filter((x) => x.ready).length;
  return `*LAPORAN PROGRES PELAYANAN FTTI — ${shared.event.appName}*
Tema: _${shared.event.title}_
Progres Keseluruhan FTTI: *${metrics.ministryPct}%* (${metrics.minDone}/${metrics.minTotal})

1. *Koordinator:* ${m.coordinator.pic} (${m.coordinator.tasks.filter((t) => t.done).length}/${m.coordinator.tasks.length} tugas)
2. *Musik & Choir:* ${m.musicChoir.pics} (Koord: ${m.musicChoir.coordination})
${songLines}
3. *Tim GT:* ${m.gt.leader} + ${gtReady}/${m.gt.members.length} Sdra/i siap (Koord: ${m.gt.coordination})
4. *FTT Corner:*
${cornerLines}
5. *Kamera:* ${m.camera.pics} (${m.camera.tasks.filter((t) => t.done).length}/${m.camera.tasks.length} siap)
6. *Kesaksian:*
${testLines}

_Beban doa: Sepanjang hari di Bandung tetap dipimpin oleh Roh & Iblis tidak mendapat tumpuan._ 🙏`;
}

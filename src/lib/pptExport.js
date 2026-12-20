// Membuat file HTML presentasi kidung offline (dibuka di laptop proyektor tanpa internet).
// KEAMANAN: semua teks dirender lewat textContent (bukan innerHTML) & JSON di-escape,
// sehingga lirik/judul berisi <script> tidak dapat dieksekusi.
import { L, tr, getLang } from './i18n.js';

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function buildStandalonePptHtml(hymnList, eventTitle = 'SPPN 2026') {
  const slides = [];
  hymnList.forEach((h) => {
    slides.push({ type: 'cover', code: h.code, title: tr(h.title), keySig: h.keySig, note: tr(h.note || '') });
    (h.slides || []).forEach((s) => {
      slides.push({ type: 'lyric', code: h.code, title: tr(h.title), keySig: h.keySig, label: tr(s.label), text: tr(s.text) });
    });
  });

  const safeJson = JSON.stringify(slides)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  return `<!DOCTYPE html>
<html lang="${getLang()}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'" />
<title>${escapeHtml(L('PPT Kidung', 'Hymn Slides'))} — ${escapeHtml(eventTitle)}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: #0B172A; color: #fff; height: 100vh; display: flex; flex-direction: column; overflow: hidden; user-select: none; }
  .stage { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 5vw; text-align: center; background: radial-gradient(circle at top right, #1e3a5f, #0b172a 70%); }
  .badge { display: inline-block; padding: 8px 18px; border-radius: 999px; background: rgba(251,191,36,.18); border: 1px solid rgba(251,191,36,.45); color: #fcd34d; font-weight: 700; font-size: clamp(14px,1.6vw,22px); letter-spacing: .06em; margin-bottom: 24px; }
  .title { font-size: clamp(28px,4.5vw,64px); font-weight: 900; line-height: 1.15; max-width: 1100px; }
  .sub { margin-top: 18px; font-size: clamp(16px,2vw,28px); color: #cbd5e1; }
  .lyric { white-space: pre-line; font-size: clamp(24px,3.6vw,52px); font-weight: 700; line-height: 1.48; max-width: 1180px; text-shadow: 0 2px 14px rgba(0,0,0,.45); }
  .bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 24px; background: rgba(0,0,0,.45); font-size: 14px; color: #cbd5e1; }
  .btns button { background: rgba(255,255,255,.14); color: #fff; border: none; padding: 10px 18px; border-radius: 10px; cursor: pointer; font-weight: 700; margin-left: 8px; font-size: 15px; }
  .btns button:hover { background: rgba(255,255,255,.28); }
</style>
</head>
<body>
  <div class="stage" id="stage"></div>
  <div class="bar">
    <div id="meta"></div>
    <div class="btns">
      <button id="prev">&larr; ${escapeHtml(L('Sebelumnya', 'Previous'))}</button>
      <button id="next">${escapeHtml(L('Berikutnya', 'Next'))} &rarr;</button>
      <button id="fs">${escapeHtml(L('Layar Penuh', 'Full Screen'))}</button>
    </div>
  </div>
  <script>
    var slides = ${safeJson};
    var i = 0;
    function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls; e.textContent = text; return e; }
    function render() {
      var s = slides[i];
      var st = document.getElementById('stage');
      st.textContent = '';
      if (!s) return;
      if (s.type === 'cover') {
        st.appendChild(el('div', 'badge', s.code + ' \\u2022 ' + s.keySig));
        st.appendChild(el('div', 'title', s.title));
        st.appendChild(el('div', 'sub', s.note));
      } else {
        st.appendChild(el('div', 'badge', s.code + ' \\u2014 ' + s.title + ' \\u2022 ' + s.label));
        st.appendChild(el('div', 'lyric', s.text));
      }
      document.getElementById('meta').textContent = 'Slide ' + (i + 1) + ' / ' + slides.length + ' \\u2022 ' + ${JSON.stringify(L('Panah \u2190 \u2192 atau Spasi', 'Arrows \u2190 \u2192 or Space'))};
    }
    function next() { if (i < slides.length - 1) { i++; render(); } }
    function prev() { if (i > 0) { i--; render(); } }
    document.getElementById('next').onclick = next;
    document.getElementById('prev').onclick = prev;
    document.getElementById('fs').onclick = function () { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); };
    window.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    });
    var sx = null;
    document.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; });
    document.addEventListener('touchend', function (e) { if (sx === null) return; var d = sx - e.changedTouches[0].clientX; if (d > 45) next(); else if (d < -45) prev(); sx = null; });
    render();
  </script>
</body>
</html>`;
}

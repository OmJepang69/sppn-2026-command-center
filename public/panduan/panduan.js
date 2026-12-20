// Panduan SPPN 2026 — label kolom tabel di layar kecil & perbesar gambar (berkas terpisah karena CSP).
(() => {
  for (const c of document.querySelectorAll('.stack td')) {
    let i = 0;
    let p = c;
    while ((p = p.previousElementSibling)) i += p.colSpan;
    c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || '';
  }
  const d = document.getElementById('zoom');
  const zi = document.getElementById('zi');
  if (!d || !zi) return;
  document.querySelectorAll('.ph img, .br img').forEach((im) => {
    im.tabIndex = 0;
    const open = () => {
      zi.src = im.src;
      zi.alt = im.alt;
      if (d.showModal) d.showModal();
    };
    im.addEventListener('click', open);
    im.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') open();
    });
  });
  document.getElementById('zx').addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  });
})();

/* Service worker SPPN 2026 — mode offline.
 * Dibangun otomatis oleh vite.config.js (daftar file & versi disuntikkan saat build).
 *  - Cangkang aplikasi (HTML/JS/CSS/ikon) & handout PDF disimpan agar bisa dibuka tanpa sinyal.
 *  - /api/* dan database TIDAK pernah di-cache (data pribadi & sesi tetap lewat jaringan).
 *  - Versi baru menunggu sampai pengguna menekan "Muat ulang" (tidak memotong pekerjaan).
 */
const VERSION = '__SW_VERSION__';
const PRECACHE = __SW_PRECACHE__;
const OPTIONAL = __SW_OPTIONAL__;
const SHELL = `sppn-shell-${VERSION}`;
const ASSETS = 'sppn-assets';
const MATERI = 'sppn-materi';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL);
      await shell.addAll(['/', ...PRECACHE.filter((u) => !u.startsWith('/assets/'))]);
      const assets = await caches.open(ASSETS);
      const have = new Set((await assets.keys()).map((r) => new URL(r.url).pathname));
      await assets.addAll(PRECACHE.filter((u) => u.startsWith('/assets/') && !have.has(u)));
      // File besar (handout PDF) — gagal tidak membatalkan pemasangan
      const materi = await caches.open(MATERI);
      await Promise.allSettled(OPTIONAL.map(async (u) => ((await materi.match(u)) ? null : materi.add(u))));
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('sppn-shell-') && key !== SHELL) await caches.delete(key);
      }
      // Buang aset versi lama yang tidak dipakai lagi
      const keep = new Set(PRECACHE);
      const assets = await caches.open(ASSETS);
      for (const req of await assets.keys()) if (!keep.has(new URL(req.url).pathname)) await assets.delete(req);
      await self.clients.claim();
    })()
  );
});

async function networkFirstPage(request) {
  const shell = await caches.open(SHELL);
  // Halaman panduan (/panduan) disimpan terpisah agar tidak menimpa cangkang aplikasi.
  const path = new URL(request.url).pathname;
  const key = path.startsWith('/panduan/en') ? '/panduan/en/' : path.startsWith('/panduan') ? '/panduan/' : '/';
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(request, { signal: ctrl.signal });
    clearTimeout(t);
    if (res.ok && (res.headers.get('content-type') || '').includes('text/html')) shell.put(key, res.clone());
    return res;
  } catch {
    return (await shell.match(key)) || (await shell.match('/')) || Response.error();
  }
}

async function cacheFirst(cacheName, request) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(cacheName, request) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request, { ignoreSearch: true });
  const update = fetch(request)
    .then((res) => {
      if (res.ok && res.status === 200) cache.put(request, res.clone());
      return res;
    })
    .catch(() => null);
  return hit || (await update) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // database & layanan luar: langsung ke jaringan
  if (url.pathname.startsWith('/api/') || url.pathname === '/sw.js') return;
  if (req.headers.has('range')) return; // biarkan pemutar PDF meminta sebagian file langsung
  if (url.pathname.startsWith('/materi/')) return event.respondWith(staleWhileRevalidate(MATERI, req));
  if (url.pathname.startsWith('/assets/')) return event.respondWith(cacheFirst(ASSETS, req));
  if (req.mode === 'navigate') return event.respondWith(networkFirstPage(req));
  // hanya berkas statis (ikon, manifest, gambar); aliran data / JSON dinamis tidak disentuh
  if ((req.headers.get('accept') || '').includes('text/event-stream')) return;
  if (!/\.(png|svg|ico|webmanifest|woff2?|jpe?g|webp)$/i.test(url.pathname)) return;
  return event.respondWith(staleWhileRevalidate(SHELL, req));
});

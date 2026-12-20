import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Membangun service worker (mode offline) dari pwa/sw.js dengan daftar file hasil build.
function serviceWorker() {
  let outDir = 'dist';
  return {
    name: 'sppn-service-worker',
    apply: 'build',
    configResolved(cfg) {
      outDir = path.resolve(cfg.root, cfg.build.outDir);
    },
    closeBundle() {
      const files = [];
      const walk = (dir) => {
        for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, f.name);
          if (f.isDirectory()) walk(full);
          else files.push('/' + path.relative(outDir, full).split(path.sep).join('/'));
        }
      };
      walk(outDir);
      // Modul khusus Koordinator (Pesan & Berkas, pdf-lib, fflate) tidak di-precache ke semua HP peserta
      const coordOnly = /^\/assets\/(RedaksiView|vendor-pdflib|vendor-fflate)-/;
      const precache = files
        .filter((f) => /^\/assets\/.+\.(js|css|svg|png|woff2?)$/.test(f) || /^\/(manifest\.webmanifest|icons\/.+\.png)$/.test(f))
        .filter((f) => !coordOnly.test(f))
        .sort();
      const optional = files.filter((f) => f.startsWith('/materi/') && f.endsWith('.pdf')).sort();
      const hash = crypto.createHash('sha256');
      for (const f of [...precache, '/index.html']) hash.update(f).update(fs.readFileSync(path.join(outDir, f)));
      const version = hash.digest('hex').slice(0, 12);
      const src = fs
        .readFileSync(path.resolve('pwa/sw.js'), 'utf8')
        .replace('__SW_VERSION__', version)
        .replace('__SW_PRECACHE__', JSON.stringify(precache))
        .replace('__SW_OPTIONAL__', JSON.stringify(optional));
      fs.writeFileSync(path.join(outDir, 'sw.js'), src);
    }
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // helper CommonJS dipakai bundel utama — jangan sampai ikut ke chunk pdf-lib
          if (id.includes('commonjsHelpers')) return 'cjs-helpers';
          if (/node_modules[\\/](pdf-lib|@pdf-lib|pako|tslib)[\\/]/.test(id)) return 'vendor-pdflib';
          if (/node_modules[\\/]fflate[\\/]/.test(id)) return 'vendor-fflate';
          return undefined;
        }
      }
    }
  }
});

// Mode offline (PWA): daftar service worker, tawaran "pasang aplikasi", & pembaruan versi.
import { useEffect, useState } from 'react';

let waitingWorker = null;
let installEvent = null;
let applying = false;

export function registerServiceWorker() {
  if (typeof window === 'undefined') return;
  // Tangkap tawaran pemasangan (Android/Chrome) sedini mungkin
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent = e;
    window.dispatchEvent(new Event('sppn:installable'));
  });
  window.addEventListener('appinstalled', () => {
    installEvent = null;
    window.dispatchEvent(new Event('sppn:installable'));
  });
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  const notify = (w) => {
    waitingWorker = w;
    window.dispatchEvent(new Event('sppn:update'));
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (applying) window.location.reload();
  });
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      if (reg.waiting && navigator.serviceWorker.controller) notify(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) notify(w);
        });
      });
      const check = () => reg.update().catch(() => {});
      setInterval(check, 30 * 60_000);
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && navigator.onLine && check());
    } catch {
      /* tanpa service worker aplikasi tetap berjalan normal (online) */
    }
  });
}

export function applyUpdate() {
  if (!waitingWorker) return window.location.reload();
  applying = true;
  waitingWorker.postMessage('SKIP_WAITING');
  setTimeout(() => window.location.reload(), 3000);
}

export function useUpdateAvailable() {
  const [ready, setReady] = useState(Boolean(waitingWorker));
  useEffect(() => {
    const on = () => setReady(true);
    window.addEventListener('sppn:update', on);
    return () => window.removeEventListener('sppn:update', on);
  }, []);
  return ready;
}

const isStandalone = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true);
const isIos = () => typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);

export function useInstall() {
  const [canPrompt, setCanPrompt] = useState(Boolean(installEvent));
  useEffect(() => {
    const on = () => setCanPrompt(Boolean(installEvent));
    window.addEventListener('sppn:installable', on);
    return () => window.removeEventListener('sppn:installable', on);
  }, []);
  return {
    standalone: isStandalone(),
    ios: isIos(),
    canPrompt,
    install: async () => {
      if (!installEvent) return false;
      installEvent.prompt();
      const choice = await installEvent.userChoice.catch(() => null);
      installEvent = null;
      setCanPrompt(false);
      return choice?.outcome === 'accepted';
    }
  };
}

// Installing and offline play, for the normal web build only. The one-file build and framed pages never touch this.
declare const __SINGLE__: boolean;

const framed = () => { try { return window.top !== window.self; } catch { return true; } };

export function startOffline(): void {
  if (__SINGLE__ || !import.meta.env.PROD || framed() || !/^https?:$/.test(location.protocol)) return;
  const link = (rel: string, href: string) => { const l = document.createElement('link'); l.rel = rel; l.href = href; document.head.append(l); };
  link('manifest', './manifest.webmanifest');
  link('apple-touch-icon', './icons/icon-180.png');
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then((reg) => {
    // Hand the worker everything this visit loaded before it was in charge, so the next visit works offline.
    const urls = performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin));
    reg.active?.postMessage({ type: 'keep', urls: [location.href.split(/[?#]/)[0], ...new Set(urls)] });
  }).catch(() => { /* offline play is a bonus, never an error */ });
}

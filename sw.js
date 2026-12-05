/* 記帳幫手 service worker：有網路時永遠先抓最新版（不會卡舊畫面），沒網路才用存起來的版本。 */
const V = 'casevora-pwa-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const put = (r, res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)).catch(() => {}); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    const net = fetch(r, { cache: 'no-cache' }).then(res => put(r, res));
    const fallback = () => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : undefined));
    if (r.mode === 'navigate') { /* 網路太慢（超過 4 秒）就先用存起來的 */
      e.respondWith(Promise.race([net.catch(fallback), new Promise(ok => setTimeout(() => ok(fallback()), 4000))]).then(res => res || net));
    } else { e.respondWith(net.catch(fallback)); }
    return;
  }
  if (/(^|\.)cdnjs\.cloudflare\.com$|(^|\.)fonts\.googleapis\.com$|(^|\.)fonts\.gstatic\.com$/.test(u.host)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => put(r, res))));
  }
});

// 更新網頁後，把版本號 +1，使用者下次開啟就會換成新版
const VER = 'ledger-v23';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './favicon-64.png', './favicon.ico', './icons/shelf.png', './icons/expense.png', './icons/shopping.png', './icons/settings.png', './icons/friends.png', './icons/account.png', './icons/piggy.png', './images/chase/dog.webp', './images/chase/cat.webp', './images/chase/girl.webp', './images/chase/money.webp', './images/chase/coin.webp', './images/chase/star0.webp', './images/chase/star1.webp', './images/chase/star3.webp', './images/chase/star4.webp', './images/chase/petal0.webp', './images/chase/petal3.webp', './images/chase/petal4.webp', './images/chase/bg-left.webp', './images/chase/bg-right.webp', './images/chase/grove.webp', './images/chase/trail1.webp', './images/chase/trail2.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname.endsWith('supabase.co') || u.hostname.endsWith('supabase.in') || u.hostname === 'open.er-api.com') return;   // 資料與匯率一律走網路，不快取
  if (r.mode === 'navigate') {                                   // 頁面：優先連網取得最新版，離線時用快取
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(VER).then(c => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {   // 靜態資源（含 CDN 套件與字型）：快取優先
    if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(VER).then(c => c.put(r, cp)); }
    return res;
  })));
});

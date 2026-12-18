// 내용을 고치면 아래 이름의 숫자를 올려 주세요.
const C = 'jjikgi-12';
const F = ['./','./index.html','./app.css','./install.css','./data-zones.js','./data-guide.js','./data-manual.js','./data-book.js','./data-risk.js','./data-flow.js','./data-cmap.js','./app.js','./install.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('jjikgi-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
// 인터넷이 되면 새 내용을, 안 되면 저장해 둔 내용을 보여 준다
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; })
    .catch(async () => (await caches.match(e.request, {ignoreSearch: true})) || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});

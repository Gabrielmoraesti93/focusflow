/* FocusFlow — service worker: cache offline (cache-first).
   Ao mudar qualquer arquivo, aumente a versão em V para o app atualizar. */
const V='focusflow-v1';
const ARQ=['./','index.html','css/style.css','css/regulation.css','js/app.js','js/regulation.js','manifest.json','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});

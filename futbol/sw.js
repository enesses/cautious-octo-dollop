// Çevrimdışı oynama. Dosya değişince sürümü artır.
const C='saha-krali-v1', F=['./','index.html','css/style.css','js/data.js','js/art.js','js/world.js','js/pitch.js','js/match.js','js/ui.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('saha-krali-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return; e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{ if(n.ok&&/fonts\.g/.test(e.request.url)){const k=n.clone();caches.open(C).then(c=>c.put(e.request,k));} return n; }))); });

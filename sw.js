/* Restart: rende l'app installabile e la fa aprire anche senza rete */
const C='restart-v1',F=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-180.png','valentina.jpg','daniele.jpg','bruciagrassi/','bruciagrassi/lettore/leggi.js','bruciagrassi/font/Outfit-Bold.woff2','bruciagrassi/font/Outfit-ExtraBold.woff2','bruciagrassi/font/DMSans-Regular.woff2','bruciagrassi/font/DMSans-Bold.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* prima la rete (così le modifiche arrivano subito), se manca la copia salvata */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request)))});

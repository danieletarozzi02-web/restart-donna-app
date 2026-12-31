/* la vecchia app teneva una copia di sé nel telefono: qui si toglie quella copia, così si apre sempre la versione nuova. I dati della persona non si toccano */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('restart-'))await caches.delete(k);await self.registration.unregister();for(const c of await self.clients.matchAll({type:'window'}))try{await c.navigate(c.url)}catch(x){}})()));

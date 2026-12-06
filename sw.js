/* Legends Placar — service worker
   Rede primeiro (sempre a versão mais nova quando há internet);
   sem internet, abre a última versão guardada. Os dados do placar ficam no navegador, não aqui. */
const CACHE='legends-placar-v1';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).catch(()=>{}))); self.skipWaiting(); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==location.origin) return;
  const nav=r.mode==='navigate';
  e.respondWith(fetch(r).then(res=>{
    if(res&&res.ok){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(nav?'./':r,cp)); }
    return res;
  }).catch(()=>caches.match(nav?'./':r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html')||Response.error())));
});

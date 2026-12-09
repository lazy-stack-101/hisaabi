const C='hisaabi-v26';
const FILES=['./','index.html','manifest.webmanifest','cat-192.png','icon-v2-192.png','icon-v2-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  const net=fetch(e.request).then(r=>{if(r&&r.ok&&same){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r});
  if(!same){e.respondWith(net.catch(()=>caches.match(e.request).then(m=>m||Response.error())));return}
  const saved=()=>caches.match(e.request).then(m=>m||caches.match('./'));
  /* same-origin: wait up to 2.5s for the network, then fall back to the saved copy (it still refreshes in the background) */
  e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r)}};
    const t=setTimeout(()=>saved().then(fin),2500);
    net.then(r=>{clearTimeout(t);fin(r)},()=>{clearTimeout(t);saved().then(r=>{if(r)fin(r);else{done=true;res(Response.error())}})});
    net.catch(()=>{});
  }));
});

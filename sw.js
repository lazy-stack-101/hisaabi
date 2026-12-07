const C='hisaabi-v20';
const FILES=['./','index.html','manifest.webmanifest','cat-192.png','icon-v2-192.png','icon-v2-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  const net=fetch(e.request).then(r=>{if(r&&r.ok&&same){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r});
  const saved=()=>caches.match(e.request).then(m=>m||(same?caches.match('./'):undefined));
  /* same-origin: wait at most 2.5s for the network, then use the saved copy (it still updates in the background) */
  const quick=same?new Promise(res=>setTimeout(()=>saved().then(res),2500)):null;
  e.respondWith((same?Promise.race([net.catch(()=>saved()),quick.then(m=>m||net)]):net.catch(()=>saved())).then(r=>r||net));
});

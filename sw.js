// Guarda la app en el teléfono. Con internet busca la versión nueva; sin internet usa la guardada
const C='concaneros-7328796206',F=['./','index.html','app.css','app.js','manifest.webmanifest','icono.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('concaneros-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await c.match('./'):undefined);
  const net=fetch(e.request).then(r=>{if(r.ok&&!r.redirected)c.put(e.request,r.clone());return r});
  if(!old)return net;
  net.catch(()=>{});
  return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(y=>setTimeout(()=>y(old),2500))]);
 })());
});

const CACHE='dulcifont-v1.2';
const FILES=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png'];
const FONTS=["https://fonts.gstatic.com/s/poppins/v24/pxiEyp8kv8JHgFVrJJfecnFHGPc.woff2", "https://fonts.gstatic.com/s/poppins/v24/pxiByp8kv8JHgFVrLEj6Z1xlFd2JQEk.woff2"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(FILES);
  await Promise.allSettled(FONTS.map(url=>cache.add(new Request(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'}))));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('dulcifont-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request, url=new URL(request.url);
  if(request.method!=='GET')return;
  if(FONTS.includes(request.url)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      const hit=await cache.match(request); if(hit)return hit;
      const response=await fetch(request); if(response.ok)await cache.put(request,response.clone()); return response;
    })());return;
  }
  if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).catch(async()=> (await caches.open(CACHE)).match('./index.html')));return;
  }
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(request))||fetch(request);})());
});

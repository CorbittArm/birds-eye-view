/* Upland habitat mapper service worker: answers from the network when there is signal and from its cache when
   there isn't. Kept: the page, places.json, USGS map tiles and the data answers the page fetches with GET.
   Never kept: Esri tiles, whose terms don't allow storing them for use offline. */
const C='uhm-v2',NO_STORE=/(^|\.)arcgisonline\.com$/;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(['./','./upland-habitat-mapper.html','./places.json','./manifest.webmanifest'].map(u=>c.add(u).catch(()=>{})))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||NO_STORE.test(new URL(r.url).hostname))return;
  e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{});}return res;})
    .catch(()=>caches.match(r,{ignoreVary:true}).then(m=>m||(r.mode==='navigate'?caches.match('./upland-habitat-mapper.html'):Response.error()))));});

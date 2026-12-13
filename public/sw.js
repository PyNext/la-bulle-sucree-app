const key='bulle-offline-v1';
self.addEventListener('install', e=>e.waitUntil(caches.open(key).then(c=>c.add('/offline.html'))));
self.addEventListener('activate', e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bulle-offline-')&&k!==key).map(k=>caches.delete(k))))));
self.addEventListener('fetch', e=>{
 const u=new URL(e.request.url);
 if(u.origin!==self.location.origin||e.request.method!=='GET'||e.request.mode!=='navigate'||u.pathname!=='/')return;
 e.respondWith(fetch(e.request).catch(()=>caches.match('/offline.html')));
});

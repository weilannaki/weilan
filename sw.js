'use strict';
// Only cache an invitation screen. Never fall back to a pre-authorization build.
const prefix='baifang-static-',version=prefix+'entry-1';
const allowed=new Set(['./','index.html'].map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==version)await caches.delete(id);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!allowed.has(req.url))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version).catch(()=>null);
    try{
      const res=await fetch(req,{cache:'no-store'});
      if(res.ok&&!res.redirected&&(await res.clone().text()).includes('<meta name="baifang-entry" content="1">')){
        try{await cache?.put(req,res.clone());}catch{}
        return res;
      }
    }catch{}
    return (await cache?.match(req))||new Response('请联网后重新打开工作台。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
  })());
});

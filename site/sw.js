'use strict';
// 只为同源工作台程序提供断网回退。不拦截外部企业查询、项目正文或下载。
const prefix='baifang-static-';
const version=prefix+'trip-diary-continuous-pdf-3';
const files=['./','index.html'];
const allowed=new Set(files.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    await cache.addAll([...allowed].map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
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
    const cache=await caches.open(version);
    try{
      const response=await fetch(req,{cache:'no-cache'});
      if(response.ok&&!response.redirected){
        try{await cache.put(req,response.clone());}catch{}
        return response;
      }
      return await cache.match(req)||response;
    }catch{
      return await cache.match(req)||Response.error();
    }
  })());
});

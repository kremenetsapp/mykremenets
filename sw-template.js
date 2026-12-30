const cacheName='km-public-REV',assets=ASSETS
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload',credentials:'omit'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('km-public-')&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==self.location.origin||e.request.headers.has('authorization'))return
 const key=url.pathname==='/index.html'?'/':url.pathname
 if(!assets.includes(key))return
 e.respondWith((async()=>{
 const cache=await caches.open(cacheName)
 const cached=await cache.match(key)
 if(cached)return cached
 const res=await fetch(key,{cache:'reload',credentials:'omit'})
 if(res.ok)await cache.put(key,res.clone())
 return res
 })())
})

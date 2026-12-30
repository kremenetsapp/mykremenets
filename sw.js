const cacheName='km-public-dc259f6cea5db2',assets=["/", "/routes/", "/routes/13a-1/", "/routes/13a-3/", "/routes/13a-4/", "/routes/13b-1/", "/routes/13b-2/", "/routes/13b-3/", "/routes/13b-4/", "/routes/2-1/", "/routes/2-2/", "/routes/2-3/", "/08266db7a750ae.svg", "/180.png", "/192.png", "/1edcfd00add24a.woff2", "/512.png", "/59fbf88d488a38.webp", "/7607354f1c7c3a.woff2", "/7dd6f591371eaa.svg", "/8d7bf67a1f7566.webp", "/9144e8ed9c4da5.webp", "/app.css", "/app.js", "/auth.js", "/e0ed4728f1e783.webp", "/legal.html", "/licenses.html", "/manifest.webmanifest", "/sat.jpg", "/timetable.js"]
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

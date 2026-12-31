const V="c9c930d7",F=["./","ikon.svg","manifest.webmanifest","motor/stockfish-19-lite-single.js","motor/stockfish-19-lite-single.wasm","app.css?v=c9c930d7","adat.js?v=c9c930d7","chess.js?v=c9c930d7","elemzes.js?v=c9c930d7","app.js?v=c9c930d7"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;e.respondWith(e.request.mode=="navigate"?fetch(e.request).catch(()=>caches.match("./")):caches.match(e.request).then(r=>r||fetch(e.request)))});

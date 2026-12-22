const C='journey-v1'
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);const html=await(await fetch('./',{cache:'reload'})).text();
await c.addAll(['./','./manifest.webmanifest',...[...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map(m=>m[1])]);self.skipWaiting()})()))
self.addEventListener('activate',e=>e.waitUntil(clients.claim()))
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(location.origin))return
e.respondWith((async()=>{const c=await caches.open(C);const hit=await c.match(r.mode==='navigate'?'./':r)
if(hit&&r.mode!=='navigate')return hit
try{const n=await fetch(r);if(n.ok)c.put(r.mode==='navigate'?'./':r,n.clone());return n}catch{return hit??Response.error()}})())})

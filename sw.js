// 앱 파일은 연결되면 새것을, 끊기면 저장해 둔 것을 써요. 파일 목록을 바꾸면 V도 올려요.
const V='tobeol-app-1',MAP='tobeol-map-1';
const FILES=['./','app.css','app.js','seed.js','lib/leaflet.js','lib/leaflet.css','manifest.webmanifest','icon-180.png','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^tobeol-/.test(n)&&![V,MAP].includes(n)).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const keep=async(name,req,max)=>{const c=await caches.open(name),hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok){await c.put(req,r.clone());if(max){const k=await c.keys();if(k.length>max)await Promise.all(k.slice(0,k.length-max).map(x=>c.delete(x)))}}return r};
const fresh=async req=>{const c=await caches.open(V),t=new AbortController,id=setTimeout(()=>t.abort(),4000);
 try{const r=await fetch(req.url,{signal:t.signal,cache:'no-cache'});if(r.ok)await c.put(req.mode=='navigate'?'./':req,r.clone());return r}
 catch(e){const h=await c.match(req.mode=='navigate'?'./':req);if(h)return h;throw e}finally{clearTimeout(id)}};
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;const u=new URL(e.request.url);
 if(u.origin==location.origin)e.respondWith(fresh(e.request));
 else if(u.hostname=='tile.openstreetmap.org')e.respondWith(keep(MAP,e.request,400))});

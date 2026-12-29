const C='dd-27',CORE=['./','data-3.json','manifest.json','film.html','engine.js?h2','gsap.js','ls-400.woff2','ls-700.woff2','gr-400.woff2','gr-700.woff2','plex-400.woff2','plex-700.woff2','en-400.woff2','en-700.woff2','app-192.png',...['cloud','moon','fire','bit','ph-d','ph-n','front-d','front-n','head-d','head-n','pump-d','pump-n'].map(n=>'s-'+n+'.webp'),...'math well dir dec bha xy rad arc ang tmd bent pdm'.split(' ').map(n=>'film-'+n+'.js?h2')];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||q.headers.has('range'))return;
const page=q.mode==='navigate'&&!u.pathname.endsWith('film.html'),key=page?'./':q;
const net=fetch(q).then(async r=>{if(r.ok&&!r.redirected){const c=r.clone();e.waitUntil?.(caches.open(C).then(x=>x.put(key,c)).catch(()=>{}))}return r});
const old=()=>caches.open(C).then(c=>c.match(key));
// the page itself: newest first, the saved copy when the network is slow or off
if(page){e.respondWith((async()=>{const slow=new Promise(k=>setTimeout(k,4000));const r=await Promise.race([net.catch(()=>null),slow]);if(r&&r.ok)return r;return await old()||net})());return}
e.respondWith((async()=>{const h=await old();if(h){net.catch(()=>{});return h}return net})())});

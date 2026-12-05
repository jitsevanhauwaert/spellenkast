// Spellenkast service worker: werkt ook offline aan tafel.
const V='sk-v13';
const CORE=['./','index.html','app.js?v=13','app.css?v=13','manifest.webmanifest','qr.svg','icons/icon-192.png','data/games.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 /* De meergebruikersversie in app/ en Firebase laten we altijd rechtstreeks via het netwerk lopen. */
 if(e.request.method!=='GET'||u.hostname==='api.github.com'||u.pathname.includes('/app/')||/^(firestore|identitytoolkit|securetoken|www)\.googleapis\.com$/.test(u.hostname)||u.hostname==='apis.google.com'||u.hostname.endsWith('firebaseapp.com')||u.hostname==='www.gstatic.com')return;
 const fresh=u.origin===location.origin&&(u.pathname.endsWith('/games.json')||u.pathname.endsWith('/')||u.pathname.endsWith('index.html'));
 if(fresh){ // eerst netwerk, anders de bewaarde versie
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(ca=>ca.put(u.pathname.endsWith('/games.json')?'data/games.json':e.request,c));return r}).catch(()=>caches.match(u.pathname.endsWith('/games.json')?'data/games.json':e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
  return}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&(u.origin===location.origin||u.hostname.endsWith('gstatic.com')||u.hostname.endsWith('googleapis.com'))){const c=res.clone();caches.open(V).then(ca=>ca.put(e.request,c))}return res})));
});

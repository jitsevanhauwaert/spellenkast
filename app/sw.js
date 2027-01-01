/* Service worker van Shelf & Share (map app/).
   - De app-bestanden: eerst van het internet (altijd de nieuwste versie), anders de bewaarde kopie.
   - Firebase en Google (inloggen, database): nooit bewaren, altijd rechtstreeks.
   Verhoog V als je wil dat oude bewaarde kopieën zeker weggaan. */
const V='ss-v7';
const CORE=['./','index.html','app.js?v=11','vrienden.js?v=5','betalen.js?v=2','i18n.js?v=7','../data/vertalingen.json','manifest.webmanifest','privacy.html','../app.css?v=13','icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ss-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return; // Firebase, Google, lettertypes: gewoon het netwerk
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(ca=>ca.put(e.request,c))}return r})
  .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))));
});

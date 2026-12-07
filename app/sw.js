/* Service worker van Shelf & Share (map app/).
   - De app-bestanden: eerst van het internet (altijd de nieuwste versie), anders de bewaarde kopie.
   - Firebase en Google (inloggen, database): nooit bewaren, altijd rechtstreeks.
   Verhoog V als je wil dat oude bewaarde kopieën zeker weggaan. */
const V='ss-v4';
const CORE=['./','index.html','app.js','vrienden.js','betalen.js','i18n.js','manifest.webmanifest','privacy.html','../app.css?v=13','icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ss-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return; // Firebase, Google, lettertypes: gewoon het netwerk
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(ca=>ca.put(e.request,c))}return r})
  .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});

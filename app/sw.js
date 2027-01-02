/* Shelf & Share: eigen app-schil en openbare vertalingen offline beschikbaar.
   Firebase, Google-login, betalingen en andere externe verzoeken blijven altijd live. */
const V='ss-v11-library';
const CORE=['./','index.html','app.js?v=15lib','vrienden.js?v=7','betalen.js?v=2','i18n.js?v=10lib','kern.js?v=1','voorkeuren.js?v=1','extra-logica.js?v=2','extra.js?v=2','stemmen.js?v=1','start.js?v=5lib','online.js?v=2','../data/vertalingen.json','../data/vertaling-bronnen.json','../data/auto-vertalingen.json','manifest.webmanifest','privacy.html','../app.css?v=13','icons/icon-192.png'];
// Alles moet gelukt zijn vóór de oude werkende cache vervangen wordt.
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ss-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const known=new Set(CORE.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),navigation=e.request.mode==='navigate';
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 // Alleen bekende app-bestanden binnen deze app, geen privé- of willekeurige bestanden.
 if(!known.has(u.href)&&!(navigation&&u.pathname===new URL(self.registration.scope).pathname)&&!(navigation&&u.pathname===new URL('index.html',self.registration.scope).pathname))return;
 const home=navigation&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL('index.html',self.registration.scope).pathname);
 const key=home?new URL('index.html',self.registration.scope).href:e.request;
 e.respondWith((async()=>{
  const c=await caches.open(V),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500);
  try{
   const r=await fetch(e.request,{signal:controller.signal});
   if(!r.ok)throw Error('HTTP '+r.status);
   clearTimeout(timer);try{await c.put(key,r.clone())}catch(e){console.warn('Cache schrijven:',e)}return r;
  }catch(e){return await c.match(key)||Response.error()}finally{clearTimeout(timer)}
 })());
});

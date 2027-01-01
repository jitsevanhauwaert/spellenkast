/* Brug naar Firebase: inloggen met Google, de kast en de gedeelde bibliotheek.
   Pas als alles geladen is, starten we app.js (dezelfde app als de gewone spellenkast).
   De gegevens hieronder zijn geen geheim: ze zitten in elke Firebase-webapp. De beveiliging
   staat in de Firestore-regels (zie FIRESTORE-REGELS.md). */
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut,deleteUser,reauthenticateWithPopup} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {getFirestore,doc,getDoc,getDocs,setDoc,updateDoc,addDoc,collection,documentId,arrayUnion,arrayRemove,serverTimestamp,writeBatch,query,where,deleteField,deleteDoc} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const C=window.ShelfCore;
const app=initializeApp({
 apiKey:"AIzaSyBWYx3jvQwDYACSvGYyFFItoJKf5L02L_M",
 authDomain:"spellenkast-e8fe4.firebaseapp.com",
 projectId:"spellenkast-e8fe4",
 storageBucket:"spellenkast-e8fe4.firebasestorage.app",
 messagingSenderId:"224119221153",
 appId:"1:224119221153:web:7a0602e39b1b13417739e0"});
const auth=getAuth(app),db=getFirestore(app);
const ADMIN='games.jitse.firebase@gmail.com';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const P=new URLSearchParams(location.search);
const gast=P.get('k'); // ?k=<id> = kast bekijken als bezoeker
const uitnodiging=P.get('g'); // ?g=<id> = uitnodiging voor een vriendengroep

function gate(html){$('gate').innerHTML=`<section class="qcard">${html}</section>`}
function loginScreen(){
 gate(`${uitnodiging?'<p class="lentbar">Je bent uitgenodigd in een vriendengroep. Log in om mee te doen.</p>':''}<h2>Je eigen spellenkast</h2>
 <p>Zet je gezelschapsspellen in je eigen kast en laat bezoekers via een QR-code kiezen wat jullie spelen.</p>
 <ul><li>Spellen uit de gedeelde bibliotheek met één tik toevoegen</li><li>"Help me kiezen" met vragen voor je bezoekers</li><li>Bijhouden wat je uitleende</li></ul>
 <button class="btn" id="login"><span class="g">G</span>Inloggen met Google</button>
 <p class="adm-note">Door in te loggen ga je akkoord met de <a class="lnk" href="privacy.html#regels">gebruiksregels en de privacyverklaring</a>.</p>
 <p class="err" id="lerr" role="alert"></p>${window.langPicker?langPicker():''}`);
 $('login').onclick=async()=>{$('lerr').textContent='';try{const pr=new GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});await signInWithPopup(auth,pr)}
  catch(e){console.error(e);$('lerr').textContent=e.code==='auth/popup-blocked'?'Je browser blokkeerde het inlogvenster. Sta pop-ups toe en probeer opnieuw.':e.code==='auth/popup-closed-by-user'?'':C.errorText(e,'Inloggen lukte niet. Probeer het opnieuw.')}};
}

/* bibliotheek-spel -> spel zoals app.js het kent */
const LOCALIMG={};
function toGame(c,eigenaar,prive,weg){
 const g={...c};delete g.door;delete g.t;
 /* doosfoto's uit de map img/ tonen we alleen in de kast van wie het spel toevoegde */
 g.img=(typeof c.img==='string'&&/^img\/[\w.-]+$/.test(c.img)&&c.door===eigenaar)?'../'+c.img:'';
 if(prive){const p=(prive.items||{})[c.nr];if(p&&p.u){g.uitgeleend=p.u;g.uitgeleendOp=p.op||''}
  if(prive.fotos&&prive.fotos[c.nr]){LOCALIMG['foto:'+c.nr]=prive.fotos[c.nr];g.img='foto:'+c.nr}}
 else if(weg&&weg.includes(c.nr))g.uitgeleend='ja';
 return g;
}

async function start(user){
 gate('<h2>Je kast wordt geladen…</h2>');
 const uid=gast||(user&&user.uid), owner=!!user&&user.uid===uid;
 if(!uid)return;
 const CAT=[],byNr=new Map(),kref=doc(db,'kasten',uid);
 const trans=C.loadTranslations(window.LANG||'nl');
 const allowed=c=>!c.drink||(owner&&c.door===uid);
 let ks=await getDoc(kref),kast;
 if(!ks.exists()){
  if(!owner){gate('<h2>Deze kast bestaat niet (meer)</h2><p>Vraag de eigenaar om een nieuwe QR-code.</p>');return}
  kast={naam:user.displayName?('Kast van '+user.displayName.split(' ')[0]).slice(0,60):'',spellen:[],weg:[]};await setDoc(kref,kast);
 }else kast=ks.data();
 let prive=null,prem=false;
 const loadBatch=async ids=>(await getDocs(query(collection(db,'games'),where(documentId(),'in',ids.map(n=>'g'+n))))).docs.map(d=>d.data()).filter(allowed);
 const ownData=C.loadIds(kast.spellen||[],byNr,loadBatch);
 const privateData=owner?getDocs(collection(db,'kasten',uid,'prive')):Promise.resolve(null);
 const premiumData=owner?getDoc(doc(db,'premium',uid)).catch(e=>{console.warn('Premiumstatus:',e);return null}):Promise.resolve(null);
 const [ownGames,privateDocs,premiumDoc,tr]=await Promise.all([ownData,privateData,premiumData,trans]);
 const {spelTekst,spelStatus,spelNaam,spelZoek,spelSort}=tr;
 if(privateDocs){prive={items:{},fotos:{}};for(const d of privateDocs.docs){if(d.id==='data')prive.items=d.data().items||{};else if(d.id.startsWith('f_'))prive.fotos[Number(d.id.slice(2))]=d.data().f}}
 prem=!!premiumDoc?.exists();
 const admin=owner&&user.email===ADMIN&&user.emailVerified;
 await tr.prepare(ownGames);CAT.push(...ownGames);
 let catalogPromise=null;
 async function gamesFor(ids){
  const games=await C.loadIds(ids,byNr,loadBatch);
  await tr.prepare(games);for(const g of games)if(!CAT.some(x=>x.nr===g.nr))CAT.push(g);return games
 }
 async function loadCatalog(){
  if(!catalogPromise)catalogPromise=(async()=>{
   const all=(await getDocs(collection(db,'games'))).docs.map(d=>d.data()).filter(allowed);
   await tr.prepare(all);
   for(const g of all)byNr.set(g.nr,g);
   CAT.splice(0,CAT.length,...all);return CAT
  })().catch(e=>{catalogPromise=null;throw e});
  return catalogPromise
 }
 const G=ownGames.map(c=>toGame(c,uid,prive,kast.weg||[])).sort(spelSort);
 if(window.ShelfStart.isOffline())return;
 const guestUrl=location.origin+location.pathname+'?k='+uid;
 const pdoc=()=>doc(db,'kasten',uid,'prive','data');

 window.__G=G;window.__LOCALIMG=LOCALIMG;
 window.SK={owner,admin,prem,uid,
  idToken:()=>auth.currentUser.getIdToken(),naam:kast.naam||'',CAT,guestUrl,spelTekst,spelStatus,spelNaam,spelZoek,spelSort,gamesFor,loadCatalog,
  cacheSnapshot:()=>{if(owner&&!gast)C.saveSnapshot(uid,window.__G)},
  toGame:c=>toGame(c,uid,prive,kast.weg||[]),
  newNr:()=>Date.now(),
  canEdit:nr=>admin||(byNr.get(nr)||{}).door===uid,
  addNrs:nrs=>updateDoc(kref,{spellen:arrayUnion(...nrs)}),
  removeNr:nr=>updateDoc(kref,{spellen:arrayRemove(nr),weg:arrayRemove(nr)}),
  async createGame(c,nr){const d={...c,nr,beschrijving:c.beschrijving||'',door:uid,t:serverTimestamp()};await setDoc(doc(db,'games','g'+nr),d);CAT.push(d);byNr.set(nr,d);await tr.prepare([d])},
  async updateGame(c,nr){await updateDoc(doc(db,'games','g'+nr),c);const d=byNr.get(nr);if(d){Object.assign(d,c);await tr.prepare([d])}},
  async setLent(nr,u,op){await setDoc(pdoc(),{items:{[nr]:{u,op}}},{merge:true});await updateDoc(kref,{weg:u?arrayUnion(nr):arrayRemove(nr)})},
  setFoto:(nr,f)=>setDoc(doc(db,'kasten',uid,'prive','f_'+nr),{f}),
  melding:(nr,tekst)=>addDoc(collection(db,'meldingen'),{nr,tekst,door:uid,t:serverTimestamp()}),
  async setNaam(n){await updateDoc(kref,{naam:n});window.SK.naam=n},
  logout:()=>signOut(auth).then(()=>{C.clearSnapshot();location.replace(location.pathname)}),
  /* Account verwijderen (verplicht voor de Play Store): kast, privégegevens, groepen en de login zelf.
     Spellen die je aan de gedeelde bibliotheek toevoegde, blijven daar staan (zonder je naam). */
  async verwijderAccount(){
   /* eerst opnieuw bevestigen met Google: verwijderen mag enkel kort na het inloggen */
   const pr=new GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});
   await reauthenticateWithPopup(auth.currentUser,pr);
   for(const d of (await getDocs(collection(db,'kasten',uid,'prive'))).docs)await deleteDoc(d.ref);
   for(const g of (await getDocs(query(collection(db,'groepen'),where('leden','array-contains',uid)))).docs){
    const x=g.data();
    if(x.maker===uid&&x.leden.length===1)await deleteDoc(g.ref);
    else await updateDoc(g.ref,{leden:arrayRemove(uid),['namen.'+uid]:deleteField()})}
   for(const r of (await getDocs(query(collection(db,'leningen'),where('lener','==',uid)))).docs)
    if(r.data().status==='gevraagd')await updateDoc(r.ref,{status:'geannuleerd',t2:serverTimestamp()});
   await deleteDoc(kref);
   try{await deleteDoc(doc(db,'premium',uid))}catch(e){} // enkel de beheerder mag dit; anders blijft het staan zonder kast
   await deleteUser(auth.currentUser);C.clearSnapshot();
   location.replace(location.pathname)},
  async qr(){if(!window.QRCode)await window.ShelfStart.script('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js');const box=document.createElement('div');new QRCode(box,{text:guestUrl,width:512,height:512,correctLevel:QRCode.CorrectLevel.M});const c=box.querySelector('canvas');return c?c.toDataURL('image/png'):''},
  /* ---- vriendengroepen en lenen ---- */
  uitnodiging,
  email:user?user.email:'',
  mijnNaam:(user&&user.displayName?user.displayName.split(' ')[0]:'Vriend').slice(0,30),
  async groepen(){return (await getDocs(query(collection(db,'groepen'),where('leden','array-contains',uid)))).docs.map(d=>({id:d.id,...d.data()}))},
  async groep(id){const d=await getDoc(doc(db,'groepen',id));return d.exists()?{id:d.id,...d.data()}:null},
  async maakGroep(naam){const a=new Uint8Array(15);crypto.getRandomValues(a);const id=[...a].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('')+'x';
   await setDoc(doc(db,'groepen',id),{naam,maker:uid,leden:[uid],namen:{[uid]:window.SK.mijnNaam},t:serverTimestamp()});return id},
  lidWorden:id=>updateDoc(doc(db,'groepen',id),{leden:arrayUnion(uid),['namen.'+uid]:window.SK.mijnNaam}),
  verlaat:(id,wie=uid)=>updateDoc(doc(db,'groepen',id),{leden:arrayRemove(wie),['namen.'+wie]:deleteField()}),
  async kastVan(fuid){const d=await getDoc(doc(db,'kasten',fuid));return d.exists()?d.data():null},
  spelVan:(c,fuid,weg)=>toGame(c,fuid,null,weg),
  vraag:(groep,nr,eigenaar,eigenaarNaam)=>addDoc(collection(db,'leningen'),{groep,nr,eigenaar,eigenaarNaam,lener:uid,lenerNaam:window.SK.mijnNaam,status:'gevraagd',t:serverTimestamp()}),
  async aanvragen(){const q=f=>getDocs(query(collection(db,'leningen'),where(f,'==',uid)));const [a,b]=await Promise.all([q('eigenaar'),q('lener')]);
   const m=new Map();[...a.docs,...b.docs].forEach(d=>m.set(d.id,{id:d.id,...d.data()}));return [...m.values()]},
  antwoord:(id,status,tot)=>updateDoc(doc(db,'leningen',id),{status,t2:serverTimestamp(),...(tot!==undefined?{tot}:{})}),
  async meldingen(){return (await getDocs(collection(db,'meldingen'))).docs.map(d=>d.data())},
  /* Beheerder: populaire spellen uit ../data/bibliotheek.json in de gedeelde bibliotheek zetten (niet in de kast). */
  async importBieb(){
   const L=await (await fetch('../data/bibliotheek.json?t='+Date.now(),{cache:'no-store'})).json();
   await loadCatalog();const nieuw=L.filter(g=>!byNr.has(g.nr));let n=0;
   for(let i=0;i<nieuw.length;i+=400){const b=writeBatch(db);
    for(const g of nieuw.slice(i,i+400)){b.set(doc(db,'games','g'+g.nr),{...g,door:uid,t:serverTimestamp()});n++}
    await b.commit()}
   return n},
  /* Beheerder: Jitse zijn lijst uit ../data/games.json in de bibliotheek en zijn kast zetten */
  async importJitse(){
   const L=await (await fetch('../data/games.json?t='+Date.now(),{cache:'no-store'})).json();
   await setDoc(doc(db,'premium',uid),{t:serverTimestamp(),door:'import'});
   const b=writeBatch(db),items={},weg=[];
   for(const g of L){
    const {_t,uitgeleend,uitgeleendOp,...c}=g;c.beschrijving=c.beschrijving||'';
    b.set(doc(db,'games','g'+g.nr),{...c,door:uid,t:serverTimestamp()});
    if(uitgeleend&&String(uitgeleend).trim()){items[g.nr]={u:String(uitgeleend),op:uitgeleendOp||''};weg.push(g.nr)}
   }
   await b.commit();
   await setDoc(kref,{naam:kast.naam||'Kast van Jitse',spellen:L.map(g=>g.nr),weg},{merge:true});
   await setDoc(pdoc(),{items},{merge:true});
   return L.length}};

 // Bij een offline verbinding geen cloudschrijfacties in de wachtrij zetten.
 for(const k of ['addNrs','removeNr','createGame','updateGame','setLent','setFoto','melding','setNaam','verwijderAccount','maakGroep','lidWorden','verlaat','vraag','antwoord','importBieb','importJitse']){
  const fn=window.SK[k];window.SK[k]=async(...args)=>{if(navigator.onLine===false)throw {code:'unavailable'};return fn(...args)}
 }
 window.SK.cacheSnapshot();
 await window.ShelfStart.launch(false);
}

let started=false;
onAuthStateChanged(auth,user=>{
 if(window.ShelfStart.isOffline()||started)return;
 // Een nieuwe account of uitloggen mag de lokale kast van de vorige gebruiker niet laten staan.
 const cached=C.readSnapshot();
 if(!gast&&cached&&(!user||cached.uid!==user.uid))C.clearSnapshot();
 if(!user&&!gast){loginScreen();return}
 started=true;
 start(user).catch(e=>{console.error(e);window.ShelfStart.fail(e)});
});

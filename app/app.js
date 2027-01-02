/* Spellenkast (meerdere gebruikers): zelfde app als ../app.js, maar de spellen komen uit Firebase.
   De brug naar Firebase (inloggen, opslaan) staat in online.js als window.SK. */
{
/* ---------- markup ---------- */
const I={
 home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8v9H3zM9 20v-6h6v6"/></svg>',
 shelf:'<svg viewBox="0 0 24 24"><path d="M4 20V4h5v16M11 20V7h5v13M18 5l3 15M3 20h19"/></svg>',
 person:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>',
 plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 scan:'<svg viewBox="0 0 24 24"><path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M7 8v8m3-8v8m3-8v8m4-8v8"/></svg>',
 arrow:'<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
 users:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.8 13.8c2.7.2 4.7 2.1 4.7 4.7"/></svg>',
 clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
 age:'<svg viewBox="0 0 24 24"><path d="M5 20h14M6 20v-6h12v6M12 14V9"/><path d="M12 4.5c1 1 1.2 2.4 0 3.2-1.2-.8-1-2.2 0-3.2z"/></svg>',
 spark:'<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>',
 grid:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
 gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/></svg>',
 dice:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.2" class="f"/><circle cx="15" cy="15" r="1.2" class="f"/><circle cx="15" cy="9" r="1.2" class="f"/><circle cx="9" cy="15" r="1.2" class="f"/><circle cx="12" cy="12" r="1.2" class="f"/></svg>',
 search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
 close:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 sliders:'<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
 heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.3-8.8C1.3 8.4 2.2 5.5 4.7 4c2-1.2 4.7-.8 6.3.8.4.4.7.8 1 1.3.3-.5.6-.9 1-1.3 1.6-1.6 4.3-2 6.3-.8 2.5 1.5 3.4 4.4 2 7.2C19 15.6 12 20 12 20z"/></svg>',
 check:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.5l2.5 2.5 5.5-6"/></svg>',
 back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>'};
document.body.insertAdjacentHTML('afterbegin',`
<header class="appbar"><div class="wrap ab">
 <div class="brand"><span class="logo"><img src="icons/icon-192.png" alt=""></span><div><h1>Shelf &amp; Share</h1><p id="sub"></p></div></div>
</div><div class="stripes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></header>
<nav class="tabs" role="tablist" id="tabs">
 <button class="tab" role="tab" id="t-home" aria-selected="false" hidden>${I.home}<span>Home</span></button>
 <button class="tab" role="tab" id="t-alle" aria-selected="false">${I.shelf}<span id="sscollectionlabel">Alle spellen</span></button>
 <button class="tab" role="tab" id="t-kiezen" aria-selected="true">${I.spark}<span>Kiezen</span></button>
 <button class="tab" role="tab" id="t-vrienden" aria-selected="false" hidden>${I.users}<span>Vrienden</span><em class="tbadge" id="vbadge" hidden></em></button>
 <button class="tab" role="tab" id="t-profiel" aria-selected="false" hidden>${I.person}<span>Profiel</span></button>
</nav>
<div class="wrap">
<main id="v-home" hidden></main>
<main id="v-kiezen" hidden></main>
<main id="v-alle" hidden>
 <div id="sscollectionactions" hidden>
  <div class="ss-pagehead"><div><h2>Mijn spellenkast</h2><p id="ssowncount" class="adm-note"></p></div><button class="btn ss-add" id="ssadd">${I.plus}<span>Spel toevoegen</span></button></div>
  <div class="ss-quick"><button class="chip" id="ssfavfilter" aria-pressed="false">${I.heart}<span>Favorieten</span></button><button class="chip" id="sswish">Verlanglijstje</button><button class="chip" id="ssmanage">Beheer spellen</button><button class="chip" id="showqr">QR-code tonen</button></div>
 </div>
 <div class="searchbar"><span class="si">${I.search}</span><input class="search" id="q" type="search" placeholder="Zoek een spel of thema" aria-label="Zoek een spel"><button class="fbtn" id="morebtn" aria-expanded="false" aria-label="Filters">${I.sliders}<span id="fcount"></span></button></div>
 <div class="filters" id="filters">
  <div class="frow"><label for="sort">Sorteer op</label><select id="sort" class="sortsel" aria-label="Sorteer spellen"><option value="naam">Naam A–Z</option><option value="kort">Kortste speelduur</option><option value="lang">Langste speelduur</option><option value="spelers">Meeste spelers</option><option value="nieuw">Nieuwste eerste</option></select></div>
  <div class="frow"><label>Spelers</label>
   <div class="step"><button id="pm" aria-label="Minder spelers">−</button><output id="pv">alle</output><button id="pp" aria-label="Meer spelers">+</button></div></div>
  <div class="frow" id="f-tijd"><label>Speelduur</label></div>
  <div class="more">
   <div class="frow" id="f-type"><label>Soort spel</label></div>
   <div class="frow" id="f-age"><label>Leeftijd</label></div>
   <div class="frow" id="f-extra"><label>Extra</label></div>
  </div>
 </div>
 <div class="count"><span id="cnt"></span><button class="lnk frtog" id="frtog" hidden></button><button class="lnk" id="exptog" hidden></button><button class="lnk" id="reset">Filters wissen</button></div>
 <div class="ss-random"><button class="btn sec" id="rnd" aria-label="Verras me met een willekeurig spel">${I.dice}<span>Verras me</span></button></div>
 <div class="grid" id="grid"></div>
</main>
<main id="v-vrienden" hidden></main>
<main id="v-beheer" hidden>
 <button class="lnk ss-back" id="ssbackcollection">${I.back}<span>Terug naar mijn kast</span></button>
 <div class="ss-pagehead"><h2>Beheer spellen</h2><button class="btn ss-add" id="ssaddmanage">${I.plus}<span>Spel toevoegen</span></button></div>
 <input class="search" id="aq" type="search" placeholder="Zoek in de lijst…" aria-label="Zoek in de beheerlijst">
 <div id="alist" class="alist"></div>
</main>
<main id="v-profiel" hidden>
 <h2 class="ss-heading">Mijn profiel</h2>
 <section class="ss-profile-card"><h3>Account</h3><div class="acct"><span>Ingelogd als</span> <b id="acctmail"></b><button class="chip" id="logout2">Uitloggen</button></div>
 <label class="adm-name">Naam van je kast<input id="kname" maxlength="60" placeholder="bv. Kast van Jitse"></label>
 <p class="adm-note"><span id="astat"></span> <button class="lnk" id="fullv" hidden>Volledige versie</button></p></section>
 <section class="ss-profile-card"><h3>Weergave</h3>${window.langPicker?langPicker():''}</section>
 <section class="ss-profile-card"><h3>Privacy en delen</h3>
 <label class="adm-name">Wie mag mijn kast zien?<select id="ssvisibility" class="langsel"><option value="link">Iedereen met de link of QR-code</option><option value="vrienden">Alleen mijn vriendengroepen</option><option value="prive">Alleen ik</option></select></label><p class="adm-note" id="ssprivstatus" role="status"></p></section>
 <section class="ss-profile-card"><h3>Offline en synchronisatie</h3>
 <label class="chk"><input type="checkbox" id="offpref"> Bewaar mijn spellenkast voor offline gebruik</label>
 <p class="adm-note" id="sssync" role="status"></p><button class="lnk" id="sslegacy" hidden>Oude voorkeuren van dit toestel importeren</button>
 <button class="lnk" id="copyall">Hele lijst kopiëren als reservekopie</button></section>
 <section class="ss-profile-card"><h3>Hulp en informatie</h3><div class="ss-profile-links"><a class="lnk" href="privacy.html">Privacy</a><a class="lnk" href="mailto:games.jitse.firebase@gmail.com?subject=Shelf%20%26%20Share%20feedback">Feedback geven</a><button class="lnk ss-danger-text" id="delacct">Account verwijderen</button></div>
 <p class="adm-note">Versie ss-v12</p></section><div id="admin" hidden></div>
</main>
</div>
<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><div class="sh" id="sh"></div></div>
<div class="qrview" id="qrview" role="dialog" aria-modal="true" aria-label="QR-code" hidden><div class="qrbox"><h2>Welk spel spelen we?</h2><p>Scan de code met je gsm-camera</p><img src="" alt="QR-code naar je spellenkast" id="qrimg"><p class="qrurl" id="qrurl"></p><button class="btn" id="qrclose">Sluiten</button></div></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`);

let G=Array.isArray(window.__G)?window.__G:[];
const SK=window.SK;const FREE=25;
const errText=(e,msg)=>window.ShelfCore?.errorText(e,msg)||msg;
/* Enkel weergave en zoeken gebruiken vertalingen. Formulieren en opslaan houden de oorspronkelijke gegevens. */
const spelNaam=SK.spelNaam||(g=>g.naam||'');
const spelTekst=SK.spelTekst||((g,k)=>g[k]??'');
const spelZoek=SK.spelZoek||(g=>[g.naam,g.beschrijving].filter(Boolean).join(' '));
const spelSort=SK.spelSort||((a,b)=>spelNaam(a).localeCompare(spelNaam(b),'nl',{sensitivity:'base'}));
/* Spellen van vrienden kunnen tijdelijk mee in G zitten (veld _eig = eigenaar). OWN() = enkel mijn kast. */
const OWN=()=>G.filter(g=>!g._eig);
const GH={owner:'jitsevanhauwaert',repo:'spellenkast',branch:'main'};

const K={"Strategisch":"#1E3A8A","Denken":"#0F766E","Party":"#BE185D","Geluk":"#C2410C","Educatief":"#3F6212","Coöperatief":"#6D28D9","Rollen":"#3F3F46","Behendigheid":"#0369A1"};
const VIBE={lachen:'Lachen en chaos',denken:'Nadenken en plannen',luchtig:'Iets luchtigs',samen:'Samenwerken'};
const LOCALIMG=window.__LOCALIMG||{};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const pl=g=>g.pmin===g.pmax?String(g.pmin):g.pmin+'–'+g.pmax;
const tm=g=>(g.tmin===g.tmax?g.tmin:g.tmin+'–'+g.tmax)+' min';
const ini=n=>String(n).replace(/[^\p{L}\p{N} ]/gu,'').split(' ').filter(Boolean).slice(0,2).map(w=>/^\d+$/.test(w)?w:w[0]).join('').replace(/^(\d+).*/,'$1').toUpperCase();
const okImg=u=>typeof u==='string'&&(/^\.\.\/img\/[\w.-]+$/.test(u)||(/^foto:/.test(u)&&!!LOCALIMG[u]));
const imgSrc=g=>LOCALIMG[g.img]||g.img;
const art=g=>LOCALIMG[g.img]?`<img src="${LOCALIMG[g.img]}" alt="">`:!okImg(g.img)?`<div class="ph">${esc(ini(spelNaam(g)))}</div>`:`<img src="${esc(g.img)}" alt="" loading="lazy" onerror="this.outerHTML='<div class=ph>${esc(ini(spelNaam(g)))}</div>'">`;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sk_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('sk_'+k,JSON.stringify(v))}catch(e){}}};
const sortG=()=>G.sort((a,b)=>spelSort(a,b));
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),3500)}
const lent=g=>!!(g.uitgeleend&&String(g.uitgeleend).trim());
/* Favorieten en 'gespeeld' blijven op dit toestel bewaard (geen account, geen GitHub-opslag). */
const prefs=SK.prefs;
const FAV=prefs?.sets.fav||new Set(store.get('fav',[])),PLAYED=prefs?.sets.played||new Set(store.get('played',[]));
const WISH=prefs?.sets.wish||new Set();
const isFav=g=>FAV.has(g.nr),isPlayed=g=>PLAYED.has(g.nr),isWish=g=>WISH.has(g.nr);
function toggleFav(g){const on=!isFav(g);if(prefs)prefs.set('fav',g.nr,on);else{on?FAV.add(g.nr):FAV.delete(g.nr);store.set('fav',[...FAV])}}
function togglePlayed(g){const on=!isPlayed(g);if(prefs)prefs.set('played',g.nr,on);else{on?PLAYED.add(g.nr):PLAYED.delete(g.nr);store.set('played',[...PLAYED])}}
function toggleWish(g){prefs?.set('wish',g.nr,!isWish(g))}
/* Uitbreidingen: een uitbreiding verwijst met uitbreidingVan naar het nummer van het basisspel. */
const isExp=g=>!!(g.uitbreidingVan&&Number(g.uitbreidingVan)>0);
const baseOf=g=>isExp(g)?G.find(x=>x.nr==g.uitbreidingVan):null;
const expsOf=g=>G.filter(x=>x.uitbreidingVan==g.nr);
let EXP=!!store.get('exp',false);
const fdate=d=>{try{return new Date(d+'T12:00').toLocaleDateString('nl-BE',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};
const lentTxt=g=>(SK.owner?'Uitgeleend aan '+g.uitgeleend:'Nu uitgeleend')+(g.uitgeleendOp?' · sinds '+fdate(g.uitgeleendOp):'');
function setSub(){$('sub').textContent=`${OWN().length} spellen · ${SK.naam||'Shelf & Share'}`;$('ssowncount').textContent=`${OWN().length} spellen in je kast.`}
setSub();

/* ---------- detail sheet ---------- */
function openSheet(color,html){const sh=$('sh');sh.style.setProperty('--c',color);sh.innerHTML=html;$('sheet').classList.add('show')}
function open(g){
 const bgimg=okImg(g.img)?`<img class="hbg" src="${esc(imgSrc(g))}" alt="">`:'';
 const base=baseOf(g),exps=expsOf(g),regels=spelTekst(g,'regels');
 const automatic=['beschrijving','regels','thema','soort','mechanismen'].some(k=>SK.spelStatus?.(g,k)==='automatisch');
 openSheet(K[g.speltype]||'#555',`<div class="handle"></div><button class="x" id="shx" aria-label="Sluiten">${I.close}</button>
 <div class="hero">${bgimg}<div class="hart">${art(g)}</div></div>
 <div class="hbody"><span class="badge">${esc(g.speltype)}</span><h2 id="sh-t">${esc(spelNaam(g))}</h2>
 <div class="hbtns">
  <button class="favbtn${isFav(g)?' on':''}" id="shfav" aria-pressed="${isFav(g)}">${I.heart}<span>${isFav(g)?'Favoriet':'Bewaar als favoriet'}</span></button>
  ${SK.owner&&!OWN().some(x=>x.nr===g.nr)?`<button class="favbtn" id="shwish" aria-pressed="${isWish(g)}">${isWish(g)?'Op verlanglijst':'Op verlanglijst zetten'}</button>`:''}
  <button class="favbtn playedbtn${isPlayed(g)?' on':''}" id="shplayed" aria-pressed="${isPlayed(g)}">${I.check}<span>${isPlayed(g)?'Al gespeeld':'Markeer als gespeeld'}</span></button>
 </div>
 ${g._eig?`<div class="borrow"><p class="lentbar">${I.users}<span>van ${esc(g._eigNaam)}</span></p>${window.VR?VR.knop(g):''}</div>`:lent(g)?`<p class="lentbar">${I.users}<span>${esc(lentTxt(g))}</span></p>`:''}
 <div class="facts"><div>${I.users}<b>${pl(g)}</b><span>spelers</span></div><div>${I.clock}<b>${esc(g.tijd)}′</b><span>minuten</span></div><div>${I.age}<b>${esc(g.leeftijd)}</b><span>leeftijd</span></div></div>
 <p class="desc">${esc(spelTekst(g,'beschrijving'))}</p>
 ${automatic?'<p class="adm-note">Een deel van deze spelinformatie is automatisch vertaald.</p>':''}
 ${base?`<p class="expbar">${I.grid}<span><b>Uitbreiding</b> van <button class="lnk" data-go="${base.nr}">${esc(spelNaam(base))}</button></span></p>`:''}
 ${exps.length?`<section class="expans"><h3>Uitbreidingen bij dit spel</h3><div class="expchips">${exps.map(x=>`<button class="chip" data-go="${x.nr}">${esc(spelNaam(x))}${lent(x)?' · uitgeleend':''}</button>`).join('')}</div><p class="adm-note">Tik op een uitbreiding voor de uitleg.</p></section>`:''}
 ${Array.isArray(regels)&&regels.length?`<section class="rules"><h3>Spelregels in het kort</h3><ol>${regels.map(r=>{const m=String(r).match(/^([^:]{2,22}):\s*(.*)$/);return `<li>${m?`<b>${esc(m[1])}</b> ${esc(m[2])}`:esc(r)}</li>`}).join('')}</ol></section>`:''}
 <dl><dt>Thema</dt><dd class="gdata">${esc(spelTekst(g,'thema'))}</dd><dt>Soort spel</dt><dd class="gdata">${esc(spelTekst(g,'soort'))}</dd><dt>Hoe speel je</dt><dd class="gdata">${esc(spelTekst(g,'mechanismen'))}</dd>
 <dt>Moeilijkheid</dt><dd>${['','Snel uitgelegd','Wat uitleg nodig','Echte uitdaging'][g.w]||''}</dd>${g.coop?'<dt>Samen</dt><dd>Iedereen speelt samen tegen het spel</dd>':''}</dl></div>
 ${SK.owner&&!g._eig&&(SK.CAT.find(x=>x.nr===g.nr)||{}).door!==SK.uid?`<div class="hbody"><p class="adm-note" id="repw"><button class="lnk" id="shrep">Fout of ongepaste inhoud melden</button></p></div>`:''}
 <div class="close"><button class="btn" id="shc">Sluiten</button></div>`);
 $('shc').onclick=close;
 if($('shrep'))$('shrep').onclick=()=>{$('repw').innerHTML=`<label>Wat is er mis met dit spel?<textarea id="reptxt" rows="3" maxlength="400"></textarea></label><button class="btn sec" id="repgo">Melding versturen</button>`;$('reptxt').focus();
  $('repgo').onclick=async()=>{const t=$('reptxt').value.trim();if(!t)return;$('repgo').disabled=true;try{await SK.melding(g.nr,('Melding: '+t).slice(0,500));$('repw').textContent='Bedankt, je melding is doorgestuurd naar de beheerder.'}catch(e){$('repgo').disabled=false;toast('Versturen lukte niet. Probeer het opnieuw.')}}};$('shx').onclick=close;$('shx').focus();
 if(g._eig&&window.VR)VR.bind(g);
 $('sh').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>open(G.find(x=>x.nr==b.dataset.go)));
 if($('shwish'))$('shwish').onclick=()=>{toggleWish(g);$('shwish').textContent=isWish(g)?'Op verlanglijst':'Op verlanglijst zetten';$('shwish').setAttribute('aria-pressed',isWish(g))};
 $('shfav').onclick=()=>{toggleFav(g);const on=isFav(g);$('shfav').classList.toggle('on',on);$('shfav').setAttribute('aria-pressed',on);$('shfav').querySelector('span').textContent=on?'Favoriet':'Bewaar als favoriet';if(!$('v-alle').hidden)renderAll();};
 $('shplayed').onclick=()=>{togglePlayed(g);const on=isPlayed(g);$('shplayed').classList.toggle('on',on);$('shplayed').setAttribute('aria-pressed',on);$('shplayed').querySelector('span').textContent=on?'Al gespeeld':'Markeer als gespeeld';if(!$('v-alle').hidden)renderAll();};
}
function close(){$('sheet').classList.remove('show')}
$('sheet').addEventListener('click',e=>{if(e.target.id==='sheet'&&!busy)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!busy)close()});

/* ---------- alle spellen ---------- */
const TIJD=[[15,'tot 15 min'],[30,'tot 30 min'],[60,'tot 1 uur'],[999,'langer mag']];
const AGE=[[6,'Kleine kinderen'],[10,'Vanaf 10'],[12,'Tieners en ouder'],[17,'Enkel volwassenen']];
const EXTRA=[['fav','Favorieten'],['played','Al gespeeld'],['new','Nog niet gespeeld'],['thuis','Nu in de kast'],['coop','Samenwerken'],['teams','In teams'],['easy','Snel uitgelegd']];
const F=Object.assign({q:'',p:0,t:0,types:[],age:0,ex:[],sort:'naam'},store.get('f',{}));F.q='';
function chips(id,items,isOn,toggle,dot){const el=$(id);el.querySelectorAll('.chip').forEach(c=>c.remove());
 items.forEach(([v,l])=>{const b=document.createElement('button');b.className='chip';b.setAttribute('aria-pressed',isOn(v));
  if(dot){b.style.setProperty('--c',K[v]);b.innerHTML='<i class="dot"></i>'}b.append(l);b.onclick=()=>{toggle(v);renderAll()};el.append(b)})}
function match(g){
 if(!EXP&&isExp(g))return false;
 if(F.q){const q=F.q.toLowerCase();const hay=(spelZoek(g)+' '+g.thema+' '+g.soort+' '+(g.mechanismen||'')).toLowerCase();if(!hay.includes(q))return false}
 if(F.p&&(F.p<g.pmin||F.p>g.pmax))return false;
 if(F.t&&g.tmin>F.t)return false;
 if(F.types.length&&!F.types.includes(g.speltype))return false;
 if(F.age===17&&g.age<16)return false;
 if(F.age&&F.age<17&&g.age>F.age)return false;
 if(F.ex.includes('fav')&&!isFav(g))return false;
 if(F.ex.includes('played')&&!isPlayed(g))return false;
 if(F.ex.includes('new')&&isPlayed(g))return false;
 if(F.ex.includes('thuis')&&lent(g))return false;
 if(F.ex.includes('coop')&&!g.coop)return false;
 if(F.ex.includes('teams')&&!g.teams)return false;
 if(F.ex.includes('easy')&&g.w!==1)return false;
 return true}
const cardHtml=g=>`<button class="card${lent(g)?' islent':''}${isPlayed(g)?' isplayed':''}" style="--c:${K[g.speltype]||'#555'}" data-n="${g.nr}"><div class="art">${art(g)}<span class="tag">${esc(g.speltype)}</span>${isExp(g)?'<span class="exp">Uitbreiding</span>':''}${lent(g)?'<span class="lent">Uitgeleend</span>':''}<span class="fav${isFav(g)?' on':''}" data-fav="${g.nr}" role="button" tabindex="0" aria-label="${isFav(g)?'Favoriet verwijderen':'Bewaar als favoriet'}">${I.heart}</span></div><div class="cb"><h3>${esc(spelNaam(g))}${isPlayed(g)?' <span class="playedmark" title="Al gespeeld">✓</span>':''}</h3><div class="meta"><span>${I.users}${pl(g)}</span><span>${I.clock}${esc(g.tijd)}′</span></div>${g._eig?`<p class="owner">van ${esc(g._eigNaam)}</p>`:''}</div></button>`;
function renderAll(){
 store.set('f',{...F,q:''});
 $('sort').value=F.sort||'naam';$('ssfavfilter').setAttribute('aria-pressed',String(F.ex.includes('fav')));
 $('pv').textContent=F.p?F.p+(F.p===1?' speler':' spelers'):'alle';
 chips('f-tijd',TIJD,v=>F.t===v,v=>F.t=F.t===v?0:v);
 chips('f-type',Object.keys(K).map(k=>[k,k]),v=>F.types.includes(v),v=>F.types=F.types.includes(v)?F.types.filter(x=>x!==v):[...F.types,v],true);
 chips('f-age',AGE,v=>F.age===v,v=>F.age=F.age===v?0:v);
 chips('f-extra',EXTRA,v=>F.ex.includes(v),v=>{
  F.ex=F.ex.includes(v)?F.ex.filter(x=>x!==v):[...F.ex.filter(x=>v==='played'?x!=='new':v==='new'?x!=='played':true),v];
 });
 let L=G.filter(match);
 const S={naam:(a,b)=>spelSort(a,b),kort:(a,b)=>a.tmin-b.tmin||a.tmax-b.tmax||S.naam(a,b),lang:(a,b)=>b.tmax-a.tmax||b.tmin-a.tmin||S.naam(a,b),spelers:(a,b)=>b.pmax-a.pmax||b.pmin-a.pmin||S.naam(a,b),nieuw:(a,b)=>b.nr-a.nr};
 L=L.slice().sort(S[F.sort]||S.naam);
 const total=EXP?G.length:G.filter(g=>!isExp(g)).length;
 const nf=(F.p?1:0)+(F.t?1:0)+F.types.length+(F.age?1:0)+F.ex.length;$('fcount').textContent=nf||'';$('reset').hidden=!nf&&!F.q;
 $('cnt').textContent=L.length===total?`Alle ${total} spellen`:`${L.length} van de ${total} spellen passen`;
 const ecount=G.filter(isExp).length;
 $('exptog').hidden=!ecount;
 $('exptog').textContent=EXP?`Uitbreidingen verbergen (${ecount})`:`Uitbreidingen ook tonen (${ecount})`;
 $('grid').innerHTML=L.length?L.map(cardHtml).join(''):'<p class="empty">Geen spel past bij al deze filters. Zet er eentje af of wis de filters.</p>';
}
/* Eén schakelaar voor overal: uitbreidingen al dan niet meetellen. */
function toggleExp(){
 EXP=!EXP;store.set('exp',EXP);
 if(!$('v-alle').hidden)renderAll();
 const v=$('v-kiezen');
 if(v.querySelector('.res')){results.cut=true;results()}
 else renderQ();
}
$('exptog').onclick=toggleExp;
$('grid').addEventListener('click',e=>{
 const h=e.target.closest('[data-fav]');
 if(h){e.stopPropagation();const g=G.find(x=>x.nr==h.dataset.fav);toggleFav(g);h.classList.toggle('on',isFav(g));h.setAttribute('aria-label',isFav(g)?'Favoriet verwijderen':'Bewaar als favoriet');if(!$('v-alle').hidden)renderAll();return}
 const c=e.target.closest('.card');if(c)open(G.find(g=>g.nr==c.dataset.n));
});
$('grid').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-fav]')){e.preventDefault();e.target.click()}});
$('q').addEventListener('input',e=>{F.q=e.target.value;renderAll()});
$('sort').onchange=e=>{F.sort=e.target.value;renderAll()};
$('pm').onclick=()=>{F.p=Math.max(0,F.p-1);renderAll()};
$('pp').onclick=()=>{F.p=Math.min(20,F.p+1);renderAll()};
$('morebtn').onclick=()=>{const o=$('filters').classList.toggle('open');$('morebtn').setAttribute('aria-expanded',o)};
$('reset').onclick=()=>{Object.assign(F,{q:'',p:0,t:0,types:[],age:0,ex:[],sort:'naam'});$('q').value='';$('sort').value='naam';renderAll()};
$('rnd').onclick=()=>{const L=G.filter(match);if(L.length)open(L[Math.floor(Math.random()*L.length)])};

/* ---------- help me kiezen ---------- */
const MAXR=10;
const txt=g=>(g.naam+' '+g.soort+' '+g.mechanismen+' '+g.thema).toLowerCase();
function tags(g){
 if(g._t)return g._t;const t=txt(g),z=new Set();
 if(g.vibe==='lachen'||g.speltype==='Party')z.add('lachen');
 if(g.speltype==='Rollen'||/bluf|verborgen rol|liegen|saboteur/.test(t))z.add('bluf');
 if(g.vibe==='denken'||((g.speltype==='Strategisch'||g.speltype==='Denken')&&g.w>=2))z.add('denken');
 if(/puzzel|logica|deductie|escape|code kraken|abstract/.test(t))z.add('denken');
 if(g.vibe==='luchtig'||g.speltype==='Geluk'||/dobbel|kans/.test(t))z.add('luchtig');
 if(/woord|quiz|raad|vragen|weetje|letter|trivia|uitspraken|hints/.test(t))z.add('woorden');
 if(g.speltype==='Behendigheid'||/behendig|snelheid|reactie|werp|balanc|verwijderen|stapel|grijp/.test(t))z.add('actie');
 if(g.coop||g.vibe==='samen')z.add('samen');
 const modes=new Set();if(g.coop||g.vibe==='samen')modes.add('samen');else modes.add('tegen');
 if(g.teams||/team|ploeg|dorp|verborgen rol/.test(t))modes.add('teams');
 const vorm=/dobbel|roll|write|invullen/.test(t)?'dobbel':/kaart|slagen|card|deck/.test(t)?'kaart':/quiz|vragen|uitspraken|raadsels|woorden/.test(t)?'praat':'bord';
 const pest=/pesten|take that|spelers vallen af|slaan|aanval|stelen|uitschakel|failliet/.test(t);
 const luid=z.has('lachen')||z.has('actie')||z.has('bluf');
 return g._t={z,modes,vorm,pest,luid}}
const ANY='*';
const QS=[
 {k:'p',t:'Met hoeveel spelen jullie?',h:'Tel jezelf ook mee.',num:true,o:[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],[8,'7–8'],[10,'9 of meer']]},
 {k:'t',t:'Hoeveel tijd hebben jullie?',h:'Uitleg van de regels niet meegerekend.',o:[[15,'Een kwartiertje','snel tussendoor'],[30,'Een halfuurtje','een potje of twee'],[60,'Een uurtje','rustig de tijd'],[ANY,'Maakt niet uit','lang mag ook']]},
 {k:'a',t:'Wie spelen er mee?',h:'De jongste speler telt.',o:[[6,'Kleine kinderen','jonger dan 8'],[10,'Kinderen vanaf 8',''],[13,'Tieners','vanaf 12'],[18,'Alleen volwassenen','ook spellen voor 16+']]},
 {k:'m',t:'Tegen elkaar of samen?',h:'Hoe spelen jullie het liefst?',skip:()=>A.p===1,o:[['tegen','Ieder voor zich','wie wint er?'],['teams','In teams','twee ploegen'],['samen','Samen tegen het spel','winnen of verliezen als groep'],[ANY,'Maakt niet uit','']]},
 {k:'z',t:'Waar hebben jullie zin in?',h:'Kies wat het best bij de sfeer past.',o:[['lachen','Lachen en gekheid','luid en gezellig'],['bluf','Bluffen en elkaar doorzien','wie liegt er?'],['denken','Slim plannen en puzzelen','even nadenken'],['luchtig','Iets luchtigs met geluk','dobbelen, kaarten, weinig gepieker'],['woorden','Woorden, weetjes en raden','praten en raden'],['actie','Behendigheid en snelheid','snel zijn, rustige hand'],[ANY,'Verras ons','alles mag']]},
 {k:'w',t:'Hoeveel uitleg mag het spel vragen?',h:'Hoe snel willen jullie kunnen beginnen?',o:[[1,'Meteen beginnen','in twee minuten uitgelegd'],[2,'Wat uitleg is oké','vijf tot tien minuten'],[3,'Graag een uitdaging','we lezen de regels wel'],[ANY,'Maakt niet uit','']]},
 {k:'v',t:'Wat voor spel nemen we uit de kast?',h:'Nog even verfijnen.',o:[['bord','Een bordspel','met een speelbord of tegels'],['kaart','Een kaartspel','klein doosje, snel op tafel'],['dobbel','Iets met dobbelstenen','gooien en invullen'],['praat','Vragen en raden','praten, quiz, raadsels'],[ANY,'Maakt niet uit','']]},
 {k:'x',t:'Mag je elkaar pesten?',h:'Aanvallen, stelen of iemand uitschakelen.',o:[[true,'Ja, graag','gemeen mag'],[false,'Liever niet','vriendelijk spel'],[ANY,'Maakt niet uit','']]},
 {k:'l',t:'Rustig of luid?',h:'',o:[['rustig','Rustig','geconcentreerd aan tafel'],['luid','Luid en druk','roepen en lachen'],[ANY,'Maakt niet uit','']]},
 {k:'c',t:'Welk soort spel spreekt je het meest aan?',h:'De kleur van de kaart in de kast.',o:[...Object.keys(K).map(k=>[k,k]),[ANY,'Maakt niet uit','']]}];
let A={},F2=new Set(),hist=[],curQ=null;
const PEEK=G.filter(g=>!isExp(g)&&okImg(g.img)).sort(()=>Math.random()-.5).slice(0,10);
function fits(g,X){
 const p=X.p,t=X.t,a=X.a,m=X.m,T=tags(g);
 if(p!=null&&(p<g.pmin||(p>g.pmax&&!(p>=10&&g.pmax>=8))))return false;
 if(t!=null&&t!==ANY&&g.tmin>t*1.25)return false;
 if(a!=null&&a<18&&(g.age>a||g.age>=16))return false;
 if(m!=null&&m!==ANY&&!T.modes.has(m))return false;
 if(X.z!=null&&X.z!==ANY&&!T.z.has(X.z))return false;
 if(X.w!=null&&X.w!==ANY&&Math.abs(X.w-g.w)>1)return false;
 if(X.v!=null&&X.v!==ANY&&T.vorm!==X.v)return false;
 if(X.x!=null&&X.x!==ANY&&T.pest!==X.x)return false;
 if(X.l!=null&&X.l!==ANY&&(X.l==='luid')!==T.luid)return false;
 if(X.c!=null&&X.c!==ANY&&g.speltype!==X.c)return false;
 return true}
const pool=X=>G.filter(g=>!lent(g)&&(EXP||!isExp(g))&&fits(g,X));
function score(g){
 const a=A.a,t=A.t;let s=0;
 if(A.w&&A.w!==ANY)s+=3-Math.abs(A.w-g.w)*1.8;
 if(t&&t!==ANY&&g.tmax<=t)s+=1;
 if(a>=13&&g.age<=6)s-=a>=18?3:1.5;
 if(a>=18&&g.age>=12)s+=1;
 if(a<=6&&g.age<=6)s+=1.5;
 if(g.drink)s-=1.5;
 if(isFav(g))s+=2;
 if(isPlayed(g))s-=1.2;
 if(A.p>=g.pmin&&A.p<=g.pmax){const mid=(g.pmin+Math.min(g.pmax,8))/2;s+=.8-Math.min(.8,Math.abs(A.p-mid)*.15)}
 return s+Math.random()*.6}
const ZW={lachen:'om mee te lachen',bluf:'bluffen en doorzien',denken:'slim plannen',luchtig:'luchtig, met wat geluk',woorden:'woorden en raden',actie:'snel en behendig',samen:'samen tegen het spel'};
function reason(g){const T=tags(g),r=[`${pl(g)} spelers`,tm(g)];
 const z=A.z&&A.z!==ANY&&T.z.has(A.z)?A.z:[...T.z][0];if(z)r.push(ZW[z]);
 if(A.m==='teams')r.push('in teams');else if(T.modes.has('samen')&&z!=='samen')r.push('samen tegen het spel');
 r.push(['','snel uitgelegd','wat uitleg nodig','echte uitdaging'][g.w]||'');return r.filter(Boolean).join(' · ')}
function summary(){const p=QS[0].o.find(o=>o[0]===A.p),t=QS[1].o.find(o=>o[0]===A.t);
 return `Voor ${p?p[1]:''} ${A.p===1?'speler':'spelers'}${t&&A.t!==ANY?', '+t[1].toLowerCase():''}.`}
const expToggleHtml=()=>(window.VR?VR.toggleHtml():'')+expToggle0();
const expToggle0=()=>{const n=G.filter(g=>isExp(g)&&!lent(g)).length;return n?`<button class="lnk exp-toggle" id="exptog2">${EXP?'Uitbreidingen niet meetellen':`Uitbreidingen ook meetellen (${n})`}</button>`:''};
function narrows(o,k,n){const c=o.filter(x=>x[0]!==ANY).map(x=>pool({...A,[k]:x[0]}).length).filter(v=>v>0);return c.length>1||c.some(v=>v<n)}
function nextQ(){
 const n=pool(A).length;
 if(Object.keys(A).length&&n<=MAXR)return null;
 const base=QS.filter(q=>!(q.skip&&q.skip()));
 for(const [i,q] of base.entries())if(!(q.k in A)&&(i<3||narrows(q.o,q.k,n)))return q;
 for(const q of base)if(A[q.k]===ANY&&!F2.has(q.k)){const o=q.o.filter(x=>x[0]!==ANY);
  if(narrows(o,q.k,n))return {...q,o,forced:true,h:'Er passen nog '+n+' spellen. Kies toch één antwoord, dan wordt de lijst korter.'}}
 return null}
function results(){
 const v=$('v-kiezen');
 let R=pool(A).map(g=>[score(g),g]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);if(results.cut)R=R.slice(0,MAXR);
 const top=R.slice(0,3),rest=R.slice(3);
 v.innerHTML=`<section class="qcard res"><h2>${R.length===1?'Dit spel past perfect':'Deze '+R.length+' spellen passen'}</h2>
 <p class="why">${esc(summary())} ${R.length>3?'Onze drie favorieten staan bovenaan.':''} Tik op een spel voor meer uitleg.</p>
 <div class="exp-toggle-row">${expToggleHtml()}</div>
 <div class="top">${top.map((g,i)=>`<button class="pick" style="--c:${K[g.speltype]||'#555'}" data-n="${g.nr}"><div>${art(g)}</div><div><span class="medal">${['Beste keuze','Ook een aanrader','Of probeer'][i]}</span><h3>${esc(spelNaam(g))}</h3><p>${esc(reason(g))}</p></div></button>`).join('')}</div>
 ${rest.length?`<h3 style="margin:24px 0 10px;font-size:22px">Past ook</h3><div class="grid" style="padding:0">${rest.map(cardHtml).join('')}</div>`:''}
 <div class="btnrow">${SK.owner&&R.filter(g=>!g.drink).length>=2?'<button class="btn" id="ssvote">Samen stemmen</button>':''}<button class="btn" id="again">Opnieuw kiezen</button>${hist.length?'<button class="btn sec" id="back2">← Vorige vraag</button>':''}</div></section>`;
 v.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>open(G.find(g=>g.nr==b.dataset.n)));
 if($('ssvote'))$('ssvote').onclick=()=>extraAction('startVote',R.filter(g=>!g.drink).slice(0,10));
 $('again').onclick=()=>{A={};F2=new Set();hist=[];renderQ()};
 if($('back2'))$('back2').onclick=back;
 if($('exptog2'))$('exptog2').onclick=toggleExp;
}
function back(){const h=hist.pop();if(!h)return;A=h.A;F2=h.F2;renderQ()}
function renderQ(){
 const v=$('v-kiezen');results.cut=false;
 if(!G.length){v.innerHTML=SK.owner?'<section class="qcard"><h2>Welkom bij Shelf &amp; Share!</h2><p>Voeg je eerste spellen toe. Kies daarna samen wat jullie spelen en deel je kast met vrienden.</p><button class="btn" id="ssfirst">Voeg je eerste spel toe</button></section>':'<section class="qcard"><h2>Deze kast is nog leeg.</h2></section>';if($('ssfirst'))$('ssfirst').onclick=()=>{show('alle');addMenu()};return}
 const q=nextQ();curQ=q;if(!q)return results();
 const n=pool(A).length,total=EXP?G.length:G.filter(g=>!isExp(g)).length;
 const opts=q.o.map(([val,l,s],i)=>({val,l,s,i,c:pool({...A,[q.k]:val}).length}));
 v.innerHTML=`<section class="qcard"><div class="prog"><i class="on" style="flex:${Math.max(1,total-n)}"></i><i style="flex:${Math.max(1,n-MAXR)}"></i></div>
 <h2>${q.forced?'Toch even kiezen: ':''}${q.forced?q.t.charAt(0).toLowerCase()+q.t.slice(1):q.t}</h2><p class="hint">Vraag ${hist.length+1} · nog ${n} spellen over${q.h?' · '+q.h:''}</p>
 <div class="opts">${opts.map(o=>`<button class="opt${q.num?' num':''}" data-i="${o.i}"${o.c?'':' disabled'}><b>${o.l}</b>${o.s?`<span>${o.s}</span>`:''}<em class="n">${o.c?o.c+(o.c===1?' spel':' spellen')+(o.c<=MAXR?' · klaar':''):'geen spel'}</em></button>`).join('')}</div>
 <div class="qnav">${hist.length?'<button class="lnk" id="back">← Vorige vraag</button>':'<span></span>'}${hist.length>=2?'<button class="lnk" id="now">Toon de beste 10 nu</button>':'<button class="lnk" id="skip">Ik kijk liever zelf</button>'}</div>
 <div class="exp-toggle-row">${expToggleHtml()}</div>${SK.owner?'<div class="btnrow"><button class="btn sec" id="ssvoteall">Samen stemmen</button><button class="btn sec" id="ssrecommend">Aanraders voor jou</button></div>':''}</section>
 <h3 class="peek-t">Een greep uit de kast</h3><div class="peek">${PEEK.map(g=>`<button class="card" style="--c:${K[g.speltype]||'#555'}" data-n="${g.nr}"><div class="art">${art(g)}</div><h3>${esc(spelNaam(g))}</h3></button>`).join('')}</div>`;
 v.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{hist.push({A:{...A},F2:new Set(F2)});if(q.forced)F2.add(q.k);A[q.k]=q.o[b.dataset.i][0];renderQ();v.scrollIntoView({block:'start'})});
 v.querySelectorAll('.peek .card').forEach(b=>b.onclick=()=>open(G.find(g=>g.nr==b.dataset.n)));
 if($('ssvoteall'))$('ssvoteall').onclick=()=>extraAction('startVote',availableVote());
 if($('ssrecommend'))$('ssrecommend').onclick=()=>extraAction('recommend');
 if($('back'))$('back').onclick=back;
 if($('skip'))$('skip').onclick=()=>show('alle');
 if($('now'))$('now').onclick=()=>{results.cut=true;results()};
 if($('exptog2'))$('exptog2').onclick=toggleExp;
}

/* ---------- beheer ---------- */
let busy=false;
function renderAdmin(){
 const q=($('aq').value||'').toLowerCase();
 const L=OWN().filter(g=>!q||spelZoek(g).toLowerCase().includes(q));
 $('astat').textContent=SK.prem?`${OWN().length} spellen in je kast.`:`${OWN().length} van ${FREE} gratis plaatsen gebruikt.`;
 {const f=$('fullv');if(f){f.hidden=!!SK.prem;f.onclick=()=>window.PAY&&PAY.toon()}}
 $('alist').innerHTML=L.map(g=>{
  const base=baseOf(g);
  const meta=lent(g)?`<em class="alent">Bij ${esc(g.uitgeleend)}${g.uitgeleendOp?' · '+esc(new Date(g.uitgeleendOp+'T12:00').toLocaleDateString('nl-BE',{day:'numeric',month:'short'})):''}</em>`:base?`Uitbreiding van ${esc(spelNaam(base))}`:`${esc(g.speltype)} · ${pl(g)} spelers · ${esc(g.tijd)}′`;
  return `<div class="arow" style="--c:${K[g.speltype]||'#555'}"><div class="athumb">${art(g)}</div><div class="ainfo"><b>${esc(spelNaam(g))}</b><span>${meta}</span></div>${lent(g)?`<button class="chip" data-back="${g.nr}">Terug</button>`:''}<button class="chip" data-e="${g.nr}">Aanpassen</button></div>`;
 }).join('')||'<p class="empty">Geen spel gevonden.</p>';
}
$('aq').addEventListener('input',renderAdmin);
$('alist').addEventListener('click',e=>{const k=e.target.closest('[data-back]');if(k){if(busy)return;const g=G.find(x=>x.nr==k.dataset.back);const ng={...g};delete ng.uitgeleend;delete ng.uitgeleendOp;save(G.map(x=>x.nr===g.nr?ng:x),`${spelNaam(g)} staat terug in de kast.`);return}
 const b=e.target.closest('[data-e]');if(b)edit(G.find(g=>g.nr==b.dataset.e))});

$('copyall').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(G,null,1));toast('De lijst staat op je klembord.')}catch(e){toast('Kopiëren lukte niet in deze weergave.')}};

const num=(v,d)=>{const n=parseInt(v,10);return Number.isFinite(n)&&n>=0?n:d};
/* Foto's krijgen dezelfde 'studiolook' als de vaste doosfoto's:
   een donkere, wazige achtergrond, ruimte onder de doos en een zachte weerspiegeling. */
function photoStudio(bm){
 const S=600,c=document.createElement('canvas');c.width=c.height=S;
 const x=c.getContext('2d');x.imageSmoothingQuality='high';
 /* achtergrond: foto scherp genoeg vullen, dan wazig en donker maken */
 const cover=Math.max(S/bm.width,S/bm.height)*1.08;
 x.save();x.filter='blur(30px) brightness(.74) saturate(.95)';
 x.drawImage(bm,(S-bm.width*cover)/2,(S-bm.height*cover)/2,bm.width*cover,bm.height*cover);
 x.restore();
 const bg=x.createLinearGradient(0,0,0,S);
 bg.addColorStop(0,'rgba(14,16,20,.18)');
 bg.addColorStop(.55,'rgba(14,16,20,.42)');
 bg.addColorStop(1,'rgba(8,10,13,.78)');
 x.fillStyle=bg;x.fillRect(0,0,S,S);
 /* de doos zelf, met ruimte onderaan voor de weerspiegeling */
 const maxW=S*.84,maxH=S*.68,ct=Math.min(maxW/bm.width,maxH/bm.height);
 const w=bm.width*ct,h=bm.height*ct,x0=(S-w)/2,y0=S*.45-h/2;
 const fg=document.createElement('canvas');fg.width=fg.height=S;
 fg.getContext('2d').drawImage(bm,x0,y0,w,h);
 /* spiegel de doos naar beneden en laat ze zachtjes wegvallen */
 const ref=document.createElement('canvas');ref.width=ref.height=S;
 const rx=ref.getContext('2d');
 rx.translate(0,2*(y0+h));rx.scale(1,-1);rx.drawImage(fg,0,0);
 rx.setTransform(1,0,0,1,0,0);
 const fadeH=Math.min(S-(y0+h),h*.55);
 rx.globalCompositeOperation='destination-in';
 const fade=rx.createLinearGradient(0,y0+h,0,y0+h+fadeH);
 fade.addColorStop(0,'rgba(0,0,0,.45)');fade.addColorStop(1,'rgba(0,0,0,0)');
 rx.fillStyle=fade;rx.fillRect(0,y0+h,S,fadeH);
 x.globalAlpha=.75;x.drawImage(ref,0,0);x.globalAlpha=1;
 /* schaduw onder de doos, net als op de vaste foto's */
 x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=28;x.shadowOffsetX=3;x.shadowOffsetY=12;
 x.drawImage(fg,0,0);x.restore();
 return c;
}
function edit(g,barcode=null){
 SK.pendingBarcode=barcode;
 const isNew=!g;
 const d=g?{...g}:{naam:'',speltype:'Party',pmin:2,pmax:4,tmin:30,tmax:30,age:8,thema:'',soort:'',mechanismen:'',beschrijving:'',w:1,vibe:'luchtig',teams:false,img:''};
 let newImg=d.img;
 const opt=(arr,cur)=>arr.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(cur)?' selected':''}>${esc(l)}</option>`).join('');
 const bases=OWN().filter(x=>x.nr!==d.nr&&!isExp(x)).sort((a,b)=>spelSort(a,b)).map(x=>[x.nr,spelNaam(x)]);
 const baseOpt='<option value="">Nee, dit is een basisspel</option>'+opt(bases,d.uitbreidingVan||'');
 openSheet(K[d.speltype]||'#555',`<form id="ef" class="ef" novalidate>
 <h2 id="sh-t">${isNew?'Spel toevoegen':'Spel aanpassen'}</h2>
 ${!isNew&&window.LANG!=='nl'?'<p class="adm-note">Je bewerkt de oorspronkelijke spelgegevens.</p>':''}
 <div class="ephoto"><div class="athumb big" id="eimg">${art(d)}</div>
  ${SK.owner?`<label class="chip filebtn">Foto kiezen<input type="file" id="efile" accept="image/*" hidden></label><span class="adm-note" id="ephs"></span>`:''}</div>
 <label>Naam<input name="naam" required value="${esc(d.naam)}"></label>
 <label>Uitbreiding van<select name="uitbreidingVan">${baseOpt}</select></label>
 <p class="adm-note">Kies het basisspel als dit een uitbreiding is. Uitbreidingen staan standaard niet tussen de keuzes.</p>
 <label>Soort spel (kleur)<select name="speltype">${opt(Object.keys(K).map(k=>[k,k]),d.speltype)}</select></label>
 <div class="two"><label>Spelers van<input name="pmin" type="number" min="1" inputmode="numeric" value="${d.pmin}"></label><label>tot<input name="pmax" type="number" min="1" inputmode="numeric" value="${d.pmax}"></label></div>
 <div class="two"><label>Minuten van<input name="tmin" type="number" min="1" inputmode="numeric" value="${d.tmin}"></label><label>tot<input name="tmax" type="number" min="1" inputmode="numeric" value="${d.tmax}"></label></div>
 <div class="two"><label>Vanaf leeftijd<input name="age" type="number" min="0" inputmode="numeric" value="${d.age}"></label><label>Moeilijkheid<select name="w">${opt([[1,'Snel uitgelegd'],[2,'Wat uitleg nodig'],[3,'Echte uitdaging']],d.w)}</select></label></div>
 <label>Sfeer (voor de vragenlijst)<select name="vibe">${opt(Object.entries(VIBE),d.vibe)}</select></label>
 <label class="chk"><input type="checkbox" name="teams"${d.teams?' checked':''}> Je speelt in teams</label>
 <label>Thema<input name="thema" value="${esc(d.thema)}"></label>
 <label>Soort spel (vrij)<input name="soort" value="${esc(d.soort)}" placeholder="bv. Kaartspel, Dobbelspel"></label>
 <label>Hoe speel je<input name="mechanismen" value="${esc(d.mechanismen)}" placeholder="bv. Handelen, sets verzamelen"></label>
 <label>Beschrijving<textarea name="beschrijving" rows="4">${esc(d.beschrijving)}</textarea></label>
 <fieldset class="lendf"><legend>Uitgeleend</legend>
 <div class="two"><label>Aan wie<input name="uitgeleend" value="${esc(d.uitgeleend||'')}" placeholder="leeg = in de kast"></label><label>Sinds<input name="uitgeleendOp" type="date" value="${esc(d.uitgeleendOp||'')}"></label></div></fieldset>
 <label>Spelregels in het kort (één stap per regel)<textarea name="regels" rows="6" placeholder="Doel: …&#10;Opzet: …&#10;Beurt: …&#10;Einde: …">${esc((d.regels||[]).join('\n'))}</textarea></label>
 <p class="err" id="eerr" role="alert"></p>
 <div class="close erow"><button type="button" class="btn sec" id="ecancel">Annuleren</button>${isNew?'':'<button type="button" class="btn danger" id="edel">Uit mijn kast</button>'}<button type="submit" class="btn" id="esave">Opslaan</button></div>
 </form>`);
 const f=$('ef');
 f.querySelector('[name=naam]').focus();
 if(isNew){SK.loadCatalog?.().then(()=>{if(f.isConnected&&f.elements.naam.value)f.elements.naam.dispatchEvent(new Event('input'))}).catch(e=>console.warn('Bibliotheek:',e));f.elements.naam.addEventListener('input',()=>{const q=norm(f.elements.naam.value);
  const hit=q.length<3?[]:SK.CAT.filter(x=>!OWN().some(y=>y.nr===x.nr)&&[x.naam,spelNaam(x)].some(n=>norm(n).includes(q)||lev(norm(n),q)<=2)).slice(0,3);
  $('eerr').innerHTML=hit.length?'Staat al in de bibliotheek: '+hit.map(x=>`<button type="button" class="chip" data-addcat="${x.nr}">${esc(spelNaam(x))} toevoegen</button>`).join(' '):'';
  $('eerr').querySelectorAll('[data-addcat]').forEach(b=>b.onclick=()=>addFromCat(Number(b.dataset.addcat)));});}
 f.speltype.onchange=()=>$('sh').style.setProperty('--c',K[f.speltype.value]);
 /* Kies je een basisspel, dan wordt 'soort' automatisch 'Uitbreiding'.
    Haal je die keuze weg, dan komt de vorige tekst terug. */
 const soortIn=f.elements.soort;
 let soortWas=soortIn.value, soortAuto=false;
 soortIn.addEventListener('input',()=>{if(soortIn.value!=='Uitbreiding')soortAuto=false});
 f.elements.uitbreidingVan.onchange=e=>{
  if(e.target.value){
   if(soortIn.value!=='Uitbreiding'){soortWas=soortIn.value;soortIn.value='Uitbreiding';soortAuto=true}
  }else if(soortAuto){soortIn.value=soortWas;soortAuto=false}
 };
 $('ecancel').onclick=()=>{if(!busy)close()};
 if($('efile'))$('efile').onchange=async e=>{const file=e.target.files[0];if(!file)return;
  $('ephs').textContent='Foto bewerken…';busy=true;
  try{const bm=await createImageBitmap(file);
   const path='foto:nieuw'+Date.now();LOCALIMG[path]=photoStudio(bm).toDataURL('image/jpeg',0.8);newImg=path;
   $('eimg').innerHTML=art({...d,img:newImg});$('ephs').textContent='Foto klaar. Vergeet niet op Opslaan te tikken.';
  }catch(err){$('ephs').textContent='Uploaden lukte niet. Probeer een andere foto.'}finally{busy=false}};
 if($('edel'))$('edel').onclick=()=>{
  const b=$('edel');if(b.dataset.sure){
   save(G.filter(x=>x.nr!==g.nr),`${spelNaam(g)} is uit je kast gehaald.`);
   return}
  b.dataset.sure='1';b.textContent='Zeker? Tik nog eens';};
 f.onsubmit=e=>{e.preventDefault();if(busy)return;
  const v=n=>f.elements[n].value.trim();
  const naam=v('naam');if(!naam){$('eerr').textContent='Geef het spel een naam.';return}
  let pmin=num(v('pmin'),1),pmax=num(v('pmax'),pmin),tmin=num(v('tmin'),15),tmax=num(v('tmax'),tmin),age=num(v('age'),0);
  if(pmax<pmin)[pmin,pmax]=[pmax,pmin];if(tmax<tmin)[tmin,tmax]=[tmax,tmin];
  const vibe=v('vibe');
  const ng={...(g||{}),nr:g?g.nr:Math.max(0,...G.map(x=>x.nr))+1,naam,speltype:v('speltype'),pmin,pmax,tmin,tmax,age,
   spelers:pmin===pmax?String(pmin):pmin+'-'+pmax,tijd:tmin===tmax?String(tmin):tmin+'-'+tmax,leeftijd:age+'+',
   thema:v('thema').slice(0,80),soort:v('soort').slice(0,60),mechanismen:v('mechanismen').slice(0,200),beschrijving:v('beschrijving').slice(0,1000),regels:v('regels').split('\n').map(x=>x.trim().slice(0,400)).filter(Boolean).slice(0,12),
   uitgeleend:v('uitgeleend'),uitgeleendOp:v('uitgeleend')?(v('uitgeleendOp')||new Date().toISOString().slice(0,10)):'',
   w:num(v('w'),1),vibe,coop:vibe==='samen',teams:f.elements.teams.checked,img:newImg};
  if(v('uitbreidingVan'))ng.uitbreidingVan=Number(v('uitbreidingVan'));else delete ng.uitbreidingVan;
  const NG=g?G.map(x=>x.nr===g.nr?ng:x):[...G,ng];
  save(NG,isNew?`${naam} is toegevoegd.`:`${naam} is aangepast.`);
 };
}
/* Opslaan in Firebase. We vergelijken de nieuwe lijst met de oude en sturen alleen wat veranderd is:
   - algemene gegevens van een spel -> bibliotheek (enkel de maker of de beheerder mag die wijzigen)
   - uitgeleend en foto -> privé, enkel voor de eigenaar van de kast */
const CATF=['naam','speltype','pmin','pmax','tmin','tmax','age','thema','soort','mechanismen','beschrijving','regels','w','vibe','coop','teams','uitbreidingVan','spelers','tijd','leeftijd'];
const catOf=g=>{const c={};CATF.forEach(k=>{if(g[k]!==undefined)c[k]=g[k]});return c};
const same=(a,b)=>JSON.stringify(catOf(a))===JSON.stringify(catOf(b));
async function save(NG,msg){
 busy=true;const lock=v=>document.querySelectorAll('#sh button,#sh input,#sh select,#sh textarea').forEach(x=>x.disabled=v);lock(true);
 const err=$('eerr');if(err)err.textContent='Opslaan…';
 let extra='';
 try{
  const own=OWN(),old=new Map(own.map(g=>[g.nr,g])),keep=new Set(NG.filter(g=>!g._eig).map(g=>g.nr));
  for(const g of own)if(!keep.has(g.nr))await SK.removeNr(g.nr);
  for(const g of NG.filter(g=>!g._eig)){
   const o=old.get(g.nr);
   if(!o){
    if(!SK.prem&&OWN().length>=FREE)throw{limit:true};
    g.nr=SK.newNr();await SK.createGame(catOf(g),g.nr);await SK.addNrs([g.nr]);
    if(SK.pendingBarcode){const code=SK.pendingBarcode;SK.pendingBarcode=null;try{await SK.linkBarcode(code,g.nr)}catch(e){extra=' Het spel is toegevoegd, maar de barcode kon niet gekoppeld worden.'}}
   }else if(!same(o,g)){
    if(SK.canEdit(g.nr))await SK.updateGame(catOf(g),g.nr);
    else{await SK.melding(g.nr,'Voorstel tot aanpassing: '+JSON.stringify(catOf(g)).slice(0,450));extra=' Algemene gegevens past enkel de maker aan: je voorstel is doorgestuurd.';Object.assign(g,catOf(o))}
   }
   if(!o||(o.uitgeleend||'')!==(g.uitgeleend||'')||(o.uitgeleendOp||'')!==(g.uitgeleendOp||''))
    if(o||g.uitgeleend)await SK.setLent(g.nr,g.uitgeleend||'',g.uitgeleendOp||'');
   if(typeof g.img==='string'&&g.img.startsWith('foto:nieuw')){const d=LOCALIMG[g.img];await SK.setFoto(g.nr,d);LOCALIMG['foto:'+g.nr]=d;g.img='foto:'+g.nr}
  }
 }catch(e){
  busy=false;lock(false);
  if(e&&e.limit&&window.PAY){PAY.toon(`De gratis versie houdt ${FREE} spellen bij.`);return}
  const t=e&&e.limit?`De gratis versie houdt ${FREE} spellen bij.`:!navigator.onLine?'Je bent offline. Opslaan lukt pas met internet.':errText(e,'Opslaan lukte niet. Probeer het zo meteen opnieuw.');
  console.error(e);if(err)err.textContent=t;else toast(t);return}
 busy=false;lock(false);
 G.length=0;G.push(...NG);sortG();SK.cacheSnapshot?.();
 close();setSub();renderAdmin();renderQ();if(!$('v-alle').hidden)renderAll();if(!$('v-home').hidden)renderHome();toast(msg+extra);
}

/* ---------- bibliotheek: spellen van iedereen ---------- */
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
function lev(a,b){const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]}
async function addFromCat(nr){
 if(busy)return;if(!SK.prem&&OWN().length>=FREE){if(window.PAY)PAY.toon(`De gratis versie houdt ${FREE} spellen bij.`);else toast(`De gratis versie houdt ${FREE} spellen bij.`);return}
 const c=SK.CAT.find(x=>x.nr===nr);if(!c)return;busy=true;
 try{await SK.addNrs([nr]);G.push(SK.toGame(c));sortG();SK.cacheSnapshot?.();setSub();renderAdmin();renderQ();if(!$('v-alle').hidden)renderAll();if(!$('v-home').hidden)renderHome();close();toast(`${spelNaam(c)} staat in je kast.`)}
 catch(e){console.error(e);toast(errText(e,'Toevoegen lukte niet. Probeer het opnieuw.'))}finally{busy=false}}
async function bieb(){
 if(busy)return;busy=true;
 openSheet('#e8590c','<div class="ef"><h2 id="sh-t">Bibliotheek</h2><p>Laden…</p><button class="btn sec" id="bloadingclose">Sluiten</button></div>');
 $('bloadingclose').onclick=close;
 try{await SK.loadCatalog()}catch(e){if($('bloadingclose')){const p=document.querySelector('#sh p');p.textContent=errText(e,'Laden lukte niet. Probeer opnieuw.');$('bloadingclose').textContent='Sluiten'}return}finally{busy=false}
 if(!$('bloadingclose')||!$('sheet').classList.contains('show'))return;
 openSheet('#e8590c',`<div class="ef ss-library"><h2 id="sh-t">Bibliotheek</h2>
 <input class="search" id="bq" type="search" placeholder="Zoek een spel" aria-label="Zoek in de bibliotheek">
 <div class="ss-library-tools"><label for="bletter">Beginletter</label><select class="langsel" id="bletter"><option value="">Alle letters</option></select></div>
 <p class="adm-note ss-library-count" id="bcount" role="status" aria-live="polite"></p>
 <div class="alist" id="blist"></div><button type="button" class="btn sec ss-more" id="bmore">Toon meer spellen</button>
 <div class="close erow"><button type="button" class="btn sec" id="bclose">Sluiten</button><button type="button" class="btn" id="bnew">+ Nieuw spel</button></div></div>`);
 const first=x=>{const c=norm(spelNaam(x)).charAt(0).toUpperCase();return /^[A-Z]$/.test(c)?c:'#'};
 const letters=[...new Set(SK.CAT.map(first))].sort();
 for(const l of letters){const o=document.createElement('option');o.value=l;o.textContent=l;$('bletter').append(o)}
 const sorted=SK.CAT.slice().sort((a,b)=>spelSort(a,b));const PAGE=40;let shown=PAGE;
 const draw=()=>{const q=norm($('bq').value),letter=$('bletter').value;
  const L=sorted.filter(x=>(!letter||first(x)===letter)&&(!q||[x.naam,spelNaam(x)].some(n=>norm(n).includes(q))));
  const visible=L.slice(0,shown),owned=new Set(OWN().map(g=>g.nr));
  $('bcount').textContent=`${visible.length} van ${L.length} spellen getoond`;$('bmore').hidden=visible.length>=L.length;
  $('blist').innerHTML=visible.map(x=>{const inK=owned.has(x.nr);return `<div class="arow ss-library-row" style="--c:${K[x.speltype]||'#555'}"><div class="athumb"><div class="ph">${esc(ini(spelNaam(x)))}</div></div><div class="ainfo"><b>${esc(spelNaam(x))}</b><span>${esc(x.speltype)} · ${pl(x)} spelers · ${esc(x.tijd)}′</span></div>${inK?'<em class="adm-note">In je kast</em>':`<div class="ss-library-buttons"><button class="chip" data-addcat="${x.nr}">Toevoegen</button> <button class="chip" data-wish="${x.nr}" aria-pressed="${isWish(x)}">${isWish(x)?'Op verlanglijst':'Verlanglijst'}</button></div>`}</div>`}).join('')||'<p class="empty">Niet gevonden. Voeg het toe als nieuw spel.</p>';
  $('blist').querySelectorAll('[data-addcat]').forEach(b=>b.onclick=()=>addFromCat(Number(b.dataset.addcat)));$('blist').querySelectorAll('[data-wish]').forEach(b=>b.onclick=()=>{const x=SK.CAT.find(g=>g.nr===Number(b.dataset.wish));if(x){toggleWish(x);draw()}})};
 $('bq').oninput=()=>{$('bletter').value='';shown=PAGE;draw()};$('bletter').onchange=()=>{$('bq').value='';shown=PAGE;draw()};$('bmore').onclick=()=>{shown+=PAGE;draw()};
 draw();$('bclose').onclick=close;$('bnew').onclick=()=>edit(null);
}

function extraAction(name,...args){if(window.ShelfExtra?.[name])return window.ShelfExtra[name](...args);toast('De functie wordt nog geladen. Probeer opnieuw.')}
function availableVote(){return OWN().filter(g=>!lent(g)&&!isExp(g)&&!g.drink)}
function addMenu(){
 if(!SK.owner)return;
 openSheet('#e8590c',`<div class="ef ss-addmenu"><h2 id="sh-t">Spel toevoegen</h2>
 <button class="ss-action-row" id="ssscan">${I.scan}<span><b>Barcode scannen</b><small>Scan de doos of vul de cijfers in</small></span>${I.arrow}</button>
 <button class="ss-action-row" id="bieb">${I.search}<span><b>Zoeken in de bibliotheek</b><small>Vind een bestaand gezelschapsspel</small></span>${I.arrow}</button>
 <button class="ss-action-row" id="add">${I.plus}<span><b>Handmatig toevoegen</b><small>Voor spellen die nog niet bekend zijn</small></span>${I.arrow}</button>
 <button class="btn sec" id="ssaddclose">Sluiten</button></div>`);
 $('ssscan').onclick=()=>extraAction('scan');$('bieb').onclick=bieb;$('add').onclick=()=>edit(null);$('ssaddclose').onclick=close;
}
function renderHome(){
 if(!SK.owner)return;
 const count=availableVote().length;
 $('v-home').innerHTML=`<section class="ss-welcome"><h2>Wat spelen we vandaag?</h2></section>
 <button class="ss-hero" id="sshomevote">${I.dice}<span><b>Samen een spel kiezen</b><small>Nodig vrienden uit en laat iedereen stemmen.</small></span>${I.arrow}</button>
 ${count<2?'<p class="adm-note ss-votehint">Voeg minstens twee beschikbare spellen toe om te stemmen.</p>':''}
 <div class="ss-homegrid">
 <button class="ss-homecard" id="sshomechoose">${I.spark}<b>Help me kiezen</b><small>Vind het juiste spel</small></button>
 <button class="ss-homecard" id="sshomecollection">${I.shelf}<b>Mijn spellenkast</b><small>${OWN().length} spellen in je kast.</small></button>
 <button class="ss-homecard" id="sshomeadd">${I.plus}<b>Spel toevoegen</b><small>Zoek of scan een spel</small></button>
 <button class="ss-homecard" id="sshomefriends">${I.users}<b>Mijn vrienden</b><small>Ontdek en leen spellen</small></button></div>
 <div class="ss-homefooter"><button class="btn sec" id="sshomerec">${I.heart}<span>Aanraders voor jou</span>${I.arrow}</button></div>`;
 $('sshomevote').onclick=()=>count<2?(show('alle'),addMenu()):extraAction('startVote',availableVote());
 $('sshomechoose').onclick=()=>show('kiezen');$('sshomecollection').onclick=()=>show('alle');$('sshomeadd').onclick=()=>{show('alle');addMenu()};$('sshomefriends').onclick=()=>show('vrienden');$('sshomerec').onclick=()=>extraAction('recommend');
}

/* ---------- tabs ---------- */
const defaultView=()=>SK.owner?'home':'kiezen';
function show(n){
 const views={home:'v-home',kiezen:'v-kiezen',alle:'v-alle',vrienden:'v-vrienden',beheer:'v-beheer',profiel:'v-profiel'};
 if(!views[n]||(!SK.owner&&!['kiezen','alle'].includes(n)))n=defaultView();
 const previous=Object.keys(views).find(k=>!$(views[k]).hidden);
 for(const [k,id] of Object.entries(views)){$(id).hidden=k!==n;const tab=$('t-'+k);if(tab)tab.setAttribute('aria-selected',k===(n==='beheer'?'alle':n))}
 if(n==='home')renderHome();if(n==='alle')renderAll();if(n==='beheer'||n==='profiel')renderAdmin();if(n==='vrienden'&&window.renderVrienden)window.renderVrienden();
 if(previous&&previous!==n)window.scrollTo(0,0);
 try{history.replaceState(null,'','#'+n)}catch(e){}
}
for(const k of ['home','kiezen','alle','vrienden','profiel'])$('t-'+k).onclick=()=>show(k);
window.addEventListener('hashchange',()=>show(location.hash.slice(1)||defaultView()));
renderQ();
$('ssadd').onclick=addMenu;$('ssaddmanage').onclick=addMenu;$('ssmanage').onclick=()=>show('beheer');$('ssbackcollection').onclick=()=>show('alle');
$('ssfavfilter').onclick=()=>{F.ex=F.ex.includes('fav')?F.ex.filter(x=>x!=='fav'):[...F.ex,'fav'];renderAll()};

/* ---------- eigenaar, QR-code en beheer ---------- */
if(SK.owner){$('sslegacy').onclick=()=>{if(confirm(window.tr('Oude voorkeuren aan dit account toevoegen?')))prefs?.importLegacy()};const vis=$('ssvisibility'),qr=$('showqr');const upd=()=>{vis.value=SK.visibility||'link';qr.disabled=vis.value!=='link'};upd();vis.onchange=async()=>{vis.disabled=true;const wanted=vis.value;try{const ok=await SK.setVisibility(wanted);$('ssprivstatus').textContent=ok?'Zichtbaarheid bewaard.':'Zichtbaarheid bewaard; delen met vrienden wordt opnieuw geprobeerd.'}catch(e){$('ssprivstatus').textContent=errText(e,'Zichtbaarheid bewaren lukte niet.')}finally{vis.disabled=false;upd()}};
 $('sswish').onclick=()=>extraAction('wishlist');$('offpref').checked=window.ShelfCore.cacheEnabled();$('offpref').onchange=e=>{window.ShelfCore.setCacheEnabled(e.target.checked);if(e.target.checked)SK.cacheSnapshot?.()};$('t-home').hidden=false;$('t-profiel').hidden=false;$('sscollectionactions').hidden=false;$('sscollectionlabel').textContent='Mijn kast';$('kname').value=SK.naam||'';
 let nt;$('kname').oninput=e=>{clearTimeout(nt);nt=setTimeout(async()=>{try{await SK.setNaam(e.target.value.trim());setSub()}catch(_){toast('Naam bewaren lukte niet.')}},600)}}
if(SK.owner)$('t-vrienden').hidden=false;
show(location.hash.slice(1)||defaultView());
/* voor vrienden.js */
window.APP={I,K,esc,art,pl,tm,ini,open,openSheet,close,toast,show,G,OWN,renderAdmin,renderAll,renderQ,setSub,sortG,lent,isFav,isPlayed,isWish,toggleWish,edit,bieb,addFromCat,baseOf,isExp,addMenu};
 if(prefs)prefs.onChange(v=>{if($('sslegacy'))$('sslegacy').hidden=!SK.owner||!prefs.hasLegacy();if($('sssync'))$('sssync').textContent=v.error?'Synchronisatie lukte niet. Je wijzigingen blijven lokaal bewaard.':v.pending?(navigator.onLine===false?'Voorkeuren lokaal bewaard. Synchronisatie volgt bij verbinding.':'Voorkeuren worden gesynchroniseerd…'):'Voorkeuren gesynchroniseerd';if(!$('v-alle').hidden)renderAll()});
$('showqr').onclick=async()=>{if(SK.visibility&&SK.visibility!=='link')return;try{$('qrimg').src=await SK.qr();$('qrurl').textContent=SK.guestUrl.replace(/^https:\/\//,'');$('qrview').hidden=false;$('qrclose').focus()}catch(e){toast(errText(e,'QR-code laden lukte niet. Probeer opnieuw.'))}};
$('qrclose').onclick=()=>{$('qrview').hidden=true};
$('logout2').onclick=()=>SK.logout();
$('delacct').onclick=()=>{
 openSheet('#b42318',`<div class="ef"><h2 id="sh-t">Account verwijderen</h2>
 <p>Je kast, je uitleenlijst, je foto's en je plaats in vriendengroepen worden definitief gewist. Spellen die je aan de gedeelde bibliotheek toevoegde, blijven daar staan, zonder je naam. Dit kan je niet ongedaan maken.</p>
 <p class="err" id="eerr" role="alert"></p>
 <div class="close erow"><button class="btn sec" id="dcan">Annuleren</button><button class="btn danger" id="dok">Definitief verwijderen</button></div></div>`);
 $('dcan').onclick=close;
 $('dok').onclick=async()=>{const b=$('dok');if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Zeker? Tik nog eens';return}
  busy=true;b.disabled=true;$('eerr').textContent='Bezig met verwijderen…';
  try{await SK.verwijderAccount()}catch(e){console.error(e);busy=false;b.disabled=false;$('eerr').textContent='Verwijderen lukte niet. Probeer het opnieuw.'}}};$('acctmail').textContent=SK.email||'';
if(SK.admin){const a=$('admin');a.hidden=false;
 a.innerHTML=`<h3>Beheerder</h3><p class="adm-note"><button class="lnk" id="imp">Mijn lijst (data/games.json) in de bibliotheek en mijn kast zetten</button> · <button class="lnk" id="impb">Populaire spellen in de bibliotheek zetten</button> · <button class="lnk" id="mld">Meldingen bekijken</button></p><div id="mlist"></div>`;
 $('imp').onclick=async()=>{if(busy)return;busy=true;$('imp').textContent='Bezig met importeren…';try{const n=await SK.importJitse();toast(n+' spellen geïmporteerd. De app laadt opnieuw.');setTimeout(()=>location.reload(),1500)}catch(e){console.error(e);$('imp').textContent='Importeren lukte niet: '+(e.message||e)}finally{busy=false}};
 $('impb').onclick=async()=>{if(busy)return;busy=true;$('impb').textContent='Bezig…';try{const n=await SK.importBieb();$('impb').textContent=n?n+' spellen toegevoegd aan de bibliotheek.':'Alles stond er al in.'}catch(e){console.error(e);$('impb').textContent='Lukte niet: '+(e.message||e)}finally{busy=false}};
 $('mld').onclick=async()=>{const L=await SK.meldingen();await SK.gamesFor(L.map(m=>m.nr));$('mlist').innerHTML=L.length?L.map(m=>`<p class="adm-note"><b>${esc(spelNaam(SK.CAT.find(x=>x.nr===m.nr)||{})||m.nr)}</b>: ${esc(m.tekst)}</p>`).join(''):'<p class="adm-note">Geen meldingen.</p>'}}
}

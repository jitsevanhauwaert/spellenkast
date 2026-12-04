{
/* ---------- markup ---------- */
const I={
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
 <div class="brand"><span class="logo">${I.dice}</span><div><h1>De spellenkast</h1><p id="sub"></p></div></div>
</div><div class="stripes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></header>
<nav class="tabs" role="tablist" id="tabs">
 <button class="tab" role="tab" id="t-kiezen" aria-selected="true">${I.spark}<span>Help me kiezen</span></button>
 <button class="tab" role="tab" id="t-alle" aria-selected="false">${I.grid}<span>Alle spellen</span></button>
 <button class="tab" role="tab" id="t-beheer" aria-selected="false" hidden>${I.gear}<span>Beheer</span></button>
</nav>
<div class="wrap">
<main id="v-kiezen"></main>
<main id="v-alle" hidden>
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
 <div class="count"><span id="cnt"></span><button class="lnk" id="exptog" hidden></button><button class="lnk" id="reset">Filters wissen</button></div>
 <div class="grid" id="grid"></div>
 <button class="fab" id="rnd" aria-label="Verras me met een willekeurig spel">${I.dice}<span>Verras me</span></button>
</main>
<main id="v-beheer" hidden>
 <div class="adm-top">
  <button class="btn" id="add">+ Spel toevoegen</button>
  <button class="btn sec" id="showqr">QR-code tonen</button>
  <input class="search" id="aq" type="search" placeholder="Zoek in de lijst…" aria-label="Zoek in de beheerlijst">
 </div>
 <p class="adm-note" id="astat">Wijzigingen worden opgeslagen in GitHub. Binnen ongeveer een minuut ziet iedereen de nieuwe lijst.</p>
 <div id="alist" class="alist"></div>
 <p class="adm-note"><button class="lnk" id="copyall">Hele lijst kopiëren als reservekopie</button> · <button class="lnk" id="logout">Beheer afsluiten op dit toestel</button></p>
</main>
</div>
<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><div class="sh" id="sh"></div></div>
<div class="qrview" id="qrview" role="dialog" aria-modal="true" aria-label="QR-code" hidden><div class="qrbox"><h2>Welk spel spelen we?</h2><p>Scan de code met je gsm-camera</p><img src="qr.svg" alt="QR-code naar de spellenkast" id="qrimg"><p class="qrurl">jitsevanhauwaert.github.io/spellenkast</p><button class="btn" id="qrclose">Sluiten</button></div></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`);

let G=Array.isArray(window.__G)?window.__G:[];
const GH={owner:'jitsevanhauwaert',repo:'spellenkast',branch:'main'};
const SITE='https://jitsevanhauwaert.github.io/spellenkast/';
const K={"Strategisch":"#1E3A8A","Denken":"#0F766E","Party":"#BE185D","Geluk":"#C2410C","Educatief":"#3F6212","Coöperatief":"#6D28D9","Rollen":"#3F3F46","Behendigheid":"#0369A1"};
const VIBE={lachen:'Lachen en chaos',denken:'Nadenken en plannen',luchtig:'Iets luchtigs',samen:'Samenwerken'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const pl=g=>g.pmin===g.pmax?String(g.pmin):g.pmin+'–'+g.pmax;
const tm=g=>(g.tmin===g.tmax?g.tmin:g.tmin+'–'+g.tmax)+' min';
const ini=n=>String(n).replace(/[^\p{L}\p{N} ]/gu,'').split(' ').filter(Boolean).slice(0,2).map(w=>/^\d+$/.test(w)?w:w[0]).join('').replace(/^(\d+).*/,'$1').toUpperCase();
const okImg=u=>typeof u==='string'&&(/^img\/[\w.-]+$/.test(u)||/^\/_blob\/[\w.-]+$/.test(u));
const art=g=>LOCALIMG[g.img]?`<img src="${LOCALIMG[g.img]}" alt="">`:!okImg(g.img)?`<div class="ph">${esc(ini(g.naam))}</div>`:`<img src="${esc(g.img)}" alt="" loading="lazy" onerror="this.outerHTML='<div class=ph>${esc(ini(g.naam))}</div>'">`;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sk_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('sk_'+k,JSON.stringify(v))}catch(e){}}};
const sortG=()=>G.sort((a,b)=>a.naam.localeCompare(b.naam,'nl',{sensitivity:'base'}));
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),3500)}
const lent=g=>!!(g.uitgeleend&&String(g.uitgeleend).trim());
/* Favorieten en 'gespeeld' blijven op dit toestel bewaard (geen account, geen GitHub-opslag). */
const FAV=new Set(store.get('fav',[]));
const PLAYED=new Set(store.get('played',[]));
const isFav=g=>FAV.has(g.nr);
const isPlayed=g=>PLAYED.has(g.nr);
function toggleFav(g){
 if(isFav(g))FAV.delete(g.nr);else FAV.add(g.nr);
 store.set('fav',[...FAV]);
}
function togglePlayed(g){
 if(isPlayed(g))PLAYED.delete(g.nr);else PLAYED.add(g.nr);
 store.set('played',[...PLAYED]);
}
/* Uitbreidingen: een uitbreiding verwijst met uitbreidingVan naar het nummer van het basisspel. */
const isExp=g=>!!(g.uitbreidingVan&&Number(g.uitbreidingVan)>0);
const baseOf=g=>isExp(g)?G.find(x=>x.nr==g.uitbreidingVan):null;
const expsOf=g=>G.filter(x=>x.uitbreidingVan==g.nr);
let EXP=!!store.get('exp',false);
const fdate=d=>{try{return new Date(d+'T12:00').toLocaleDateString('nl-BE',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};
const lentTxt=g=>(TOKEN?'Uitgeleend aan '+g.uitgeleend:'Nu uitgeleend')+(g.uitgeleendOp?' · sinds '+fdate(g.uitgeleendOp):'');
function setSub(){$('sub').textContent=`${G.length} spellen · van Jitse`}
setSub();

/* ---------- detail sheet ---------- */
function openSheet(color,html){const sh=$('sh');sh.style.setProperty('--c',color);sh.innerHTML=html;$('sheet').classList.add('show')}
function open(g){
 const bgimg=okImg(g.img)?`<img class="hbg" src="${esc(g.img)}" alt="">`:'';
 const base=baseOf(g),exps=expsOf(g);
 openSheet(K[g.speltype]||'#555',`<div class="handle"></div><button class="x" id="shx" aria-label="Sluiten">${I.close}</button>
 <div class="hero">${bgimg}<div class="hart">${art(g)}</div></div>
 <div class="hbody"><span class="badge">${esc(g.speltype)}</span><h2 id="sh-t">${esc(g.naam)}</h2>
 <div class="hbtns">
  <button class="favbtn${isFav(g)?' on':''}" id="shfav" aria-pressed="${isFav(g)}">${I.heart}<span>${isFav(g)?'Favoriet':'Bewaar als favoriet'}</span></button>
  <button class="favbtn playedbtn${isPlayed(g)?' on':''}" id="shplayed" aria-pressed="${isPlayed(g)}">${I.check}<span>${isPlayed(g)?'Al gespeeld':'Markeer als gespeeld'}</span></button>
 </div>
 ${lent(g)?`<p class="lentbar">${I.users}<span>${esc(lentTxt(g))}</span></p>`:''}
 <div class="facts"><div>${I.users}<b>${pl(g)}</b><span>spelers</span></div><div>${I.clock}<b>${esc(g.tijd)}′</b><span>minuten</span></div><div>${I.age}<b>${esc(g.leeftijd)}</b><span>leeftijd</span></div></div>
 <p class="desc">${esc(g.beschrijving)}</p>
 ${base?`<p class="expbar">${I.grid}<span><b>Uitbreiding</b> van <button class="lnk" data-go="${base.nr}">${esc(base.naam)}</button></span></p>`:''}
 ${exps.length?`<section class="expans"><h3>Uitbreidingen bij dit spel</h3><div class="expchips">${exps.map(x=>`<button class="chip" data-go="${x.nr}">${esc(x.naam)}${lent(x)?' · uitgeleend':''}</button>`).join('')}</div><p class="adm-note">Tik op een uitbreiding voor de uitleg.</p></section>`:''}
 ${Array.isArray(g.regels)&&g.regels.length?`<section class="rules"><h3>Spelregels in het kort</h3><ol>${g.regels.map(r=>{const m=String(r).match(/^([^:]{2,22}):\s*(.*)$/);return `<li>${m?`<b>${esc(m[1])}</b> ${esc(m[2])}`:esc(r)}</li>`}).join('')}</ol></section>`:''}
 <dl><dt>Thema</dt><dd>${esc(g.thema)}</dd><dt>Soort spel</dt><dd>${esc(g.soort)}</dd><dt>Hoe speel je</dt><dd>${esc(g.mechanismen)}</dd>
 <dt>Moeilijkheid</dt><dd>${['','Snel uitgelegd','Wat uitleg nodig','Echte uitdaging'][g.w]||''}</dd>${g.coop?'<dt>Samen</dt><dd>Iedereen speelt samen tegen het spel</dd>':''}</dl></div>
 <div class="close"><button class="btn" id="shc">Sluiten</button></div>`);
 $('shc').onclick=close;$('shx').onclick=close;$('shx').focus();
 $('sh').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>open(G.find(x=>x.nr==b.dataset.go)));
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
 if(F.q){const q=F.q.toLowerCase();const hay=(g.naam+' '+g.thema+' '+g.soort+' '+(g.mechanismen||'')+' '+(g.beschrijving||'')).toLowerCase();if(!hay.includes(q))return false}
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
const cardHtml=g=>`<button class="card${lent(g)?' islent':''}${isPlayed(g)?' isplayed':''}" style="--c:${K[g.speltype]||'#555'}" data-n="${g.nr}"><div class="art">${art(g)}<span class="tag">${esc(g.speltype)}</span>${isExp(g)?'<span class="exp">Uitbreiding</span>':''}${lent(g)?'<span class="lent">Uitgeleend</span>':''}<span class="fav${isFav(g)?' on':''}" data-fav="${g.nr}" role="button" tabindex="0" aria-label="${isFav(g)?'Favoriet verwijderen':'Bewaar als favoriet'}">${I.heart}</span></div><div class="cb"><h3>${esc(g.naam)}${isPlayed(g)?' <span class="playedmark" title="Al gespeeld">✓</span>':''}</h3><div class="meta"><span>${I.users}${pl(g)}</span><span>${I.clock}${esc(g.tijd)}′</span></div></div></button>`;
function renderAll(){
 store.set('f',{...F,q:''});
 $('sort').value=F.sort||'naam';
 $('pv').textContent=F.p?F.p+(F.p===1?' speler':' spelers'):'alle';
 chips('f-tijd',TIJD,v=>F.t===v,v=>F.t=F.t===v?0:v);
 chips('f-type',Object.keys(K).map(k=>[k,k]),v=>F.types.includes(v),v=>F.types=F.types.includes(v)?F.types.filter(x=>x!==v):[...F.types,v],true);
 chips('f-age',AGE,v=>F.age===v,v=>F.age=F.age===v?0:v);
 chips('f-extra',EXTRA,v=>F.ex.includes(v),v=>{
  F.ex=F.ex.includes(v)?F.ex.filter(x=>x!==v):[...F.ex.filter(x=>v==='played'?x!=='new':v==='new'?x!=='played':true),v];
 });
 let L=G.filter(match);
 const S={naam:(a,b)=>a.naam.localeCompare(b.naam,'nl',{sensitivity:'base'}),kort:(a,b)=>a.tmin-b.tmin||a.tmax-b.tmax||S.naam(a,b),lang:(a,b)=>b.tmax-a.tmax||b.tmin-a.tmin||S.naam(a,b),spelers:(a,b)=>b.pmax-a.pmax||b.pmin-a.pmin||S.naam(a,b),nieuw:(a,b)=>b.nr-a.nr};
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
const expToggleHtml=()=>{const n=G.filter(g=>isExp(g)&&!lent(g)).length;return n?`<button class="lnk exp-toggle" id="exptog2">${EXP?'Uitbreidingen niet meetellen':`Uitbreidingen ook meetellen (${n})`}</button>`:''};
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
 <div class="top">${top.map((g,i)=>`<button class="pick" style="--c:${K[g.speltype]||'#555'}" data-n="${g.nr}"><div>${art(g)}</div><div><span class="medal">${['Beste keuze','Ook een aanrader','Of probeer'][i]}</span><h3>${esc(g.naam)}</h3><p>${esc(reason(g))}</p></div></button>`).join('')}</div>
 ${rest.length?`<h3 style="margin:24px 0 10px;font-size:22px">Past ook</h3><div class="grid" style="padding:0">${rest.map(cardHtml).join('')}</div>`:''}
 <div class="btnrow"><button class="btn" id="again">Opnieuw kiezen</button>${hist.length?'<button class="btn sec" id="back2">← Vorige vraag</button>':''}</div></section>`;
 v.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>open(G.find(g=>g.nr==b.dataset.n)));
 $('again').onclick=()=>{A={};F2=new Set();hist=[];renderQ()};
 if($('back2'))$('back2').onclick=back;
 if($('exptog2'))$('exptog2').onclick=toggleExp;
}
function back(){const h=hist.pop();if(!h)return;A=h.A;F2=h.F2;renderQ()}
function renderQ(){
 const v=$('v-kiezen');results.cut=false;
 const q=nextQ();curQ=q;if(!q)return results();
 const n=pool(A).length,total=EXP?G.length:G.filter(g=>!isExp(g)).length;
 const opts=q.o.map(([val,l,s],i)=>({val,l,s,i,c:pool({...A,[q.k]:val}).length}));
 v.innerHTML=`<section class="qcard"><div class="prog"><i class="on" style="flex:${Math.max(1,total-n)}"></i><i style="flex:${Math.max(1,n-MAXR)}"></i></div>
 <h2>${q.forced?'Toch even kiezen: ':''}${q.forced?q.t.charAt(0).toLowerCase()+q.t.slice(1):q.t}</h2><p class="hint">Vraag ${hist.length+1} · nog ${n} spellen over${q.h?' · '+q.h:''}</p>
 <div class="opts">${opts.map(o=>`<button class="opt${q.num?' num':''}" data-i="${o.i}"${o.c?'':' disabled'}><b>${o.l}</b>${o.s?`<span>${o.s}</span>`:''}<em class="n">${o.c?o.c+(o.c===1?' spel':' spellen')+(o.c<=MAXR?' · klaar':''):'geen spel'}</em></button>`).join('')}</div>
 <div class="qnav">${hist.length?'<button class="lnk" id="back">← Vorige vraag</button>':'<span></span>'}${hist.length>=2?'<button class="lnk" id="now">Toon de beste 10 nu</button>':'<button class="lnk" id="skip">Ik kijk liever zelf</button>'}</div>
 <div class="exp-toggle-row">${expToggleHtml()}</div></section>
 <h3 class="peek-t">Een greep uit de kast</h3><div class="peek">${PEEK.map(g=>`<button class="card" style="--c:${K[g.speltype]||'#555'}" data-n="${g.nr}"><div class="art">${art(g)}</div><h3>${esc(g.naam)}</h3></button>`).join('')}</div>`;
 v.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{hist.push({A:{...A},F2:new Set(F2)});if(q.forced)F2.add(q.k);A[q.k]=q.o[b.dataset.i][0];renderQ();v.scrollIntoView({block:'start'})});
 v.querySelectorAll('.peek .card').forEach(b=>b.onclick=()=>open(G.find(g=>g.nr==b.dataset.n)));
 if($('back'))$('back').onclick=back;
 if($('skip'))$('skip').onclick=()=>show('alle');
 if($('now'))$('now').onclick=()=>{results.cut=true;results()};
 if($('exptog2'))$('exptog2').onclick=toggleExp;
}

/* ---------- beheer ---------- */
let TOKEN=null,busy=false;const LOCALIMG={};
function renderAdmin(){
 const q=($('aq').value||'').toLowerCase();
 const L=G.filter(g=>!q||g.naam.toLowerCase().includes(q));
 $('alist').innerHTML=L.map(g=>{
  const base=baseOf(g);
  const meta=lent(g)?`<em class="alent">Bij ${esc(g.uitgeleend)}${g.uitgeleendOp?' · '+esc(new Date(g.uitgeleendOp+'T12:00').toLocaleDateString('nl-BE',{day:'numeric',month:'short'})):''}</em>`:base?`Uitbreiding van ${esc(base.naam)}`:`${esc(g.speltype)} · ${pl(g)} spelers · ${esc(g.tijd)}′`;
  return `<div class="arow" style="--c:${K[g.speltype]||'#555'}"><div class="athumb">${art(g)}</div><div class="ainfo"><b>${esc(g.naam)}</b><span>${meta}</span></div>${lent(g)?`<button class="chip" data-back="${g.nr}">Terug</button>`:''}<button class="chip" data-e="${g.nr}">Aanpassen</button></div>`;
 }).join('')||'<p class="empty">Geen spel gevonden.</p>';
}
$('aq').addEventListener('input',renderAdmin);
$('alist').addEventListener('click',e=>{const k=e.target.closest('[data-back]');if(k){if(busy)return;const g=G.find(x=>x.nr==k.dataset.back);const ng={...g};delete ng.uitgeleend;delete ng.uitgeleendOp;save(G.map(x=>x.nr===g.nr?ng:x),`${g.naam} staat terug in de kast.`);return}
 const b=e.target.closest('[data-e]');if(b)edit(G.find(g=>g.nr==b.dataset.e))});
$('add').onclick=()=>edit(null);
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
function edit(g){
 const isNew=!g;
 const d=g?{...g}:{naam:'',speltype:'Party',pmin:2,pmax:4,tmin:30,tmax:30,age:8,thema:'',soort:'',mechanismen:'',beschrijving:'',w:1,vibe:'luchtig',teams:false,img:''};
 let newImg=d.img;
 const opt=(arr,cur)=>arr.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(cur)?' selected':''}>${esc(l)}</option>`).join('');
 const bases=G.filter(x=>x.nr!==d.nr&&!isExp(x)).sort((a,b)=>a.naam.localeCompare(b.naam,'nl',{sensitivity:'base'})).map(x=>[x.nr,x.naam]);
 const baseOpt='<option value="">Nee, dit is een basisspel</option>'+opt(bases,d.uitbreidingVan||'');
 openSheet(K[d.speltype]||'#555',`<form id="ef" class="ef" novalidate>
 <h2 id="sh-t">${isNew?'Spel toevoegen':'Spel aanpassen'}</h2>
 <div class="ephoto"><div class="athumb big" id="eimg">${art(d)}</div>
  ${TOKEN?`<label class="chip filebtn">Foto kiezen<input type="file" id="efile" accept="image/*" hidden></label><span class="adm-note" id="ephs"></span>`:''}</div>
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
 <div class="close erow"><button type="button" class="btn sec" id="ecancel">Annuleren</button>${isNew?'':'<button type="button" class="btn danger" id="edel">Verwijderen</button>'}<button type="submit" class="btn" id="esave">Opslaan</button></div>
 </form>`);
 const f=$('ef');
 f.querySelector('[name=naam]').focus();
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
  $('ephs').textContent='Foto bewerken en uploaden…';busy=true;
  try{const bm=await createImageBitmap(file);const durl=photoStudio(bm).toDataURL('image/jpeg',0.9);
   const path='img/u'+Date.now()+'.jpg';await ghPut(path,durl.split(',')[1],'Foto voor spel');LOCALIMG[path]=durl;newImg=path;
   $('eimg').innerHTML=art({...d,img:newImg});$('ephs').textContent='Foto klaar. Vergeet niet op Opslaan te tikken.';
  }catch(err){$('ephs').textContent='Uploaden lukte niet. Probeer een andere foto.'}finally{busy=false}};
 if($('edel'))$('edel').onclick=()=>{
  const b=$('edel');if(b.dataset.sure){
   const lost=G.filter(x=>x.uitbreidingVan==g.nr).length;
   const NG=G.filter(x=>x.nr!==g.nr).map(x=>{if(x.uitbreidingVan==g.nr){const c={...x};delete c.uitbreidingVan;return c}return x});
   save(NG,`${g.naam} is verwijderd.`+(lost?` ${lost} uitbreiding${lost===1?' staat':'en staan'} nu los.`:''));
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
   thema:v('thema'),soort:v('soort'),mechanismen:v('mechanismen'),beschrijving:v('beschrijving'),regels:v('regels').split('\n').map(x=>x.trim()).filter(Boolean),
   uitgeleend:v('uitgeleend'),uitgeleendOp:v('uitgeleend')?(v('uitgeleendOp')||new Date().toISOString().slice(0,10)):'',
   w:num(v('w'),1),vibe,coop:vibe==='samen',teams:f.elements.teams.checked,img:newImg};
  if(v('uitbreidingVan'))ng.uitbreidingVan=Number(v('uitbreidingVan'));else delete ng.uitbreidingVan;
  const NG=g?G.map(x=>x.nr===g.nr?ng:x):[...G,ng];
  save(NG,isNew?`${naam} is toegevoegd.`:`${naam} is aangepast.`);
 };
}
const b64=str=>{const u=new TextEncoder().encode(str);let b='';for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(b)};
async function gh(path,opt={}){const r=await fetch(`https://api.github.com/repos/${GH.owner}/${GH.repo}${path}`,{...opt,headers:{'Authorization':'Bearer '+TOKEN,'Accept':'application/vnd.github+json',...(opt.headers||{})}});
 if(!r.ok){const e=new Error('github '+r.status);e.status=r.status;throw e}return r.status===204?null:r.json()}
async function ghSha(path){try{return (await gh(`/contents/${path}?ref=${GH.branch}&t=${Date.now()}`)).sha}catch(e){if(e.status===404)return null;throw e}}
async function ghPut(path,contentB64,msg){const sha=await ghSha(path);return gh(`/contents/${path}`,{method:'PUT',body:JSON.stringify({message:msg,content:contentB64,branch:GH.branch,...(sha?{sha}:{})})})}
async function save(NG,msg){
 busy=true;const lock=v=>document.querySelectorAll('#sh button,#sh input,#sh select,#sh textarea').forEach(x=>x.disabled=v);lock(true);
 const err=$('eerr');if(err)err.textContent='Opslaan…';
 NG.sort((a,b)=>a.naam.localeCompare(b.naam,'nl',{sensitivity:'base'}));
 const clean=NG.map(({_t,...g})=>g);
 let ok=false,t='';
 for(let tries=0;tries<2&&!ok;tries++){
  try{await ghPut('data/games.json',b64(JSON.stringify(clean,null,1)+'\n'),msg);ok=true}
  catch(e){t=e.status===401||e.status===403?'Je GitHub-sleutel werkt niet (meer). Sluit het beheer af en ontgrendel opnieuw.':e.status===409||e.status===422?'Er werd net iets anders opgeslagen. Probeer het nog eens.':!navigator.onLine?'Je bent offline. Opslaan lukt pas met internet.':'Opslaan lukte niet. Probeer het zo meteen opnieuw.';if(!(e.status===409))break}}
 busy=false;lock(false);
 if(!ok){if(err)err.textContent=t;else toast(t);return}
 G.length=0;G.push(...clean);
 try{localStorage.setItem('sk_pending',JSON.stringify({t:Date.now(),data:clean}));localStorage.setItem('sk_cache',JSON.stringify(clean))}catch(e){}
 close();setSub();renderAdmin();if(!$('v-alle').hidden)renderAll();toast(msg+' Binnen een minuut ziet iedereen het.');
}

/* ---------- tabs ---------- */
function show(n){const views={kiezen:'v-kiezen',alle:'v-alle',beheer:'v-beheer'};if(n==='beheer'&&$('t-beheer').hidden)n='kiezen';
 for(const [k,id] of Object.entries(views)){$(id).hidden=k!==n;$('t-'+k).setAttribute('aria-selected',k===n)}
 if(n==='alle')renderAll();if(n==='beheer')renderAdmin();
 try{history.replaceState(null,'','#'+n)}catch(e){}}
$('t-kiezen').onclick=()=>show('kiezen');$('t-alle').onclick=()=>show('alle');$('t-beheer').onclick=()=>show('beheer');
window.addEventListener('hashchange',()=>show(location.hash.slice(1)||'kiezen'));
renderQ();show(['alle','beheer'].includes(location.hash.slice(1))?location.hash.slice(1):'kiezen');

/* ---------- beheer ontgrendelen met een GitHub-sleutel ---------- */
function enableAdmin(){$('t-beheer').hidden=false}
async function checkToken(tk){TOKEN=tk;try{const r=await gh('');return !!(r.permissions&&r.permissions.push)}catch(e){return false}}
function unlock(){
 openSheet('#e8590c',`<form class="ef" id="uf"><h2 id="sh-t">Beheer ontgrendelen</h2>
 <p class="adm-note">Plak je persoonlijke GitHub-sleutel (fine-grained token met schrijfrechten op <b>spellenkast</b>). Hij wordt alleen op dit toestel bewaard.</p>
 <label>GitHub-sleutel<input id="tk" type="password" autocomplete="off" placeholder="github_pat_…"></label>
 <p class="err" id="eerr" role="alert"></p>
 <div class="close erow"><button type="button" class="btn sec" id="ucancel">Annuleren</button><button class="btn" id="usave">Ontgrendelen</button></div></form>`);
 $('tk').focus();$('ucancel').onclick=close;
 $('uf').onsubmit=async e=>{e.preventDefault();const tk=$('tk').value.trim();if(!tk)return;$('eerr').textContent='Controleren…';
  if(await checkToken(tk)){try{localStorage.setItem('sk_token',tk)}catch(_){}close();enableAdmin();show('beheer');toast('Beheer staat aan op dit toestel.')}
  else{TOKEN=null;$('eerr').textContent='Deze sleutel geeft geen schrijfrechten op de repository spellenkast.'}};
}
let taps=0,tapT;
document.querySelector('.logo').addEventListener('click',()=>{taps++;clearTimeout(tapT);tapT=setTimeout(()=>taps=0,1500);if(taps>=5){taps=0;TOKEN?show('beheer'):unlock()}});
$('showqr').onclick=()=>{$('qrview').hidden=false;$('qrclose').focus()};
$('qrclose').onclick=()=>{$('qrview').hidden=true};
$('logout').onclick=()=>{try{localStorage.removeItem('sk_token')}catch(e){}TOKEN=null;$('t-beheer').hidden=true;show('kiezen');toast('Beheer afgesloten op dit toestel.')};
(async()=>{
 let tk=null;try{tk=localStorage.getItem('sk_token')}catch(e){}
 if(tk){TOKEN=tk;enableAdmin();if(location.hash==='#beheer')show('beheer');
  if(navigator.onLine&&!(await checkToken(tk))){TOKEN=null;$('t-beheer').hidden=true;try{localStorage.removeItem('sk_token')}catch(e){}if(!$('v-beheer').hidden)show('kiezen')}}
 else if(location.hash==='#beheer')unlock();
})();
if('serviceWorker' in navigator){const reg=()=>navigator.serviceWorker.register('sw.js').catch(()=>{});document.readyState==='complete'?reg():window.addEventListener('load',reg)}
}

/* Vrienden: groepen, uitnodigen met een link, elkaars spellen zien en lenen.
   - Leenoverzicht: wat ik leende en wat ik uitleende, met terugbrengdatum; te laat = rood.
   - Schakelaar "Ook spellen van vrienden" in Alle spellen en Help me kiezen: dan zitten de spellen
     van vrienden tijdelijk mee in G (veld _eig), met de naam van de eigenaar en een leenknop.
   Gebruikt app.js (window.APP) en de Firebase-brug (window.SK).
   Een groep maken kan met de volledige versie; wie uitgenodigd wordt, doet gratis mee. */
{
const {esc,art,pl,open,openSheet,close,toast,show,K}=window.APP;
const SK=window.SK,G=window.APP.G,$=id=>document.getElementById(id),tr=window.tr||(s=>s);
const spelNaam=SK.spelNaam||(g=>g.naam||'');
const spelZoek=SK.spelZoek||(g=>[g.naam,g.beschrijving].filter(Boolean).join(' '));
const spelSort=SK.spelSort||((a,b)=>spelNaam(a).localeCompare(spelNaam(b),'nl',{sensitivity:'base'}));
const STATUS={gevraagd:'Gevraagd',ja:'Uitgeleend',nee:'Geweigerd',terug:'Teruggebracht',geannuleerd:'Geannuleerd'};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sk_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('sk_'+k,JSON.stringify(v))}catch(e){}}};
let GR=[],REQ=[],FG=[],busy=false,laden=null,MIX=!!store.get('vr',false);

/* ---- datums ---- */
const vandaag=()=>new Date().toLocaleDateString('sv-SE'); // JJJJ-MM-DD in lokale tijd
const plusDagen=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE')};
const loc=()=>window.LANG==='en'?'en-GB':window.LANG==='fr'?'fr-BE':'nl-BE';
const toon=iso=>{if(!iso)return '';try{return new Date(iso+'T12:00').toLocaleDateString(loc(),{day:'numeric',month:'short'})}catch(e){return iso}};
const tsDag=t=>t&&t.toDate?t.toDate().toLocaleDateString('sv-SE'):'';
const dagenTeLaat=tot=>tot?Math.floor((new Date(vandaag()+'T12:00')-new Date(tot+'T12:00'))/864e5):0;

/* ---- alles ophalen: mijn groepen, de kasten van de leden en de leenaanvragen ---- */
async function laad(){
 [GR,REQ]=await Promise.all([SK.groepen(),SK.aanvragen()]);
 const leden=new Map();GR.forEach(g=>g.leden.forEach(u=>{if(u!==SK.uid&&!leden.has(u))leden.set(u,{groep:g.id,naam:(g.namen||{})[u]||'Vriend'})}));
 const kasten=await Promise.all([...leden.keys()].map(async u=>[u,await SK.kastVan(u,leden.get(u).groep)]));
 await SK.gamesFor([...kasten.flatMap(([,k])=>k?.spellen||[]),...REQ.map(r=>r.nr)]);
 FG=[];
 for(const [u,k] of kasten){if(!k)continue;const info=leden.get(u);
  for(const nr of k.spellen||[]){const c=SK.CAT.find(x=>x.nr===nr);if(!c)continue;
   FG.push({...SK.spelVan(c,u,k.weg||[]),_eig:u,_eigNaam:info.naam,_groep:info.groep,_weg:(k.weg||[]).includes(nr)})}}
 FG.sort((a,b)=>spelSort(a,b)||a._eigNaam.localeCompare(b._eigNaam));
 badge();if(MIX)meng();else knoppen();
}
const inkomend=()=>REQ.filter(r=>r.eigenaar===SK.uid&&r.status==='gevraagd');
const geleend=()=>REQ.filter(r=>r.lener===SK.uid&&r.status==='ja');
const uitgeleendReq=()=>REQ.filter(r=>r.eigenaar===SK.uid&&r.status==='ja');
/* uitgeleend zonder app (zelf ingevuld in Mijn kast) */
const uitgeleendZelf=()=>window.APP.OWN().filter(g=>g.uitgeleend&&!uitgeleendReq().some(r=>r.nr===g.nr));
const teLaat=r=>dagenTeLaat(r.tot)>0;
function badge(){const n=inkomend().length+geleend().filter(teLaat).length+uitgeleendReq().filter(teLaat).length,b=$('vbadge');b.hidden=!n;b.textContent=n}
const mijnVraag=g=>REQ.find(r=>r.lener===SK.uid&&r.eigenaar===g._eig&&r.nr===g.nr&&(r.status==='gevraagd'||r.status==='ja'));
function statusVan(g){const r=mijnVraag(g);
 if(r&&r.status==='ja')return ['bij','Bij jou'];
 if(r)return ['vraag','Gevraagd'];
 if(g._weg)return ['weg','Uitgeleend'];
 return ['vrij','']}

/* ---- spellen van vrienden mee tonen in Alle spellen en Help me kiezen ---- */
function uniek(){ // één keer per spel, niet als ik het zelf heb; liefst een exemplaar dat niet uitgeleend is
 const mijn=new Set(window.APP.OWN().map(g=>g.nr)),m=new Map();
 for(const g of FG){if(mijn.has(g.nr))continue;const o=m.get(g.nr);if(!o||(o._weg&&!g._weg))m.set(g.nr,g)}
 return [...m.values()]}
function meng(){
 for(let i=G.length-1;i>=0;i--)if(G[i]._eig)G.splice(i,1);
 if(MIX)G.push(...uniek().map(g=>({...g,uitgeleend:g._weg?'ja':''})));
 window.APP.sortG();knoppen();
 if(!$('v-alle').hidden)window.APP.renderAll();
 if(!$('v-kiezen').hidden&&!$('v-kiezen').querySelector('.res'))window.APP.renderQ();
}
function knoppen(){const n=uniek().length,b=$('frtog');if(!b)return;b.hidden=!n;b.textContent=MIX?'Enkel mijn spellen':`Ook spellen van vrienden (${n})`;
 document.querySelectorAll('.frtog2').forEach(x=>x.textContent=b.textContent)}
async function wissel(){if(laden)await laden;MIX=!MIX;store.set('vr',MIX);meng()}
document.addEventListener('click',e=>{if(e.target.closest('#frtog,.frtog2')){e.preventDefault();wissel()}});

/* ---- knop in het detailscherm van een spel van een vriend ---- */
window.VR={
 available(nr){return FG.filter(g=>g.nr===nr&&!g._weg).map(g=>g._eigNaam)},
 toggleHtml(){const n=uniek().length;return n?`<button class="lnk exp-toggle frtog2">${MIX?'Enkel mijn spellen':`Ook spellen van vrienden (${n})`}</button>`:''},
 knop(g){const [s,t]=statusVan(g);return s==='vrij'?'<button class="btn" id="shborrow">Vraag te lenen</button>':`<p class="adm-note"><b>${t}</b></p>`},
 bind(g){const b=$('shborrow');if(b)b.onclick=()=>{close();vraag(g)}}};
function vraag(g){
 /* staat het spel bij meerdere vrienden? dan het exemplaar nemen dat niet uitgeleend is */
 const c=FG.filter(x=>x.nr===g.nr&&!x._weg);const doel=c.find(x=>x._eig===g._eig)||c[0]||g;
 doe(()=>SK.vraag(doel._groep,doel.nr,doel._eig,doel._eigNaam),`Gevraagd aan ${doel._eigNaam}.`)}

/* ---- het Vrienden-scherm ---- */
window.renderVrienden=async function(){
 const v=$('v-vrienden');
 if(!laden){v.innerHTML='<p class="empty">Laden…</p>';laden=laad().catch(e=>{console.error(e);v.innerHTML='<p class="empty" id="vrerr"></p><button class="btn sec" id="vrretry">Opnieuw</button>';$('vrerr').textContent=window.ShelfCore.errorText(e,'Laden lukte niet. Controleer je internet.');$('vrretry').onclick=window.renderVrienden;laden=null;throw e})}
 try{await laden}catch(e){return}
 teken();
};
const rij=(cls,info,knop)=>`<div class="arow nt${cls}"><div class="ainfo">${info}</div>${knop||''}</div>`;
function datumTekst(r){const d=dagenTeLaat(r.tot);
 if(!r.tot)return '';
 return d>0?` · <span class="late-t">${d===1?'1 dag te laat':d+' dagen te laat'}</span>`:` · terug tegen ${toon(r.tot)}`}
function teken(){
 const v=$('v-vrienden'),ink=inkomend();
 const mijnVragen=REQ.filter(r=>r.lener===SK.uid&&['gevraagd','nee'].includes(r.status));
 const L1=geleend(),L2=uitgeleendReq(),L3=uitgeleendZelf();
 v.innerHTML=`
 ${ink.length?`<section class="qcard vsec"><h2>Vragen voor jou</h2><div class="alist">${ink.map(r=>rij('',`<b>${esc(r.lenerNaam)} wil ${esc(naam(r.nr))} lenen</b><span>${esc(groepNaam(r.groep))}</span>`,`<button class="chip" data-nee="${r.id}">Nee</button><button class="btn" data-ja="${r.id}">Ja</button>`)).join('')}</div></section>`:''}
 <section class="vsec"><h3>Lenen</h3>
 ${L1.length||L2.length||L3.length?`<div class="alist">
  ${L1.map(r=>rij(teLaat(r)?' late':'',`<b>${esc(naam(r.nr))}</b><span>geleend van ${esc(r.eigenaarNaam||'een vriend')} · sinds ${toon(tsDag(r.t2))}${datumTekst(r)}</span>`)).join('')}
  ${L2.map(r=>rij(teLaat(r)?' late':'',`<b>${esc(naam(r.nr))}</b><span>uitgeleend aan ${esc(r.lenerNaam)} · sinds ${toon(tsDag(r.t2))}${datumTekst(r)}</span>`,(teLaat(r)&&navigator.share?`<button class="chip" data-herinner="${r.id}">Herinneren</button>`:'')+`<button class="chip" data-terug="${r.id}">Is terug</button>`)).join('')}
  ${L3.map(g=>rij('',`<b>${esc(spelNaam(g))}</b><span>uitgeleend aan ${esc(g.uitgeleend)}${g.uitgeleendOp?' · sinds '+toon(g.uitgeleendOp):''}</span>`,`<button class="chip" data-terugzelf="${g.nr}">Is terug</button>`)).join('')}
 </div>`:'<p class="adm-note">Niets uitgeleend en niets geleend.</p>'}
 ${mijnVragen.length?`<div class="alist" style="margin-top:8px">${mijnVragen.map(r=>rij('',`<b>${esc(naam(r.nr))}</b><span>van ${esc(r.eigenaarNaam||'een vriend')} · ${STATUS[r.status]}</span>`,r.status==='gevraagd'?`<button class="chip" data-annuleer="${r.id}">Annuleren</button>`:'')).join('')}</div>`:''}
 </section>
 <section class="vsec"><div class="vhead"><h3>Je groepen</h3><button class="btn sec" id="vnew">+ Nieuwe groep</button></div>
 ${GR.length?GR.map(g=>`<div class="vgroup"><div><b>${esc(g.naam)}</b><span>${g.leden.map(u=>esc((g.namen||{})[u]||'Vriend')+(u===g.maker?' (maker)':'')).join(', ')}</span></div>
  <div class="vbtns"><button class="chip" data-deel="${g.id}">Uitnodigen</button>${g.maker===SK.uid?`<button class="chip" data-leden="${g.id}">Leden</button>`:''}<button class="chip" data-verlaat="${g.id}">Verlaten</button></div></div>`).join('')
  :`<p class="adm-note">Nog geen groep. Maak er een en stuur de uitnodigingslink naar je vrienden. Dan zie je elkaars spellen en vraag je ze te lenen.</p>`}
 </section>
 ${GR.length?`<section class="vsec"><h3>Spellen van je vrienden</h3>
 <p class="adm-note">Tip: in Alle spellen en Help me kiezen kan je ook de spellen van je vrienden meenemen.</p>
 <input class="search" id="vq" type="search" placeholder="Zoek een spel of vriend" aria-label="Zoek in de spellen van je vrienden">
 <div class="alist" id="vlist"></div></section>`:''}`;
 if($('vq')){$('vq').oninput=lijst;lijst()}
 $('vnew').onclick=nieuweGroep;
}
const naam=nr=>spelNaam(SK.CAT.find(x=>x.nr===nr)||{})||'een spel';
const groepNaam=id=>(GR.find(g=>g.id===id)||{}).naam||'';
function lijst(){
 const q=($('vq').value||'').toLowerCase();
 const L=FG.filter(g=>!q||(spelZoek(g)+' '+g._eigNaam).toLowerCase().includes(q)).slice(0,150);
 $('vlist').innerHTML=L.map(g=>{const [s,t]=statusVan(g),i=FG.indexOf(g);
  return `<div class="arow" style="--c:${K[g.speltype]||'#555'}"><button class="athumb" data-i="${i}" aria-label="${esc(tr('Info over')+' '+spelNaam(g))}">${art(g)}</button><div class="ainfo"><b>${esc(spelNaam(g))}</b><span>van ${esc(g._eigNaam)} · ${pl(g)} spelers · ${esc(g.tijd)}′</span></div>${s==='vrij'?`<button class="chip" data-vraag="${i}">Vraag te lenen</button>`:`<em class="vstat ${s}">${t}</em>`}</div>`}).join('')
  ||'<p class="empty">Je vrienden hebben nog geen spellen in hun kast.</p>'}

async function doe(fn,ok){if(busy)return;busy=true;try{await fn();if(ok)toast(ok);laden=laad();await laden;if(!$('v-vrienden').hidden)teken()}catch(e){console.error(e);toast(window.ShelfCore.errorText(e,'Dat lukte niet. Probeer het opnieuw.'))}finally{busy=false}}

$('v-vrienden').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.i){open(FG[+d.i]);return}
 if(d.vraag){vraag(FG[+d.vraag]);return}
 if(d.annuleer){doe(()=>SK.antwoord(d.annuleer,'geannuleerd'),'Je vraag is geannuleerd.');return}
 if(d.nee){doe(()=>SK.antwoord(d.nee,'nee'),'Geweigerd.');return}
 if(d.ja){jaMetDatum(REQ.find(x=>x.id===d.ja));return}
 if(d.terug){const r=REQ.find(x=>x.id===d.terug);doe(async()=>{await SK.antwoord(r.id,'terug');await zetUit(r.nr,'')},`${naam(r.nr)} staat terug in je kast.`);return}
 if(d.terugzelf){const nr=+d.terugzelf;doe(()=>zetUit(nr,''),`${naam(nr)} staat terug in je kast.`);return}
 if(d.herinner){const r=REQ.find(x=>x.id===d.herinner);
  navigator.share({text:tr(`Hoi ${r.lenerNaam}! Mag ${naam(r.nr)} weer terug naar mijn kast? We spraken ${toon(r.tot)} af. Bedankt!`)}).catch(()=>{});return}
 if(d.deel){deel(GR.find(g=>g.id===d.deel));return}
 if(d.leden){leden(GR.find(g=>g.id===d.leden));return}
 if(d.verlaat){const g=GR.find(x=>x.id===d.verlaat);
  if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Zeker? Tik nog eens';return}
  doe(()=>SK.verlaat(g.id),`Je zit niet meer in ${g.naam}.`)}
});

/* Ja zeggen: eerst kiezen tot wanneer (standaard drie weken). */
function jaMetDatum(r){
 openSheet('#e8590c',`<form class="ef" id="jf"><h2 id="sh-t">${esc(naam(r.nr))} uitlenen</h2>
 <p>Tot wanneer mag ${esc(r.lenerNaam)} het houden?</p>
 <input class="vdate" type="date" name="tot" value="${plusDagen(21)}" min="${vandaag()}" aria-label="Terugbrengen tegen">
 <div class="close erow"><button type="button" class="btn sec" id="jzonder">Zonder datum</button><button class="btn">Uitlenen</button></div></form>`);
 const f=$('jf'),go=tot=>{close();doe(async()=>{await SK.antwoord(r.id,'ja',tot);await zetUit(r.nr,r.lenerNaam)},`${naam(r.nr)} staat als uitgeleend aan ${r.lenerNaam}.`)};
 $('jzonder').onclick=()=>go('');f.onsubmit=e=>{e.preventDefault();go(f.tot.value||'')};
}
/* Uitgeleend ook in je eigen kast zetten, zodat 'Help me kiezen' het niet meer voorstelt. */
async function zetUit(nr,wie){
 const op=wie?vandaag():'';
 await SK.setLent(nr,wie,op);
 const g=G.find(x=>x.nr===nr&&!x._eig);if(g){g.uitgeleend=wie;g.uitgeleendOp=op}
 SK.cacheSnapshot?.();window.APP.renderAdmin();
}

function nieuweGroep(){
 if(!SK.prem){openSheet('#e8590c',`<div class="ef"><h2 id="sh-t">Volledige versie nodig</h2>
  <p>Een vriendengroep maken kan met de volledige versie van Shelf & Share. Word je uitgenodigd door een vriend, dan doe je gratis mee.</p>
  <div class="close erow"><button class="btn sec" id="vok">Sluiten</button><button class="btn" id="vfull">Volledige versie</button></div></div>`);$('vok').onclick=close;$('vfull').onclick=()=>window.PAY&&PAY.toon();return}
 openSheet('#e8590c',`<form class="ef" id="vf"><h2 id="sh-t">Nieuwe groep</h2>
 <label>Naam van de groep<input name="n" maxlength="40" required placeholder="bv. Spelavond vrienden"></label>
 <p class="err" id="eerr" role="alert"></p>
 <div class="close erow"><button type="button" class="btn sec" id="vcan">Annuleren</button><button class="btn">Maken</button></div></form>`);
 const f=$('vf');f.n.focus();$('vcan').onclick=close;
 f.onsubmit=async e=>{e.preventDefault();const n=f.n.value.trim();if(!n){$('eerr').textContent='Geef de groep een naam.';return}
  $('eerr').textContent='Bezig…';try{const id=await SK.maakGroep(n);close();laden=laad();await laden;teken();deel(GR.find(g=>g.id===id))}
  catch(err){console.error(err);$('eerr').textContent='Maken lukte niet. Probeer het opnieuw.'}};
}

const link=g=>location.origin+location.pathname+'?g='+g.id;
function deel(g){if(!g)return;const url=link(g);
 openSheet('#e8590c',`<div class="ef"><h2 id="sh-t">Vrienden uitnodigen</h2>
 <p>Stuur deze link naar je vrienden. Wie hem opent en inlogt, komt in <b>${esc(g.naam)}</b>.</p>
 <p class="qrurl vlink">${esc(url)}</p>
 <div class="close erow"><button class="btn sec" id="vcopy">Kopiëren</button>${navigator.share?'<button class="btn" id="vshare">Delen</button>':''}<button class="btn sec" id="vcl">Sluiten</button></div></div>`);
 $('vcl').onclick=close;
 $('vcopy').onclick=async()=>{try{await navigator.clipboard.writeText(url);toast('Link gekopieerd.')}catch(e){toast('Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.')}};
 if($('vshare'))$('vshare').onclick=()=>navigator.share({title:'Shelf & Share',text:tr(`Kom in mijn spellengroep "${g.naam}": dan kunnen we elkaars spellen lenen.`),url}).catch(()=>{});
}
function leden(g){
 openSheet('#e8590c',`<div class="ef"><h2 id="sh-t">Leden van ${esc(g.naam)}</h2><div class="alist">${g.leden.filter(u=>u!==SK.uid).map(u=>`<div class="arow nt"><div class="ainfo"><b>${esc((g.namen||{})[u]||'Vriend')}</b></div><button class="chip" data-weg="${esc(u)}">Verwijderen</button></div>`).join('')||'<p class="adm-note">Nog geen andere leden.</p>'}</div>
 <div class="close erow"><button class="btn sec" id="vcl">Sluiten</button></div></div>`);
 $('vcl').onclick=close;
 $('sh').querySelectorAll('[data-weg]').forEach(b=>b.onclick=()=>{close();doe(()=>SK.verlaat(g.id,b.dataset.weg),'Lid verwijderd.')});
}

/* Uitnodigingslink geopend? Dan meteen voorstellen om lid te worden. */
async function uitnodiging(){
 if(!SK.uitnodiging||!SK.owner)return;
 const schoon=()=>{try{history.replaceState(null,'',location.pathname+'#vrienden')}catch(e){}};
 let g;try{g=await SK.groep(SK.uitnodiging)}catch(e){g=null}
 if(!g){schoon();toast('Deze uitnodiging werkt niet (meer).');return}
 if(g.leden.includes(SK.uid)){schoon();show('vrienden');return}
 openSheet('#e8590c',`<div class="ef"><h2 id="sh-t">Uitnodiging</h2>
 <p>${esc((g.namen||{})[g.maker]||'Een vriend')} nodigt je uit in de groep <b>${esc(g.naam)}</b>. Je ziet elkaars spellen en kan ze vragen om te lenen. Je vrienden zien de spellen in jouw kast.</p>
 <div class="close erow"><button class="btn sec" id="vno">Niet nu</button><button class="btn" id="vyes">Doe mee</button></div></div>`);
 $('vno').onclick=()=>{schoon();close()};
 $('vyes').onclick=async()=>{try{await SK.lidWorden(g.id);schoon();close();toast(`Welkom in ${g.naam}!`);laden=laad();await laden;show('vrienden')}catch(e){console.error(e);toast('Lid worden lukte niet. Probeer het opnieuw.')}};
}

/* Bij het opstarten: alles laden (bolletje op de tab, schakelaar) en een uitnodiging afhandelen. */
if(SK.owner){laden=laad().catch(e=>{console.error(e);laden=null});uitnodiging()}
}

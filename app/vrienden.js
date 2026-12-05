/* Vrienden: groepen maken, vrienden uitnodigen met een link, elkaars spellen zien en lenen.
   Gebruikt de functies van app.js (window.APP) en de Firebase-brug (window.SK).
   Een groep maken kan met de volledige versie; wie uitgenodigd wordt, doet gratis mee. */
{
const {I,K,esc,art,pl,open,openSheet,close,toast,show}=window.APP;
const SK=window.SK,$=id=>document.getElementById(id);
const STATUS={gevraagd:'Gevraagd',ja:'Uitgeleend',nee:'Geweigerd',terug:'Teruggebracht',geannuleerd:'Geannuleerd'};
let GR=[],REQ=[],FG=[],busy=false,laden=null;

/* Alles ophalen: mijn groepen, de kasten van de leden en de leenaanvragen. */
async function laad(){
 GR=await SK.groepen();REQ=await SK.aanvragen();
 const leden=new Map();GR.forEach(g=>g.leden.forEach(u=>{if(u!==SK.uid&&!leden.has(u))leden.set(u,{groep:g.id,naam:(g.namen||{})[u]||'Vriend'})}));
 const kasten=await Promise.all([...leden.keys()].map(async u=>[u,await SK.kastVan(u)]));
 FG=[];
 for(const [u,k] of kasten){if(!k)continue;const info=leden.get(u);
  for(const nr of k.spellen||[]){const c=SK.CAT.find(x=>x.nr===nr);if(!c)continue;
   FG.push({...SK.spelVan(c,u,k.weg||[]),_eig:u,_eigNaam:info.naam,_groep:info.groep,_weg:(k.weg||[]).includes(nr)})}}
 FG.sort((a,b)=>a.naam.localeCompare(b.naam,'nl',{sensitivity:'base'})||a._eigNaam.localeCompare(b._eigNaam));
 badge();
}
const open_=()=>REQ.filter(r=>r.eigenaar===SK.uid&&r.status==='gevraagd');
function badge(){const n=open_().length,b=$('vbadge');b.hidden=!n;b.textContent=n}
const mijnVraag=g=>REQ.find(r=>r.lener===SK.uid&&r.eigenaar===g._eig&&r.nr===g.nr&&(r.status==='gevraagd'||r.status==='ja'));

function statusVan(g){const r=mijnVraag(g);
 if(r&&r.status==='ja')return ['bij','Bij jou'];
 if(r)return ['vraag','Gevraagd'];
 if(g._weg)return ['weg','Uitgeleend'];
 return ['vrij','']}

window.renderVrienden=async function(){
 const v=$('v-vrienden');
 if(!laden){v.innerHTML='<p class="empty">Laden…</p>';laden=laad().catch(e=>{console.error(e);v.innerHTML='<p class="empty">Laden lukte niet. Controleer je internet.</p>';laden=null;throw e})}
 try{await laden}catch(e){return}
 teken();
};
function teken(){
 const v=$('v-vrienden'),inkomend=open_();
 const uit=REQ.filter(r=>r.lener===SK.uid&&['gevraagd','ja','nee'].includes(r.status));
 const lopend=REQ.filter(r=>r.eigenaar===SK.uid&&r.status==='ja');
 v.innerHTML=`
 ${inkomend.length?`<section class="qcard vsec"><h2>Vragen voor jou</h2><div class="alist">${inkomend.map(r=>`<div class="arow nt"><div class="ainfo"><b>${esc(r.lenerNaam)} wil ${esc(naam(r.nr))} lenen</b><span>${esc(groepNaam(r.groep))}</span></div><button class="chip" data-nee="${r.id}">Nee</button><button class="btn" data-ja="${r.id}">Ja</button></div>`).join('')}</div></section>`:''}
 ${lopend.length?`<section class="vsec"><h3>Bij je vrienden</h3><div class="alist">${lopend.map(r=>`<div class="arow nt"><div class="ainfo"><b>${esc(naam(r.nr))}</b><span>Bij ${esc(r.lenerNaam)}</span></div><button class="chip" data-terug="${r.id}">Is terug</button></div>`).join('')}</div></section>`:''}
 ${uit.length?`<section class="vsec"><h3>Jouw vragen</h3><div class="alist">${uit.map(r=>`<div class="arow nt"><div class="ainfo"><b>${esc(naam(r.nr))}</b><span>van ${esc(r.eigenaarNaam||'een vriend')} · ${STATUS[r.status]}</span></div>${r.status==='gevraagd'?`<button class="chip" data-annuleer="${r.id}">Annuleren</button>`:''}</div>`).join('')}</div></section>`:''}
 <section class="vsec"><div class="vhead"><h3>Je groepen</h3><button class="btn sec" id="vnew">+ Nieuwe groep</button></div>
 ${GR.length?GR.map(g=>`<div class="vgroup"><div><b>${esc(g.naam)}</b><span>${g.leden.map(u=>esc((g.namen||{})[u]||'Vriend')+(u===g.maker?' (maker)':'')).join(', ')}</span></div>
  <div class="vbtns"><button class="chip" data-deel="${g.id}">Uitnodigen</button>${g.maker===SK.uid?`<button class="chip" data-leden="${g.id}">Leden</button>`:''}<button class="chip" data-verlaat="${g.id}">Verlaten</button></div></div>`).join('')
  :`<p class="adm-note">Nog geen groep. Maak er een en stuur de uitnodigingslink naar je vrienden. Dan zie je elkaars spellen en vraag je ze te lenen.</p>`}
 </section>
 ${GR.length?`<section class="vsec"><h3>Spellen van je vrienden</h3>
 <input class="search" id="vq" type="search" placeholder="Zoek een spel of vriend" aria-label="Zoek in de spellen van je vrienden">
 <div class="alist" id="vlist"></div></section>`:''}`;
 if($('vq')){$('vq').oninput=lijst;lijst()}
 $('vnew').onclick=nieuweGroep;
}
const naam=nr=>(SK.CAT.find(x=>x.nr===nr)||{}).naam||'een spel';
const groepNaam=id=>(GR.find(g=>g.id===id)||{}).naam||'';
function lijst(){
 const q=($('vq').value||'').toLowerCase();
 const L=FG.filter(g=>!q||(g.naam+' '+g._eigNaam).toLowerCase().includes(q)).slice(0,150);
 $('vlist').innerHTML=L.map((g,i)=>{const [s,t]=statusVan(g);
  return `<div class="arow" style="--c:${K[g.speltype]||'#555'}"><button class="athumb" data-i="${FG.indexOf(g)}" aria-label="Info over ${esc(g.naam)}">${art(g)}</button><div class="ainfo"><b>${esc(g.naam)}</b><span>van ${esc(g._eigNaam)} · ${pl(g)} spelers · ${esc(g.tijd)}′</span></div>${s==='vrij'?`<button class="chip" data-vraag="${FG.indexOf(g)}">Vraag te lenen</button>`:`<em class="vstat ${s}">${t}</em>`}</div>`}).join('')
  ||'<p class="empty">Je vrienden hebben nog geen spellen in hun kast.</p>'}

async function doe(fn,ok){if(busy)return;busy=true;try{await fn();if(ok)toast(ok);laden=laad();await laden;teken()}catch(e){console.error(e);toast('Dat lukte niet. Probeer het opnieuw.')}finally{busy=false}}

$('v-vrienden').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.i){open(FG[+d.i]);return}
 if(d.vraag){const g=FG[+d.vraag];doe(()=>SK.vraag(g._groep,g.nr,g._eig,g._eigNaam),`Gevraagd aan ${g._eigNaam}.`);return}
 if(d.annuleer){doe(()=>SK.antwoord(d.annuleer,'geannuleerd'),'Je vraag is geannuleerd.');return}
 if(d.nee){doe(()=>SK.antwoord(d.nee,'nee'),'Geweigerd.');return}
 if(d.ja){const r=REQ.find(x=>x.id===d.ja);doe(async()=>{await SK.antwoord(r.id,'ja');await zetUit(r.nr,r.lenerNaam)},`${naam(r.nr)} staat als uitgeleend aan ${r.lenerNaam}.`);return}
 if(d.terug){const r=REQ.find(x=>x.id===d.terug);doe(async()=>{await SK.antwoord(r.id,'terug');await zetUit(r.nr,'')},`${naam(r.nr)} staat terug in je kast.`);return}
 if(d.deel){deel(GR.find(g=>g.id===d.deel));return}
 if(d.leden){leden(GR.find(g=>g.id===d.leden));return}
 if(d.verlaat){const g=GR.find(x=>x.id===d.verlaat);
  if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Zeker? Tik nog eens';return}
  doe(()=>SK.verlaat(g.id),`Je zit niet meer in ${g.naam}.`)}
});

/* Uitgeleend ook in je eigen kast zetten, zodat 'Help me kiezen' het niet meer voorstelt. */
async function zetUit(nr,wie){
 const op=wie?new Date().toLocaleDateString('sv-SE'):'';
 await SK.setLent(nr,wie,op);
 const g=window.APP.G.find(x=>x.nr===nr);if(g){g.uitgeleend=wie;g.uitgeleendOp=op}
 window.APP.renderAdmin();
}

function nieuweGroep(){
 if(!SK.prem){openSheet('#e8590c',`<div class="ef"><h2 id="sh-t">Volledige versie nodig</h2>
  <p>Een vriendengroep maken kan met de volledige versie van Shelf & Share. Word je uitgenodigd door een vriend, dan doe je gratis mee.</p>
  <div class="close erow"><button class="btn" id="vok">Oké</button></div></div>`);$('vok').onclick=close;return}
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
 if($('vshare'))$('vshare').onclick=()=>navigator.share({title:'Shelf & Share',text:`Kom in mijn spellengroep "${g.naam}": dan kunnen we elkaars spellen lenen.`,url}).catch(()=>{});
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
 $('vyes').onclick=async()=>{try{await SK.lidWorden(g.id);schoon();close();toast(`Welkom in ${g.naam}!`);laden=null;show('vrienden')}catch(e){console.error(e);toast('Lid worden lukte niet. Probeer het opnieuw.')}};
}

/* Bij het opstarten: aanvragen tellen voor het bolletje op de tab. */
if(SK.owner){laden=laad().catch(e=>{console.error(e);laden=null});uitnodiging()}
}

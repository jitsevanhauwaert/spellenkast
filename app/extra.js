/* Samen stemmen, eigen barcodebibliotheek, verlanglijst en aanraders. */
(function(){
'use strict';
const A=window.APP,SK=window.SK,L=window.ShelfExtraLogic,$=id=>document.getElementById(id),esc=A.esc;
if(!SK.owner)return;
const name=g=>SK.spelNaam(g);
const fail=(e,text)=>window.ShelfCore.errorText(e,text);
const row=(g,button)=>`<div class="arow"><div class="athumb">${A.art(g)}</div><div class="ainfo"><b>${esc(name(g))}</b><span>${esc(g.tijd||'')} min</span></div>${button}</div>`;
const shell=(title,body)=>A.openSheet('#e8590c',`<div class="ef ss-extra"><h2 id="sh-t">${title}</h2>${body}<p id="ssextraerr" role="status"></p><button class="btn sec" id="ssextraclose">Sluiten</button></div>`);
function closeButton(){$('ssextraclose').onclick=A.close}
function message(s){if($('ssextraerr'))$('ssextraerr').textContent=s}
async function startVote(games){
 const candidates=[...new Map(games.filter(g=>!g.drink&&!A.lent(g)).map(g=>[g.nr,g])).values()];
 if(candidates.length<2){A.toast('Je hebt minstens twee beschikbare spellen nodig.');return}
 shell('Samen stemmen','<p>Kies twee tot tien spellen voor je stemronde.</p><input class="search" id="ssvsearch" placeholder="Zoek een spel"><div class="alist" id="ssvlist"></div><p id="ssvselected"></p><button class="btn" id="ssvstart">Start stemronde</button>');closeButton();
 const selected=new Set(candidates.length<=10?candidates.map(g=>g.nr):[]);
 function draw(){
  const q=$('ssvsearch').value.toLowerCase(),list=candidates.filter(g=>!q||name(g).toLowerCase().includes(q)).slice(0,100);
  $('ssvlist').innerHTML=list.map(g=>`<label class="vgroup"><span><input type="checkbox" data-vnr="${g.nr}" ${selected.has(g.nr)?'checked':''} ${selected.size>=10&&!selected.has(g.nr)?'disabled':''}> ${esc(name(g))}</span></label>`).join('');
  $('ssvselected').textContent=selected.size+' spellen geselecteerd';$('ssvstart').disabled=selected.size<2;
  $('ssvlist').querySelectorAll('[data-vnr]').forEach(b=>b.onchange=()=>{const n=Number(b.dataset.vnr);b.checked?selected.add(n):selected.delete(n);draw()});
 }
 $('ssvsearch').oninput=draw;draw();
 $('ssvstart').onclick=async()=>{const b=$('ssvstart');b.disabled=true;try{const id=await SK.sessions.create([...selected]);location.href=location.origin+location.pathname+'?s='+id}catch(e){message(fail(e,'Stemronde maken lukte niet. Probeer opnieuw.'));b.disabled=false}};
}
let stopCamera=()=>{};
function scan(){
 stopCamera();shell('Barcode scannen','<p>Scan de barcode op de speldoos of vul de cijfers in.</p><label>Barcode<input class="search" id="sscode" inputmode="numeric" pattern="[0-9]*" autocomplete="off"></label><button class="btn" id="sslookup">Spel zoeken</button><button class="btn sec" id="sscamera">Camera openen</button><video id="ssvideo" muted playsinline hidden></video>');closeButton();
 $('sslookup').onclick=()=>lookup($('sscode').value);
 $('sscode').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();lookup(e.target.value)}};
 $('sscamera').onclick=async()=>{
  if(!('BarcodeDetector' in window)||!navigator.mediaDevices?.getUserMedia){message('Automatisch scannen wordt niet ondersteund op dit toestel. Vul de cijfers in.');return}
  const v=$('ssvideo'),b=$('sscamera');b.disabled=true;
  let stream=null,stopped=false,observer=null,timer=null;
  stopCamera=()=>{stopped=true;clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());observer?.disconnect();if(v.isConnected){v.srcObject=null;v.hidden=true;b.disabled=false}};
  try{
   const supported=await BarcodeDetector.getSupportedFormats(),formats=['ean_13','ean_8','upc_a','itf'].filter(x=>supported.includes(x));
   if(!formats.length)throw Error('Geen geschikte barcodeformaten');
   const detector=new BarcodeDetector({formats});stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
   if(!v.isConnected||!$('sheet').classList.contains('show')||stopped){stream.getTracks().forEach(t=>t.stop());stopCamera();return}
   v.srcObject=stream;v.hidden=false;await v.play();
   observer=new MutationObserver(()=>{if(!v.isConnected||!$('sheet').classList.contains('show'))stopCamera()});observer.observe($('sheet'),{attributes:true,childList:true,subtree:true});
   const tick=async()=>{if(stopped)return;try{const codes=await detector.detect(v),code=codes.find(x=>L.barcode(x.rawValue));if(code){const raw=code.rawValue;stopCamera();lookup(raw);return}}catch(e){/* Wacht op het volgende beeld. */}if(!stopped)timer=setTimeout(tick,250)};tick()
  }catch(e){stopCamera();message('Camera kon niet geopend worden. Vul de cijfers in.')}
 };
}
window.addEventListener('pagehide',()=>stopCamera());
async function lookup(raw){
 stopCamera();const code=L.barcode(raw);
 if(!code){message('Ongeldige barcode. Controleer de cijfers.');return}
 const b=$('sslookup');if(b)b.disabled=true;
 try{
  const nr=(await SK.barcode(code))||L.catalogBarcode(code);
  if(nr){const g=(await SK.gamesFor([nr]))[0];if(g){shell('Spel gevonden',row(g,A.OWN().some(x=>x.nr===nr)?'<em>In je kast</em>':'<button class="chip" id="ssaddcode">Toevoegen</button>')+'<button class="btn sec" id="ssviewcode">Spel bekijken</button>');closeButton();if($('ssaddcode'))$('ssaddcode').onclick=()=>A.addFromCat(nr);$('ssviewcode').onclick=()=>A.open(SK.toGame(g));return}}
  await SK.loadCatalog();unknown(code)
 }catch(e){message(fail(e,'Zoeken lukte niet. Probeer opnieuw.'));if(b?.isConnected)b.disabled=false}
}
function unknown(code){
 shell('Barcode nog niet bekend','<p>Koppel de code aan een bestaand spel of voeg een nieuw spel toe.</p><input class="search" id="sscodesearch" placeholder="Zoek een spel"><div class="alist" id="sscoderes"></div><button class="btn" id="ssnewcode">Nieuw spel toevoegen</button>');closeButton();
 function draw(){const q=$('sscodesearch').value.trim().toLowerCase();$('sscoderes').innerHTML=(q?SK.CAT.filter(g=>name(g).toLowerCase().includes(q)||String(g.naam).toLowerCase().includes(q)).slice(0,25):[]).map(g=>row(g,`<button class="chip" data-linknr="${g.nr}">Koppelen</button>`)).join('');
  $('sscoderes').querySelectorAll('[data-linknr]').forEach(b=>b.onclick=async()=>{const nr=Number(b.dataset.linknr);b.disabled=true;try{if(!A.OWN().some(g=>g.nr===nr))await A.addFromCat(nr);if(!A.OWN().some(g=>g.nr===nr)){b.disabled=false;return}await SK.linkBarcode(code,nr);A.close();A.toast('Barcode gekoppeld.')}catch(e){A.toast(fail(e,'Koppelen lukte niet. Probeer opnieuw.'));b.disabled=false}})}
 $('sscodesearch').oninput=draw;$('ssnewcode').onclick=()=>A.edit(null,code);$('sscodesearch').focus()
}
async function wishlist(){
 shell('Verlanglijstje','<div class="alist" id="sswishlist"><p>Laden…</p></div><button class="btn" id="sswishlibrary">Spellen zoeken in de bibliotheek</button>');closeButton();$('sswishlibrary').onclick=A.bieb;
 try{
  const wish=[...SK.prefs.sets.wish],games=await SK.gamesFor(wish);if(!$('sswishlist'))return;
  function draw(){const list=games.filter(g=>A.isWish(g));$('sswishlist').innerHTML=list.length?list.map(g=>{const at=window.VR?.available(g.nr)||[];return row(g,`<div><button class="chip" data-wview="${g.nr}">Bekijken</button> <button class="chip" data-wremove="${g.nr}">Verwijderen</button></div>`)+(at.length?`<p class="adm-note">Beschikbaar bij ${esc(at.join(', '))}</p>`:'')}).join(''):'<p>Je verlanglijst is nog leeg.</p>';
   $('sswishlist').querySelectorAll('[data-wremove]').forEach(b=>b.onclick=()=>{const g=games.find(x=>x.nr===Number(b.dataset.wremove));A.toggleWish(g);draw()});
   $('sswishlist').querySelectorAll('[data-wview]').forEach(b=>b.onclick=()=>A.open(SK.toGame(games.find(x=>x.nr===Number(b.dataset.wview)))))}
  draw()
 }catch(e){message(fail(e,'Verlanglijst laden lukte niet. Probeer opnieuw.'))}
}
function recommend(){
 const rows=L.recommendations(A.OWN(),SK.prefs?.sets.fav||[],SK.prefs?.sets.played||[]);
 shell('Aanraders voor jou',rows.length?rows.map(({game:g,reason})=>row(g,`<button class="chip" data-recnr="${g.nr}">Bekijken</button>`)+`<p class="adm-note">${reason.map(r=>esc(window.tr(r))).join(' · ')}</p>`).join(''):'<p>Geen beschikbare spellen.</p>');closeButton();
 $('sh').querySelectorAll('[data-recnr]').forEach(b=>b.onclick=()=>A.open(rows.find(x=>x.game.nr===Number(b.dataset.recnr)).game))
}
window.ShelfExtra={startVote,scan,wishlist,recommend};
})();

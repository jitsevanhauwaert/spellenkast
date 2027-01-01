/* Tijdelijke spelavond: deelnemers kiezen één spel via een link.
   Een gast gebruikt anonieme Firebase-auth, niet zijn naam of e-mailadres. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function open(id,api){
 window.ShelfStart.markStandalone?.();
 const gate=window.ShelfStart.gate;
 let current=await api.get(id);
 if(!current){gate('<h2>Deze stemronde is niet meer beschikbaar.</h2><a class="btn" href="./">Naar Shelf &amp; Share</a>');return}
 const {list,tr}=await api.games(current.kandidaten);
 const byNr=new Map(list.map(g=>[g.nr,g]));
 const host=api.uid===current.eigenaar&&!api.anonymous;
 let qrSrc="",my=null,counts=[],busy=false,unVotes=null,unRoom=null;
 try{my=await api.myVote(id)}catch(e){console.warn('Eigen stem:',e)}
 const link=location.origin+location.pathname+'?s='+id;
 const name=nr=>byNr.has(nr)?tr.spelNaam(byNr.get(nr)):'Onbekend spel';
 const valid=nr=>current.kandidaten.includes(nr)&&byNr.has(nr);
 const total=()=>counts.filter(valid).length;
 function tally(nr){return counts.filter(x=>x===nr).length}
 function render(){
  if(!current){gate('<h2>Deze stemronde is niet meer beschikbaar.</h2><a class="btn" href="./">Naar Shelf &amp; Share</a>');return}
  const closed=current.status==='gesloten',expired=!!current.vervalt?.toMillis&&Date.now()>=current.vervalt.toMillis();
  const options=list.map(g=>`<button class="btn sec vote-option" data-vote="${g.nr}" ${busy||closed||expired?'disabled':''} aria-pressed="${my===g.nr}"><span>${esc(tr.spelNaam(g))} · ${g.pmin}–${g.pmax} · ${g.tmin}–${g.tmax} min</span>${my===g.nr?'<span>✓</span>':''}${host?`<span class="vote-count">${tally(g.nr)}</span>`:''}</button>`).join('');
  gate(`<div class="ss-extra"><h2>Samen een spel kiezen</h2>${closed?`<div class="winner"><h3>Dit wordt het spel!</h3><b>${esc(name(current.winnaar))}</b></div>`:expired?'<p>Deze stemronde is afgelopen.</p>':'<p>Kies je favoriete spel. Je kunt je stem wijzigen tot de stemming gesloten is.</p>'}
   ${host&&!closed&&!expired?`<div><label>Deel deze stemlink<input class="search session-link" id="sslink" readonly value="${esc(link)}"></label><div class="btnrow"><button class="btn sec" id="sscopy">Link kopiëren</button><button class="btn sec" id="ssqr">QR-code tonen</button></div><img id="ssqrimg" alt="QR-code voor de stemronde" ${qrSrc?'src="'+esc(qrSrc)+'"':'hidden'} style="max-width:220px;width:100%;margin:auto"></div>`:''}
   ${closed?'':options||'<p>Geen beschikbare spellen.</p>'}
   ${host&&!closed&&!expired?`<p><b>${total()}</b> stemmen</p><button class="btn" id="ssfinish" ${total()?'':'disabled'}>Stemmen afsluiten</button><div id="sstie"></div>`:''}
   ${host&&closed?'<button class="btn sec" id="ssvdelete">Stemronde verwijderen</button>':''}
   <p role="status" id="ssvstatus">${!host&&my!=null&&!closed?'Je stem is opgeslagen.':''}</p>
   <a class="lnk" href="./">Naar Shelf &amp; Share</a></div>`);
  document.querySelectorAll('[data-vote]').forEach(b=>b.onclick=async()=>{if(busy)return;busy=true;const nr=Number(b.dataset.vote);try{await api.vote(id,nr);my=nr}catch(e){const t=window.ShelfCore.errorText(e,'Stemmen lukte niet. Probeer opnieuw.');busy=false;render();$('ssvstatus').textContent=t;return}busy=false;render()});
  if($('sscopy'))$('sscopy').onclick=async()=>{try{await navigator.clipboard.writeText(link);$('ssvstatus').textContent='Link gekopieerd.'}catch(e){$('sslink').select();$('ssvstatus').textContent='Kopieer de link hierboven.'}};
  if($('ssqr'))$('ssqr').onclick=async()=>{try{const url=await api.qrFor(link);qrSrc=url;if($('ssqrimg')){$('ssqrimg').src=url;$('ssqrimg').hidden=false}}catch(e){if($('ssvstatus'))$('ssvstatus').textContent='QR-code laden lukte niet. Probeer opnieuw.'}};
  if($('ssvdelete'))$('ssvdelete').onclick=async()=>{if(!confirm(window.tr('Stemronde definitief verwijderen?')))return;try{await api.remove(id);location.href=location.origin+location.pathname}catch(e){$('ssvstatus').textContent=window.ShelfCore.errorText(e,'Verwijderen lukte niet. Probeer opnieuw.')}};
  if($('ssfinish'))$('ssfinish').onclick=()=>{const max=Math.max(...list.map(g=>tally(g.nr))),winners=list.filter(g=>tally(g.nr)===max&&max>0);if(!winners.length)return;if(winners.length===1){finish(winners[0].nr);return}
   $('sstie').innerHTML='<p>Gelijkspel! Kies het winnende spel.</p>'+winners.map(g=>`<button class="chip" data-winner="${g.nr}">${esc(tr.spelNaam(g))}</button>`).join('');$('sstie').querySelectorAll('[data-winner]').forEach(b=>b.onclick=()=>finish(Number(b.dataset.winner)))};
 }
 async function finish(nr){if(busy)return;busy=true;try{await api.close(id,nr);current={...current,status:'gesloten',winnaar:nr};unVotes?.()}catch(e){$('ssvstatus').textContent=window.ShelfCore.errorText(e,'Afsluiten lukte niet. Probeer opnieuw.');busy=false;return}busy=false;render()}
 render();
 unRoom=api.watch(id,r=>{current=r;if(r?.status==='gesloten')unVotes?.();render()},e=>{if($('ssvstatus'))$('ssvstatus').textContent=window.ShelfCore.errorText(e,'Deze stemronde is niet meer beschikbaar.')});
 if(host&&current.status==='open')unVotes=api.watchVotes(id,v=>{counts=v;render()},e=>{if($('ssvstatus'))$('ssvstatus').textContent=window.ShelfCore.errorText(e,'Stemmen laden lukte niet.')});
 window.addEventListener('pagehide',()=>{unRoom?.();unVotes?.()},{once:true});
}
globalThis.ShelfVote={open};
})();

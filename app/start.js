/* Eerst de app-schil starten. Offline is de laatste eigen kast raadpleegbaar,
   zonder Firebase, zonder privéfoto's, zonder cloudwijzigingen. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const ownRoute=!query.has('k')&&!query.has('g')&&!query.has('s');
const C=window.ShelfCore;
let mode='loading',running=false;
function gate(html){if($('gate'))$('gate').innerHTML='<section class="qcard">'+html+'</section>'}
function button(id,action){$(id)?.addEventListener('click',action)}
function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('Script kon niet worden geladen'));document.body.appendChild(s)})}
function banner(offline){
 const b=document.createElement('div');b.className='ss-status';b.setAttribute('role','status');
 b.innerHTML=offline?'<b>Offline · alleen bekijken</b><span>Je ziet je laatst bewaarde spellenkast. Wijzigingen en lenen zijn pas mogelijk met internet.</span><div><button class="chip" id="ssretry">Opnieuw verbinden</button> <button class="chip" id="ssforget">Lokale kopie wissen</button></div>':'<b>Geen verbinding</b><span>Je kunt nog een spel kiezen. Opslaan en lenen vereisen internet.</span>';
 $('tabs')?.insertAdjacentElement('afterend',b);
 if(!offline)b.hidden=navigator.onLine!==false;
 if(offline){button('ssretry',()=>location.reload());button('ssforget',()=>{C.clearSnapshot();location.reload()})}
 else{window.addEventListener('offline',()=>b.hidden=false);window.addEventListener('online',()=>b.hidden=true)}
}
async function launch(offline){
 if(running)return;running=true;mode=offline?'offline':'online';
 try{
  await script('app.js?v=15lib');if(!window.APP)throw Error('App kon niet starten');
  $('gate')?.remove();$('gatebar')?.remove();banner(offline);
  if(!offline){await script('vrienden.js?v=7');await script('betalen.js?v=2');await script('extra.js?v=2')}
 }catch(e){console.error(e);if($('gate')){mode='loading';running=false;fail(e)}else{const p=document.createElement('p');p.className='ss-status';p.textContent='Een onderdeel kon niet geladen worden. Herlaad de app.';document.body.prepend(p)}}
}
async function offline(){
 if(running||!ownRoute)return;
 const s=C.readSnapshot();
 if(!s){fail({code:'unavailable'},false);return}
 mode='offline';
 const tr=await C.loadTranslations(window.LANG||'nl');
 await tr.prepare(s.games);
 if(running)return;
 window.__G=s.games;window.__LOCALIMG={};
 window.SK={owner:false,admin:false,prem:false,naam:'Shelf & Share',CAT:s.games,prefs:window.ShelfPrefs.create({uid:s.uid,legacy:true}),...tr};
 await launch(true);
}
function fail(e,offer=true){
 if(mode==='offline'||mode==='online')return;
 mode='error';
 const msg=C.errorText(e,'Laden lukte niet. Probeer opnieuw.');
 const can=offer&&ownRoute&&!!C.readSnapshot()&&(/unavailable|network|deadline/.test(String(e?.code||''))||navigator.onLine===false);
 gate('<h2>Laden lukte niet</h2><p id="sswhy"></p><div class="erow"><button class="btn" id="ssreload">Opnieuw</button>'+(can?'<button class="btn sec" id="ssoff">Bekijk bewaarde kast</button>':'')+'</div>');
 $('sswhy').textContent=msg;button('ssreload',()=>location.reload());button('ssoff',offline);
}
window.ShelfStart={launch,fail,offline,markStandalone:()=>{mode='standalone'},isOffline:()=>mode==='offline',gate,script};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.warn('Offline installatie:',e));
if(navigator.onLine===false){
 if(ownRoute&&C.readSnapshot())offline().catch(e=>{mode='loading';fail(e,false)});
 else fail({code:'unavailable'},false);
}
else{
 import('./online.js?v=2').catch(e=>{console.warn(e);fail({code:'unavailable'})});
 // Een vastgelopen netwerkaanvraag mag nooit een eindeloos laadscherm veroorzaken.
 setTimeout(()=>{if(mode==='loading'&&$('gate')&& !$('login')){gate('<h2>Het laden duurt langer dan verwacht.</h2><button class="btn" id="ssreload">Opnieuw</button>'+(ownRoute&&C.readSnapshot()?'<button class="btn sec" id="ssoff">Bekijk bewaarde kast</button>':''));button('ssreload',()=>location.reload());button('ssoff',offline)}},15000);
}
})();

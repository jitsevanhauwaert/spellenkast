/* Volledige versie kopen via Google Play.
   Werkt alleen in de Android-app (Trusted Web Activity): daar bestaat window.getDigitalGoodsService.
   In de gewone browser tonen we uitleg dat kopen via de Android-app gaat.

   Verloop:
   1. Google Play toont het betaalscherm (Payment Request API).
   2. We krijgen een purchaseToken terug en sturen dat, samen met het Firebase-inlogbewijs,
      naar onze controle-server (Cloudflare Worker, zie map /server).
   3. De server vraagt bij Google na of de aankoop echt is, zet premium/{uid} in Firestore
      en bevestigt (acknowledge) de aankoop. Zonder die bevestiging betaalt Google na 3 dagen terug.
   De app zet nooit zelf premium aan: dat mag alleen de server (en de beheerder).

   Instellen: vul PAY_URL in zodra de Worker online staat. Zolang PAY_URL leeg is,
   zegt de app dat de volledige versie binnenkort komt. */
(function(){
const PAY_URL='';                         // bv. https://shelfshare-betalen.<naam>.workers.dev
const IN_STORE=false;                     // true zodra de app publiek in de Play Store staat
const SKU='volledige_versie';             // product-ID zoals in de Play Console
const PLAY='https://play.google.com/billing';
const STORE='https://play.google.com/store/apps/details?id=io.github.jitsevanhauwaert.shelfshare';
const {esc,openSheet,close,toast}=window.APP;const $=id=>document.getElementById(id);const SK=window.SK;
const tr=window.tr||(s=>s);

let dienst=null;
async function service(){
 if(dienst)return dienst;
 if(!('getDigitalGoodsService' in window))return null;
 try{dienst=await window.getDigitalGoodsService(PLAY)}catch(e){dienst=null}
 return dienst;
}
async function prijs(){
 const s=await service();if(!s)return '';
 try{const [d]=await s.getDetails([SKU]);if(!d)return '';
  return new Intl.NumberFormat(window.LANG||'nl',{style:'currency',currency:d.price.currency}).format(Number(d.price.value))}
 catch(e){return ''}
}

/* Aankoop laten controleren door de server */
async function controleer(token){
 const id=await SK.idToken();
 const r=await fetch(PAY_URL+'/verify',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+id},
  body:JSON.stringify({purchaseToken:token,productId:SKU})});
 const j=await r.json().catch(()=>({}));
 if(!r.ok||!j.ok)throw Object.assign(new Error(j.error||'verify'),{code:j.error||r.status});
 return j;
}

function klaar(){
 SK.prem=true;
 close();toast(tr('Bedankt! Je hebt nu de volledige versie.'));
 setTimeout(()=>location.reload(),1500);
}

async function koop(knop,err){
 const s=await service();if(!s||!PAY_URL)return;
 knop.disabled=true;err.textContent=tr('Bezig…');
 let resp=null;
 try{
  const req=new PaymentRequest([{supportedMethods:PLAY,data:{sku:SKU}}],
   {total:{label:'Total',amount:{currency:'EUR',value:'0'}}});
  resp=await req.show();
  await controleer(resp.details.purchaseToken);
  await resp.complete('success');
  klaar();
 }catch(e){
  console.error(e);
  if(resp)try{await resp.complete('fail')}catch(x){}
  knop.disabled=false;
  err.textContent=e&&e.name==='AbortError'?'':
   e&&e.code==='in-gebruik'?tr('Deze aankoop hoort al bij een ander account.'):
   tr('Kopen lukte niet. Je betaalde niets, of je aankoop wordt bij de volgende start hersteld.');
 }
}

/* Aankoop herstellen: na een nieuwe installatie of als de controle eerder mislukte */
async function herstel(stil){
 const s=await service();if(!s||!PAY_URL||SK.prem)return false;
 try{
  const lijst=await s.listPurchases();
  const p=lijst.find(x=>x.itemId===SKU);
  if(!p){if(!stil)toast(tr('Geen aankoop gevonden op dit Google-account.'));return false}
  await controleer(p.purchaseToken);klaar();return true;
 }catch(e){console.error(e);if(!stil)toast(tr('Herstellen lukte niet. Probeer het later opnieuw.'));return false}
}

/* Het scherm "Volledige versie" */
async function toon(reden){
 if(SK.prem){toast(tr('Je hebt de volledige versie al.'));return}
 const s=await service();
 const voordelen=`<ul class="pay-l">
  <li>${tr('Onbeperkt spellen in je kast (gratis: 25)')}</li>
  <li>${tr('Vriendengroepen maken en vrienden uitnodigen')}</li>
  <li>${tr('Eenmalig betalen, geen abonnement')}</li></ul>`;
 const kop=reden?`<p>${esc(reden)}</p>`:'';
 let knoppen;
 if(s&&PAY_URL){
  knoppen=`<p class="err" id="perr" role="alert"></p>
  <div class="close erow"><button type="button" class="btn sec" id="pher">${tr('Aankoop herstellen')}</button><button type="button" class="btn" id="pkoop">${tr('Kopen')}</button></div>`;
 }else if(s||!IN_STORE){
  knoppen=`<p>${tr('De volledige versie komt binnenkort.')}</p><div class="close erow"><button class="btn" id="pok">${tr('Oké')}</button></div>`;
 }else{
  knoppen=`<p>${tr('Kopen kan in de Android-app van Shelf & Share uit de Play Store. Log daar in met hetzelfde Google-account: je volledige versie werkt daarna ook hier.')}</p>
  <div class="close erow"><button type="button" class="btn sec" id="pok">${tr('Sluiten')}</button><a class="btn" href="${STORE}" target="_blank" rel="noopener">${tr('Naar de Play Store')}</a></div>`;
 }
 openSheet('#e8590c',`<div class="ef"><h2 id="sh-t">${tr('Volledige versie')}</h2>${kop}${voordelen}<p class="pay-p" id="pprijs"></p>${knoppen}</div>`);
 if($('pok'))$('pok').onclick=close;
 if($('pkoop')){
  $('pkoop').onclick=()=>koop($('pkoop'),$('perr'));
  $('pher').onclick=()=>herstel(false);
  prijs().then(p=>{if(p&&$('pprijs'))$('pprijs').textContent=p});
 }
}

window.PAY={toon,herstel};
/* Bij het opstarten in de Android-app stil een eerdere aankoop herstellen */
if(SK.owner)setTimeout(()=>herstel(true),2500);
})();

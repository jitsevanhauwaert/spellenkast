/* Gedeelde gegevenslogica voor de online én offline app.
   Vertalingen gelden uitsluitend voor de exacte brontekst waarvoor ze gemaakt zijn. */
(function(){
'use strict';
const fields=['naam','beschrijving','thema','soort','mechanismen','regels'];
const source=(g,k)=>k==='regels'?(Array.isArray(g[k])?g[k]:[]):(typeof g[k]==='string'?g[k]:'');
const serial=(g,k)=>JSON.stringify(source(g,k));
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const object=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
function translations(lang,manual={},sources={},auto={}){
 const prepared=new Map();
 async function prepare(list){
  if(!globalThis.crypto?.subtle||lang==='nl'&&!Object.keys(auto).length)return;
  await Promise.all(list.map(async g=>{
   const row={};
   await Promise.all(fields.map(async k=>{const s=serial(g,k);row[k]={s,h:await hash(s)}}));
   prepared.set(g.nr,row);
  }));
 }
 function result(g,k){
  const original=source(g,k),p=prepared.get(g.nr)?.[k];
  if(!p||p.s!==serial(g,k))return {tekst:original,status:'bron'};
  const valid=t=>k==='regels'?Array.isArray(t)&&t.length===original.length&&t.every(x=>typeof x==='string'&&x.trim()):typeof t==='string'&&t.trim();
  const checked=manual[g.nr]?.[lang]?.[k];
  if(sources[g.nr]?.[k]===p.h&&valid(checked))return {tekst:checked,status:'gecontroleerd'};
  const suggestion=auto[g.nr]?.[lang]?.[k];
  return suggestion?.bron===p.h&&valid(suggestion.tekst)?{tekst:suggestion.tekst,status:'automatisch'}:{tekst:original,status:'bron'};
 }
 const spelTekst=(g,k)=>result(g,k).tekst;
 const spelStatus=(g,k)=>result(g,k).status;
 const spelNaam=g=>spelTekst(g,'naam');
 const spelZoek=g=>['naam','beschrijving','thema','soort','mechanismen'].flatMap(k=>[g[k],spelTekst(g,k)]).filter(Boolean).join(' ');
 const spelSort=(a,b)=>spelNaam(a).localeCompare(spelNaam(b),lang||'nl',{sensitivity:'base'});
 return {prepare,spelTekst,spelStatus,spelNaam,spelZoek,spelSort};
}
async function loadTranslations(lang,fetcher=fetch){
 const paths=['vertalingen.json','vertaling-bronnen.json','auto-vertalingen.json'];
 const [manual,sources,auto]=await Promise.all(paths.map(async path=>{
  if(lang==='nl'&&path!=='auto-vertalingen.json')return {};
  try{const r=await fetcher('../data/'+path,{cache:'no-cache'});return r.ok?object(await r.json()):{}}
  catch(e){console.warn('Vertaalbestand niet beschikbaar:',path);return {}}
 }));
 return translations(lang,manual,sources,auto);
}
/* Enkel de benodigde unieke spel-ID's ophalen, in groepjes van maximaal 30. */
async function loadIds(ids,byNr,fetchBatch){
 const wanted=[...new Set(ids.filter(Number.isSafeInteger))];
 const missing=wanted.filter(n=>!byNr.has(n));
 for(let i=0;i<missing.length;i+=120){
  const tasks=[];
  for(let j=i;j<Math.min(i+120,missing.length);j+=30)tasks.push(fetchBatch(missing.slice(j,Math.min(j+30,i+120))));
  for(const rows of await Promise.all(tasks))for(const g of rows)if(g&&Number.isSafeInteger(g.nr)&&wanted.includes(g.nr))byNr.set(g.nr,g);
 }
 return wanted.map(n=>byNr.get(n)).filter(Boolean);
}
/* Offline kopie bevat alleen openbare spelgegevens, geen e-mail, foto's, leenpersonen of groepen. */
const CACHE_KEY='ss_offline_kast_v1', DISABLED='ss_offline_uit';
function cacheEnabled(storage=localStorage){try{return storage.getItem(DISABLED)!=='1'}catch(e){return false}}
function setCacheEnabled(enabled,storage=localStorage){try{if(enabled)storage.removeItem(DISABLED);else{storage.setItem(DISABLED,'1');clearSnapshot(storage)}}catch(e){}}
const publicFields=['nr','naam','speltype','pmin','pmax','tmin','tmax','age','thema','soort','mechanismen','beschrijving','regels','w','vibe','coop','teams','uitbreidingVan','spelers','tijd','leeftijd'];
function snapshot(games){
 return games.filter(g=>!g._eig&&Number.isSafeInteger(g.nr)&&typeof g.naam==='string').slice(0,2000).map(g=>{
  const c={};for(const k of publicFields){const v=g[k];if(typeof v==='string'||typeof v==='number'||typeof v==='boolean')c[k]=v;else if(k==='regels'&&Array.isArray(v))c[k]=v.filter(x=>typeof x==='string').slice(0,12)}
  c.img='';if(g.uitgeleend)c.uitgeleend='ja';return c;
 });
}
function readSnapshot(storage=localStorage){
 try{const v=JSON.parse(storage.getItem(CACHE_KEY));return v?.version===1&&typeof v.uid==='string'&&Number.isFinite(v.saved)&&Array.isArray(v.games)?{...v,games:snapshot(v.games)}:null}catch(e){return null}
}
function saveSnapshot(uid,games,storage=localStorage){
 if(!cacheEnabled(storage))return false;
 try{storage.setItem(CACHE_KEY,JSON.stringify({version:1,uid,saved:Date.now(),games:snapshot(games)}));return true}catch(e){return false}
}
function clearSnapshot(storage=localStorage){try{storage.removeItem(CACHE_KEY)}catch(e){}}
function errorText(e,fallback,online=globalThis.navigator?.onLine!==false){
 const code=String(e?.code||'');
 if(!online||/unavailable|network-request-failed|deadline-exceeded/.test(code))return 'Geen verbinding. Controleer je internet en probeer opnieuw.';
 if(/permission-denied|unauthenticated/.test(code))return 'Je hebt geen toegang. Log opnieuw in of controleer je rechten.';
 if(/resource-exhausted|quota-exceeded/.test(code))return 'De dienst is tijdelijk te druk. Probeer het later opnieuw.';
 return fallback;
}
globalThis.ShelfCore={fields,source,serial,hash,translations,loadTranslations,loadIds,snapshot,readSnapshot,saveSnapshot,clearSnapshot,cacheEnabled,setCacheEnabled,errorText,CACHE_KEY};
})();

/* Favorieten, gespeeld en verlanglijst: per account, lokale wijzigingen houden
   voorrang tot ze bevestigd zijn. Geen volledige lijst overschrijven op een ander toestel. */
(function(){
'use strict';
const fields=['fav','played','wish'];
const ids=v=>Array.isArray(v)?[...new Set(v.filter(x=>Number.isSafeInteger(x)&&x>0))]:[];
function create({uid=null,storage=localStorage,initial=null,write=null,legacy=false,online=()=>navigator.onLine!==false}={}){
 const key='ss_prefs_v1_'+(uid||'gast');
 let disk=null;try{disk=JSON.parse(storage.getItem(key))}catch(e){}
 let remote=Object.fromEntries(fields.map(k=>[k,new Set(ids(initial?.[k]??disk?.values?.[k]))]));
 const pending=new Map(),sets=Object.fromEntries(fields.map(k=>[k,new Set(remote[k])]));
 let notify=()=>{},busy=false,error=null,seq=0,stopped=false;
 for(const op of disk?.pending||[]){if(fields.includes(op.field)&&Number.isSafeInteger(op.nr)&&typeof op.on==='boolean')pending.set(op.field+':'+op.nr,{...op,seq:++seq})}
 // Oudere versies bewaarden alles per toestel. Alleen migreren bij de herkende eigenaar en een lege cloudlijst.
 if(uid&&legacy&&!disk&&!initial){for(const k of ['fav','played']){let old=[];try{old=ids(JSON.parse(storage.getItem('sk_'+k)))}catch(e){}for(const nr of old)pending.set(k+':'+nr,{field:k,nr,on:true,seq:++seq})}}
 function persist(){if(stopped)return;try{storage.setItem(key,JSON.stringify({values:Object.fromEntries(fields.map(k=>[k,[...remote[k]]])),pending:[...pending.values()]}))}catch(e){error=e}}
 function refresh(){
  for(const k of fields){sets[k].clear();for(const n of remote[k])sets[k].add(n)}
  for(const op of pending.values())op.on?sets[op.field].add(op.nr):sets[op.field].delete(op.nr);
  persist();notify({pending:pending.size,error,busy});
 }
 function apply(data){if(stopped)return;for(const k of fields)remote[k]=new Set(ids(data?.[k]));refresh()}
 async function flush(){
  if(stopped||!uid||!write||busy||!online())return;
  busy=true;error=null;refresh();
  try{while(!stopped&&pending.size&&online()){
   const [key,op]=pending.entries().next().value;
   await write(op.field,op.nr,op.on);
   op.on?remote[op.field].add(op.nr):remote[op.field].delete(op.nr);
   if(pending.get(key)?.seq===op.seq)pending.delete(key);
   refresh();
  }}catch(e){error=e}finally{busy=false;refresh()}
 }
 function set(field,nr,on){
  if(stopped||!fields.includes(field)||!Number.isSafeInteger(nr)||nr<=0)return;
  if(uid){pending.set(field+':'+nr,{field,nr,on:!!on,seq:++seq})}
  else on?remote[field].add(nr):remote[field].delete(nr);
  refresh();void flush();
 }
 function importLegacy(){for(const k of ['fav','played']){let old=[];try{old=ids(JSON.parse(storage.getItem('sk_'+k)))}catch(e){}for(const nr of old)if(!sets[k].has(nr))set(k,nr,true)}}
 function hasLegacy(){try{return ['fav','played'].some(k=>ids(JSON.parse(storage.getItem('sk_'+k))).some(n=>!sets[k].has(n)))}catch(e){return false}}
 function clear(){try{storage.removeItem(key)}catch(e){}}
 refresh();
 return {sets,set,apply,flush,clear,stop:()=>{stopped=true},importLegacy,hasLegacy,onChange:f=>{notify=f;notify({pending:pending.size,error,busy})},status:()=>({pending:pending.size,error,busy})};
}
globalThis.ShelfPrefs={create};
})();

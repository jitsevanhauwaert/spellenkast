/* Controle van de echte serviceworker met nagebootste cache en netwerk. */
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../app/sw.js',import.meta.url),'utf8');
const base='https://test.invalid/spellenkast/app/';
const handlers={},store=new Map();
const key=k=>typeof k==='string'?new URL(k,base).href:k.url;
let disconnected=false,added=[];
const c={async addAll(paths){added=paths;for(const p of paths)store.set(key(p),new Response('cached '+p))},async put(k,r){store.set(key(k),r)},async match(k){return store.get(key(k))?.clone()}};
const ctx={URL,Set,Response,AbortController,setTimeout,clearTimeout,console,location:{origin:'https://test.invalid'},caches:{open:async()=>c,keys:async()=>[],delete:async()=>true},self:{registration:{scope:base},addEventListener:(k,fn)=>handlers[k]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},fetch:async r=>{if(disconnected)throw Error('offline');return new Response('fresh '+r.url)}};
vm.createContext(ctx);vm.runInContext(src,ctx);
let task;handlers.install({waitUntil:p=>task=p});await task;
for(const p of ['kern.js?v=1','start.js?v=5lib','app.js?v=15lib','../data/vertaling-bronnen.json','../data/auto-vertalingen.json'])assert.ok(added.includes(p));
async function request(url,mode='navigate'){let task;handlers.fetch({request:{url,method:'GET',mode},respondWith:p=>task=p});return task?await task:null}
const privacy=await request(base+'privacy.html');assert.equal(await privacy.text(),'fresh '+base+'privacy.html');
const home=await request(base+'?k=123');assert.equal(await home.text(),'fresh '+base+'?k=123');
disconnected=true;
assert.equal(await (await request(base)).text(),'fresh '+base+'?k=123'); // dezelfde statische HTML, geen accountgegevens
assert.equal(await (await request(base+'privacy.html')).text(),'fresh '+base+'privacy.html');
assert.equal(await request('https://firestore.googleapis.com/example','cors'),null);
assert.equal(await request('https://test.invalid/not-in-app','cors'),null);
assert.equal(await (await request(base+'app.js?v=15lib','cors')).text(),'cached app.js?v=15lib');
console.log('OK: offline shell, statische versies, privacy afzonderlijk, geen caching van Firebase.');

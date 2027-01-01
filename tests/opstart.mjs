/* De echte Firebase-brug testen met nagebootste database en app-shell.
   Geen internet, gebruiker of Firebase-schrijfacties nodig. */
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
await import('../app/kern.js');await import('../app/voorkeuren.js');
const C=globalThis.ShelfCore;
const src=readFileSync(new URL('../app/online.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
const games=JSON.parse(readFileSync(new URL('../data/games.json',import.meta.url),'utf8')).slice(0,5).map(g=>({...g,door:'test-owner'}));
const own=games.filter(g=>[2,3].includes(g.nr));
const wrap=(d,id='')=>({exists:()=>!!d,data:()=>d,id});
async function start({route='',user={uid:'test-owner',email:'test@example.invalid',displayName:'Test',emailVerified:true},fail=null}={}){
 const reads=[],writes=[],nodes=new Map(),storage=new Map();let launched=false,failed=null,authCallback;
 const $=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',onclick:null});return nodes.get(id)};
 const core={...C,loadTranslations:async()=>C.translations('en'),saveSnapshot:(uid,g)=>{storage.set('snapshot',{uid,g:C.snapshot(g)})},readSnapshot:()=>storage.get('snapshot'),clearSnapshot:()=>storage.delete('snapshot')};
 const prefStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const w={LANG:'en',ShelfCore:core,ShelfPrefs:{create:o=>globalThis.ShelfPrefs.create({...o,storage:prefStorage})},addEventListener(){},ShelfStart:{isOffline:()=>false,launch:async()=>{launched=true},fail:e=>{failed=e}}};
 const sandbox={window:w,document:{getElementById:$},navigator:{onLine:true},location:{search:route,origin:'https://example.invalid',pathname:'/app/'},URLSearchParams,console:{warn(){},error(){}},Date,crypto,
 initializeApp:x=>x,getAuth:()=>({currentUser:user}),getFirestore:()=>({}),
 doc:(_, ...path)=>({path:path.join('/')}),collection:(_, ...path)=>({path:path.join('/')}),
 query:(c,...w)=>({...c,w}),where:(k,op,value)=>({k,op,value}),documentId:()=> '__name__',
 getDoc:async q=>{reads.push(q);if(fail)throw {code:fail};if(q.path.startsWith('kasten/'))return wrap({naam:'Test',spellen:[2,3],weg:[]});return wrap(null)},
 getDocs:async q=>{reads.push(q);if(q.path==='games')return {docs:(q.w?games.filter(g=>q.w[0].value.includes('g'+g.nr)):games).map(g=>wrap(g))};return {docs:[]}},
 onSnapshot:()=>()=>{},setDoc:async(...a)=>writes.push(a),updateDoc:async(...a)=>writes.push(a),addDoc:async()=>{},deleteDoc:async()=>{},
 arrayUnion:(...a)=>a,arrayRemove:(...a)=>a,serverTimestamp:()=>0,deleteField:()=>null,writeBatch:()=>({set(){},commit:async()=>{}}),
 GoogleAuthProvider:class{},signInWithPopup:async()=>{},signOut:async()=>{},deleteUser:async()=>{},reauthenticateWithPopup:async()=>{},onAuthStateChanged:(_,cb)=>{authCallback=cb}};
 vm.createContext(sandbox);vm.runInContext(src,sandbox);
 authCallback(user);
 for(let i=0;i<80&&!launched&&!failed&&user;i++)await new Promise(r=>setTimeout(r,5));
 return {w,sandbox,reads,writes,launched,failed,storage,nodes};
}
const a=await start();
assert.ok(a.launched);assert.equal(a.w.__G.length,own.length);
assert.equal(a.reads.filter(r=>r.path==='games'&&!r.w).length,0);
assert.deepEqual(Array.from(a.reads.find(r=>r.path==='games').w[0].value),['g2','g3']);
assert.ok(a.storage.get('snapshot'));
await a.w.SK.gamesFor([3,4]);assert.deepEqual(Array.from(a.reads.filter(r=>r.path==='games').at(-1).w[0].value),['g4']);
await Promise.all([a.w.SK.loadCatalog(),a.w.SK.loadCatalog()]);
assert.equal(a.reads.filter(r=>r.path==='games'&&!r.w).length,1);
a.sandbox.navigator.onLine=false;await assert.rejects(a.w.SK.addNrs([5]),e=>e.code==='unavailable');assert.equal(a.writes.length,0);
const b=await start({route:'?k=guest-owner',user:null});
for(let i=0;i<20&&!b.w.SK;i++)await new Promise(r=>setTimeout(r,5));
assert.equal(b.w.SK.owner,false);assert.ok(!b.storage.has('snapshot'));assert.ok(!b.reads.some(r=>r.path.includes('/prive')));
const c=await start({fail:'permission-denied'});assert.equal(c.failed.code,'permission-denied');
console.log('OK: echte Firebase-brug met mock: eigen kast, gast, luie bibliotheek, vriendenspellen, offline schrijfbescherming en laadfout.');

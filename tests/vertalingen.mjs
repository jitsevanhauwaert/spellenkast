/* Automatische controle zonder Firebase of gebruikersgegevens. Start met: node tests/vertalingen.mjs */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
await import('../app/kern.js');
const C=globalThis.ShelfCore;
const hashes=JSON.parse(read('data/vertaling-bronnen.json'));
const auto=JSON.parse(read('data/auto-vertalingen.json'));
const app=read('app/app.js');
const openSource=app.slice(app.indexOf('function open(g)'),app.indexOf('function close()',app.indexOf('function open(g)')));
const data=JSON.parse(read('data/vertalingen.json'));
const games=[...JSON.parse(read('data/games.json')),...JSON.parse(read('data/bibliotheek.json'))];
const fields=['beschrijving','thema','soort','mechanismen','regels'];
const agricola=games.find(g=>g.nr===2);
for(const g of games){
 const rec=data[g.nr];assert.ok(rec,'Vertaling ontbreekt: '+g.nr+' '+g.naam);
 for(const lang of ['en','fr']){
  for(const field of fields.slice(0,-1)){assert.equal(typeof rec[lang][field],'string');assert.ok(rec[lang][field].trim(),g.nr+' '+lang+' '+field);}
  assert.equal(rec[lang].regels.length,g.regels.length,g.nr+' '+lang+' regels');
  assert.ok(rec[lang].regels.every(r=>typeof r==='string'&&r.trim()));
 }
}
async function test(lang,response){
 let calls=0,rendered='';
 const fetcher=async(path,opts)=>{calls++;assert.equal(opts.cache,'no-cache');if(response==='offline')throw Error('offline');return response==='404'?{ok:false,status:404}:{ok:true,json:async()=>JSON.parse(read(path.replace('../','')))}};
 const fn=await C.loadTranslations(lang,fetcher);
 await fn.prepare(games);
 const sandbox={window:{LANG:lang},...fn,console:{warn(){}}};
 vm.createContext(sandbox);
 const known=lang!=='nl'&&response==='ok';
 for(const original of games){
  const g=Object.freeze({...original,regels:Object.freeze([...original.regels])});
  const snapshot=JSON.stringify(g);
  assert.equal(fn.spelNaam(g),known?(data[g.nr][lang].naam||g.naam):g.naam);
  for(const field of fields){const expected=known?data[g.nr][lang][field]:g[field];assert.equal(JSON.stringify(fn.spelTekst(g,field)),JSON.stringify(expected),g.nr+' '+lang+' '+field);}
  assert.equal(JSON.stringify(g),snapshot,'Brongegevens gewijzigd');
 }
 const unknown=Object.freeze({nr:9999999,naam:'Zelf toegevoegd',beschrijving:'Eigen tekst',regels:['Een eigen regel']});
 assert.equal(fn.spelNaam(unknown),unknown.naam);assert.equal(fn.spelTekst(unknown,'beschrijving'),unknown.beschrijving);
 assert.equal(JSON.stringify(fn.spelTekst(unknown,'regels')),JSON.stringify(unknown.regels));
 const changed={...agricola,regels:agricola.regels.map((r,i)=>i===0?'Doel: een andere versie.':r)};
 assert.equal(JSON.stringify(fn.spelTekst(changed,'regels')),JSON.stringify(changed.regels));
 await fn.prepare([changed]);
 assert.equal(JSON.stringify(fn.spelTekst(changed,'regels')),JSON.stringify(changed.regels));
 await fn.prepare([agricola]);
 assert.ok(fn.spelSort({nr:998,naam:'A'},{nr:999,naam:'Z'})<0);
 assert.equal(calls,lang==='nl'?1:3);
 // Render de echte detailfunctie met minimale DOM-stubs, zonder netwerk of account.
 Object.assign(sandbox,{K:{},I:{},okImg:()=>false,baseOf:()=>null,expsOf:()=>[],openSheet:(_c,s)=>rendered=s,art:()=>'',esc:s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),isFav:()=>false,isPlayed:()=>false,lent:()=>false,pl:()=>1,SK:{owner:false},$:id=>id==='shrep'?null:{focus(){},querySelectorAll(){return[]}},close(){}});
 vm.runInContext(openSource+'\nopen(g);',Object.assign(sandbox,{g:agricola}));
 assert.equal((rendered.match(/<li>/g)||[]).length,agricola.regels.length);
 const target=known?data[2][lang]:agricola;
 assert.ok(rendered.includes(target.thema),lang+' thema ontbreekt');
 assert.ok(rendered.includes(target.soort),lang+' soort ontbreekt');
 assert.ok(rendered.includes(target.mechanismen),lang+' mechanismen ontbreken');
 assert.ok(rendered.includes(target.beschrijving),lang+' beschrijving ontbreekt');
 for(const rule of target.regels){const plain=rendered.replace(/<\/?b>/g,'');const body=rule.split(/:\s*/).slice(1).join(': ')||rule;assert.ok(plain.includes(body),lang+' regel ontbreekt: '+rule);}
 if(known){assert.ok(!rendered.includes('Boerderij, 17de eeuw'));assert.ok(!rendered.includes('bouw de meest bloeiende boerderij'));assert.ok(fn.spelZoek(agricola).includes(target.thema));}
 console.log('OK',lang,response,'– alle spellen en Agricola-detailkaart');
}
for(const lang of ['nl','en','fr'])await test(lang,'ok');
for(const mode of ['offline','404'])for(const lang of ['en','fr'])await test(lang,mode);
// Handmatig gecontroleerde tekst krijgt altijd voorrang; een wijziging met hetzelfde aantal regels wordt herkend.
const a={nr:2,naam:'Agricola',beschrijving:'Nieuwe omschrijving',regels:['Een eigen regel']};
const fingerprint=await C.hash(C.serial(a,'beschrijving'));
const tr=C.translations('en',data,hashes,{2:{en:{beschrijving:{bron:fingerprint,tekst:'New description'},thema:{bron:hashes[2].thema,tekst:'Wrong suggestion'}}}});
await tr.prepare([agricola]);assert.equal(tr.spelTekst(agricola,'thema'),data[2].en.thema);assert.equal(tr.spelStatus(agricola,'thema'),'gecontroleerd');
await tr.prepare([a]);assert.equal(tr.spelTekst(a,'beschrijving'),'New description');assert.equal(tr.spelStatus(a,'beschrijving'),'automatisch');
assert.equal(tr.spelTekst({...a,beschrijving:'Nog anders'},'beschrijving'),'Nog anders');
console.log(games.length+' spellen en '+games.reduce((n,g)=>n+g.regels.length,0)+' regelpunten per taal gecontroleerd.');

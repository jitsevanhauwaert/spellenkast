/* Automatische controle zonder Firebase of gebruikersgegevens. Start met: node tests/vertalingen.mjs */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const html=readFileSync(new URL('app/index.html',root),'utf8');
const source=html.slice(html.indexOf('let VERT={}'),html.indexOf('function toGame'));
const data=JSON.parse(readFileSync(new URL('data/vertalingen.json',root),'utf8'));
const original=Object.freeze({nr:200001,naam:'Schaken',beschrijving:'Nederlandse tekst',speltype:'Strategisch',regels:['Een regel']});
async function test(lang,response){
 let calls=0;
 const sandbox={window:{LANG:lang},fetch:async(path,opts)=>{calls++;assert.equal(path,'../data/vertalingen.json');assert.equal(opts.cache,'no-cache');if(response==='offline')throw Error('offline');return response==='404'?{ok:false,status:404}:{ok:true,json:async()=>data}},console:{warn(){}}};
 vm.createContext(sandbox);await vm.runInContext(source+'\nlaadVertalingen();',sandbox);
 const fn=vm.runInContext('({spelNaam,spelTekst,spelZoek,spelSort})',sandbox);
 if(lang==='nl'||response!=='ok'){assert.equal(fn.spelNaam(original),'Schaken');assert.equal(fn.spelTekst(original,'beschrijving'),'Nederlandse tekst');}
 else {for (const [nr,langs] of Object.entries(data)){const g=Object.freeze({nr:Number(nr),naam:'Origineel',beschrijving:'Originele beschrijving'});assert.equal(fn.spelNaam(g),langs[lang].naam||'Origineel');assert.equal(fn.spelTekst(g,'beschrijving'),langs[lang].beschrijving);assert.equal(g.naam,'Origineel');assert.equal(g.beschrijving,'Originele beschrijving');}assert.ok(fn.spelZoek(original).includes('Schaken'));assert.ok(fn.spelZoek(original).includes(lang==='fr'?'Échecs':'Chess'));}
 assert.ok(fn.spelSort({nr:998,naam:'A'},{nr:999,naam:'Z'})<0);assert.equal(fn.spelNaam({nr:999,naam:'Zelf toegevoegd'}),'Zelf toegevoegd');assert.deepEqual(fn.spelTekst(original,'regels'),['Een regel']);assert.equal(original.naam,'Schaken');assert.equal(original.beschrijving,'Nederlandse tekst');assert.equal(calls,lang==='nl'?0:1);
 console.log('OK',lang,response);
}
for(const lang of ['nl','en','fr'])await test(lang,'ok');for(const mode of ['offline','404'])for(const lang of ['en','fr'])await test(lang,mode);
assert.ok(Object.keys(data).length>0);console.log(`Alle ${Object.keys(data).length} spelbeschrijvingen in EN/FR, ontbrekende titels, fallback en onveranderde brongegevens gecontroleerd.`);

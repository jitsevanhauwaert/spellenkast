/* Kleine, gratis logica zonder externe diensten: geldige numerieke GTIN en
   uitlegbare aanbevelingen voor spellen uit de eigen kast. */
(function(){
function barcode(raw){
 const s=String(raw??'').trim();
 if(/^0+$/.test(s)||!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(s))return null;
 const sum=s.slice(0,-1).split('').reverse().reduce((n,d,i)=>n+Number(d)*(i%2===0?3:1),0);
 return (10-sum%10)%10===Number(s.at(-1))?s.padStart(14,'0'):null
}
// Geverifieerde uitgeverscodes: alleen fallback wanneer de gedeelde index geen koppeling heeft.
const catalogCodes=Object.freeze({
 '08721184285145':200148, // 999 Games, NL: https://www.999games.nl/product/echoes-of-time/8721184285145
 '00850050897392':200148  // Crowd Games, EN
});
function catalogBarcode(raw){const code=barcode(raw);return code?catalogCodes[code]??null:null}
function recommendations(games,favs,played,limit=5){
 const favSet=new Set(favs),playedSet=new Set(played),types=new Set(games.filter(g=>favSet.has(g.nr)).map(g=>g.speltype)),vibes=new Set(games.filter(g=>favSet.has(g.nr)).map(g=>g.vibe));
 return games.filter(g=>!g.uitgeleend&&!g.uitbreidingVan&&!g.drink&&!g._eig).map(g=>{
  let score=0,reason=[];
  if(!playedSet.has(g.nr)){score+=4;reason.push('Nog niet gespeeld')}
  if(favSet.has(g.nr)){score+=2;reason.push('Favoriet')}
  else if(types.has(g.speltype)||vibes.has(g.vibe)){score+=3;reason.push('Past bij je favorieten')}
  if(g.w===1){score+=.4;if(!reason.length)reason.push('Snel uitgelegd')}
  if(!reason.length)reason.push('Beschikbaar in je kast');
  return {game:g,score,reason}
 }).sort((a,b)=>b.score-a.score||a.game.nr-b.game.nr).slice(0,limit)
}
globalThis.ShelfExtraLogic={barcode,catalogBarcode,recommendations};
})();

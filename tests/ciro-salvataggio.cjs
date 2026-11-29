/* Salvataggio sicuro (Ciro, priorità 4): salvataggio vecchio, due copie, principale rovinata -> riserva con avviso,
 * tutte e due rovinate -> nessun crash e copia del rotto in napoliDrive2x, cancellazione delle due copie.
 * Uso: node tests/ciro-salvataggio.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:0,
  init:()=>{if(!localStorage.getItem('napoliDrive2'))localStorage.setItem('napoliDrive2',JSON.stringify({v:4,t:1,money:777,bank:5,delivered:3,caught:1,known:1,mode:'story'}))}});
 const r=await k.eval(()=>{const o={},sv=()=>dispatchEvent(new Event('pagehide')),J=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return 'ROTTO'}};
  o.old=ND.loadData().money;ND.startGame(ND.loadData(),'story');o.loaded=ND.G.money;
  ND.G.money=1234;sv();ND.G.money=2000;sv();o.main=J('napoliDrive2').money;o.bak=J('napoliDrive2b').money;
  localStorage.setItem('napoliDrive2','{"v":4,"money":12');const d=ND.loadData();o.rec=d&&d.money;o.x=localStorage.getItem('napoliDrive2x');
  ND.startGame(d,'story');o.recGame=ND.G.money;sv();o.mainAfter=J('napoliDrive2').money;o.bakAfter=J('napoliDrive2b').money;
  localStorage.setItem('napoliDrive2','null');localStorage.setItem('napoliDrive2b','xx');o.both=ND.loadData();
  ND.saveDel();o.del=localStorage.getItem('napoliDrive2')===null&&localStorage.getItem('napoliDrive2b')===null;return o});
 await k.sim(2);
 k.check('salvataggio vecchio (solo principale) si carica',r.old===777&&r.loaded===777,r.loaded);
 k.check('due copie: principale nuova, riserva la precedente',r.main===2000&&r.bak===1234,r.main+'/'+r.bak);
 k.check('principale rovinata: si usa la riserva',r.rec===1234&&r.recGame===1234,r.rec);
 k.check('il rotto resta da parte in napoliDrive2x',!!r.x&&r.x.startsWith('{"v":4'));
 k.check('dopo il recupero la riserva buona non viene sovrascritta dal rotto',r.mainAfter===1234&&r.bakAfter===1234,r.mainAfter+'/'+r.bakAfter);
 k.check('tutte e due rovinate: nessun crash, partita nuova',r.both===null);
 k.check('cancella salvataggio toglie le due copie',r.del);
 const ok=await k.close();console.log(ok?'SALVATAGGIO OK':'SALVATAGGIO FALLITO');
})().catch(e=>{console.error('SALVATAGGIO FALLITO:',e);process.exit(1)});

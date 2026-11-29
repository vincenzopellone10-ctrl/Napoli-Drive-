/* Prova di fumo (regola C3): avvio, partita storia, 60 s simulati, telefono e mappa, salvataggio, zero errori.
 * Uso: node tests/fumo.cjs [index]   (senza argomento prova src/napoli-drive.html)
 * npm test la lancia su src/napoli-drive.html e poi su index.html. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const file=process.argv[2]==='index'?'index':'src';
 const k=await kit.open({file,q:1});
 k.check('avvio senza errori',!k.errors().length);
 await k.step('partita storia',()=>k.start('story'));
 let s=await k.eval(()=>({st:ND.G.state,m:ND.G.mode,x:ND.P.ch.x,z:ND.P.ch.z}));
 k.check('partita in corso (storia)',s.st==='play'&&s.m==='story',s.st+'/'+s.m);
 await k.step('60 s simulati',()=>k.sim(60));
 s=await k.eval(()=>({t:ND.G.t,x:ND.P.ch.x,z:ND.P.ch.z,money:ND.G.money,hp:ND.G.hp,peds:ND.CH.filter(c=>c.on).length,veh:ND.VEH.length}));
 k.check('tempo di gioco >= 60 s',s.t>=60,s.t.toFixed(1)+' s');
 k.check('giocatore in posizione valida',isFinite(s.x)&&isFinite(s.z));
 k.check('soldi e vita validi',s.money>=0&&isFinite(s.hp),'€'+s.money+', vita '+s.hp);
 k.check('mondo popolato',s.peds>0&&s.veh>0,s.peds+' persone, '+s.veh+' veicoli');
 await k.step('telefono',async()=>{
  const a=await k.eval(()=>{ND.phoneOpen();return{on:document.getElementById('phone').classList.contains('on'),p:ND.G.paused}});
  k.check('telefono aperto e gioco in pausa',a.on&&a.p,JSON.stringify(a));
  const b=await k.eval(()=>{ND.phoneClose();return{on:document.getElementById('phone').classList.contains('on'),p:ND.G.paused}});
  k.check('telefono chiuso e pausa tolta',!b.on&&!b.p,JSON.stringify(b))});
 await k.step('mappa',async()=>{
  const a=await k.eval(()=>{ND.bigMapOpen();return{on:document.getElementById('bigmap').classList.contains('on'),p:ND.G.paused}});
  k.check('mappa aperta e gioco in pausa',a.on&&a.p,JSON.stringify(a));
  await k.render(1);
  const b=await k.eval(()=>{ND.bigMapClose();return{on:document.getElementById('bigmap').classList.contains('on'),p:ND.G.paused}});
  k.check('mappa chiusa e pausa tolta',!b.on&&!b.p,JSON.stringify(b))});
 await k.step('salvataggio',async()=>{
  const a=await k.eval(()=>{ND.G.money=777;dispatchEvent(new Event('pagehide'));const d=JSON.parse(localStorage.getItem('napoliDrive2')||'null');return d&&d.money});
  k.check('salvataggio scritto',a===777,'soldi salvati: '+a);
  const b=await k.eval(()=>{const d=ND.loadData();ND.startGame(d,'story');return{st:ND.G.state,money:ND.G.money}});
  k.check('salvataggio ricaricato',b.st==='play'&&b.money===777,JSON.stringify(b));
  await k.sim(2)});
 await k.render(2);
 await k.collect();
 const ok=await k.close();
 console.log(ok?'FUMO OK ('+file+')':'FUMO FALLITO ('+file+')');
})().catch(e=>{console.error('FUMO FALLITO:',e);process.exit(1)});

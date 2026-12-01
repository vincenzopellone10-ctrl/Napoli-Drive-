/* Peppe, 01/12: notifiche dei gol a raffica al rientro (bug del capo su iPhone). Dopo una pausa/rientro fbUpdate recupera i minuti persi:
 * prima notificava ogni gol di fila; ora i gol recuperati danno al massimo un riepilogo e in ogni caso una notifica di gol ogni 8 s.
 * Controlli: rientro a 110 min in 20 giornate -> al massimo 2 notifiche per rientro (finale + riepilogo dell altra coppa); partita in diretta (minuto per minuto) -> notifica sempre ammessa.
 * Uso: node tests/peppe-gol-rientro.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0,seed:7});await k.start('story');
 const r=await k.eval(async()=>{const e=document.getElementById('news').querySelector('span');let n=0;new MutationObserver(m=>{n+=m.length}).observe(e,{childList:true,characterData:true,subtree:true});
  const o={max:0,tot:0,rounds:0};const F=ND.G.fb.sa;
  for(let r=0;r<20;r++){F.r=r;F.live=null;const L=ND.fbLive('sa');ND.G.state='play';ND.G.gh=L.ko+1.9;n=0;for(let i=0;i<15;i++)ND.sim(1/60);await new Promise(x=>setTimeout(x,0));o.rounds++;o.tot+=n;if(n>o.max)o.max=n}
  o.mid=0;for(let r=0;r<20;r++){F.r=r;F.live=null;const L=ND.fbLive('sa');ND.G.gh=L.ko+1.2;n=0;for(let i=0;i<15;i++)ND.sim(1/60);await new Promise(x=>setTimeout(x,0));if(n>o.mid)o.mid=n}
  return o});
 k.check('rientro a metà partita: al massimo 1 riepilogo',r.mid<=1,JSON.stringify(r));
 k.check('20 rientri a fine partita: al massimo 2 notifiche per rientro (finale + riepilogo dell altra coppa)',r.max<=2,JSON.stringify(r));
 await k.close()})();

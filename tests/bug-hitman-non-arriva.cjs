/* Bug APERTO (regola C8), per Ciro: l'Hitman quasi mai arriva dal giocatore.
 * Scoperto da Peppe il 29/11: in hitUpdate (stato 'come') lo scooter va a gas fisso .75 (fino a ~110 km/h) verso il
 * prossimo nodo di astar e, se non c'è percorso, dritto verso il giocatore attraverso i palazzi: sbatte, si rompe
 * (hp 70 -> 2, poi dead) o resta incastrato a 90-200 m, e dopo 80 s se ne va (hitLeave). Con un limite di velocità
 * (provato nello scratchpad) arriva 1 volta su 6: il problema vero è la guida/il percorso, non solo la velocità.
 * Prova: 4 tentativi (casa, Toledo, Garibaldi), 90 s ciascuno con __offscreen=1, giocatore fermo. Passa se arriva almeno 3 volte su 4.
 * Uso: node tests/bug-hitman-non-arriva.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':'src',gl:false});
 await k.start('story');await k.sim(5);let ok=0;const out=[];
 for(const pt of [null,'toledo','garibaldi','quartieri']){if(pt)await k.go(pt);
  const r=await k.eval(()=>{const H=ND.HIT,pv=window.__offscreen;window.__offscreen=1;H.st='off';H.t=.01;let f=0,minD=1e9;
   try{for(;f<60*90&&H.st!=='wait'&&H.st!=='leave';f++){ND.sim(1/60);if(H.v&&f%30===0)minD=Math.min(minD,Math.hypot(H.v.x-ND.P.x,H.v.z-ND.P.z))}}finally{window.__offscreen=pv}
   const res={st:H.st,sec:(f/60)|0,minD:Math.round(minD),dead:!!(H.v&&H.v.dead)};if(H.st==='wait'){ND.hitTalk()}return res});
  if(r.st==='wait')ok++;out.push((pt||'casa')+': '+JSON.stringify(r))}
 for(const o of out)k.log(o);
 k.check('l\'Hitman arriva dal giocatore almeno 3 volte su 4',ok>=3,ok+' su 4');
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

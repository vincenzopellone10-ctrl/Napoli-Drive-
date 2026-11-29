/* Misura draw call e triangoli nei 10 punti fissi (regole C5, C7), con ND.drawFrame (ombre e post-processing compresi).
 * Uso: node tests/misura.cjs [file] [qualità]   es. node tests/misura.cjs src 1   oppure   node tests/misura.cjs /percorso/copia.html 1
 * Stampa una riga per punto: draw call, triangoli, istanze disegnate. Autrice: Nunzia. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const file=process.argv[2]||'src',q=+(process.argv[3]||1);
 const k=await kit.open({file,q,log:false});await k.start('story');await k.sim(2);
 const tot={calls:0,tris:0};
 for(const n of Object.keys(kit.POINTS)){await k.go(n);await k.sim(1,{offscreen:false});
  const s=await k.eval(()=>{ND.drawFrame();ND.drawFrame();return ND.drawFrame()});
  tot.calls+=s.calls;tot.tris+=s.tris;
  console.log((n+'            ').slice(0,12),'draw',String(s.calls).padStart(4),'tri',String(s.tris).padStart(9),'istanze',s.instN)}
 console.log('media        draw',Math.round(tot.calls/10),'tri',Math.round(tot.tris/10));
 k.check('misura senza errori',!k.errors().length);await k.close()})();

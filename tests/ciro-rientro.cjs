/* Ciro, 01/12: k.o. al rientro (causa vera). Un salvataggio fatto a piedi in mezzo alla strada ti faceva ripartire sulla carreggiata
 * e il traffico ti investiva prima di toccare lo schermo. Ora startGame ti mette sul marciapiede libero più vicino (footSafe).
 * Controlli: 120 posti a caso sulle strade -> dopo il caricamento fuori dalla carreggiata, mai dentro un muro, entro 16 m;
 * 40 rientri da 10 s di gioco senza la protezione G.safeT -> nessun k.o.
 * Uso: node tests/ciro-rientro.cjs [index]   (ND_FILE=percorso per provare una copia) */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0});await k.start('story');
 const r=await k.eval(()=>{const L=ND.NODES,o={n:0,road:0,solid:0,far:0,ko:0,hpMin:100};
  for(let t=0;t<120;t++){const n=L[(Math.random()*L.length)|0];const x=n.x+(Math.random()-.5)*6,z=n.z+(Math.random()-.5)*6;
   ND.startGame(null,'story');const P=ND.P;if(P.veh)ND.exitVeh(true);P.ch.x=x;P.ch.z=z;P.ch.y=ND.groundY(x,z);ND.sim(1/60);
   const d=JSON.parse(JSON.stringify(ND.serialize()));if(d.px==null||Math.abs(d.px-x)>1)continue;ND.startGame(d,'story');
   if(Math.abs(ND.P.x-d.px)+Math.abs(ND.P.z-d.pz)<.01&&!ND.roadHit(d.px,d.pz))continue; /* salvataggio rifiutato (fuori mappa) o già sul marciapiede */
   o.n++;if(ND.roadHit(ND.P.x,ND.P.z))o.road++;if(ND.solidAt(ND.P.x,ND.P.z))o.solid++;if(Math.hypot(ND.P.x-d.px,ND.P.z-d.pz)>16.5)o.far++;
   if(t<40){ND.G.safeT=0;for(let i=0;i<600;i++){ND.sim(1/60);if(ND.G.hp<o.hpMin)o.hpMin=ND.G.hp;if(ND.G.koT>0||ND.G.hp<=0){o.ko++;break}}}}
  ND.startGame(null,'story');return o});
 k.check('rientro a piedi: almeno 40 posti sulla carreggiata provati',r.n>=40,r.n);
 k.check('dopo il caricamento fuori dalla carreggiata (almeno il 95%)',r.road<=r.n*.05,r.road+' su '+r.n);
 k.check('mai dentro un muro, mai oltre 16 m',r.solid===0&&r.far===0,JSON.stringify(r));
 k.check('40 rientri senza protezione: nessun k.o.',r.ko===0,'k.o. '+r.ko+', vita minima '+Math.round(r.hpMin));
 await k.close()})();

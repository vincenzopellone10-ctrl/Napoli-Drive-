/* Città viva (Ciro, priorità 3): passanti entro 50 m e auto del traffico entro 80 m in 7 punti,
 * e nessun passante che nasce dentro l'inquadratura a meno di 100 m. Uso: node tests/ciro-popolazione.cjs [index]
 * Il giocatore resta fermo: la telecamera viene messa a posto con k.go (2 fotogrammi) e poi si simula con
 * offscreen:false, così onScreen usa la telecamera vera (regola C4). Qualità Bassa (30 passanti, 12 auto). */
'use strict';
const kit=require('./kit.cjs');
const PTS=[['quartieri',6],['toledo',4],['garibaldi',8],['aversa',6],['frignano',6],
 [{n:'Campagna (Asse Mediano)',x:60,z:-1900},0],[{n:'Campagna (Tangenziale)',x:-1220,z:-1310},0]];
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:0});
 await k.start('story');
 for(const [pt,minP] of PTS){const name=typeof pt==='string'?k.POINTS[pt].n:pt.n;const xz=typeof pt==='string'?k.POINTS[pt]:pt;
  await k.go(pt);
  const r=await k.eval(([x,z])=>{const P=ND.P,ch=P.ch,yv=(a,b)=>{let d=Math.atan2(a-P.x,b-P.z)-ND.CAM.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));return Math.abs(d)<.95};
   let seen=new Set(ND.CH.filter(c=>c.on).map(c=>c.i)),inView=0,born=0;const prev=window.__offscreen;window.__offscreen=0;
   for(let i=0;i<600;i++){ch.x=x;ch.z=z;ND.sim(1/60);for(const c of ND.CH)if(c.role==='civ'&&c.on&&!c.ride&&!seen.has(c.i)){born++;if(Math.hypot(c.x-P.x,c.z-P.z)<100&&yv(c.x,c.z))inView++}seen=new Set(ND.CH.filter(c=>c.on).map(c=>c.i))}
   window.__offscreen=prev;let p50=0,c80=0;for(const c of ND.CH)if(c.role==='civ'&&c.on&&!c.ride&&c.state!=='off'&&Math.hypot(c.x-P.x,c.z-P.z)<50)p50++;
   for(const v of ND.VEH)if(v.state==='traffic'&&Math.hypot(v.x-P.x,v.z-P.z)<80)c80++;return{p50,c80,born,inView}},[xz.x,xz.z]);
  k.log(name+': passanti entro 50 m '+r.p50+', auto entro 80 m '+r.c80+', nati '+r.born+' (in vista <100 m: '+r.inView+')');
  if(minP)k.check(name+': almeno '+minP+' passanti entro 50 m',r.p50>=minP,r.p50);
  k.check(name+': nessun passante nato in vista sotto i 100 m',r.inView===0,r.inView)}
 const ok=await k.close();console.log(ok?'POPOLAZIONE OK':'POPOLAZIONE FALLITA');
})().catch(e=>{console.error('POPOLAZIONE FALLITA:',e);process.exit(1)});

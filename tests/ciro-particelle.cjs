/* Ciro: scintille sugli urti e fumo/polvere dalle gomme nel pool WFX. Controlla: urto tra veicoli genera particelle k3, derapata genera k2/k4, pool a dimensione fissa, nessun oggetto nuovo nel pool. Uso: node tests/ciro-particelle.cjs [index] */
'use strict';
const kit=require('./kit.cjs');const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:1});await k.start('story');
 const r=await k.eval(()=>{const out={};const n0=ND.WFX.length,ref0=ND.WFX[0];out.n0=n0;
  let X=null,Z=null;const c=ND.P.ch;for(let r=0;r<60&&X==null;r+=3)for(let a=0;a<6.28&&X==null;a+=.5){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;let ok=1;for(let q=0;q<6.28;q+=.8)if(ND.solidAt(x+Math.sin(q)*6,z+Math.cos(q)*6))ok=0;if(ok&&!ND.solidAt(x,z)){X=x;Z=z}}
  const cnt=kk=>ND.WFX.filter(f=>f.on&&f.k===kk).length;
  for(const f of ND.WFX)f.on=0;
  const a=ND.addVeh('sedan',X,Z,0,'free'),b=ND.addVeh('sedan',X+1.2,Z,0,'free');a.vx=12;a.vz=0;b.vx=-3;b.vz=0;
  ND.sim(1/60);out.sparkUrto=cnt(3);
  for(const f of ND.WFX)f.on=0;
  if(ND.P.veh)ND.exitVeh(true);ND.enterVeh(a);let mx=0;a.x=X;a.z=Z;a.vx=0;a.vz=15;a.h=0;
  for(let i=0;i<120;i++){const vf=a.vx*Math.sin(a.h)+a.vz*Math.cos(a.h);ND.vstep(a,1/60,vf<12?.7:0,1,i>60?1:0);ND.WFX.forEach(f=>{});mx=Math.max(mx,cnt(2)+cnt(4))}
  out.fumo=mx;out.n1=ND.WFX.length;out.same=ND.WFX[0]===ref0;return out});
 k.log(JSON.stringify(r));
 k.check('urto: scintille',r.sparkUrto>0,r.sparkUrto);k.check('derapata: fumo',r.fumo>0,r.fumo);k.check('pool fisso',r.n0===r.n1&&r.same,r.n0+' '+r.n1);
 k.check('nessun errore',k.errors().length===0,k.errors().join('|'));
 const s=await k.info();k.log('draw calls '+JSON.stringify(s));await k.close()})();

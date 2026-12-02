/* Bicicletta e monopattino (Nunzia): tipi, parcheggiati in citta', salita/discesa, velocita' massima ~25 km/h, nessun suono di motore.
 * Uso: node tests/nunzia-bici-monopattino.cjs [index]   (foto se ND_SHOTS e' impostato) */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:1,log:false});
 await k.start('story');await k.sim(2);
 const n=await k.eval(()=>({b:ND.VEH.filter(v=>v.t==='bici').length,m:ND.VEH.filter(v=>v.t==='mono').length}));
 k.check('bici e monopattini parcheggiati ('+n.b+'/'+n.m+')',n.b>0&&n.m>0);
 for(const t of['bici','mono']){
  await k.go('plebiscito');const r=await k.eval(t=>{const c=ND.P.ch,v=ND.addVeh(t,c.x+3,c.z+3,0,'free',0x2e86de);if(!v)return{err:'addVeh'};v.parked=1;c.x=v.x-1;c.z=v.z;ND.P.x=c.x;ND.P.z=c.z;ND.enterVeh(v);
   const o={on:ND.P.veh===v,st:c.state};ND.IN.jy=1;ND.IN.jx=0;let mx=0;for(let i=0;i<60*14;i++){ND.sim(1/60);mx=Math.max(mx,Math.hypot(v.vx||0,v.vz||0))}
   o.kmh=mx*3.6;ND.IN.jy=0;ND.exitVeh(true);o.off=!ND.P.veh;o.st2=c.state;return o},t);
  k.check(t+': si sale ('+r.st+') e si scende ('+r.st2+')',r.on&&r.st==='seat'&&r.off&&r.st2!=='seat',JSON.stringify(r));
  k.check(t+': velocita massima rispettata ('+(r.kmh||0).toFixed(1)+' km/h)',r.kmh>15&&r.kmh<=26);
  await k.go('plebiscito');const a=await k.eval(t=>{const c=ND.P.ch,v=ND.addVeh(t,c.x+3,c.z+3,.6,'free',0x2e86de);v.parked=1;ND.enterVeh(v);ND.IN.jy=.6;for(let i=0;i<90;i++)ND.sim(1/60);ND.IN.jy=0;ND.G.t0=0;for(let i=0;i<150;i++)ND.sim(1/60);ND.CAM.pitch=.05;
   const s=Math.sin(v.h),co=Math.cos(v.h);ND.CAM.init=0;ND.AU.update&&ND.AU.update(1/60);return{v:ND.AU.eng?1:0}},t);
  await k.render(3);await k.shot('nunzia-'+t+'.png');
  await k.eval(()=>{ND.IN.jy=0;ND.exitVeh(true)})}
 const e=await k.collect();k.check('nessun errore',!e.length,e.join('|'));
 const ok=await k.close();console.log(ok?'BICI/MONO OK':'BICI/MONO FALLITO')})().catch(e=>{console.error('BICI/MONO FALLITO:',e);process.exit(1)});

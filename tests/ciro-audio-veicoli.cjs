/* Audio dei veicoli di Ciro: nodi del motore, al massimo 4 voci di traffico, tono che sale con i giri,
 * tipi con timbro diverso, Doppler (si avvicina piu' acuto di quando si allontana), slittamento -> stridio.
 * Uso: node tests/ciro-audio-veicoli.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:0,audio:1,log:false});
 await k.start('story');await k.page.mouse.click(400,200);
 await k.page.waitForFunction(()=>ND.AU.ctx&&ND.AU.ctx.state==='running',null,{timeout:5000}).catch(()=>{});
 const r=await k.eval(()=>{const A=ND.AU,o={};A.update(1/60);const e=A.eng;
  o.nodi=!!(e&&e.o1&&e.o2&&e.o3&&e.o4&&e.take&&e.road&&e.sk&&e.sq)&&A.te.length===4;
  const cars=ND.VEH.filter(v=>!v.dead).slice(0,10);const pv=cars[0];ND.P.veh=pv;pv.t='panda';pv.h=0;pv.vx=0;ND.P.x=pv.x;ND.P.z=pv.z;ND.G.state='play';ND.G.paused=false;
  const f=vz=>{pv.vz=vz;pv.vx=0;pv.gi=0;ND.IN.jy=.6;A.update(1/60);return A.eng.fT};o.f3=f(3);o.f20=f(20);
  cars.slice(1).forEach((v,i)=>{v.state='traffic';v.dead=0;v.x=pv.x+8+i*4;v.z=pv.z+(i%2?5:-5);v.vx=0;v.vz=0;if(!v.V)return});
  A.update(1/60);o.voci=A.te.filter(T=>T.v).length;o.attivi=cars.length-1;
  const c1=cars[1];pv.vz=0;pv.vx=0;const sx=c1.x;c1.vx=-15;c1.vz=0;A.update(1/60);const slot=A.te.find(T=>T.v===c1);o.dopA=slot?slot.dop:0;c1.vx=15;A.update(1/60);o.dopR=slot?slot.dop:0;
  ND.IN.jy=0;pv.vx=9;pv.vz=1;pv.h=0;A.update(1/60);o.skid=A.skid;pv.vx=0;pv.vz=12;ND.IN.jy=.5;A.update(1/60);o.noskid=A.skid;
  pv.t='bus';pv.vz=12;A.update(1/60);const ebus=A.eng.fT;pv.t='msport';pv.vz=12;A.update(1/60);o.tipi=[ebus,A.eng.fT];
  return o});
 k.check('nodi del motore e 4 voci di traffico create',r.nodi);k.check('tono sale con i giri ('+r.f3.toFixed(0)+' -> '+r.f20.toFixed(0)+' Hz)',r.f20>r.f3*1.3);
 k.check('al massimo 4 auto udibili ('+r.voci+' su '+r.attivi+')',r.voci===4&&r.attivi>4);
 k.check('Doppler: avvicina '+r.dopA.toFixed(3)+' > allontana '+r.dopR.toFixed(3),r.dopA>1.01&&r.dopR<.99);
 k.check('slittamento laterale -> stridio ('+r.skid.toFixed(2)+'), dritto -> niente ('+r.noskid.toFixed(2)+')',r.skid>.5&&r.noskid<.05);
 k.check('bus e moto sportiva suonano diversi',Math.abs(r.tipi[0]-r.tipi[1])>20,r.tipi.map(Math.round).join('/'));
 const ok=await k.close();console.log(ok?'AUDIO VEICOLI OK':'AUDIO VEICOLI FALLITO')})().catch(e=>{console.error('AUDIO VEICOLI FALLITO:',e);process.exit(1)});

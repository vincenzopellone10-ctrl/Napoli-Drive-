/* Ciro, 03/12 (prompt veicoli, passo 2, obiettivi 3 e 5): motori di Transalp, T-Max e Classe C AMG, burnout col freno a mano, segni sull'asfalto, presa sul bagnato.
 * 1) profili e giri: per enduro/tmax/merc engRpm cresce a 10, 25, 45 m/s e resta sotto il massimo; T-Max a gas pieno entro +-15% tra 10 e 25 m/s.
 * 2) timbro: un AnalyserNode sull'uscita misura frequenza del picco e baricentro dello spettro dei tre motori alla stessa velocità: devono essere diversi.
 * 3) burnout: gas + freno a mano da fermo per 2 s -> tireFx emette >=5 volte, velocità < 3 m/s, con sterzo pieno ruota più che a sterzo 0, nascono segni (SKM) dentro BLOB.
 * 4) chiamate di disegno uguali con e senza segni. 5) bagnato: frenata da 20 m/s più lunga e presa laterale più bassa.
 * Uso: node tests/ciro-sgommata.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:1,audio:1,seed:7});await k.start('story');
 await k.page.mouse.click(400,200);await k.page.waitForFunction(()=>ND.AU.ctx&&ND.AU.ctx.state==='running',null,{timeout:5000}).catch(()=>{});
 const r=await k.eval(()=>{const o={},T=['enduro','tmax','merc'];
  let X=null,Z=null;const c=ND.P.ch;for(let r=0;r<60&&X==null;r+=3)for(let a=0;a<6.28&&X==null;a+=.5){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;let ok=1;for(let q=0;q<6.28;q+=.8)if(ND.solidAt(x+Math.sin(q)*6,z+Math.cos(q)*6))ok=0;if(ok&&!ND.solidAt(x,z)){X=x;Z=z}}if(X==null)return{err:'nessun punto libero'};
  o.giri={};for(const t of T){const v=ND.addVeh(t,X,Z,0,'free'),mx={enduro:9500,tmax:7500,merc:6800}[t];v.gi=0;o.giri[t]={mx,p:!!ND.engProf(t)&&ND.engProf(t)!==ND.engProf('zz'),r:[10,25,45].map(s=>Math.round(ND.engRpm(v,s,1).rpm))};
   if(t==='tmax')o.cvt=[ND.engRpm(v,10,1).rpm,ND.engRpm(v,25,1).rpm];ND.delVeh(v)}
  o.at=[Math.round(X),Math.round(Z)];window.__XZ=[X,Z];return o});
 if(r.err){k.check('punto di prova',0,r.err);await k.close();return}
 for(const t in r.giri){const g=r.giri[t];k.check(t+': profilo dedicato e giri crescenti a 10/25/45 m/s sotto '+g.mx,g.p&&g.r[0]<g.r[1]&&g.r[1]<g.r[2]&&g.r[2]<=g.mx,g.r.join(' '))}
 k.check('tmax: variatore, giri entro +-15% tra 10 e 25 m/s a gas pieno',Math.abs(r.cvt[1]/r.cvt[0]-1)<=.15,r.cvt.map(Math.round).join(' '));
 // timbro misurato: AnalyserNode sull'uscita principale, 0,7 s per tipo a 15 m/s, gas .6, traffico zittito
 const tim={};for(const t of['enduro','tmax','merc']){
  await k.eval(t=>{const[X,Z]=window.__XZ;if(ND.P.veh)ND.exitVeh(true);for(const v of ND.VEH)if(v.state==='traffic')v.state='free';const v=ND.addVeh(t,X,Z,0,'free');ND.enterVeh(v);ND.AU.ig=0;v.vx=0;v.vz=15;ND.IN.jy=.6;ND.G.state='play';ND.G.paused=false;
   const A=ND.AU;if(!A.an){A.an=A.ctx.createAnalyser();A.an.fftSize=8192;A.m.connect(A.an)}window.__v=v;window.__ti=setInterval(()=>{v.vx=0;v.vz=15;ND.IN.jy=.6;A.update(1/60)},16)},t);
  await k.page.waitForTimeout(700);
  tim[t]=await k.eval(()=>{clearInterval(window.__ti);const A=ND.AU,an=A.an,d=new Float32Array(an.frequencyBinCount),hz=A.ctx.sampleRate/an.fftSize;an.getFloatFrequencyData(d);let pk=0,pv=-1e9,s=0,w=0;
   for(let i=2;i<d.length;i++){const f=i*hz;if(f<20||f>6000)continue;if(d[i]>pv){pv=d[i];pk=f}const a=Math.pow(10,d[i]/20);s+=a*f;w+=a}const out={pk:Math.round(pk),cen:Math.round(s/w),fT:Math.round(A.eng.fT)};ND.IN.jy=0;ND.exitVeh(true);ND.delVeh(window.__v);return out})}
 k.log('timbro (picco Hz / baricentro Hz / scoppi Hz): '+JSON.stringify(tim));
 const tt=Object.keys(tim);let diff=1;for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){const A=tim[tt[a]],B=tim[tt[b]];if(!(Math.abs(A.fT-B.fT)>8||Math.abs(A.cen/B.cen-1)>.08))diff=0}
 k.check('tre timbri diversi (scoppi o baricentro dello spettro)',diff,JSON.stringify(tim));
 // burnout e segni, chiamate di disegno
 const b=await k.eval(()=>{const[X,Z]=window.__XZ,o={};ND.rain(0);ND.MTO.wet=0;if(ND.P.veh)ND.exitVeh(true);
  const run=(st)=>{const v=ND.addVeh('sedan',X,Z,0,'free');ND.enterVeh(v);v.vx=v.vz=0;v.w=0;const h0=v.h,n0=ND.tireN();let vmax=0,yaw=0,ph=v.h;
   for(let i=0;i<120;i++){ND.G.t+=1/60;ND.vstep(v,1/60,1,st,1);vmax=Math.max(vmax,Math.hypot(v.vx,v.vz));yaw+=Math.abs(Math.atan2(Math.sin(v.h-ph),Math.cos(v.h-ph)));ph=v.h}
   const r={fx:ND.tireN()-n0,vmax:+vmax.toFixed(2),yaw:+yaw.toFixed(2),bo:+(v.bo||0).toFixed(2)};
   let vf0=0;ND.vstep(v,1/60,1,0,0);vf0=Math.hypot(v.vx,v.vz);for(let i=0;i<30;i++)ND.vstep(v,1/60,1,0,0);r.lancio=+Math.hypot(v.vx,v.vz).toFixed(2);ND.exitVeh(true);ND.delVeh(v);return r};
  ND.SKM.forEach(s=>s.on=0);o.s0=run(0);o.s1=run(1);o.segni=ND.SKM.filter(s=>s.on).length;return o});
 k.log('burnout: '+JSON.stringify(b));
 k.check('burnout: fumo dalle gomme (tireFx >= 5 volte in 2 s)',b.s0.fx>=5&&b.s1.fx>=5,b.s0.fx+' '+b.s1.fx);
 k.check('burnout: resta trattenuta (velocità < 3 m/s)',b.s0.vmax<3&&b.s1.vmax<3,b.s0.vmax+' '+b.s1.vmax);
 k.check('burnout: con sterzo pieno ruota su se stessa più che a sterzo 0',b.s1.yaw>b.s0.yaw+1,b.s0.yaw+' -> '+b.s1.yaw);
 k.check('burnout: al rilascio del freno a mano parte con una spinta',b.s0.lancio>4,b.s0.lancio);
 k.check('burnout: segni sull\'asfalto nati',b.segni>=10,b.segni);
 const dc=await k.eval(()=>{const[X,Z]=window.__XZ,B=ND.BLOB(),o={};ND.P.x=X;ND.P.z=Z;ND.P.ch.x=X;ND.P.ch.z=Z;
  /*Peppe 03/12: telecamera ferma (lo scuotimento usa il caso e con dt=0 non si spegne: spostava le istanze oltre la distanza di taglio di +-1) e 12 fotogrammi di assestamento (le chiamate cambiano a multipli di 12 di frameN: taglio dei pezzi di mappa), poi si misura a telecamera e pezzi identici*/ND.CAM.shake=0;const df=()=>{let c=0;for(let i=0;i<12;i++){ND.decalUpdate();c=ND.drawFrame(0).calls}return c};df();o.c1=df();o.n1=B.count;
  const keep=ND.SKM.map(s=>s.on);ND.SKM.forEach(s=>s.on=0);o.c0=df();o.n0=B.count;ND.SKM.forEach((s,i)=>s.on=keep[i]);return o});
 k.check('segni dentro i BLOB: chiamate di disegno uguali ('+dc.c0+' senza, '+dc.c1+' con), istanze '+dc.n0+' -> '+dc.n1,dc.c0===dc.c1&&dc.n1>dc.n0);
 // bagnato: frenata e presa laterale
 const w=await k.eval(()=>{const[X,Z]=window.__XZ,o={};if(ND.P.veh)ND.exitVeh(true);
  const brake=(wet)=>{ND.MTO.wet=wet;const v=ND.addVeh('sedan',X,Z,0,'free');ND.enterVeh(v);v.vx=0;v.vz=20;let d=0;for(let i=0;i<600&&Math.hypot(v.vx,v.vz)>.2;i++){ND.vstep(v,1/60,-1,0,0);d+=Math.hypot(v.vx,v.vz)/60;v.x=X;v.z=Z}ND.exitVeh(true);ND.delVeh(v);return+d.toFixed(2)};
  const lat=(wet)=>{ND.MTO.wet=wet;const v=ND.addVeh('sedan',X,Z,0,'free');ND.enterVeh(v);v.vx=6;v.vz=10;for(let i=0;i<12;i++){ND.vstep(v,1/60,0,0,0);v.x=X;v.z=Z}const r=Math.abs(v.vx*Math.cos(v.h)-v.vz*Math.sin(v.h));ND.exitVeh(true);ND.delVeh(v);return+r.toFixed(3)};
  o.d0=brake(0);o.d1=brake(1);o.l0=lat(0);o.l1=lat(1);ND.MTO.wet=0;return o});
 k.check('bagnato: frenata da 20 m/s più lunga ('+w.d0+' m asciutto, '+w.d1+' m bagnato)',w.d1>w.d0*1.1,'');
 k.check('bagnato: presa laterale più bassa (scivolata residua '+w.l0+' -> '+w.l1+' m/s)',w.l1>w.l0,'');
 k.check('nessun errore',k.errors().length===0,k.errors().join('|'));
 const ok=await k.close();console.log(ok?'SGOMMATA OK':'SGOMMATA FALLITA')})().catch(e=>{console.error('SGOMMATA FALLITA:',e);process.exit(1)});

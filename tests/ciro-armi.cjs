/* Ciro: mira (telecamera e mirino), danni per arma, granata e molotov con pool fisso, sfide lampo e ND.reward. Uso: node tests/ciro-armi.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':process.argv[2]||'src',q:0,seed:7});
 await k.start('story');await k.go('plebiscito');await k.sim(2);
 // 1) mira: telecamera più vicina e fov più stretto, poi torna come prima; mirino visibile e rosso sul bersaglio
 const m=await k.eval(()=>{const P=ND.P,IN=ND.IN,cam=ND.cam;const dist=()=>Math.hypot(cam.position.x-P.x,cam.position.z-P.z);
  for(let i=0;i<120;i++){ND.sim(1/60);ND.camUpdate(1/60)}const d0=dist(),f0=cam.fov;
  IN.aim=1;for(let i=0;i<60;i++){ND.sim(1/60);ND.camUpdate(1/60)}const d1=dist(),f1=cam.fov,on=document.getElementById('xhair').classList.contains('on');
  const c=ND.CH.find(c=>c.on&&c.role==='civ'&&!c.dead);let red=0;if(c){const a=ND.CAM.yaw;c.x=P.x+Math.sin(a)*8;c.z=P.z+Math.cos(a)*8;c.state='walk';c.spd=0;ND.AIM.tT=0;ND.sim(1/60);red=document.getElementById('xhair').classList.contains('hit')}
  IN.aim=0;for(let i=0;i<90;i++){ND.sim(1/60);ND.camUpdate(1/60)}const d2=dist(),f2=cam.fov,off=!document.getElementById('xhair').classList.contains('on');
  return{d0,d1,d2,f0,f1,f2,on,off,red,ak:ND.CAM.ak}});
 k.log('mira '+JSON.stringify(m));
 k.check('mira: telecamera più vicina',m.d1<m.d0-1.2,m.d0+'→'+m.d1);k.check('mira: fov più stretto',m.f1<56,m.f0+'→'+m.f1);
 k.check('mira: mirino acceso e rosso sul bersaglio',m.on&&m.red);k.check('mira: si torna alla telecamera normale',m.off&&Math.abs(m.d2-m.d0)<.6&&Math.abs(m.f2-62)<1&&m.ak<.01,m.d2+'/'+m.f2);
 // 2) danni per arma su una persona (senza critici: Math.random forzato alto) e munizioni
 const dm=await k.eval(()=>{const G=ND.G,P=ND.P,out={};const r0=Math.random;
  Object.assign(G.own,{mitra:1,pompa:1,ak:1,mazza:1,coltello:1});Object.assign(G.ammo,{pistola:50,mitra:50,pompa:10,ak:50});
  for(const id of['pistola','mitra','ak','pompa','mazza','coltello','pugni']){const i=ND.WPN.findIndex(w=>w.id===id);G.wp=i;const c=ND.CH.find(c=>c.on&&c.role==='civ'&&!c.dead&&c.state!=='incar');if(!c){out[id]='nessuno';continue}
   c.hp=500;c.state='walk';const w=ND.WPN[i],d=w.melee?1.2:6;c.x=P.ch.x+Math.sin(P.ch.h)*d;c.z=P.ch.z+Math.cos(P.ch.h)*d;c.y=P.ch.y;const a0=G.ammo[id];P.fireCD=0;ND.IN.aim=1;ND.CAM.yaw=P.ch.h;
   Math.random=()=>.5;try{ND.playerFire()}finally{Math.random=r0}out[id]={dmg:500-c.hp,ammo:a0==null?null:a0-G.ammo[id]};c.hp=100}
  ND.IN.aim=0;return out});
 k.log('danni '+JSON.stringify(dm));
 k.check('pistola 34 e consuma 1 colpo',dm.pistola.dmg===34&&dm.pistola.ammo===1);k.check('mitraglietta 24',dm.mitra.dmg===24);k.check('AK 30',dm.ak.dmg===30&&dm.ak.ammo===1);
 k.check('pompa: rosa di pallini (più di un colpo a segno)',dm.pompa.dmg>=26&&dm.pompa.dmg%13===0,dm.pompa.dmg);k.check('mazza 40, coltello 30, pugni 16',dm.mazza.dmg===40&&dm.coltello.dmg===30&&dm.pugni.dmg===16);
 // 3) granata e molotov: arco, timer/impatto, danni secondo la distanza, pool stabile
 const ex=await k.eval(()=>{const G=ND.G,P=ND.P;G.ammo.granata=6;G.ammo.molotov=6;G.own.granata=G.own.molotov=1;ND.IN.aim=0;
  const pool0=ND.WFX.length,prj0=ND.PRJ.length,wfx0=ND.WFX[0];
  const cs=ND.CH.filter(c=>c.on&&c.role==='civ'&&!c.dead&&c.state!=='incar').slice(0,3);
  // danni secondo la distanza
  const x=P.x+30,z=P.z;const ds=[1,3.5,6.5];cs.forEach((c,i)=>{c.hp=1000;c.x=x+ds[i];c.z=z;c.state='walk'});const W=ND.WPN.find(w=>w.id==='granata');const hp0=ND.G.hp;ND.wBoom(x,P.ch.y,z,W,0);
  const lost=cs.map(c=>1000-c.hp);
  // lancio della granata: vola, poi scoppia dopo il timer
  G.wp=ND.WPN.findIndex(w=>w.id==='granata');P.fireCD=0;const a0=G.ammo.granata;ND.playerFire();const thrown=a0-G.ammo.granata,p=ND.PRJ.find(p=>p.on);let maxY=p?p.y:0,boomT=-1,y0=p?p.y:0;
  for(let i=0;i<240;i++){ND.sim(1/60);if(p&&p.on)maxY=Math.max(maxY,p.y);if(p&&!p.on&&boomT<0)boomT=i/60}
  // molotov: scoppia all'impatto e lascia fuoco
  G.wp=ND.WPN.findIndex(w=>w.id==='molotov');P.fireCD=0;ND.playerFire();const q=ND.PRJ.find(p=>p.on&&p.k==='molotov');let molT=-1;for(let i=0;i<180;i++){ND.sim(1/60);if(q&&!q.on&&molT<0)molT=i/60}
  const fire=ND.FIRES.some(f=>f.t>0);
  // tanti lanci di fila: il pool non cresce
  for(let n=0;n<30;n++){G.ammo.granata=5;P.fireCD=0;G.wp=ND.WPN.findIndex(w=>w.id==='granata');ND.playerFire();for(let i=0;i<20;i++)ND.sim(1/60)}for(let i=0;i<300;i++)ND.sim(1/60);
  return{lost,thrown,arc:maxY-y0,boomT,molT,fire,pool:[pool0,ND.WFX.length,prj0,ND.PRJ.length],same:ND.WFX[0]===wfx0,act:ND.WFX.filter(f=>f.on).length}});
 k.log('esplosioni '+JSON.stringify(ex));
 k.check('granata: danni scalano con la distanza',ex.lost[0]>ex.lost[1]&&ex.lost[1]>ex.lost[2]&&ex.lost[2]>0,ex.lost.join('/'));
 k.check('granata: lancio ad arco e scoppio col timer (~2,2 s)',ex.thrown===1&&ex.arc>.8&&ex.boomT>2&&ex.boomT<2.5,ex.arc+' '+ex.boomT);
 k.check('molotov: scoppia all’impatto e lascia fuoco',ex.molT>0&&ex.molT<1.6&&ex.fire,ex.molT);
 k.check('pool fisso (224 particelle, 4 proiettili, stessi oggetti)',ex.pool[0]===224&&ex.pool[1]===224&&ex.pool[2]===4&&ex.pool[3]===4&&ex.same);
 // 4) sfide lampo e ND.reward
 const ch=await k.eval(()=>{const G=ND.G,out={};let m0=G.money,e0=G.stats.earn;out.rw=ND.reward(25,'prova');out.money=G.money-m0;out.earn=G.stats.earn-e0;
  m0=G.money;ND.chalStart('hit');const box=document.getElementById('chalBox');out.box=!!box&&getComputedStyle(box).display!=='none';for(let i=0;i<5;i++)ND.chalUpdate&&0,ND.CHL.c&&ND.CHL.c.k==='hit'&&(window.__h=1);
  for(let i=0;i<5;i++){const c=ND.CHL.c;if(c)c.n++;}ND.chalUpdate(1/60);out.hit=G.money-m0;out.off=!ND.CHL.c;
  m0=G.money;ND.chalStart('drift');ND.CHL.c.t=.01;ND.chalUpdate(1/60);out.driftFail=G.money-m0;
  ND.W.stars=2;m0=G.money;ND.chalStart('cops');const eur=ND.CHL.c.eur;ND.W.stars=0;ND.chalUpdate(1/60);out.cops=[eur,G.money-m0];
  m0=G.money;ND.chalStart('bor');ND.chalUpdate(1/60);out.bor=G.money-m0;
  ND.CHL.c=null;ND.CHL.t=0;ND.W.stars=1;ND.chalUpdate(1/60);out.auto=ND.CHL.c&&ND.CHL.c.k;ND.chalEnd(0);ND.W.stars=0;return out});
 k.log('sfide '+JSON.stringify(ch));
 k.check('ND.reward paga contanti e guadagni',ch.rw===25&&ch.money===25&&ch.earn===25);
 k.check('sfida bersagli: premio €50 e chiusura',ch.box&&ch.hit===50&&ch.off);k.check('sfida derapate scaduta: niente premio',ch.driftFail===0);
 k.check('semina la polizia: €120 con 2 stelle',ch.cops[0]===120&&ch.cops[1]===120);k.check('Borrelli assente: scappato, €80',ch.bor===80);k.check('la sfida parte da sola',!!ch.auto,ch.auto);
 // 5) salvataggio: armi nuove salvate e ricaricate
 const sv=await k.eval(()=>{const G=ND.G;G.own.ak=1;G.ammo.ak=77;G.ammo.molotov=4;G.wp=8;const d=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d,'story');return{ak:G.own.ak,am:G.ammo.ak,mo:G.ammo.molotov,wp:G.wp}});
 k.check('salvataggio armi nuove',sv.ak===1&&sv.am===77&&sv.mo===4&&sv.wp===8,JSON.stringify(sv));
 const old=await k.eval(()=>{const G=ND.G;const d=JSON.parse(JSON.stringify(ND.serialize()));d.own={pistola:1,mitra:1,pompa:0};d.ammo={pistola:20,mitra:5,pompa:0};d.wp=2;ND.startGame(d,'story');return{gr:G.ammo.granata,ak:G.own.ak,wp:G.wp}});
 k.check('salvataggio vecchio: default a zero',old.gr===0&&old.ak===0&&old.wp===2,JSON.stringify(old));
 const ok=await k.close();console.log(ok?'ARMI OK':'ARMI FALLITA');
})().catch(e=>{console.error('ARMI FALLITA:',e);process.exit(1)});

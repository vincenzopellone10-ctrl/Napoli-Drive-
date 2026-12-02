/* Ciro: pugni ai passanti, sigarette (max 20) e joint (max 5), bagagliaio (percentuali), sorpasso al pelo e combo di guida, Frenesia, ND.juice, L1 e fov. Uso: node tests/ciro-succo.cjs [index|percorso] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const a=process.argv[2],k=await kit.open({file:a?a:'src',q:0,seed:7});
 await k.start('story');await k.go('plebiscito');await k.sim(2);
 // 1) pugni: il passante arretra ai primi due, cade al terzo (KO), segno del colpo, micro-pausa, barra Frenesia
 const p=await k.eval(()=>{const G=ND.G,P=ND.P,out={};G.wp=0;const c=ND.CH.find(c=>c.on&&c.role==='civ'&&!c.dead&&c.state!=='incar');if(!c)return{none:1};
  const place=()=>{c.x=P.ch.x+Math.sin(P.ch.h)*1.2;c.z=P.ch.z+Math.cos(P.ch.h)*1.2;c.y=P.ch.y};c.hp=100;c.state='walk';c.fight=0;c.pk=0;place();const r0=Math.random;Math.random=()=>.9;
  try{const d0=Math.hypot(c.x-P.ch.x,c.z-P.ch.z),px0=P.ch.x,pz0=P.ch.z;P.fireCD=0;ND.playerFire();out.lunge=Math.hypot(P.ch.x-px0,P.ch.z-pz0);out.pun=P.ch.pun;out.back=Math.hypot(c.x-P.ch.x,c.z-P.ch.z)-d0+out.lunge;out.st1=c.state;out.hp1=c.hp;
   out.hm=document.getElementById('hitmark').style.opacity;out.fr1=ND.FRZ.v;place();P.fireCD=0;ND.playerFire();out.st2=c.state;place();P.fireCD=0;const n0=ND.JU.n;ND.playerFire();out.st3=c.state;out.hp3=c.hp;out.dead=c.dead;out.ko=ND.JU.log.slice(-3).includes('ko');out.hs=ND.JU.hs;
   const t0=G.t;ND.sim(1/60);out.frozen=G.t===t0;for(let i=0;i<4;i++)ND.sim(1/60);out.moved=G.t>t0}finally{Math.random=r0}
  out.fr=ND.FRZ.v;ND.fren(100);out.frOn=ND.FRZ.on>0;out.mul=ND.frMul();for(let i=0;i<60*9;i++)ND.sim(1/60);out.frOff=ND.FRZ.on===0&&ND.frMul()===1;
  // contanti a terra: si raccolgono passandoci sopra
  const m0=G.money,o=ND.cashDrop(P.x+.3,P.z,12);ND.sim(1/60);out.cash=G.money-m0;out.cashOff=!o.on;return out});
 k.log('pugni '+JSON.stringify(p));
 k.check('pugno: scatto in avanti e braccio veloce',p.lunge>.2&&p.pun>0,p.lunge);k.check('pugno: il passante arretra e resta in piedi',p.back>.4&&p.st1!=='down'&&p.st2!=='down'&&p.hp1===84,p.back+' '+p.st1+'/'+p.st2);
 k.check('terzo pugno decisivo: cade (KO) senza morire',p.st3==='down'&&!p.dead&&p.ko,p.st3+' '+p.hp3);k.check('segno del colpo e Frenesia che sale',p.hm==='1'&&p.fr1>0);
 k.check('micro-pausa di 50 ms sul colpo decisivo',p.hs>0&&p.frozen&&p.moved);k.check('Frenesia piena: danni ×1,5 per 8 s, poi finisce',p.frOn&&p.mul===1.5&&p.frOff);k.check('contanti a terra raccolti',p.cash===12&&p.cashOff);
 // 2) consumabili: massimi 20 e 5, effetti, joint dalla Cali, bar
 const s=await k.eval(()=>{const G=ND.G,P=ND.P,out={};G.cons={sig:0,jnt:0};out.add1=ND.consAdd('sig',15);out.add2=ND.consAdd('sig',15);out.sig=G.cons.sig;
  G.inv.Cali=12;ND.smokeCons('jnt');out.rolled=G.cons.jnt;out.cali=G.inv.Cali;out.addJ=ND.consAdd('jnt',3);
  G.hp=50;ND.smokeCons('sig');out.sig2=G.cons.sig;out.hpS=G.hp;out.run=ND.SMK.run>0;out.prop=P.ch.propL;out.busy=ND.smokeCons('sig');for(let i=0;i<60*7;i++)ND.sim(1/60);out.prop2=P.ch.propL||null;
  ND.smokeCons('jnt');out.jnt=G.cons.jnt;out.high=ND.SMK.high;
  const U={sat:{value:1.1},con:{value:1},bk:{value:.3},gain:{value:{r:1,g:1,b:1}}};for(let i=0;i<60*5;i++)ND.sim(1/60);ND.highPP(U);out.sat=U.sat.value;out.warm=U.gain.value.r>1&&U.gain.value.b<1;G.safeT=99;G.hp=80;const hp0=G.hp;for(let i=0;i<60*16;i++)ND.sim(1/60);out.heal=G.hp-hp0;out.highEnd=ND.SMK.high;G.safeT=0;
  ND.PP&&ND.PP.comp&&(out.prog=!!ND.PP.comp.program);
  // bar: pacchetto da 20, disabilitato a 20
  const sh={k:'bar',x:P.x,z:P.z,id:'t'};G.money=100;G.cons.sig=12;ND.shopOpen(sh);const rows=[...document.querySelectorAll('#panL .shopItem')];const row=rows.find(r=>/sigarette/i.test(r.textContent));out.barRow=!!row;if(row)row.querySelector('button').click();out.afterBuy=G.cons.sig;out.paid=100-G.money;
  ND.shopOpen(sh);const row2=[...document.querySelectorAll('#panL .shopItem')].find(r=>/sigarette/i.test(r.textContent));out.dis=row2&&row2.querySelector('button').disabled;document.getElementById('panX').click();out.unpaused=!G.paused;
  // salvataggio
  G.cons={sig:7,jnt:2};const d=ND.serialize();out.saved=d.cons&&d.cons.sig===7&&d.cons.jnt===2;out.norm=JSON.stringify(ND.consNorm({sig:99,jnt:-3}))+JSON.stringify(ND.consNorm(undefined));return out});
 k.log('consumabili '+JSON.stringify(s));
 k.check('sigarette: massimo 20',s.add1===15&&s.add2===5&&s.sig===20);k.check('joint: rollati dalla Cali, massimo 5',s.rolled===5&&s.cali===7&&s.addJ===0);
 k.check('sigaretta: fumo in mano, +4 vita, scatto in corsa, una alla volta',s.sig2===19&&s.hpS===54&&s.run&&s.prop==='cig'&&s.busy===0&&s.prop2===null);
 k.check('joint: 20 s di colori caldi e saturi (uniform) e vita che sale piano',s.jnt===4&&s.high===20&&s.sat>1.3&&s.warm&&s.heal>5&&s.highEnd===0,s.sat+' +'+s.heal);
 k.check('bar: pacchetto, mai sopra 20, pannello si chiude togliendo la pausa',s.barRow&&s.afterBuy===20&&s.paid===6&&s.dis&&s.unpaused);
 k.check('salvataggio e valori di default',s.saved&&s.norm==='{"sig":20,"jnt":0}{"sig":0,"jnt":0}',s.norm);
 // 3) bagagliaio: percentuali su 20.000 tentativi, una volta sola, coperchio che si alza
 const t=await k.eval(()=>{const G=ND.G,P=ND.P,out={},r=ND.rng2(12345),R=()=>r(0,1),N=20000,cnt={};for(let i=0;i<N;i++){const L=ND.trunkLoot(R);cnt[L.k]=(cnt[L.k]||0)+1;if(L.k==='cash'&&(L.eur<5||L.eur>40))out.badEur=1;if(L.k==='sig'&&(L.n<5||L.n>20))out.badSig=1}
  for(const k in cnt)cnt[k]=Math.round(cnt[k]/N*1000)/10;out.pct=cnt;
  const v=ND.addVeh('sedan',P.x+20,P.z,0,'free');v.parked=1;v.vx=v.vz=0;const b=2.9;P.ch.x=v.x-Math.sin(v.h)*b;P.ch.z=v.z-Math.cos(v.h)*b;ND.sim(1/60);out.at=ND.trunkAt()===v;
  const ctx=()=>{for(let i=0;i<15;i++)ND.sim(1/60);return document.getElementById('bCtx').textContent};out.lab=ctx();
  G.cons.sig=18;const L1=ND.trunkOpen(v,{k:'sig',n:10});out.sigCap=G.cons.sig;out.again=ND.trunkOpen(v)===null&&ND.trunkAt()!==v;
  for(let i=0;i<30;i++)ND.sim(1/60);out.lid=ND.TRK.p.visible&&ND.TRK.p.rotation.x>1;for(let i=0;i<60*6;i++)ND.sim(1/60);out.lidOff=!ND.TRK.p.visible;
  const v2=ND.addVeh('panda',P.x+30,P.z,0,'free');const inv0=G.inv.Amnesia|0,n0=ND.JU.n;ND.trunkOpen(v2,{k:'jackpot',item:'Amnesia',n:200});out.jack=(G.inv.Amnesia|0)-inv0;out.jackFx=ND.JU.log.includes('jackpot');out.jSaved=ND.serialize().inv.Amnesia===G.inv.Amnesia;
  ND.delVeh(v);ND.delVeh(v2);return out});
 k.log('bagagliaio '+JSON.stringify(t));
 k.check('bagagliaio: jackpot ~2%',t.pct.jackpot>=1.6&&t.pct.jackpot<=2.4,t.pct.jackpot);k.check('bagagliaio: birra, sigarette, soldi frequenti',t.pct.birra>25&&t.pct.sig>25&&t.pct.cash>30&&!t.badEur&&!t.badSig,JSON.stringify(t.pct));
 k.check('“Apri bagagliaio” dietro al veicolo fermo',t.at&&/bagagliaio/i.test(t.lab),t.lab);k.check('sigarette dal bagagliaio senza superare 20',t.sigCap===20);k.check('ogni veicolo si apre una volta sola',t.again);
 k.check('sportello che si alza e poi sparisce',t.lid&&t.lidOff);k.check('JACKPOT: carico nello zaino, effetto speciale, salvato',t.jack===200&&t.jackFx&&t.jSaved);
 // 4) guida: sorpasso al pelo (<1 m, >50 km/h), combo e premio con ND.reward; incidente = combo persa
 const g=await k.eval(()=>{const G=ND.G,P=ND.P,out={};const v=ND.addVeh('sedan',P.x+60,P.z+60,0,'free');ND.enterVeh?ND.enterVeh(v):0;P.veh=v;v.drv='player';v.state='player';
  const o=ND.addVeh('panda',0,0,0,'free');const run=(gap,sp)=>{ND.DR.pend=null;o.nmT=-99;v.vx=0;v.vz=sp;v.h=0;o.h=0;o.vx=o.vz=0;o.x=v.x+(v.V.W+o.V.W)/2+gap;o.z=v.z;ND.driveJuice(1/60);for(let i=0;i<30;i++)ND.driveJuice(1/60)};
  const n0=ND.DR.n;run(.6,16);out.close=ND.DR.n-n0;const n1=ND.DR.n;run(1.6,16);out.far=ND.DR.n-n1;const n2=ND.DR.n;run(.6,10);out.slow=ND.DR.n-n2;
  run(.5,18);out.n=ND.DR.n;const m0=G.money;const sum=ND.DR.sum;for(let i=0;i<60*5;i++)ND.driveJuice(1/60);out.paid=G.money-m0;out.exp=Math.round(sum*(1+.25*(out.n-1)));out.reset=ND.DR.n===0;
  run(.6,16);v.hp-=10;ND.driveJuice(1/60);out.lost=ND.DR.n===0&&ND.DR.sum===0;
  // derapata
  v.hp=100;ND.driveJuice(1/60);v.vx=6;v.vz=9;for(let i=0;i<60;i++)ND.driveJuice(1/60);v.vx=0;v.vz=2;ND.driveJuice(1/60);out.drift=ND.DR.n>=1;
  P.veh=null;v.drv=null;v.state='free';ND.driveJuice(1/60);ND.delVeh(v);ND.delVeh(o);out.cb=!!document.getElementById('comboBox');return out});
 k.log('guida '+JSON.stringify(g));
 k.check('sorpasso al pelo a 0,6 m sopra i 50 km/h',g.close===1&&g.far===0&&g.slow===0,g.close+'/'+g.far+'/'+g.slow);
 k.check('combo: moltiplicatore e premio con ND.reward',g.n===2&&g.paid===g.exp&&g.paid>0&&g.reset,g.paid+' su '+g.exp);k.check('incidente: combo persa',g.lost);k.check('derapata conta nella combo',g.drift);
 // 5) ND.juice, L1 tenuto apre la ruota, fov corretto dopo il menu
 const u=await k.eval(()=>{const out={};out.j=ND.juice('cash',7,{x:ND.P.x,y:1,z:ND.P.z});out.el=document.querySelectorAll('.ju.on').length>0;
  const G=ND.G;G.wp=1;ND.gpL1(1,0,1000,0,0);ND.gpL1(1,1,1500,0,0);out.open=ND.WHL.el&&ND.WHL.el.style.display==='block';const i=ND.WPN.findIndex(w=>w.id==='pugni');const n=ND.WPN.length,a=i/n*6.283-1.5708;ND.gpL1(1,1,1600,Math.cos(a),Math.sin(a));ND.gpL1(0,1,1700,0,0);out.closed=ND.WHL.el.style.display==='none';out.pick=G.wp===i;
  G.wp=1;ND.gpL1(1,0,2000,0,0);ND.gpL1(0,1,2100,0,0);out.tap=G.wp!==1;
  const cam=ND.cam;cam.fov=58;cam.updateProjectionMatrix();for(let i=0;i<5;i++)ND.camUpdate(1/60);out.fov=cam.fov;return out});
 k.log('varie '+JSON.stringify(u));
 k.check('ND.juice scrive la scritta',u.j==='+€7'&&u.el);k.check('L1 tenuto: ruota, scelta con lo stick, chiusa al rilascio',u.open&&u.pick&&u.closed);k.check('L1 tocco: arma successiva',u.tap);
 k.check('fov corretto dopo il menu (non resta a 58)',Math.abs(u.fov-62)<1.5,u.fov);
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

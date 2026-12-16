/* Mira a 360 gradi (Ciro, 16/12). Il colpo va dove punta il mirino al centro dello schermo: raggio dal perno della mira con CAM.yaw e il pitch CAM.ap.
 * Copre: a piedi bersaglio dietro colpito dopo aver girato la telecamera di 180° (e non prima); il personaggio si gira verso la mira senza scatti;
 * bersaglio in alto (balcone a 9 m) mancato in piano e colpito col pitch, limiti del pitch; mirino rosso sul bersaglio alto; drive-by a sinistra,
 * a destra e dietro; senza mira dal veicolo il cono davanti resta come prima; touch (tocchi veri CDP, iPhone 13): Mira visibile in auto, trascinare
 * muove yaw e pitch mentre gas e volante restano uguali; layout del tasto Mira sui veicoli in 5 schermi con zone sicure finte (volante acceso e spento);
 * controller finto: sui veicoli L1 tenuto = mira, stick destro la gira, R1 spara, R2 e stick sinistro guidano, L1 breve = arma successiva.
 * Seme fisso 360. Math.random forzato a .5 solo dentro i singoli colpi (niente critici, precisione deterministica). Uso: node tests/ciro-mira-360.cjs [src|index|percorso] */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0,seed:360,device:'iPhone 13',init:()=>{window.__pad={id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',index:0,connected:false,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>window.__pad.connected?[window.__pad]:[null,null,null,null]}});
 const p=k.page,E=(f,a)=>k.eval(f,a);await k.start('story');await k.sim(1);
 // spiazzo libero (12 m intorno) vicino al punto di partenza
 const spot=await E(()=>{const c=ND.P.ch;for(let r=0;r<200;r+=4)for(let a=0;a<6.28;a+=.4){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;let ok=1;for(let d=2;d<=13&&ok;d+=2.5)for(let q=0;q<6.28;q+=.4)if(ND.solidAt(x+Math.sin(q)*d,z+Math.cos(q)*d)){ok=0;break}if(ok)return[x,z]}return null});
 k.check('spiazzo libero trovato',!!spot,JSON.stringify(spot));
 await E(([x,z])=>{const G=ND.G,c=ND.P.ch;G.gh=Math.floor(G.gh/24)*24+12;G.tod=12;ND.applyLight(12);c.x=x;c.z=z;c.y=ND.groundY(x,z);c.h=0;c.spd=0;ND.CAM.yaw=0;ND.CAM.init=0;
  G.own.pistola=1;G.own.mitra=1;G.ammo.pistola=200;G.ammo.mitra=200;G.wp=ND.WPN.findIndex(w=>w.id==='pistola');ND.W.stars=0;ND.sim(1/60)},spot);
 // pagina: bersaglio (un passante, fermo, vita alta) e colpo con caso fisso
 await E(()=>{window.__tg=null;window.__T=(x,y,z,gang)=>{let c=window.__tg;if(!c||!c.on||c.state==='incar'||c.state==='off'){c=ND.CH.find(q=>q.on&&q.role==='civ'&&!q.dead&&q.state!=='incar'&&q.state!=='off');window.__tg=c}
   for(const q of ND.CH)if(q!==c&&q.on&&q.role!=='player'&&Math.hypot(q.x-ND.P.x,q.z-ND.P.z)<40){q.x+=300;q.z+=300}/* niente altri bersagli vicini */
   c.x=x;c.z=z;c.y=y;c.state='walk';c.spd=0;c.flee=0;c.panic=0;c.hp=900;c.gang=gang?1:0;return c};
  window.__F=()=>{const c=window.__tg,h0=c.hp,r0=Math.random;ND.P.fireCD=0;Math.random=()=>.5;try{ND.playerFire()}finally{Math.random=r0}c.gang=0;return h0-c.hp}});
 // ===== 1. a piedi: bersaglio dietro =====
 const f1=await E(()=>{const P=ND.P,c=P.ch,o={};c.h=0;ND.CAM.yaw=0;ND.IN.aim=1;ND.sim(1/60);ND.CAM.ap=0;
  __T(P.x,c.y,P.z-8);o.davanti=__F();
  ND.CAM.yaw=Math.PI;ND.sim(1/60);o.h1=Math.abs(Math.atan2(Math.sin(c.h),Math.cos(c.h)));for(let i=0;i<25;i++)ND.sim(1/60);o.h2=Math.abs(Math.atan2(Math.sin(c.h-Math.PI),Math.cos(c.h-Math.PI)));
  ND.CAM.ap=0;__T(P.x,c.y,P.z-8);o.dietro=__F();o.ok=ND.aimOk();ND.IN.aim=0;ND.sim(1/60);return o});
 k.log('a piedi '+JSON.stringify(f1));
 k.check('a piedi: con la telecamera avanti il bersaglio dietro non si colpisce',f1.davanti===0,f1.davanti);
 k.check('a piedi: girata la telecamera di 180° il bersaglio dietro è colpito',f1.dietro>0,f1.dietro);
 k.check('il personaggio si gira verso la mira senza scatti (1 fotogramma: 0,3-1,2 rad; dopo 0,4 s allineato)',f1.h1>.3&&f1.h1<1.2&&f1.h2<.05,f1.h1.toFixed(3)+' / '+f1.h2.toFixed(4));
 // ===== 2. bersaglio in alto (balcone) =====
 const f2=await E(()=>{const P=ND.P,c=P.ch,o={};c.h=0;ND.CAM.yaw=0;ND.IN.aim=1;for(let i=0;i<30;i++)ND.sim(1/60);const g=c.y;
  ND.CAM.ap=0;__T(P.x,g+9,P.z+9);o.piano=__F();const A=ND.aimRay(),t=__tg;ND.CAM.ap=Math.atan2(t.y+1.1-A.y,Math.hypot(t.x-A.x,t.z-A.z));o.ap=ND.CAM.ap;__T(P.x,g+9,P.z+9);
  ND.AIM.tT=0;ND.aimHud(1/60);o.rosso=document.getElementById('xhair').classList.contains('hit');o.alto=__F();ND.sim(1/60);o.arm=c.ap;
  ND.CAM.ap=0;__T(P.x,g-2,P.z+6);o.basso0=__F();ND.CAM.ap=Math.atan2(g-2+1.1-A.y,6);o.apb=ND.CAM.ap;__T(P.x,g-2,P.z+6);o.basso=__F();
  // limiti del pitch col dito (trascinare molto in su e in giu')
  ND.CAM.ap=0;o.ok=ND.aimOk();ND.IN.aim=0;ND.sim(1/60);return o});
 k.log('in alto '+JSON.stringify(f2));
 k.check('balcone a 9 m: in piano mancato, col pitch colpito; mirino rosso',f2.piano===0&&f2.alto>0&&f2.rosso,JSON.stringify(f2));
 k.check('bersaglio 2 m più in basso a 6 m (scarpata): in piano mancato, col pitch in giù colpito',f2.basso0===0&&f2.basso>0&&f2.apb<-.3,JSON.stringify(f2));
 k.check('il braccio del personaggio segue il pitch (c.ap)',Math.abs(f2.arm-f2.ap)<1e-6,f2.arm);
 // ===== 3. drive-by =====
 const car=t=>E(([t,X,Z])=>{{const o=ND.P.veh;if(o){ND.exitVeh(true);ND.delVeh(o)}}const v=ND.addVeh(t,X,Z,0,'free');ND.fuelSet&&ND.fuelSet(v,1);ND.enterVeh(v);v.vx=v.vz=0;v.w=0;v.h=0;ND.IN.jx=ND.IN.jy=ND.IN.thr=0;ND.CAM.yaw=0;ND.sim(1/60);return !!ND.P.veh},[t,spot[0],spot[1]]);
 for(const t of['panda','scoot']){k.check(t+': si sale',await car(t));
  const d=await E(()=>{const v=ND.P.veh,o={},h=v.h,fx=Math.sin(h),fz=Math.cos(h),lx=Math.cos(h),lz=-Math.sin(h);ND.G.wp=ND.WPN.findIndex(w=>w.id==='pistola');
   const pos={sinistra:[v.x+lx*9,v.z+lz*9],destra:[v.x-lx*9,v.z-lz*9],dietro:[v.x-fx*10,v.z-fz*10],avanti:[v.x+fx*10,v.z+fz*10],lato30:[v.x+Math.sin(h+.5)*10,v.z+Math.cos(h+.5)*10]};
   // senza mira: solo il cono davanti (come prima: bande e polizia, 0,55 rad)
   ND.IN.aim=0;ND.sim(1/60);for(const n of['sinistra','avanti','lato30']){const q=pos[n];__T(q[0],ND.groundY(q[0],q[1]),q[1],1);o['senza_'+n]=__F()}
   // con la mira: ovunque intorno, seguendo la telecamera
   ND.IN.aim=1;ND.sim(1/60);o.ok=ND.aimOk();o.ak=ND.AIM.on;for(const n of['sinistra','destra','dietro']){const q=pos[n];ND.CAM.yaw=Math.atan2(q[0]-v.x,q[1]-v.z);ND.CAM.ap=-.05;__T(q[0],ND.groundY(q[0],q[1]),q[1],0);o['mira_'+n]=__F()}
   // mirando a sinistra il bersaglio a destra non si colpisce
   {const q=pos.destra;ND.CAM.yaw=Math.atan2(pos.sinistra[0]-v.x,pos.sinistra[1]-v.z);__T(q[0],ND.groundY(q[0],q[1]),q[1],1);o.mira_sx_bersaglio_dx=__F()}
   ND.IN.aim=0;ND.sim(1/60);return o});
  k.log(t+' drive-by '+JSON.stringify(d));
  k.check(t+': senza mira il cono davanti resta (avanti e a 29° colpiti, a sinistra no)',d.senza_avanti>0&&d.senza_lato30>0&&d.senza_sinistra===0,JSON.stringify(d));
  k.check(t+': drive-by con la mira a sinistra, a destra e dietro colpisce',d.ok&&d.mira_sinistra>0&&d.mira_destra>0&&d.mira_dietro>0,JSON.stringify(d));
  k.check(t+': mirando a sinistra il bersaglio a destra resta illeso',d.mira_sx_bersaglio_dx===0)}
 // passeggero o senza armi da fuoco: niente mira dal veicolo
 const nog=await E(()=>{const G=ND.G,a=G.ammo.pistola,b=G.ammo.mitra;G.ammo.pistola=0;G.ammo.mitra=0;ND.IN.aim=1;ND.sim(1/60);const o={ok:ND.aimOk(),vis:getComputedStyle(document.getElementById('bAim')).display};G.ammo.pistola=a;G.ammo.mitra=b;ND.IN.aim=0;ND.sim(1/60);o.vis2=getComputedStyle(document.getElementById('bAim')).display;return o});
 k.check('sul veicolo senza munizioni il tasto Mira sparisce e la mira non parte; con le munizioni torna',!nog.ok&&nog.vis==='none'&&nog.vis2!=='none',JSON.stringify(nog));
 const ex=await E(()=>{ND.IN.aim=1;ND.sim(1/60);const a=ND.IN.aim;ND.exitVeh(true);ND.sim(1/60);return[a,ND.IN.aim,ND.P.veh?1:0]});
 k.check('scendendo dal veicolo la mira si toglie',ex[0]===1&&ex[1]===0&&ex[2]===0,ex.join());
 // ===== 4. touch: volante acceso, gas, Mira e trascinamento =====
 const cdp=await p.context().newCDPSession(p);
 const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({x:q.x,y:q.y,id:q.id,radiusX:10,radiusY:10,force:1}))});
 const R=id=>E(id=>{const r=document.getElementById(id).getBoundingClientRect();return{cx:r.left+r.width/2,cy:r.top+r.height/2,w:r.width,h:r.height}},id);
 const frames=n=>E(n=>{for(let i=0;i<n;i++)ND.sim(1/60)},n);
 await E(()=>{ND.SET.sw=1});await car('panda');await frames(2);await k.render(1);
 const aimVis=await E(()=>{const e=document.getElementById('bAim'),r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&r.width>40});
 k.check('touch: tasto Mira visibile in auto con un\'arma',aimVis);
 const free=await E(()=>{const c=document.getElementById('c');for(let y=innerHeight*.3;y<innerHeight*.6;y+=10)for(let x=innerWidth*.45;x<innerWidth*.8;x+=10)if(document.elementFromPoint(x,y)===c)return{x,y};return null});
 const ba=await R('bAim'),bg=await R('bGas'),sw=await R('steerWheel');
 await T('touchStart',[{x:ba.cx,y:ba.cy,id:5}]);await T('touchEnd',[]);await frames(1);
 const tA=await E(()=>({aim:ND.IN.aim,on:document.getElementById('bAim').classList.contains('on'),ok:ND.aimOk()}));
 k.check('touch: un tocco su Mira accende la mira in auto',tA.aim===1&&tA.on&&tA.ok,JSON.stringify(tA));
 // volante girato e tenuto, gas premuto, poi un terzo dito trascina sullo schermo
 const wt={x:sw.cx,y:sw.cy-55,id:1},wr={x:sw.cx+40,y:sw.cy-38,id:1},gs={x:bg.cx,y:bg.cy,id:2};
 await T('touchStart',[wt]);await T('touchMove',[wr]);await T('touchStart',[wr,gs]);await frames(60);
 const s0=await E(()=>({sw:ND.IN.sw,thr:ND.IN.thr,yaw:ND.CAM.yaw,ap:ND.CAM.ap}));
 const dr={x:free.x,y:free.y,id:3};await T('touchStart',[wr,gs,dr]);
 for(let i=1;i<=10;i++){await T('touchMove',[wr,gs,{x:free.x-i*12,y:free.y-i*6,id:3}]);await frames(1)}
 const s1=await E(()=>({sw:ND.IN.sw,thr:ND.IN.thr,yaw:ND.CAM.yaw,ap:ND.CAM.ap,aim:ND.IN.aim}));
 await T('touchEnd',[]);await frames(2);
 const dy=Math.atan2(Math.sin(s1.yaw-s0.yaw),Math.cos(s1.yaw-s0.yaw));
 k.check('touch: trascinare a sinistra e in su gira la mira a sinistra e la alza (0,0065 rad/px in orizzontale, 0,0045 in verticale)',dy>.6&&dy<.8&&Math.abs((s1.ap-s0.ap)/dy-.346)<.02,'yaw '+dy.toFixed(3)+' pitch '+(s1.ap-s0.ap).toFixed(3));
 k.check('touch: durante la mira gas e volante invariati (IN.thr=1, IN.sw uguale)',s0.thr===1&&s1.thr===1&&Math.abs(s1.sw-s0.sw)<1e-9&&Math.abs(s0.sw)>.1&&s1.aim===1,JSON.stringify([s0,s1]));
 const camR=await E(()=>{ND.IN.aim=1;ND.CAM.yaw=1.2;ND.CAM.ap=.5;for(let i=0;i<60;i++){ND.sim(1/60);ND.camUpdate(1/60)}const A=ND.aimRay(),c=ND.cam,T=THREE,dir=new T.Vector3();c.getWorldDirection(dir);
  return{dot:dir.x*A.dx+dir.y*A.dy+dir.z*A.dz,px:Math.hypot(...['x','y','z'].map(q=>{const d=c.position[q]-A[q],t=(c.position.x-A.x)*A.dx+(c.position.y-A.y)*A.dy+(c.position.z-A.z)*A.dz;return d-t*A['d'+q]}))}});
 k.check('in auto mirando: la telecamera guarda lungo il raggio del colpo (centro dello schermo = mira)',camR.dot>.995&&camR.px<.25,JSON.stringify(camR));
 await E(()=>{ND.IN.aim=0;document.getElementById('bAim').classList.remove('on');ND.sim(1/60)});
 // ===== 5. layout del tasto Mira sui veicoli =====
 const lay=async(w,h,sl,sr,st,sb,tag)=>{await p.setViewportSize({width:w,height:h});await E(([sl,sr,st,sb])=>{const s=document.documentElement.style;s.setProperty('--sl',sl+'px');s.setProperty('--sr',sr+'px');s.setProperty('--st',st+'px');s.setProperty('--sb',sb+'px')},[sl,sr,st,sb]);await p.waitForTimeout(250);
  for(const swOn of[1,0])for(const t of['panda','moto']){await E(s=>{ND.SET.sw=s},swOn);await car(t);await E(()=>{ND.blkSet(1);ND.sim(1/60)});await k.render(1);await E(()=>{document.getElementById('bNos').style.display='flex'});await p.waitForTimeout(60);
   const o=await E(([sl,sr,st,sb])=>{const W=innerWidth,H=innerHeight,ids=['swDisc','steerWheel','bGas','bBrk','bFire','bCar','bAux','bHorn','bNos','speedo','radarBox','bPause','bPhone','blk','topR','wpBox','joyBase','zoneName'],bad=[];
    const vis=e=>{if(!e)return null;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return null;const r=e.getBoundingClientRect();return r.width?r:null};
    const a=vis(document.getElementById('bAim'));if(!a)return{bad:['Mira assente']};
    if(a.left<sl-1||a.top<st-1||a.right>W-sr+1||a.bottom>H-sb+1)bad.push('Mira fuori dalla zona sicura');if(a.width<43.5||a.height<43.5)bad.push('Mira piccola '+Math.round(a.width));
    for(const id of ids){const r=vis(document.getElementById(id));if(!r)continue;if(Math.min(a.right,r.right)-Math.max(a.left,r.left)>1&&Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)>1)bad.push('Mira/'+id)}
    const t=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2),e=document.getElementById('bAim');if(!(t&&(t===e||e.contains(t))))bad.push('Mira coperta da '+(t&&(t.id||t.className)));
    return{bad,r:[a.left,a.top,a.width].map(Math.round)}},[sl,sr,st,sb]);
   k.check(tag+' '+t+(swOn?' volante':' joystick')+': Mira dentro la zona sicura, >=44 px, senza sovrapposizioni con pedali, volante, frecce, tachimetro e tasti',!o.bad.length,o.bad.join('; ')+' '+JSON.stringify(o.r));
   if(process.env.ND_SHOTS&&t==='panda'&&swOn)await k.shot('ciro-mira-'+w+'x'+h+'.png')}
  await E(()=>{ND.blkSet(0);document.getElementById('bNos').style.display=''})};
 await lay(390,844,0,0,47,34,'verticale 390x844');
 await lay(844,390,47,47,0,21,'orizzontale 844x390');
 await lay(932,430,59,59,0,21,'orizzontale 932x430');
 await lay(667,375,44,44,0,21,'orizzontale 667x375');
 await lay(375,667,0,0,20,0,'verticale 375x667');
 // ===== 6. controller sui veicoli =====
 await E(()=>{ND.SET.sw=0});await car('panda');
 const press=async(i,v=1,ms=90)=>{await E(([i,v])=>{__pad.buttons[i]={pressed:v>.5,value:v}},[i,v]);await p.waitForTimeout(ms)};
 const axes=async a=>{await E(a=>{__pad.axes=a},a);await p.waitForTimeout(120)};
 await E(()=>{__pad.connected=true;dispatchEvent(new Event('gamepadconnected'))});await p.waitForTimeout(200);
 const wp0=await E(()=>ND.G.wp);await press(4,1,350);
 const c1=await E(()=>({aim:ND.IN.aim,ok:ND.aimOk(),wheel:!!(ND.WHL.el&&ND.WHL.el.style.display==='block'),on:document.getElementById('bAim').classList.contains('on'),yaw:ND.CAM.yaw,ap:ND.CAM.ap}));
 await axes([0,0,.8,-.8]);const c2=await E(()=>({yaw:ND.CAM.yaw,ap:ND.CAM.ap}));await axes([0,0,0,-1]);await p.waitForTimeout(1100);const apH=await E(()=>ND.CAM.ap);await axes([0,0,0,1]);await p.waitForTimeout(1300);const apL=await E(()=>ND.CAM.ap);k.check('limiti del pitch: +60° in su e -35° in giù',Math.abs(apH-1.05)<1e-9&&Math.abs(apL+.61)<1e-9,apH+' '+apL);await axes([.6,0,0,0]);await press(7,.6,120);
 const c3=await E(()=>({gpt:ND.IN.gpt,jx:ND.IN.jx,aim:ND.IN.aim}));await press(5,1,60);const c4=await E(()=>({fire:ND.IN.fire,aim:ND.IN.aim}));await press(5,0,60);await press(7,0,60);await axes([0,0,0,0]);
 await press(4,0,120);const c5=await E(()=>({aim:ND.IN.aim,wp:ND.G.wp}));
 await press(4,1,40);await press(4,0,120);const c6=await E(()=>({aim:ND.IN.aim,wp:ND.G.wp}));
 k.log('controller '+JSON.stringify({c1,c2,c3,c4,c5,c6,wp0}));
 k.check('controller sul veicolo: L1 tenuto = mira (niente ruota delle armi)',c1.aim===1&&c1.ok&&!c1.wheel&&c1.on,JSON.stringify(c1));
 k.check('controller: lo stick destro gira la mira (yaw e pitch)',Math.abs(c2.yaw-c1.yaw)>.1&&c2.ap>c1.ap+.05,JSON.stringify([c1,c2]));
 k.check('controller: mirando, R2 dà gas e lo stick sinistro sterza come prima',Math.abs(c3.gpt-.6)<.06&&Math.abs(c3.jx-.6)<.01&&c3.aim===1,JSON.stringify(c3));
 k.check('controller: R1 spara mentre si mira',c4.fire===1&&c4.aim===1,JSON.stringify(c4));
 k.check('controller: rilasciato L1 la mira si toglie e l\'arma non cambia; L1 breve = arma successiva',c5.aim===0&&c5.wp===wp0&&c6.aim===0&&c6.wp!==wp0,JSON.stringify([wp0,c5,c6]));
 await E(()=>{__pad.connected=false});await p.waitForTimeout(150);
 k.check('nessun errore',!(await k.collect()).length);
 const ok=await k.close();console.log(ok?'MIRA 360 OK':'MIRA 360 FALLITA')})().catch(e=>{console.error('MIRA 360 FALLITA:',e);process.exit(1)});

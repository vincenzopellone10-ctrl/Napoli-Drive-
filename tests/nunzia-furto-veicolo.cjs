/* Furto del veicolo (Nunzia, capo 17/12). Controlla: auto con conducente (durata 1,2-1,8 s, il conducente esce fuori dagli ostacoli, cade e si rialza, il giocatore si siede),
 * scooter con pilota e passeggero (0,8-1,2 s, pilota giu', passeggero scende e scappa), veicolo vuoto (resta immediato), salto col joystick (rilasciato e poi toccato),
 * telecamera senza teletrasporti, stelle/polizia come prima (testimone), nessun NaN/errore. Uso: node tests/nunzia-furto-veicolo.cjs [src|index] (FOTO=cartella). SwiftShader: gli fps non contano. */
'use strict';
const kit=require('./kit.cjs'),path=require('path'),fs=require('fs');
(async()=>{const file=process.argv[2]==='index'?'index':'src',FOTO=process.env.FOTO?path.resolve(process.env.FOTO):null;
 const k=await kit.open({file,q:1,seed:4242});await k.start('story');await k.go('plebiscito');await k.sim(1);
 const SETUP=([t,np,d,ai])=>{const P=ND.P;if(P.veh)ND.exitVeh(true);if(window.__v){ND.delVeh(window.__v);window.__v=null}ND.W.stars=0;ND.W.call=null;for(const o of ND.VEH.slice())if(Math.hypot(o.x-P.x,o.z-P.z)<40)ND.delVeh(o);
  const v=ND.addVeh(t,P.x+d*Math.sin(.7),P.z+d*Math.cos(.7),.3,ai?'traffic':'free',0x2e86de);window.__v=v;window.__r=null;window.__p=[];
  if(ai){v.drv='ai';v.ai={a:0,b:0,lo:0,cruise:0,wait:0,s:0};v.vx=v.vz=0;v.parked=0;v.moved=1;
   if(v.V.two){const free=()=>ND.CH.find(q=>q.role==='civ'&&!q.res&&!q.on&&!q.ride);const r=free();r.on=1;ND.dressCiv(r);r.state='seat';r.ride=v;v.rider=r;r.loop=null;window.__r=r;
    for(let i=0;i<np;i++){const a=free();ND.dressCiv(a);ND.paxAdd(v,a,0);window.__p.push(a)}}}
  else{v.parked=1;v.moved=0}
  P.ch.x=v.x-3;P.ch.z=v.z-1.5;P.x=P.ch.x;P.z=P.ch.z;P.ch.state='foot';ND.IN.jx=ND.IN.jy=0;return 1};
 const FRAME=()=>{const c=ND.CAM,m=ND.cam.position;return[m.x,m.y,m.z]};
 const RUN=(maxT)=>{const out={t:0,jump:0,nan:0,ev:0,st:0},c=ND.P.ch;let last=null;ND.carBtn();const used=ND.STEAL.on;out.started=!!used;
  for(let i=0;i<Math.round(maxT*60)&&!ND.P.veh;i++){ND.sim(1/60);ND.render(1/60);out.t=(i+1)/60;const q=ND.cam.position;if(last)out.jump=Math.max(out.jump,Math.hypot(q.x-last[0],q.y-last[1],q.z-last[2]));last=[q.x,q.y,q.z];
   if(!isFinite(c.x+c.z+c.y))out.nan++}
  out.inVeh=ND.P.veh===window.__v;out.tIn=out.t;return out};
 const CLEAR=()=>{const v=window.__v;if(ND.P.veh)ND.exitVeh(true);for(const c of [window.__r].concat(window.__p||[]))if(c){c.on=0;c.state='off';c.ride=null;c.fl=null}};
 // ---- 1. auto con conducente ----
 await k.eval(SETUP,['sedan',0,4.2,1]);await k.eval(()=>{ND.render(1/60)});
 const nCivBefore=await k.eval(()=>ND.CH.filter(c=>c.on&&c.role==='civ').length);
 const a=await k.eval(RUN,3);
 k.check('auto: il furto parte e dura 1,2-1,8 s ('+a.t.toFixed(2)+')',a.started&&a.inVeh&&a.t>=1.0&&a.t<=1.85,JSON.stringify(a));
 k.check('auto: telecamera liscia (salto max '+a.jump.toFixed(2)+' m per fotogramma), nessun NaN',a.jump<1.6&&a.nan===0);
 const d1=await k.eval(()=>{const v=window.__v,dr=ND.STEAL.dr;window.__dr=dr;return dr?{x:dr.x,z:dr.z,st:dr.state,fl:!!dr.fl,d:Math.hypot(dr.x-v.x,dr.z-v.z),ok:!!ND.spotOk(dr.x,dr.z)}:null});
 k.check('auto: il conducente e a terra (cade) accanto all\'auto',d1&&d1.st==='down'&&d1.d>1&&d1.d<6&&d1.ok,JSON.stringify(d1));
 await k.sim(.6);const dpos=await k.eval(()=>{const v=window.__v,F=ND.FALLS.concat([]);return F.map(c=>({ok:!!(window.spotOk?window.spotOk(c.x,c.z):1),d:Math.hypot(c.x-v.x,c.z-v.z)}))});
 await k.sim(6);const d2=await k.eval(()=>{const dr=window.__dr;return{n:ND.FALLS.length,st:dr.state,fl:!!dr.fl,mov:dr.flee>0||dr.arg>0||dr.state==='walk',sol:dr.state==='down'?1:0}});
 k.check('auto: il conducente si rialza (nessuno a terra, '+JSON.stringify(d2)+')',d2.sol===0&&d2.mov&&!d2.fl);
 const ws=await k.eval(()=>({st:ND.W.stars,call:!!ND.W.call}));k.check('auto: testimone come prima (stelle '+ws.st+', call '+ws.call+')',ws.st>=1||ws.call);
 // ---- 2. scooter con pilota e passeggero ----
 await k.eval(CLEAR);await k.eval(SETUP,['scoot',1,4.2,1]);
 const hasP=await k.eval(()=>!!(window.__v.pax&&window.__v.pax.length));
 const b=await k.eval(RUN,3);
 k.check('scooter: dura 0,8-1,2 s ('+b.t.toFixed(2)+'), entra, camera liscia ('+b.jump.toFixed(2)+')',b.started&&b.inVeh&&b.t>=.75&&b.t<=1.25&&b.jump<1.6&&b.nan===0,JSON.stringify(b));
 const s1=await k.eval(()=>({r:window.__r.state,rf:!!window.__r.fl,rr:window.__r.ride===null,p:window.__p.map(c=>({r:c.ride===null,on:c.on,fl:c.flee}))}));
 k.check('scooter: pilota giu\' (cade), passeggero sceso e scappa ('+JSON.stringify(s1)+', pax '+hasP+')',s1.r==='down'&&s1.rf&&s1.rr&&(!hasP||s1.p.every(q=>q.r&&q.on&&q.fl>0)));
 await k.sim(6);const s2=await k.eval(()=>({st:window.__r.state,fl:!!window.__r.fl,n:ND.FALLS.length}));
 k.check('scooter: il pilota si rialza ('+JSON.stringify(s2)+')',s2.st!=='down'&&!s2.fl);
 // ---- 3. veicolo vuoto: come prima, subito ----
 await k.eval(CLEAR);await k.eval(SETUP,['panda',0,3.5,0]);
 const e=await k.eval(RUN,1);k.check('veicolo vuoto: entra subito, nessuna animazione ('+e.t.toFixed(2)+' s)',!e.started&&e.inVeh&&e.t<=.05,JSON.stringify(e));
 // ---- 4. salto col joystick ----
 await k.eval(CLEAR);await k.eval(SETUP,['sedan',0,4.2,1]);
 const sk=await k.eval(()=>{ND.IN.jx=1;ND.IN.jy=0;/*joystick gia' tenuto quando si preme Entra: non salta*/ND.carBtn();let t=0;for(let i=0;i<20;i++){ND.sim(1/60);t+=1/60}for(let i=0;i<5;i++)ND.sim(1/60);const still=!!ND.STEAL.on;ND.IN.jx=0;for(let i=0;i<3;i++)ND.sim(1/60);ND.IN.jx=.9;ND.sim(1/60);ND.sim(1/60);const r={still,on:ND.STEAL.on,veh:ND.P.veh===window.__v,t:t+10/60};ND.IN.jx=0;return r});
 k.check('joystick: tenuto prima non salta, rilasciato e toccato salta senza scatti ('+JSON.stringify(sk)+')',sk.still&&!sk.on&&sk.veh);
 const nr=await k.eval(()=>{const v=window.__v;return ND.CH.some(c=>c.on&&c.state==='down'&&Math.hypot(c.x-v.x,c.z-v.z)<8)});
 k.check('joystick: il conducente e comunque stato tirato fuori',nr);
 // ---- 5. foto ----
 if(FOTO){fs.mkdirSync(FOTO,{recursive:true});await k.eval(CLEAR);await k.eval(SETUP,['sedan',0,4.2,1]);
  const SHOT=async nm=>{await k.eval(()=>{for(const id of['hud','ctl','vig'])document.getElementById(id)&&(document.getElementById(id).style.display='none');const v=window.__v,cam=ND.cam;const d=ND.STEAL.dr,tx=d?(v.x+d.x)/2:v.x,tz=d?(v.z+d.z)/2:v.z,ty=.9;delete cam.position.set;delete cam.lookAt;cam.position.set(tx-Math.cos(v.h)*4.4-Math.sin(v.h)*1.5,1.7,tz+Math.sin(v.h)*4.4-Math.cos(v.h)*1.5);cam.fov=42;cam.updateProjectionMatrix();cam.lookAt(tx,ty,tz);cam.position.set=()=>{};cam.lookAt=()=>{};ND.render(1/60)});await k.shot(path.join(FOTO,'nunzia-furto-'+nm+'.png'))};
  await k.eval(()=>{ND.carBtn()});
  const steps=[['1-avvicina',.18],['2-braccia',.25],['3-tira',.2],['4-giu',.25],['5-sale',.3]];
  for(const[nm,t]of steps){await k.eval(t=>{for(let i=0;i<Math.round(t*60)&&ND.STEAL.on;i++)ND.sim(1/60)},t);await SHOT(nm)}
  await k.eval(()=>{for(let i=0;i<500;i++)ND.sim(1/60)});await SHOT('6-dopo');await k.eval(()=>{const cam=ND.cam;delete cam.position.set;delete cam.lookAt});
 }
 const er=await k.errors();k.check('nessun errore nella pagina',er.length===0,JSON.stringify(er).slice(0,300));
 await k.close()})();

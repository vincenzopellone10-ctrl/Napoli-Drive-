/* Motociclisti sbalzati (Nunzia G4). Controlla: tamponamento leggero e forte di uno scooter del traffico con l'auto del giocatore (seme fisso);
 * pilota sbalzato (posizione cambia, quota sale e scende), a terra; leggero = si rialza (arrabbiato o scappa), forte = resta a terra (down);
 * in tre: tutti e tre sbalzati; la moto cade su un fianco, scivola e si ferma; ricerca della polizia con testimone; il giocatore sulla moto cade con la stessa animazione;
 * nessun NaN; al massimo 6 personaggi in volo. Uso: node tests/nunzia-sbalzati.cjs [src|index]  (FOTO=cartella per le foto). SwiftShader: gli fps non contano. */
'use strict';
const kit=require('./kit.cjs'),path=require('path'),fs=require('fs');
(async()=>{const file=process.argv[2]==='index'?'index':'src',FOTO=process.env.FOTO?path.resolve(process.env.FOTO):null;
 const k=await kit.open({file,q:1,seed:4242});await k.start('story');await k.go('plebiscito');await k.sim(1);
 // scena: scooter (o moto) del traffico con pilota, davanti all'auto del giocatore che arriva a velocita S
 const SETUP=([t,S,npax])=>{const P=ND.P;if(P.veh)ND.exitVeh(true);const free=()=>ND.CH.find(q=>q.role==='civ'&&!q.res&&!q.on);
  const x=P.x+6,z=P.z+6;const b=ND.addVeh(t,x,z,0,'free',0x2e86de);b.parked=0;b.drv='ai';b.vx=b.vz=0;const d=free();d.on=1;ND.dressCiv(d);d.state='seat';d.ride=b;b.rider=d;d.loop=null;
  for(let i=0;i<npax;i++){const a=free();ND.dressCiv(a);ND.paxAdd(b,a,i===1)}
  const car=ND.addVeh('sedan',x,z-7,0,'free',0xaa2222);car.parked=0;car.moved=1;const c=P.ch;c.x=car.x;c.z=car.z;P.x=c.x;P.z=c.z;ND.enterVeh(car);
  window.__t={b,car,S,riders:[d,...(b.pax||[])],x0:riders=>0};return 1};
 const RUN=(n)=>{const T=window.__t,out={maxH:0,flyN:0,minDist:1e9,nan:0,hit:0};const R=T.riders;ND.sim(1/60);const p0=R.map(c=>[c.x,c.z]);
  for(let i=0;i<n;i++){if((T.b.rider===null||T.b.dn)&&!T.hit){T.hit=1;T.car.vx=T.car.vz=0}if(!T.hit){T.b.vx=T.b.vz=0;if(T.car.z<T.b.z-1){T.car.vx=0;T.car.vz=T.S}}ND.sim(1/60);
   for(const c of R){if(c.fh>out.maxH)out.maxH=c.fh;if(!isFinite(c.x+c.z+c.y+(c.fh||0)+(c.lean||0)))out.nan++}
   out.flyN=Math.max(out.flyN,ND.FALLS.filter(c=>c.fl&&c.fl.ph===0).length)}
  out.moved=R.map((c,i)=>Math.hypot(c.x-p0[i][0],c.z-p0[i][1]));return out};
 const SNAP=()=>{const T=window.__t;return{hit:!!T.b.dn,rider:T.b.rider===null,st:T.riders.map(c=>c.state),fl:T.riders.map(c=>!!c.fl),hp:T.riders.map(c=>c.hp),dead:T.riders.map(c=>!!c.dead),
  lean:T.b.lean,sp:Math.hypot(T.b.vx,T.b.vz),dn:T.b.dn,flee:T.riders.map(c=>c.flee>0||c.arg>0),wst:ND.W.stars,call:!!ND.W.call}};
 const clearAll=()=>{const T=window.__t;if(!T)return;if(ND.P.veh)ND.exitVeh(true);for(const c of T.riders){c.on=0;c.state='off';c.ride=null;c.fl=null;c.fh=0;c.wide=0}ND.FALLS.length=0;ND.BIKED.length=0;ND.delVeh(T.b);ND.delVeh(T.car)};
 for(const[nm,S,exp]of[['leggero',+(process.env.SL||9),'light'],['forte',20,'strong']]){
  await k.eval(clearAll);await k.go('plebiscito');await k.eval(SETUP,['scoot',S,0]);
  // volo: quota sale e scende
  const r1=await k.eval(RUN,150);const s1=await k.eval(SNAP);
  k.check(nm+': pilota sbalzato, la moto cade ('+JSON.stringify({m:r1.moved.map(x=>+x.toFixed(1)),h:+r1.maxH.toFixed(2)})+')',s1.hit&&s1.rider&&r1.moved[0]>2&&r1.maxH>1.2&&r1.nan===0);
  k.check(nm+': la moto e su un fianco e scivola/si ferma (lean '+(+s1.lean).toFixed(2)+', v '+s1.sp.toFixed(2)+')',Math.abs(s1.lean)>1.0&&s1.sp<.5);
  await k.sim(7);const s2=await k.eval(SNAP);
  if(exp==='light')k.check('leggero: dopo qualche secondo si e rialzato (stato '+s2.st[0]+')',s2.st[0]!=='down'&&!s2.fl[0]&&!s2.dead[0]&&(s2.flee[0]||s2.st[0]==='walk'),JSON.stringify(s2));
  else k.check('forte: resta a terra (stato '+s2.st[0]+' hp '+s2.hp[0].toFixed(0)+')',s2.st[0]==='down'&&!s2.fl[0],JSON.stringify(s2));
  k.check(nm+': ricerca con testimone o poliziotto (stelle '+s2.wst+', call '+s2.call+')',s2.wst>=1||s2.call);
 }
 // in tre
 await k.eval(clearAll);await k.go('plebiscito');await k.eval(SETUP,['moto',20,2]);const t3=await k.eval(()=>window.__t.riders.length);
 const r3=await k.eval(RUN,120);const s3=await k.eval(SNAP);
 k.check('in tre ('+t3+' sulla moto): tutti sbalzati e a terra',t3===3&&r3.moved.every(m=>m>1.5)&&s3.st.every(s=>s==='down'||s==='off')&&r3.nan===0,JSON.stringify([r3.moved,s3.st]));
 if(FOTO){fs.mkdirSync(FOTO,{recursive:true});}
 // foto: volo e a terra (scooter, urto forte)
 await k.eval(clearAll);await k.go('plebiscito');await k.eval(SETUP,['scoot',20,0]);
 const SHOT=async nm=>{await k.eval(()=>{for(const id of['hud','ctl','vig'])document.getElementById(id)&&(document.getElementById(id).style.display='none');const T=window.__t,c=T.riders[0],cam=ND.cam;const tx=c.x,tz=c.z,ty=c.y+.7;delete cam.position.set;delete cam.lookAt;cam.position.set(tx+3.2,ty+1.3,tz-3.2);cam.fov=38;cam.updateProjectionMatrix();cam.lookAt(tx,ty,tz);cam.position.set=()=>{};cam.lookAt=()=>{};ND.render(1/60)});if(FOTO)await k.shot(path.join(FOTO,'nunzia-sbalzati-'+nm+'.png'))};
 await k.eval(()=>{const T=window.__t;for(let i=0;i<200;i++){if(T.b.dn&&!T.stopped){T.stopped=1;T.car.vx=T.car.vz=0}if(!T.b.dn){T.b.vx=T.b.vz=0;if(T.car.z<T.b.z-1){T.car.vx=0;T.car.vz=T.S}}ND.sim(1/60);if(T.b.dn&&T.riders[0].fl&&T.riders[0].fl.ph===0&&T.riders[0].fl.t>.25)break}});await SHOT('volo');
 await k.eval(()=>{const T=window.__t;for(let i=0;i<400;i++){ND.sim(1/60);if(T.riders[0].fl&&T.riders[0].fl.ph===1&&T.riders[0].fl.t>.4)break}});await SHOT('striscio');
 await k.eval(()=>{for(let i=0;i<500;i++)ND.sim(1/60)});await SHOT('a-terra');
 await k.eval(()=>{const cam=ND.cam;delete cam.position.set;delete cam.lookAt;for(const id of['hud','ctl','vig'])document.getElementById(id)&&(document.getElementById(id).style.display='')});
 // il giocatore sulla moto
 await k.eval(clearAll);await k.go('plebiscito');
 const pl=await k.eval(()=>{const P=ND.P,c=P.ch,v=ND.addVeh('moto',c.x+3,c.z+3,0,'free',0x2e86de);v.parked=0;c.x=v.x-1;c.z=v.z;P.x=c.x;P.z=c.z;ND.enterVeh(v);v.vz=14;const x0=v.x,z0=v.z;
  ND.riderEject(v,14,0,14,0);const c2=P.ch;let mh=0,nan=0;const st0=c2.state,fl0=!!c2.fl;for(let i=0;i<150;i++){ND.sim(1/60);if(c2.fh>mh)mh=c2.fh;if(!isFinite(c2.x+c2.z+c2.y))nan++}
  const st1=c2.state;for(let i=0;i<200;i++)ND.sim(1/60);return{st0,fl0,mh,nan,st1,st2:c2.state,veh:!!P.veh,moved:Math.hypot(c2.x-x0,c2.z-z0),lean:v.lean}});
 k.check('giocatore sulla moto: sbalzato con la caduta, poi si rialza ('+JSON.stringify(pl)+')',pl.st0==='down'&&pl.fl0&&pl.mh>1.2&&pl.nan===0&&!pl.veh&&pl.st2==='foot'&&pl.moved>1.5);
 // tetto di 6 in volo
 const cap=await k.eval(()=>{const P=ND.P,L=[];for(let i=0;i<10;i++){const v=ND.addVeh(i%2?'moto':'scoot',P.x+10+i*2,P.z+10,0,'free',0x2e86de);if(!v)continue;v.drv='ai';const d=ND.CH.find(q=>q.role==='civ'&&!q.res&&!q.on);d.on=1;ND.dressCiv(d);d.state='seat';d.ride=v;v.rider=d;d.loop=null;L.push([v,d])}
  for(const[v]of L)ND.riderEject(v,12,0,10,0);const n=ND.FALLS.filter(c=>c.fl&&c.fl.ph===0).length;let mx=n;for(let i=0;i<30;i++){ND.sim(1/60);mx=Math.max(mx,ND.FALLS.filter(c=>c.fl&&c.fl.ph===0).length)}return{n,mx,tot:ND.FALLS.length}});
 k.check('al massimo 6 personaggi in volo ('+JSON.stringify(cap)+')',cap.mx<=6&&cap.tot>=8);
 const er=await k.errors();k.check('nessun errore nella pagina',er.length===0,JSON.stringify(er).slice(0,300));
 await k.close()})();

/* Esplosione del veicolo, carcassa, morte del giocatore e rinascita (Nunzia, 19/12).
 * Controlla: lo scoppio parte e finisce, la carcassa resta e poi sparisce lontano dalla vista, la morte dura ~2,6 s con la scritta giusta
 * (SÌ MUORT. / T'HANNO ACCISO), la rinascita finisce, nessun errore, costo in draw call. Foto in sequenza se ND_SHOTS e' impostato
 * (esplosione-*.png, morte-*.png, accisi-*.png, rinascita-*.png). Uso: node tests/nunzia-esplosione-morte.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':process.argv[2]||'src',q:1,log:process.env.ND_LOG==='1',seed:1234});
 await k.start('story');await k.sim(2);await k.go('plebiscito');await k.sim(1);
 const F=async n=>k.eval(n=>{for(let i=0;i<n;i++){ND.sim(1/60);ND.render(1/60)}},n);
 await k.eval(()=>{const c=ND.P.ch,v=ND.addVeh('panda',c.x+3,c.z+3,0,'free',0xb03030);v.parked=1;ND.enterVeh(v);window.__v=v;ND.CAM.init=0;ND.G.hp=100});
 await F(20);const base=await k.info();
 await k.shot('esplosione-0.png');
 await k.eval(()=>{ND.dmgVeh(window.__v,99999)});
 const a=await k.eval(()=>({wr:ND.XA.wr.length,db:ND.XA.db.length,dead:!!window.__v.dead,fx:ND.FX.length,hp:ND.G.hp,st:ND.P.ch.state}));
 k.check('lo scoppio parte (carcassa registrata, pezzi in volo)',a.wr===1&&a.db>0&&a.dead,JSON.stringify(a));
 k.check('guidando: non vai K.O. (Ciro)',a.hp>0);
 let f=0,peak=0,pk=null;
 for(const [n,i] of [[3,1],[9,2],[24,3],[60,4],[120,5],[240,6]]){await F(n-f);f=n;const inf=await k.info();if(inf&&inf.calls>peak){peak=inf.calls;pk=inf}await k.shot('esplosione-'+i+'.png')}
 const mid=await k.eval(()=>({y:window.__v.y,fl:ND.XA.fl.visible,so:ND.XA.so.visible,col:window.__v.col.r}));
 k.check('fuoco a terra e annerimento visibili durante lo scoppio',mid.fl&&mid.so,JSON.stringify(mid));
 k.check('carcassa annerita (colore quasi nero)',mid.col<.12,'r '+mid.col.toFixed(3));
 const nm=await k.eval(()=>[ND.XA.m,ND.XA.fl,ND.XA.so].filter(m=>m.visible).length);
 k.check('costo draw call: le mie mesh sono al massimo 3 ('+nm+'); totale '+(base&&base.calls)+' -> '+peak+' (nella prova a parte, senza gli effetti: 173, con: 176)',nm<=3&&(!base||peak<=base.calls+20));
 await k.eval(()=>{for(let i=0;i<60*32;i++){ND.sim(1/60);if(i%3===0)ND.artUpdate(.05)}ND.render(1/60)});
 const b=await k.eval(()=>({here:ND.VEH.includes(window.__v),wr:ND.XA.wr.length,fl:ND.XA.fl.visible,db:ND.XA.db.length}));
 k.check('dopo 32 s la carcassa c\'e\' ancora, il fuoco e\' finito, i pezzi sono spariti',b.here&&b.wr===1&&!b.fl&&b.db===0,JSON.stringify(b));
 await k.eval(()=>{const c=ND.P.ch;c.x+=260;ND.P.x=c.x;ND.CAM.init=0;ND.render(1/60)});
 await k.eval(()=>{for(let i=0;i<60*70;i++){ND.sim(1/60);if(i%3===0)ND.artUpdate(.05)}ND.render(1/60)});
 const d=await k.eval(()=>({here:ND.VEH.includes(window.__v),wr:ND.XA.wr.length,sc:ND.XA.sc.length,on:ND.XA.on}));
 k.check('lontano dalla vista la carcassa sparisce e l\'effetto si spegne',!d.here&&d.wr===0&&d.sc===0&&!d.on,JSON.stringify(d));
 // morte (da soli) e rinascita
 for(const cs of['muort','acciso']){
  await k.go('plebiscito');await k.sim(1);await k.eval(()=>{ND.CAM.init=0;ND.G.hp=100;ND.G.koT=0});await F(25);
  const pre=await k.eval(()=>({x:ND.P.ch.x,z:ND.P.ch.z,fov:ND.cam.fov}));
  await k.shot((cs==='muort'?'morte':'accisi')+'-0.png');
  await k.eval(cs=>{ND.wasted(cs)},cs);
  const m=await k.eval(()=>({on:ND.DEATH.on,tx:ND.XA.tx,st:ND.P.ch.state,big:document.getElementById('big').classList.contains('on')}));
  k.check(cs+': morte avviata, scritta "'+(cs==='muort'?'SÌ MUORT.':'T\'HANNO ACCISO')+'", corpo a terra, niente vecchia scritta',m.on&&m.tx===(cs==='muort'?'SÌ MUORT.':"T'HANNO ACCISO")&&m.st==='down'&&!m.big,JSON.stringify(m));
  let t=0,i=0,tmax=0;const marks=[.3,1,1.8,2.4];let seen={};
  for(let n=0;n<400;n++){const r=await k.eval(()=>{ND.sim(1/60);ND.render(1/60);const E=ND.XA.el;return{on:ND.DEATH.on,t:ND.DEATH.t,ck:ND.XA.ck,dk:ND.XA.dk,txt:E?+E.t.style.opacity:0,blk:E?+E.k.style.opacity:0,rv:ND.XA.rv&&ND.XA.rv.t}});
   if(!r.on){tmax=t;break}t=r.t;if(i<marks.length&&t>=marks[i]){await k.shot((cs==='muort'?'morte-':'accisi-')+(i+1)+'.png');seen[i]=r;i++}}
  k.check(cs+': la morte dura circa 2,6 s ('+tmax.toFixed(2)+')',tmax>=2.5&&tmax<=2.8);
  k.check(cs+': camera vicina, schermo scuro, scritta visibile a metà, nero alla fine',seen[1]&&seen[1].ck>.5&&seen[1].dk>.9&&seen[2]&&seen[2].txt>.8&&seen[3]&&seen[3].blk>.5,JSON.stringify(seen));
  const rr=await k.eval(([x,z])=>{const c=ND.P.ch;return{rv:!!ND.XA.rv,hp:ND.G.hp,d:Math.hypot(c.x-x,c.z-z),st:c.state,nod:c.nod}},[pre.x,pre.z]);
  k.check(cs+': rinasci vivo a pochi metri ('+rr.d.toFixed(1)+' m) e la rinascita parte',rr.rv&&rr.hp===100&&rr.d>=3&&rr.d<=21&&rr.st==='foot',JSON.stringify(rr));
  let j=0;for(let n=0;n<200;n++){const r=await k.eval(()=>{ND.sim(1/60);ND.render(1/60);return ND.XA.rv?ND.XA.rv.t:-1});if(r<0)break;if(j<4&&r>=[.15,.6,1.1,1.6][j]){await k.shot('rinascita-'+(cs==='muort'?'':'a-')+(j+1)+'.png');j++}}
  await F(30);
  const e=await k.eval(pre=>{const c=ND.P.ch;return{rv:!!ND.XA.rv,nod:c.nod||0,frz:c.frz||0,crT:c.crT||0,ck:ND.XA.ck,dk:ND.XA.dk,st:c.state,fov:Math.abs(ND.cam.fov-pre.fov)<3,shown:getComputedStyle(document.getElementById('xaD')).display}},pre);
  k.check(cs+': la rinascita finisce (in piedi, dritto, camera normale, overlay spento)',!e.rv&&e.nod===0&&e.frz===0&&e.ck<.01&&e.dk<.01&&e.st==='foot'&&e.shown==='none',JSON.stringify(e));
 }
 const er=await k.collect();k.check('nessun errore',!er.length,er.join('|'));
 const ok=await k.close();console.log(ok?'ESPLOSIONE/MORTE OK':'ESPLOSIONE/MORTE FALLITO')})().catch(e=>{console.error('ESPLOSIONE/MORTE FALLITO:',e);process.exit(1)});

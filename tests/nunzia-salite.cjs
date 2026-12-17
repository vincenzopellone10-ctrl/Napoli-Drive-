/* "Salite?" (Nunzia): azione contestuale per far salire passanti sul motorino del giocatore (moto, scooter, tmax) e "Scendete".
 * Controlla: azione visibile solo da fermi (<2 m/s), su mezzo con posti, con un passante entro 6,5 m; rifiuto; il passante cammina (niente salto) e sale (paxAdd);
 * 1 e 2 passeggeri (si e' in tre, peso .78); "Scendete"; passeggeri liberati quando il giocatore scende o viene sbalzato; nessun NaN, nessun duplicato.
 * Uso: node tests/nunzia-salite.cjs [src|index]  (FOTO=cartella per le foto). SwiftShader: gli fps non contano. */
'use strict';
const kit=require('./kit.cjs'),path=require('path'),fs=require('fs');
(async()=>{const file=process.argv[2]==='index'?'index':'src',FOTO=process.env.FOTO?path.resolve(process.env.FOTO):null;
 const k=await kit.open({file,q:1,seed:4242});await k.start('story');await k.go('plebiscito');await k.sim(1);
 // scena: motorino con il giocatore fermo e n passanti a 3-4 m; tutti gli altri passanti spenti
 const SETUP=([t,n])=>{const P=ND.P;if(P.veh)ND.exitVeh(true);if(window.__v){ND.delVeh(window.__v);window.__v=null}
  const used=[];const cs=ND.CH.filter(c=>c.role==='civ'&&!c.res&&c.on&&c.loop&&!c.ride);for(const c of ND.CH)if(c.role==='civ'&&!c.res&&!cs.slice(0,n).includes(c)){c.on=0;c.state='off';c.ride=null}
  const v=ND.addVeh(t,P.x+4,P.z+4,.7,'free',0x2e86de);v.parked=1;v.moved=0;window.__v=v;P.ch.x=v.x-1.4;P.ch.z=v.z;P.x=P.ch.x;P.z=P.ch.z;ND.enterVeh(v);
  window.__c=cs.slice(0,n);window.__c.forEach((c,i)=>{c.x=v.x+3.5-i*1.2;c.z=v.z+1.5+i*1.5;c.y=ND.P.y;c.state='walk';c.flee=0;c.arg=0;c.fight=0;c.nj=0;c.join=null;c.pp=0});return window.__c.length};
 const LAB=()=>{ND.ctxUpdate();return ND.CTX.lab};
 const STEP=n=>{for(let i=0;i<n;i++)ND.sim(1/60);const v=window.__v;return{pax:(v.pax||[]).map(c=>c.pp),ride:(v.pax||[]).every(c=>c.ride===v&&c.on&&c.state==='seat'),pm:v.pm,nan:(v.pax||[]).concat([ND.P.ch]).some(c=>!isFinite(c.x+c.z+c.y))?1:0}};
 const R=f=>{const r=Math.random;Math.random=()=>f;return()=>{Math.random=r}};
 // ---- 1. visibilita' dell'azione ----
 let n=await k.eval(SETUP,['moto',1]);k.check('scena con 1 passante',n===1);
 k.check('fermo, moto, passante a 3-4 m: azione "Salite?"',(await k.eval(LAB))==='Salite?',await k.eval(LAB));
 await k.eval(()=>{const v=window.__v;v.vz=5});k.check('in movimento (5 m/s): nessuna azione',(await k.eval(LAB))==='');await k.eval(()=>{window.__v.vz=0;window.__v.vx=0});
 await k.eval(()=>{window.__c[0].x+=30});k.check('passante lontano (30 m): nessuna azione',(await k.eval(LAB))==='');await k.eval(()=>{window.__c[0].x-=30});
 await k.eval(()=>{const P=ND.P,o=window.__v;ND.exitVeh(true);const e=ND.addVeh('enduro',P.x+1,P.z+1,0,'free',0x2e86de);e.parked=1;ND.enterVeh(e);window.__e=e;window.__c[0].x=e.x+3;window.__c[0].z=e.z});
 k.check('su mezzo senza posti (enduro): nessuna azione',(await k.eval(LAB))==='');await k.eval(()=>{ND.exitVeh(true);ND.delVeh(window.__e);ND.enterVeh(window.__v);window.__c[0].x=window.__v.x+3.5;window.__c[0].z=window.__v.z+1.5});
 k.check('a piedi (fuori dal mezzo): nessuna azione "Salite?"',await k.eval(()=>{ND.exitVeh(true);const l=LABX();ND.enterVeh(window.__v);return l!=='Salite?'; function LABX(){ND.ctxUpdate();return ND.CTX.lab}}));
 // ---- 2. rifiuto ----
 await k.eval(()=>{window.__orig=Math.random;Math.random=()=>.9;ND.saliteAsk();Math.random=window.__orig});
 let r=await k.eval(()=>({j:!!window.__c[0].join,p:(window.__v.pax||[]).length,l:(ND.ctxUpdate(),ND.CTX.lab)}));
 k.check('rifiuto: il passante non viene, nessun passeggero, niente "Salite?" subito dopo',!r.j&&r.p===0&&r.l!=='Salite?',JSON.stringify(r));
 // ---- 3. accetta: cammina e sale ----
 await k.eval(()=>{window.__c[0].nj=0});
 const p0=await k.eval(()=>{window.__orig=Math.random;Math.random=()=>.1;ND.saliteAsk();Math.random=window.__orig;const c=window.__c[0];return{j:!!c.join,x:c.x,z:c.z,d:Math.hypot(c.x-window.__v.x,c.z-window.__v.z)}});
 k.check('accetta: il passante inizia a venire',p0.j,JSON.stringify(p0));
 let maxJump=0,prev=null,seen=0;
 for(let i=0;i<400&&!seen;i++){const s=await k.eval(()=>{ND.sim(1/60);const c=window.__c[0];return{x:c.x,z:c.z,spd:c.spd,st:c.state,pax:(window.__v.pax||[]).length}});if(prev)maxJump=Math.max(maxJump,Math.hypot(s.x-prev.x,s.z-prev.z));prev=s;if(s.pax)seen=i+1}
 const s1=await k.eval(STEP,[2]);
 k.check('cammina (passo max '+maxJump.toFixed(2)+' m per fotogramma, niente teletrasporto) e sale in '+(seen/60).toFixed(1)+' s',seen>40&&maxJump<.12&&s1.pax[0]===1&&s1.ride&&s1.pm===.88,JSON.stringify(s1));
 // ---- 4. secondo passeggero: diventa ragazzino, si e' in tre ----
 await k.eval(SETUP,['moto',2]);await k.eval(()=>{const v=window.__v;ND.paxAdd(v,window.__c[0],0);window.__c[0].x=v.x;window.__c[0].z=v.z;window.__c[0].nj=0;window.__c[1].nj=0});
 k.check('con un passeggero e un altro passante: "Salite?"',(await k.eval(LAB))==='Salite?');
 await k.eval(()=>{window.__orig=Math.random;Math.random=()=>.1;ND.saliteAsk();Math.random=window.__orig});
 k.check('mentre uno cammina verso il motorino non compare un secondo "Salite?"',(await k.eval(LAB))==='');
 const s2=await k.eval(STEP,[400]);
 const ids=await k.eval(()=>{const v=window.__v,L=v.pax||[];return{n:L.length,dup:new Set(L).size!==L.length||L.includes(v.rider)||L.includes(ND.P.ch),ch:ND.CH.filter(c=>c.ride===v).length}});
 k.check('in tre: 2 passeggeri (adulto dietro + ragazzino), peso .78, nessun duplicato',ids.n===2&&!ids.dup&&ids.ch===2&&s2.pax.slice().sort().join()==='1,2'&&s2.pm===.78&&!s2.nan,JSON.stringify({ids,s2}));
 k.check('in tre pieno: l\'azione diventa "Scendete"',(await k.eval(LAB))==='Scendete');
 if(FOTO){fs.mkdirSync(FOTO,{recursive:true});await k.eval(()=>{for(const id of['hud','ctl','vig'])document.getElementById(id)&&(document.getElementById(id).style.display='none')});
  await k.eval(()=>{const v=window.__v,c=ND.cam;ND.render(1/60);const az=Math.PI/2,el=.1,dist=2.6,tx=v.x,ty=v.y+1,tz=v.z,ax=v.h+az;c.position.set(tx+Math.sin(ax)*Math.cos(el)*dist,ty+Math.sin(el)*dist,tz+Math.cos(ax)*Math.cos(el)*dist);c.fov=40;c.updateProjectionMatrix();c.lookAt(tx,ty,tz);const ps=c.position.set,la=c.lookAt;c.position.set=()=>{};c.lookAt=()=>{};ND.render(1/60);ND.render(1/60);c.position.set=ps;c.lookAt=la});
  await k.shot(path.join(FOTO,'nunzia-salite-in-tre.png'));
  await k.eval(()=>{for(const id of['hud','ctl','vig'])document.getElementById(id)&&(document.getElementById(id).style.display='')})}
 // ---- 5. Scendete ----
 await k.eval(()=>{ND.ctxUpdate();ND.CTX.fn()});const s3=await k.eval(()=>{const v=window.__v;return{pax:v.pax,pm:v.pm,c:ND.CH.filter(c=>window.__c.includes(c)).map(c=>({ride:!!c.ride,on:c.on,pp:c.pp,d:Math.hypot(c.x-v.x,c.z-v.z)}))}});
 k.check('"Scendete": passeggeri a terra accanto, in piedi, peso tornato 1',!s3.pax&&s3.pm===1&&s3.c.every(c=>!c.ride&&c.on&&!c.pp&&c.d>.5&&c.d<3),JSON.stringify(s3));
 // ---- 6. il giocatore scende: i passeggeri vengono liberati ----
 await k.eval(SETUP,['scoot',2]);await k.eval(()=>{const v=window.__v;ND.paxAdd(v,window.__c[0],0);ND.paxAdd(v,window.__c[1],1)});
 const s4=await k.eval(()=>{ND.exitVeh();const v=window.__v;return{pax:v.pax,c:window.__c.map(c=>({ride:!!c.ride,on:c.on,st:c.state}))}});
 k.check('il giocatore scende: passeggeri liberati e a terra',!s4.pax&&s4.c.every(c=>!c.ride&&c.on),JSON.stringify(s4));
 // ---- 7. sbalzati ----
 await k.eval(SETUP,['scoot',2]);await k.eval(()=>{const v=window.__v;ND.paxAdd(v,window.__c[0],0);ND.paxAdd(v,window.__c[1],1);window.__flip=1});
 await k.eval(()=>{const v=window.__v;ND.riderEject(v,15,3,3,0)});
 const s5=await k.eval(()=>{for(let i=0;i<120;i++)ND.sim(1/60);const v=window.__v;return{pax:v.pax,inVeh:!!ND.P.veh,c:window.__c.concat([ND.P.ch]).map(c=>({ride:!!c.ride,st:c.state,nan:!isFinite(c.x+c.z+c.y)}))}});
 k.check('giocatore sbalzato: nessun passeggero resta in sella, nessun NaN',!s5.inVeh&&!s5.pax&&s5.c.every(c=>!c.ride&&!c.nan),JSON.stringify(s5));
 const e=await k.collect?.();if(e)k.check('nessun errore',!e.length,e.join('|'));
 const ok=await k.close();console.log(ok?'SALITE OK':'SALITE FALLITO')})().catch(e=>{console.error('SALITE FALLITO:',e);process.exit(1)});

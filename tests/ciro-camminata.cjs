/* Ciro, 03/12 (prompt veicoli, passi 3 e 4, obiettivi 4, 7, 8): pedale dell'acceleratore, 4 stili di camminata, tasto unico accovacciata/salto.
 * 1) pedale IN.thr: in auto con IN.thr=1 e joystick fermo supera 10 m/s in 3 s; con IN.jy=-1 frena; in moto e a piedi non fa niente.
 * 2) stili SET.gait: ognuno cambia P.ch.gf (e gli altri parametri), il piede d'appoggio non scivola (soglie di nunzia-passo), la furtiva ha passi più bassi.
 * 3) tasto unico: 1 tocco -> crouch 1 entro .5 s, altro tocco dopo 400 ms -> 0; 2 tocchi -> salto (jy > .4, a terra entro 1.2 s, crT 0); niente salto in auto.
 * 4) salto: una ringhiera bassa (OB rail, h 1 m) ferma chi corre e si scavalca saltando; contro un muro il salto non lo attraversa.
 * 5) SET.gait resta dopo il ricaricamento; un valore non valido torna 'gangster'.
 * Uso: node tests/ciro-camminata.cjs [src|index] */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{let k=await kit.open({file:arg,q:1,seed:7,log:false});await k.start('story');await k.go('plebiscito');
 // ---- 1) pedale ----
 const p=await k.eval(()=>{const o={},c=ND.P.ch;window.__offscreen=1;
  let X=null,Z=null;for(let r=0;r<80&&X==null;r+=3)for(let a=0;a<6.28&&X==null;a+=.5){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;let ok=1;for(let q=0;q<6.28;q+=.8)if(ND.solidAt(x+Math.sin(q)*6,z+Math.cos(q)*6))ok=0;if(ok&&!ND.solidAt(x,z)){X=x;Z=z}}
  if(X==null)return{err:'nessun punto libero'};window.__XZ=[X,Z];
  const away=()=>{for(const v of ND.VEH)if(v!==ND.P.veh&&Math.hypot(v.x-X,v.z-Z)<60){v.x+=4000;v.z+=4000}};
  const drive=(t,thr,jy,sec,v0)=>{if(ND.P.veh)ND.exitVeh(true);const v=ND.addVeh(t,X,Z,0,'free');ND.enterVeh(v);v.vx=0;v.vz=v0||0;let mx=0;
   for(let i=0;i<sec*60;i++){away();ND.IN.thr=thr;ND.IN.jy=jy;ND.IN.jx=0;ND.sim(1/60);v.x=X;v.z=Z;mx=Math.max(mx,Math.hypot(v.vx,v.vz))}
   const r={sp:+Math.hypot(v.vx,v.vz).toFixed(2),mx:+mx.toFixed(2),fw:+(v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h)).toFixed(2),rpm:+ND.thrIn(v).toFixed(2)};ND.IN.thr=0;ND.IN.jy=0;ND.exitVeh(true);ND.delVeh(v);return r};
  o.auto=drive('sedan',1,0,3);o.freno=drive('sedan',1,-1,1,15);o.moto=drive('msport',1,0,2);
  const x0=c.x,z0=c.z;ND.IN.thr=1;ND.IN.jy=0;for(let i=0;i<60;i++){ND.IN.thr=1;ND.sim(1/60)}o.piedi={mosso:+Math.hypot(c.x-x0,c.z-z0).toFixed(2),thr:ND.IN.thr};return o});
 if(p.err){k.check('punto di prova',0,p.err);await k.close();return}
 console.log('pedale: '+JSON.stringify(p));
 k.check('pedale in auto: supera 10 m/s in 3 s ('+p.auto.sp+' m/s), contagiri lo vede',p.auto.sp>10&&p.auto.rpm>=1);
 k.check('pedale + joystick indietro: frena (da 15 a '+p.freno.sp+' m/s in 1 s)',p.freno.sp<12);
 k.check('pedale in moto: niente (max '+p.moto.mx+' m/s)',p.moto.mx<1);
 k.check('pedale a piedi: niente (mosso '+p.piedi.mosso+' m, IN.thr '+p.piedi.thr+')',p.piedi.mosso<.2&&p.piedi.thr===0);
 // ---- 2) stili ----
 const st=await k.eval(()=>{const c=ND.P.ch,o={},cr=ND.CR(),sh=cr.shoe.instanceMatrix.array,i=c.i,dt=1/60;
  const away=()=>{for(const v of ND.VEH)if(Math.hypot(v.x-c.x,v.z-c.z)<40){v.x+=4000;v.z+=4000}};
  for(const g of['gangster','relax','sport','furtiva']){const[X,Z]=window.__XZ;c.x=X;c.z=Z;c.h=0;ND.CAM.yaw=0;ND.SET.gait=g;
   const g0=c.gf;ND.sim(dt);const g1=c.gf;
   let prev=null,res=[],nb=0,h0=c.h,stN=0,stG=0;ND.IN.jx=0;ND.IN.jy=.9;ND.IN.aux=0;
   let bx=c.x,bz=c.z,bump=0;for(let f=0;f<240;f++){away();ND.CAM.yaw=0;const n0=ND.AU.stN||0;ND.sim(dt);{const mv=Math.hypot(c.x-bx,c.z-bz),ex=(c.spd||0)*dt;bump=Math.abs(mv-ex)>.01;bx=c.x;bz=c.z}ND.charRender();if((ND.AU.stN||0)>n0){stN++;stG+=ND.AU.stG}if(f<90)continue;
    if(Math.abs(c.h-h0)>.02||bump){h0=c.h;prev=null;continue}h0=c.h; /* urto o spinta di un ostacolo: non e' passo */
    const q=[0,1].map(s=>{const b=(i*2+s)*16+12;return[sh[b],sh[b+1]-c.y,sh[b+2]]}),s=q[0][1]<=q[1][1]?0:1,pe=q[s];
    if(prev&&prev.s===s&&pe[1]<.06)res.push(Math.hypot(pe[0]-prev.p[0],pe[2]-prev.p[2])/dt);nb++;prev=pe[1]<.06?{s,p:pe}:null}
   ND.IN.jy=0;for(let f=0;f<30;f++)ND.sim(dt);
   const m=res.reduce((a,b)=>a+b,0)/Math.max(1,res.length);
   o[g]={gst:c.gst,gf:+c.gf.toFixed(3),gl:+c.gl.toFixed(3),gz:+c.gz.toFixed(3),bac:+c.gbac.toFixed(3),morbido:g1!==g0&&Math.abs(g1-ND.GST[ND.GAITK[g]].f)>1e-3||g0===g1,spd:+c.spd.toFixed(2),slipM:+m.toFixed(3),slipX:+Math.max(0,...res).toFixed(3),contatto:+(res.length/Math.max(1,nb)).toFixed(2),passi:stN,vol:+(stG/Math.max(1,stN)).toFixed(3)}}
  return o});
 console.log('stili: '+JSON.stringify(st));
 const gfs=new Set();for(const g in st){const s=st[g];gfs.add(s.gf);
  k.check(g+': parametri dello stile (gst '+s.gst+', gf '+s.gf+', busto '+s.gl+', braccia '+s.gz+', bacino '+s.bac+')',s.gst===({gangster:4,relax:5,sport:6,furtiva:7})[g]);
  k.check(g+': il piede non scivola (medio '+s.slipM+' max '+s.slipX+' m/s, contatto '+s.contatto+', '+s.spd+' m/s)',s.slipM<=.2&&s.slipX<=.7&&s.contatto>=.85);
  k.check(g+': cambio morbido, non a scatto',s.morbido);
  k.check(g+': passi nell\'audio ('+s.passi+', volume '+s.vol+')',s.passi>=4)}
 k.check('4 stili con frequenze diverse',gfs.size===4,[...gfs].join(' '));
 k.check('furtiva: passi molto più bassi della gangster ('+st.furtiva.vol+' contro '+st.gangster.vol+')',st.furtiva.vol<st.gangster.vol*.5);
 k.check('passanti: ancora solo i loro 4 stili (0-3)',await k.eval(()=>ND.CH.every(c=>c.role==='player'||c.gst==null||c.gst<4)));
 // ---- 3) tasto unico ----
 const t=await k.eval(()=>{const c=ND.P.ch,o={},dt=1/60,[X,Z]=window.__XZ,away=()=>{for(const v of ND.VEH)if(v!==ND.P.veh&&Math.hypot(v.x-X,v.z-Z)<60){v.x+=4000;v.z+=4000}},run=s=>{for(let i=0;i<Math.round(s*60);i++){away();ND.sim(dt)}};/*Pasquale 03/12: il traffico non deve investire chi prova l'accovacciata (come away() del punto 1); dopo le sim a 1/60 anche i salti: stesso away a ogni passo*/ND.G.hp=100;c.x=X;c.z=Z;ND.IN.jy=0;run(.3);
  o.r1=ND.crouchTap();let tc=-1;for(let i=0;i<60;i++){ND.sim(dt);if(c.crouch>=1&&tc<0)tc=(i+1)*dt}o.tCrouch=+tc.toFixed(2);o.crT=c.crT;
  ND.IN.jy=1;run(1);o.spdCrouch=+c.spd.toFixed(2);o.crDopoJoy=c.crT;ND.IN.jy=0;run(.3);
  o.r2=ND.crouchTap();run(.5);o.crouch2=+c.crouch.toFixed(2);
  run(.5);o.r3=ND.crouchTap();o.r4=ND.crouchTap();let mx=0,tl=-1;for(let i=0;i<90;i++){ND.sim(dt);mx=Math.max(mx,c.jy);if(tl<0&&mx>.4&&c.jy===0)tl=(i+1)*dt}o.jyMax=+mx.toFixed(2);o.tLand=+tl.toFixed(2);o.crDopoSalto=c.crT;
  ND.crouchTap();run(.6);ND.crouchTap();ND.crouchTap();o.daAcc={jy:+c.jy.toFixed(3),crT:c.crT};run(1.2);
  const v=ND.addVeh('sedan',X+3,Z,0,'free');ND.enterVeh(v);o.inAuto=[ND.crouchTap(),ND.jumpGo()];run(.2);o.jyAuto=c.jy;ND.exitVeh(true);ND.delVeh(v);run(.5);
  ND.IN.aux=1;ND.crouchTap();ND.IN.jy=1;run(.3);o.crCorsa=c.crT;ND.IN.aux=0;ND.IN.jy=0;run(.5);return o});
 console.log('tasto: '+JSON.stringify(t));
 k.check('1 tocco: accovacciata subito, crouch 1 in '+t.tCrouch+' s (<= .5)',t.r1===1&&t.tCrouch>0&&t.tCrouch<=.5);
 k.check('accovacciato: velocità ridotta ('+t.spdCrouch+' m/s), niente corsa',t.spdCrouch>.5&&t.spdCrouch<1.6&&t.crDopoJoy===1);
 k.check('altro tocco dopo 400 ms: in piedi (crouch '+t.crouch2+')',t.r2===1&&t.crouch2===0);
 k.check('2 tocchi entro 250 ms: salto (jy max '+t.jyMax+', a terra dopo '+t.tLand+' s)',t.r3===1&&t.r4===2&&t.jyMax>.4&&t.tLand>0&&t.tLand<=1.2&&t.crDopoSalto===0);
 k.check('salto da accovacciato: si alza e salta',t.daAcc.jy>0&&t.daAcc.crT===0);
 k.check('in auto: niente accovacciata né salto',t.inAuto[0]===0&&t.inAuto[1]===0&&t.jyAuto===0);
 k.check('correndo l\'accovacciata si annulla',t.crCorsa===0);
 // ---- 4) ringhiera bassa e muro ----
 const j=await k.eval(()=>{const c=ND.P.ch,dt=1/60,o={tent:0};
  const away=()=>{for(const v of ND.VEH)if(Math.hypot(v.x-c.x,v.z-c.z)<40){v.x+=4000;v.z+=4000}};
  const cross=(A,n,jump)=>{c.x=A[0];c.z=A[1];c.px=c.x;c.pz=c.z;c.y=ND.groundY(c.x,c.z);c.jy=0;c.vy=0;c.state='foot';c.crT=0;c.vs=6.6;c.mdx=n[0];c.mdz=n[1];const yaw=Math.atan2(n[0],n[1]);c.h=yaw;let mx=0;
   ND.IN.jx=0;ND.IN.jy=1;ND.IN.aux=1;for(let i=0;i<60;i++){away();ND.CAM.yaw=yaw;if(jump&&i===0)ND.jumpGo();ND.sim(dt);mx=Math.max(mx,c.jy)}ND.IN.jy=0;ND.IN.aux=0;for(let i=0;i<20;i++)ND.sim(dt);return{d:(c.x-A[0])*n[0]+(c.z-A[1])*n[1],jy:c.jy,mx}};
  const R=ND.OB.filter(b=>b.kind==='rail'&&Math.abs(b.h-1)<.05&&b.hx>2).map(b=>({b,d:Math.hypot(b.cx-c.x,b.cz-c.z)})).sort((a,b)=>a.d-b.d);
  for(const{b}of R){if(o.ok||o.tent>40)break;const n=[-b.s,b.c];for(const sg of[1,-1]){const N=[n[0]*sg,n[1]*sg],A=[b.cx-N[0]*2.8,b.cz-N[1]*2.8],B=[b.cx+N[0]*2.8,b.cz+N[1]*2.8];
    if(ND.solidAt(A[0],A[1])||ND.solidAt(B[0],B[1])||Math.abs(ND.groundY(A[0],A[1])-ND.groundY(B[0],B[1]))>.3)continue;o.tent++;
    const r0=cross(A,N,0);if(r0.d>2.6)continue;const r1=cross(A,N,1);if(r1.d>3.2&&r1.jy===0){o.ok=1;o.senza=+r0.d.toFixed(2);o.con=+r1.d.toFixed(2);o.mx=+r1.mx.toFixed(2);o.at=[Math.round(b.cx),Math.round(b.cz)];break}}}
  // muro: un edificio alto (h 30) davanti, si salta correndo contro
  const W=ND.OB.filter(b=>b.kind==='b'&&b.h>=10&&b.hx>4&&b.hz>4).map(b=>({b,d:Math.hypot(b.cx-c.x,b.cz-c.z)})).sort((a,b)=>a.d-b.d);
  for(const{b}of W.slice(0,30)){const n=[-b.s,b.c],A=[b.cx-n[0]*(b.hz+1.5),b.cz-n[1]*(b.hz+1.5)];if(ND.solidAt(A[0],A[1]))continue;const r=cross(A,n,1);o.muro={d:+r.d.toFixed(2),dentro:ND.solidAt(c.x,c.z),jy:r.jy,lim:+(1.5-.34+.05).toFixed(2)};break}
  return o});
 console.log('salto: '+JSON.stringify(j));
 k.check('ringhiera bassa (1 m'+(j.at?' a '+j.at:'')+'): correndo si ferma ('+j.senza+' m), saltando si scavalca ('+j.con+' m, culmine '+j.mx+') e si atterra',!!j.ok,'tentativi '+j.tent);
 k.check('muro: il salto non lo attraversa ('+(j.muro&&j.muro.d)+' m, dentro '+(j.muro&&j.muro.dentro)+')',j.muro&&!j.muro.dentro&&j.muro.d<=j.muro.lim&&j.muro.jy===0);
 const e1=k.errors();k.check('nessun errore (prima pagina)',!e1.length,e1.join('|'));await k.close();
 // ---- 5) salvataggio dell'impostazione ----
 const sv={};for(const[val,att]of[['furtiva','furtiva'],['volante','gangster']]){
  k=await kit.open({file:arg,q:1,seed:7,log:false,init:new Function("var s=JSON.parse(localStorage.getItem('nd_set')||'{}');s.gait='"+val+"';localStorage.setItem('nd_set',JSON.stringify(s))")});
  const r=await k.eval(()=>({set:ND.SET.gait}));await k.start('story');await k.sim(.5);r.gst=await k.eval(()=>ND.P.ch.gst);sv[val]=r;
  k.check('impostazione "'+val+'" dopo il ricaricamento -> '+r.set+' (gst '+r.gst+')',r.set===att&&r.gst===({furtiva:7,gangster:4})[att]);
  const e=k.errors();k.check('nessun errore ('+val+')',!e.length,e.join('|'));await k.close()}
 console.log('CAMMINATA FATTA')})().catch(e=>{console.error('CAMMINATA FALLITA:',e);process.exit(1)});

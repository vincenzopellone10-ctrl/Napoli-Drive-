/* Ciro, 17/12 (G3, "inseguimenti epici con la polizia che deve essere più intelligente"). Seme fisso 3131, qualità 0, ND.sim con __offscreen.
 * Il giocatore scappa su un'Alfa Giulia guidata da un pilota automatico (stesso percorso sul grafo stradale, max ~26 m/s, frena in curva,
 * retromarcia se bloccato). Vita del giocatore e della sua auto tenute piene e arresto azzerato: si misura l'inseguimento, non la fine.
 *  Fase A: 3 stelle per 45 s.  Fase B: 5 stelle per 45 s.  Fase C: perdita di vista (giocatore spostato dietro i palazzi, 2 stelle).
 * Misure (prima/dopo): distanza media della volante più vicina, volanti a meno di 15 m (media e massimo), tempo del primo contatto,
 * schianti delle volanti contro muri (calo di velocità > 4 m/s in un passo lontano da altri veicoli), posto di blocco davanti a 3 stelle,
 * PIT riusciti (scatto di rotazione dell'auto del giocatore con una volante attaccata), ricerca dopo la perdita di vista, ms di sim.
 * Uso: node tests/ciro-polizia.cjs [src|index|percorso.html]. Sul file di prima stampa i numeri e i controlli nuovi falliscono. */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0,seed:3131});await k.start('story');
 // prova = una fuga da capo: niente volanti, auto nuova all'inizio del percorso (due percorsi alternati), seme del caso fissato
 const SETUP=i=>{const P=ND.P,G=ND.G,W=ND.W;ND.MTO.wet=0;ND.setStars(0);for(const C of ND.COPS.slice())ND.delVeh(C.v);ND.COPS.length=0;for(const c of (ND.CH||[]))if(c.role==='cop'){c.on=0;c.state='off'}
  const R=[[352,-322,-560,180],[-560,180,352,-322],[1018,-629,352,-322],[-2,-332,1018,-629]][i%4];const A=ND.nearNode(R[0],R[1]),B=ND.nearNode(R[2],R[3]);let path=ND.astar(A,B);if(path.length<10)return{err:'percorso corto '+path.length};
  if(P.veh){const u=P.veh;ND.exitVeh(true);ND.delVeh(u)}const n0=path[0],n1=path[1];const v=ND.addVeh('sedan',n0.x,n0.z,Math.atan2(n1.x-n0.x,n1.z-n0.z),'free');ND.enterVeh(v);v.vx=Math.sin(v.h)*12;v.vz=Math.cos(v.h)*12;
  window.__T={path:path.map(n=>({x:n.x,z:n.z})),pi:1,stuck:0,rev:0,m:window.__T?window.__T.m:{}};return{nodi:path.length,da:[Math.round(n0.x),Math.round(n0.z)]}};
 await k.eval(src=>{window.__setupF=(0,eval)('('+src+')')},SETUP.toString());
 /* seme del caso rimesso DENTRO la stessa chiamata della fuga: tra una chiamata e l'altra il ciclo del gioco (orologio fermo) gira comunque e consuma numeri del caso in quantità che dipende dal tempo reale */
 const setup=async(i)=>k.eval(i=>{window.__kitSeed(3131+i);return window.__setupF(i)},i);
 if(process.env.ND_CB)await k.eval(o=>{if(ND.CB)Object.assign(ND.CB,o)},JSON.parse(process.env.ND_CB));
 const s0=await setup(0);if(!k.check('percorso di fuga',s0&&!s0.err,JSON.stringify(s0))){await k.close();return}
 // un passo: pilota automatico + sim + misure. ph = nome della fase
 const RUN=([ph,n,stars])=>{const P=ND.P,G=ND.G,W=ND.W,IN=ND.IN,T=window.__T,D=1/60;window.__offscreen=1;
  const M=T.m[ph]||(T.m[ph]={f:0,dsum:0,dn:0,c15:0,c15max:0,first:-1,crash:0,pit:0,rb:0,rbAhead:0,simMs:0,maxCops:0});const hyp=Math.hypot;
  if(stars!=null&&W.stars!==stars)ND.setStars(stars);
  const pv=new Map();for(const C of ND.COPS)pv.set(C.v,[C.v.vx,C.v.vz]);
  for(let i=0;i<n;i++){const v=P.veh;if(!v)break;
   // pilota automatico
   const p=T.path;while(T.pi<p.length-1&&hyp(p[T.pi].x-v.x,p[T.pi].z-v.z)<12)T.pi++;if(T.pi>=p.length-1){p.reverse();T.pi=1}
   const a=p[T.pi],b=p[Math.min(p.length-1,T.pi+1)],da=Math.atan2(a.x-v.x,a.z-v.z),diff=Math.atan2(Math.sin(da-v.h),Math.cos(da-v.h));
   const tn=Math.abs(Math.atan2(Math.sin(Math.atan2(b.x-a.x,b.z-a.z)-da),Math.cos(Math.atan2(b.x-a.x,b.z-a.z)-da))),dA=hyp(a.x-v.x,a.z-v.z),sp=hyp(v.vx,v.vz),fw=v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h);
   let tgt=26;if(tn>.5&&dA<35)tgt=Math.min(tgt,tn>1.1?11:16);if(Math.abs(diff)>.6)tgt=Math.min(tgt,10);
   let jy=fw<tgt?1:fw>tgt+3?-1:.2,jx=Math.max(-1,Math.min(1,-diff*2.2));
   if(T.rev>0){T.rev-=D;jy=-1;jx=-jx}else if(fw<1.2){T.stuck+=D;if(T.stuck>1.5){T.stuck=0;T.rev=1}}else T.stuck=0;
   IN.jy=jy;IN.jx=jx;IN.aux=0;
   G.hp=100;G.armor=100;W.bust=0;v.hp=v.V.hp;
   const w0=v.w,t0=performance.now();ND.sim(D);const tt=performance.now()-t0;M.simMs+=tt;M.simMax=Math.max(M.simMax||0,tt);if(tt>4)M.o4=(M.o4||0)+1;if(v.flat&&!T.flat){T.flat=1;M.flat=(M.flat||0)+1}if(ND.RB&&ND.RB.sp&&!T.sp){T.sp=1;M.spike=(M.spike||0)+1}if(ND.RB&&!ND.RB.sp)T.sp=0;M.f++;M.vs=(M.vs||0)+Math.hypot(v.vx,v.vz);
   // misure
   let dmin=1e9,c15=0,att=0;const cops=ND.COPS.filter(C=>!C.v.dead&&!C.leave);M.maxCops=Math.max(M.maxCops,cops.length);
   M.copF=(M.copF||0)+cops.filter(C=>C.mode!=='block').length;for(const C of cops){const u=C.v,d=hyp(u.x-v.x,u.z-v.z);if(C.mode!=='block'){dmin=Math.min(dmin,d);if(d<15)c15++}if(d<4.3)att=1;
    const o=pv.get(u);if(o){const dv=hyp(u.vx-o[0],u.vz-o[1]);if(dv>4&&!ND.VEH.some(q=>q!==u&&hyp(q.x-u.x,q.z-u.z)<6.5)){M.crash++}}pv.set(u,[u.vx,u.vz])}
   if(dmin<1e9){M.dsum+=dmin;M.dn++}M.c15+=c15;M.c15max=Math.max(M.c15max,c15);if(att&&M.first<0)M.first=+((M.f-(M.f0||0))*D).toFixed(2);
   if(att&&Math.abs(v.w-w0)>1.4&&!(T.pitT>0)){M.pit++;T.pitT=1}T.pitT=(T.pitT||0)-D;
   if(W.pits!=null)M.pitN=W.pits;
   for(const C of ND.COPS)if(C.mode==='block'&&!C.rbSeen){C.rbSeen=1;M.rb++;const f=(C.v.x-v.x)*v.vx+(C.v.z-v.z)*v.vz;if(f>0)M.rbAhead++}
  }
  return M};
 await k.eval(src=>{window.__runF=(0,eval)('('+src+')')},RUN.toString());
 const run=async(ph,sec,stars)=>k.eval(a=>window.__runF(a),[ph,Math.round(sec*60),stars]);
 const NP=+(process.env.ND_PROVE||6);/* fughe per fase (seme 3131+i): una sola fuga varia troppo per dire qualcosa */
 const fase=async(ph,st)=>{let M;const first=[];for(let i=0;i<NP;i++){M=await k.eval(([i,ph,st])=>{window.__kitSeed(3131+i);const e=window.__setupF(i);if(e&&e.err)return null;const M0=window.__T.m[ph];if(M0){M0.f0=M0.f;M0.first=-1}return window.__runF([ph,2400,st])},[i,ph,st]);if(!M)break;first.push(M.first<0?40:M.first)}if(M){M.first=+(first.reduce((a,b)=>a+b,0)/first.length).toFixed(1);M.firstAll=first}return M};
 const RA=await k.step('fase A, 3 stelle',()=>fase('A',3));
 const RB=await k.step('fase B, 5 stelle',()=>fase('B',5));
 const out=M=>M&&{primi:M.firstAll,distMedia:+(M.dsum/Math.max(1,M.dn)).toFixed(1),entro15media:+(M.c15/Math.max(1,M.f)).toFixed(2),entro15max:M.c15max,primoContatto:M.first,schianti:M.crash,schiantiMinVolante:+(M.crash/Math.max(1,(M.copF||0)/3600)).toFixed(2),pit:M.pit,pitGioco:M.pitN,blocchi:M.rb,blocchiDavanti:M.rbAhead,volantiMax:M.maxCops,simMs:+(M.simMs/Math.max(1,M.f)).toFixed(3),simMaxMs:+(M.simMax||0).toFixed(2),passiOltre4ms:M.o4||0,gommeBucate:M.flat||0,chiodi:M.spike||0,velGiocatore:+((M.vs||0)/Math.max(1,M.f)).toFixed(1)};
 console.log('A (3 stelle):',JSON.stringify(out(RA)));console.log('B (5 stelle):',JSON.stringify(out(RB)));
 // Fase P: PIT preparato. Fuga 0 da capo, una volante messa di fianco un po' dietro (ruolo 'flank', ruoli fermati), niente altre volanti: deve riuscire il PIT
 const RP=await k.step('fase P, PIT preparato',()=>k.eval(()=>{window.__kitSeed(3131);window.__setupF(0);const P=ND.P,G=ND.G,W=ND.W,IN=ND.IN,T=window.__T,D=1/60,hyp=Math.hypot;window.__offscreen=1;if(!ND.CB)return{pits:0,nota:'IA vecchia'};
  const v=P.veh;for(let i=0;i<90;i++){IN.jy=1;IN.jx=0;ND.sim(D)}ND.setStars(3);W.spawnT=1e9;ND.CB.roleT=1e9;ND.RB.t=1e9;const p0=W.pits||0;
  const s=1,hx=Math.sin(v.h),hz=Math.cos(v.h),u=ND.addVeh('pol',v.x-hx*5+hz*3.4*s,v.z-hz*5-hx*3.4*s,v.h,'cop',0x1f4f9c);if(!u)return{err:'niente volante'};u.drv='cop';u.vx=v.vx;u.vz=v.vz;
  const C2={v:u,offs:[],mode:'chase',role:'flank',side:s,path:[],pathT:0,stunT:0,shootT:99,stuck:0,rev:0};ND.COPS.push(C2);let t=0,minD=99;
  for(let i=0;i<60*8&&(W.pits||0)===p0;i++){const p=T.path;while(T.pi<p.length-1&&hyp(p[T.pi].x-v.x,p[T.pi].z-v.z)<12)T.pi++;const a=p[T.pi],da=Math.atan2(a.x-v.x,a.z-v.z),diff=Math.atan2(Math.sin(da-v.h),Math.cos(da-v.h)),fw=v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h);
   IN.jy=fw<20?1:.2;IN.jx=Math.max(-1,Math.min(1,-diff*2.2));G.hp=100;W.bust=0;W.spawnT=1e9;ND.sim(D);t=i;minD=Math.min(minD,hyp(u.x-v.x,u.z-v.z))}
  return{pits:(W.pits||0)-p0,tempo:+(t/60).toFixed(1),distMin:+minD.toFixed(1),giro:v.pitT!=null}}));
 console.log('P (PIT):',JSON.stringify(RP));
 // Fase C: perdita di vista. Giocatore a piedi? No: in auto, spostato in un punto fuori vista a ~150 m, ferma.
 const RC=await k.step('fase C, ricerca',async()=>k.eval(()=>{window.__kitSeed(4141);const P=ND.P,W=ND.W,G=ND.G,hyp=Math.hypot,D=1/60;window.__offscreen=1;ND.setStars(0);for(const C of ND.COPS.slice())ND.delVeh(C.v);ND.COPS.length=0;for(const c of (ND.CH||[]))if(c.role==='cop'){c.on=0;c.state='off'}
  if(!P.veh){const u=ND.addVeh('sedan',P.x+3,P.z,0,'free');ND.enterVeh(u)}W.spawnT=0;if(ND.CB)ND.CB.roleT=0;const v=P.veh;ND.IN.jx=0;ND.IN.jy=0;v.vx=v.vz=0;ND.sim(D);ND.setStars(2);let w=0;for(let i=0;i<60*30;i++){G.hp=100;W.bust=0;ND.sim(D);if(W.unseen===0&&ND.COPS.some(C=>hyp(C.v.x-v.x,C.v.z-v.z)<60)&&++w>60)break}/* arrivano le volanti e lo vedono (giocatore fermo) */
  const cops0=ND.COPS.filter(C=>!C.leave&&!C.v.dead).length;const lx=v.x,lz=v.z;
  const sees=(x,z)=>ND.COPS.map(C=>C.v).concat((ND.CH||[]).filter(c=>c.role==='cop'&&c.on&&c.state!=='incar'&&c.state!=='off')).some(u=>{const d=hyp(u.x-x,u.z-z);if(d>120)return false;const n=Math.ceil(d/3.5);for(let s=1;s<n;s++)if(ND.solidAt(u.x+(x-u.x)*s/n,u.z+(z-u.z)*s/n))return false;return true});
  let spot=null;for(let r=170;r<280&&!spot;r+=15)for(let a=0;a<6.28&&!spot;a+=.3){const x=lx+Math.sin(a)*r,z=lz+Math.cos(a)*r;if(ND.onLand(x,z)&&!ND.solidAt(x,z)&&!ND.solidAt(x+3,z)&&!ND.solidAt(x-3,z)&&!ND.solidAt(x,z+3)&&!ND.solidAt(x,z-3)&&!sees(x,z))spot={x,z}}
  if(!spot)return{err:'nessun nascondiglio'};
  W.lx=lx;W.lz=lz;v.x=spot.x;v.z=spot.z;v.vx=v.vz=0;ND.IN.jx=0;ND.IN.jy=0;let msg='';const nt=document.getElementById('notify');
  const tr=[],mn=new Map();const dTo=()=>{const L=ND.COPS.filter(C=>!C.leave&&!C.v.dead);return L.length?L.reduce((s,C)=>s+hyp(C.v.x-W.lx,C.v.z-W.lz),0)/L.length:-1};
  const d0=dTo();let flash=0,modes={},starsAt5=-1,radio=0,tx=nt.textContent;
  for(let i=0;i<60*10;i++){G.hp=100;W.bust=0;ND.sim(D);if(W.flash)flash++;for(const C of ND.COPS)if(C.mode)modes[C.mode]=1;if(i===300)starsAt5=W.stars;if(nt.textContent!==tx){tx=nt.textContent;if(/^radio/i.test(tx)){radio++;msg=tx}}
   for(const C of ND.COPS)if(!C.leave&&!C.v.dead){const d=hyp(C.v.x-W.lx,C.v.z-W.lz);mn.set(C,Math.min(mn.get(C)??1e9,d))}if(i%60===0)tr.push(ND.COPS.filter(C=>!C.leave&&!C.v.dead).map(C=>Math.round(hyp(C.v.x-W.lx,C.v.z-W.lz))+(C.mode==='search'?'s':'c')+Math.round(hyp(C.v.vx,C.v.vz))).join('/'));if(ND.W.stars===0)break}
  return{minimi:[...mn.values()].map(Math.round),raggio:45+18*2,traccia:tr.join(' '),piedi:(ND.CH||[]).filter(c=>c.role==='cop'&&c.on&&c.state!=='incar').length,volanti:cops0,distInizio:Math.round(d0),dist10s:Math.round(dTo()),flash:+(flash/60).toFixed(1),modi:Object.keys(modes),stelleA5s:starsAt5,stelleFine:W.stars,radio,ultimaRadio:msg,cerchio:W.flash?1:0}}));
 console.log('C (ricerca):',JSON.stringify(RC));
 const A=out(RA)||{},B=out(RB)||{};
 k.check('3 stelle: volante più vicina in media entro 60 m (prima 80-140)',A.distMedia<=60,A.distMedia);
 k.check('3 stelle: primo contatto in media entro 18 s (prima 20-23)',A.primoContatto<=18,A.primoContatto);
 k.check('3 stelle: non si ammucchiano (in media meno di 2,2 volanti entro 15 m)',A.entro15media<2.2,A.entro15media);
 k.check('3 stelle: posto di blocco davanti al giocatore',A.blocchiDavanti>=1,A.blocchi+' blocchi, '+A.blocchiDavanti+' davanti');
 k.check('5 stelle: volante più vicina in media entro 70 m (guardia, prima 60-110)',B.distMedia<=70,B.distMedia);
 k.check('5 stelle: strisce chiodate stese davanti',B.chiodi>=1,B.chiodi+' volte, gomme bucate '+B.gommeBucate);
 k.check('PIT preparato: la volante di fianco fa girare il giocatore',RP&&RP.pits>=1,RP&&JSON.stringify(RP));
 k.check('schianti contro i muri (5 stelle): meno di 3 al minuto per volante',B.schiantiMinVolante<3,B.schiantiMinVolante+' al minuto per volante');
 k.check('ricerca: volanti in modo ricerca e cerchio sul radar',RC&&!RC.err&&RC.modi.includes('search')&&RC.flash>3,RC&&JSON.stringify(RC.modi)+' cerchio '+RC.flash+' s');
 k.check('ricerca: le stelle restano almeno 5 s dopo la perdita di vista',RC&&RC.stelleA5s>0,RC&&RC.stelleA5s);
 k.check('ricerca: ogni volante passa nel cerchio di ricerca (raggio 81 m attorno all\'ultima posizione) entro 10 s',RC&&RC.minimi&&RC.minimi.length>0&&RC.minimi.every(d=>d<=RC.raggio),RC&&('distanze minime '+JSON.stringify(RC.minimi)+', all\'inizio '+RC.distInizio+' m in media'));
 k.check('radio della polizia almeno una volta',RC&&RC.radio>=1||A.blocchi>0,RC&&RC.ultimaRadio);
 k.check('costo sim con 5 stelle sotto 6 ms (browser di prova)',B.simMs<6,B.simMs);
 await k.close()})().catch(e=>{console.error(e);process.exitCode=1});

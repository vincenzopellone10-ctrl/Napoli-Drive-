/* Prototipo stradale di Fuorigrotta (Salvatore, Fase B, 17/12/2026). Seme fisso, WebGL (SwiftShader).
 * Si confronta lo stesso file con il prototipo spento (window.__ndNoProto=1) e acceso:
 *  1. STABILITA' di srnd: lo stato finale del generatore (variabile globale `seed`) e l'impronta di OB, LAMPS, TREES, PARKED sono IDENTICHI (fuori dalla zona e dentro: il prototipo non ne aggiunge nessuno);
 *  2. il grafo non cambia (nodi, archi) e il percorso tra due punti del quartiere resta valido;
 *  3. la mezzeria delle strade della zona resta a quota 0 (niente marciapiede in carreggiata), i marciapiedi hanno quota 0,15, la Via Diocleziano ha il marciapiede, gli angoli sono smussati (il punto nell'angolo vecchio ora e' strada);
 *  4. costo: triangoli e chiamate di disegno in 2 inquadrature, su Alta e Media (soglie: +4 chiamate, +3% triangoli rispetto a prototipo spento);
 *  5. nessun errore a schermo.
 * Uso: node tests/salvatore-strade-fuorigrotta.cjs [index]  (solo `src`: usa variabili globali del gioco; `index` salta 1 e 3) */
'use strict';
const kit=require(process.env.ND_KIT||'./kit.cjs');
const OFF=()=>{window.__ndNoProto=1};
const hashOf=()=>{let h=0;const mix=v=>{h=(Math.imul(h,31)+Math.round(v*100))|0};const{OB,LAMPS,TREES,VEH}=ND;for(const o of OB){mix(o.cx);mix(o.cz);mix(o.hx);mix(o.hz);mix(o.h)}for(const l of LAMPS){mix(l.x);mix(l.z)}for(const t of TREES){mix(t.x);mix(t.z)}
 const pk=VEH.filter(v=>v.state==='parked');for(const v of pk){mix(v.x);mix(v.z)}let mk=0,mesh=0,inst=0;ND.scene.traverse(o=>{if(o.isInstancedMesh)inst+=o.userData.N||o.count;else if(o.isMesh&&o.geometry&&o.geometry.attributes.position){const t=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;mesh+=t;if(o.material&&o.material.alphaTest===.45&&!o.material.transparent)mk+=t}});
 return{h,OB:OB.length,LAMPS:LAMPS.length,TREES:TREES.length,PARKED:ND.PARKED_N(),parked:pk.length,LOOPS:ND.LOOPS.length,NODES:ND.NODES.length,mark:mk,mesh,inst}};
(async()=>{
 const a=process.argv[2],file=a==='index'?'index':'src';let on=null,off=null;
 for(const[nm,init]of[['spento',OFF],['acceso',null]]){const k=await kit.open({file,q:2,seed:1,gl:true,log:false,init:init||undefined});await k.start('story');await k.sim(.2);
  const H=await k.page.evaluate(`(${hashOf.toString()})()`);
  const G=await k.eval(()=>({E:ND.NODES.reduce((s,n)=>s+n.nb.length,0),ok:ND.astar(ND.nearNode(-2232,-172),ND.nearNode(-1776,284)).length}));
  H.edges=G.E;H.path=G.ok;if(nm==='spento')off=H;else on=H;await k.close()}
 const c=[];const t=(n,ok,x)=>{c.push(ok);console.log((ok?'OK   ':'FAIL ')+n+(x?' — '+x:''))};
 if(file==='src'){
  t('OB, LAMPS, TREES, PARKED: impronta identica',on.h===off.h&&on.OB===off.OB&&on.LAMPS===off.LAMPS&&on.TREES===off.TREES&&on.PARKED===off.PARKED,JSON.stringify([off.OB,off.LAMPS,off.TREES,off.PARKED])+' hash '+off.h+'/'+on.h);
  t('grafo: nodi, archi e percorso uguali',on.NODES===off.NODES&&on.edges===off.edges&&on.path>0&&off.path>0,on.NODES+' nodi, '+on.edges+' lati, percorso '+on.path+' nodi');
  t('il prototipo aggiunge geometria (strisce, marciapiedi, cordoli, tombini)',on.mesh>off.mesh&&on.inst>off.inst&&on.LOOPS>off.LOOPS,'triangoli strisce +'+(on.mark-off.mark)+', triangoli di tutte le mesh +'+(on.mesh-off.mesh)+', istanze +'+(on.inst-off.inst)+' (tombini), anelli pedonali +'+(on.LOOPS-off.LOOPS));
  const k=await kit.open({file,q:2,seed:1,gl:true,log:false});await k.start('story');await k.sim(.2);
  const g=await k.page.evaluate(()=>{const{DISTRICTS,ARTS,groundY}=ND;const D=DISTRICTS.find(d=>d.id==='fuori'),F=D.F,X=D.xl,Z=D.zl,o={bad:[],n:0};
   // 1) mezzeria e corsie delle strade della zona a quota 0
   for(let i=3;i<=9;i++)for(let j=3;j<=9;j++){const n=D.N[i][j];if(!n||(i>=6&&i<=9&&j>=7&&j<=9))continue;/*lo stadio ha la sua piattaforma*/for(const[di,dj]of[[1,0],[0,1]]){const m=D.N[i+di]&&D.N[i+di][j+dj];if(!m)continue;const L=Math.hypot(m.x-n.x,m.z-n.z);for(let s=0;s<=L;s+=3){const x=n.x+(m.x-n.x)*s/L,z=n.z+(m.z-n.z)*s/L;o.n++;if(Math.abs(groundY(x,z))>.01)o.bad.push([Math.round(x),Math.round(z),groundY(x,z)])}}}
   // 2) angolo: cella (5,5) tra X[5]+12,Z[5]+13,5: punto a 1 m dall'angolo lungo la diagonale = strada, a 6 m = marciapiede
   const cx0=X[5]+D.wx[5]/2,cz0=Z[5]+D.wz[5]/2,p1=F.w(cx0+1,cz0+1),p6=F.w(cx0+6,cz0+6),pe=F.w(cx0+20,cz0+1);
   o.corner1=groundY(p1[0],p1[1]);o.corner6=groundY(p6[0],p6[1]);o.edge=groundY(pe[0],pe[1]);
   // 3) Via Diocleziano
   const A=ARTS.find(q=>q.name==='Via Diocleziano'),a=A.pts[0],b=A.pts[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,hw=A.w/2,at=(s,off)=>[a[0]+ux*s-uz*off,a[1]+uz*s+ux*off];
   const w1=at(100,hw+1.3),w2=at(100,-hw-1.3),c0=at(100,0),far=at(300,hw+1.3);o.dioc=[groundY(...w1),groundY(...w2),groundY(...c0),groundY(...far)];return o});
  t('mezzeria delle strade della zona a quota 0 ('+g.n+' punti)',g.bad.length===0,g.bad.slice(0,3).join(' | '));
  t('angolo smussato: a 1 m dal vecchio angolo e\' carreggiata (0), a 6 m e\' marciapiede (0,15), sul bordo dritto marciapiede',g.corner1<.01&&Math.abs(g.corner6-.15)<.01&&Math.abs(g.edge-.15)<.01,g.corner1+' / '+g.corner6+' / '+g.edge);
  t('Via Diocleziano: marciapiedi 0,15 su due lati, carreggiata 0, oltre la fine del tratto 0',Math.abs(g.dioc[0]-.15)<.01&&Math.abs(g.dioc[1]-.15)<.01&&Math.abs(g.dioc[2])<.01&&Math.abs(g.dioc[3])<.01,JSON.stringify(g.dioc));
  await k.close()}
 // costo
 const cost={};
 for(const q of[2,1])for(const[nm,init]of[['spento',OFF],['acceso',null]]){const k=await kit.open({file,q,seed:1,gl:true,log:false,init:init||undefined});await k.start('story');await k.sim(.2);
  for(const[pn,x,z,yaw]of[['incrocio',-2080,-20,0],['stadio',-2004,208,3.14]]){await k.go({x,z});const m=await k.eval(([yaw,x,z])=>{for(const v of ND.VEH.slice())if(v!==ND.P.veh&&Math.hypot(v.x-x,v.z-z)<400)ND.delVeh(v);for(const c of ND.CH)if(c!==ND.P.ch&&!c.ride&&Math.hypot(c.x-x,c.z-z)<400){c.x+=900;c.z+=900}ND.G.paused=true;ND.P.ch.h=yaw;ND.CAM.yaw=yaw;ND.CAM.init=0;ND.G.gh=Math.floor(ND.G.gh/24)*24+11;ND.G.tod=11;ND.applyLight(11);for(let i=0;i<14;i++)ND.render(1/60);let calls=0,tris=0,texMB=0;for(let i=0;i<2;i++){ND.drawFrame(1/60);const s=ND.stats();calls=Math.max(calls,s.calls);tris=Math.max(tris,s.tris);texMB=s.texMB}return{calls,tris,texMB}},[yaw,x,z]);cost[q+nm+pn]=m}
  const e=await k.uiErrors();t('nessun errore a schermo (q'+q+' '+nm+')',e.length===0&&k.errors().length===0,e.concat(k.errors()).join(' ').slice(0,150));await k.close()}
 for(const q of[2,1])for(const pn of['incrocio','stadio']){const o=cost[q+'spento'+pn],n=cost[q+'acceso'+pn];t('costo q'+q+' '+pn+': chiamate '+o.calls+' -> '+n.calls+', triangoli '+o.tris+' -> '+n.tris+', texture '+o.texMB+' -> '+n.texMB+' MB',n.calls<=o.calls+4&&n.tris<=o.tris*1.03&&n.texMB<=o.texMB+.01)}
 console.log('---\nRiepilogo: '+c.length+' controlli, '+c.filter(x=>!x).length+' falliti');process.exit(c.every(x=>x)?0:1)})();

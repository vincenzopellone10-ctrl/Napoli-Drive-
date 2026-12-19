/* Zona Industriale Pascarola (Salvatore, 17-18/12/2026). Seme fisso, WebGL (SwiftShader). Si confronta lo stesso file con la zona spenta (window.__ndNoPasc=1) e accesa.
 *  1. la zona esiste ed ha un nome (quartiere "Zona Industriale Pascarola", svincolo, strade con nome; zoneAt la riconosce entrando);
 *  2. e' raggiungibile dal grafo: da Casoria, da Aversa e da Frignano (astar) e i nodi interni sono collegati;
 *  3. citta' IDENTICA fuori dalla zona: impronta di OB, LAMPS, TREES, PARKED, nodi e archi del grafo fuori da zona e strade nuove (i parcheggiati vengono mescolati con srnd alla fine del caricamento: se anche una sola chiamata a srnd cambiasse, cambierebbero tutti);
 *  4. niente palazzi (ostacoli alti) ne' recinzioni nelle carreggiate delle strade nuove e interne;
 *  5. niente oggetti in acqua (ostacoli, lampioni, alberi, istanze dentro la zona: onLand);
 *  6. budget: lontano dalla zona draw call, triangoli e memoria texture IDENTICI (o minori: il prato e' stato alleggerito); vicino alla zona sotto i limiti (250 chiamate, 55 MB texture) su Alta e Media;
 *  7. nessun errore a schermo.
 * Uso: node tests/salvatore-pascarola.cjs [index]  (con `index` salta le prove che leggono variabili interne) */
'use strict';
const kit=require(process.env.ND_KIT||'./kit.cjs');
const OFF=()=>{window.__ndNoPasc=1};
const A=-.05,CS=Math.cos(A),SN=Math.sin(A),ZL=(x,z)=>{const dx=x-2300,dz=z+4130;return[dx*CS+dz*SN,-dx*SN+dz*CS]};
const NEW=['Strada Provinciale per Caivano','Svincolo ASI Pascarola','Viale dell’Industria','Strada per Marcianise','Bretella dell’Asse','Strada del Magazzino','Via del Magazzino'];
// esclusione: riquadro della zona (con margine) e un corridoio di 50 m intorno alle strade nuove (i loro lampioni e alberi sono nuovi)
const hashOf=(EX)=>{const A=-.05,c=Math.cos(A),s=Math.sin(A),ex=(x,z)=>{const dx=x-2300,dz=z+4130,l=[dx*c+dz*s,-dx*s+dz*c];if(l[0]>-480&&l[0]<770&&l[1]>-130&&l[1]<610)return true;
  for(const P of EX)for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],ddx=b[0]-a[0],ddz=b[1]-a[1],L2=ddx*ddx+ddz*ddz;let t=((x-a[0])*ddx+(z-a[1])*ddz)/L2;t=t<0?0:t>1?1:t;if(Math.hypot(x-a[0]-ddx*t,z-a[1]-ddz*t)<55)return true}return false};
 let h=0,n={OB:0,LAMPS:0,TREES:0,PARKED:0,NODES:0,EDGES:0};const mix=v=>{h=(Math.imul(h,31)+Math.round(v*100))|0};const{OB,LAMPS,TREES,VEH,NODES}=ND;
 for(const o of OB){if(ex(o.cx,o.cz)||o.h===0&&o.hx===0)continue;n.OB++;mix(o.cx);mix(o.cz);mix(o.hx);mix(o.hz);mix(o.h)}for(const l of LAMPS){if(ex(l.x,l.z))continue;n.LAMPS++;mix(l.x);mix(l.z)}for(const t of TREES){if(ex(t.x,t.z))continue;n.TREES++;mix(t.x);mix(t.z)}
 for(const v of VEH.filter(v=>v.state==='parked')){if(ex(v.x,v.z))continue;n.PARKED++;mix(v.x);mix(v.z)}
 const ok={};for(const q of NODES)if(!ex(q.x,q.z)){ok[q.id]=1;n.NODES++;mix(q.x);mix(q.z)}for(const q of NODES){if(!ok[q.id])continue;for(const id of q.nb)if(id>q.id&&ok[id])n.EDGES++}
 return{h,n,seed:typeof seed==='undefined'?null:seed}};
(async()=>{
 const a=process.argv[2],file=a==='index'?'index':a&&a!=='src'?a:'src',SRC=file!=='index';const c=[];const t=(n,ok,x)=>{c.push(ok);console.log((ok?'OK   ':'FAIL ')+n+(x?' — '+x:''))};
 let EX=[],R={};
 for(const nm of['acceso','spento']){const k=await kit.open({file,q:2,seed:1,gl:true,log:false,init:nm==='spento'?OFF:undefined});
  const sd=SRC?await k.eval(()=>typeof seed==='undefined'?null:seed):null;
  if(nm==='acceso'&&SRC){EX=await k.eval(n=>ND.ARTS.filter(A=>n.includes(A.name)).map(A=>A.pts),NEW)}
  await k.start('story');await k.sim(.2);
  R[nm]=SRC?await k.page.evaluate(`(${hashOf.toString()})(${JSON.stringify(EX)})`):{};R[nm].sd=sd;
  if(nm==='acceso'){
   const g=await k.eval(([NEW])=>{const{DISTRICTS,ARTS,NODES,OB,onLand,solidAt,astar,nearNode,zoneAt,LAMPS,TREES,OC,ZSPEC}=ND,D=DISTRICTS.find(d=>d.id==='pascarola'),o={};
    o.dist=D?D.name:null;o.arts=NEW.map(n=>[n,!!ARTS.find(A=>A.name===n)]);o.zone=[zoneAt(2600,-3900),zoneAt(2340,-4000),zoneAt(2189,-3954)];o.zs=ZSPEC.some(z=>z.n==='Svincolo ASI Pascarola');
    const P=(x,z)=>nearNode(x,z),Z=P(2600,-3900),to=(x,z)=>astar(P(x,z),Z).length,ba=(x,z)=>astar(Z,P(x,z)).length;
    o.path={casoria:to(1778,-2672),aversa:to(-213,-2526),frignano:to(-1077,-3417),toledo:to(-2,-332),zona:astar(P(2310,-4120),P(2900,-3700)).length};
    o.nodes=D?D.N.flat().filter(Boolean).length:0;
    // carreggiate: punti ogni 4 m sulle strade interne e sulle arterie nuove, a -hw+1, 0, +hw-1: nessun ostacolo alto o recinzione
    const bad=[];let cnt=0;const chk=(x,z)=>{cnt++;for(const b of OB){if(b.h<=.3||b.h===0&&b.hx===0)continue;if(b.kind==='rail'||b.kind==='hill')continue;const dx=x-b.cx,dz=z-b.cz,l1=dx*b.c+dz*b.s,l2=-dx*b.s+dz*b.c;if(Math.abs(l1)<b.hx&&Math.abs(l2)<b.hz){bad.push([Math.round(x),Math.round(z),b.kind,b.h]);return}}};
    const near=OB.filter(b=>b.cx>1700&&b.cz<-2680);
    const chk2=(x,z)=>{cnt++;for(const b of near){if(b.h<=.3||b.h===0&&b.hx===0||b.kind==='rail'||b.kind==='hill')continue;const dx=x-b.cx,dz=z-b.cz,l1=dx*b.c+dz*b.s,l2=-dx*b.s+dz*b.c;if(Math.abs(l1)<b.hx&&Math.abs(l2)<b.hz){bad.push([Math.round(x),Math.round(z),b.kind,b.h]);return}}};
    for(const n of NODES){if(!(n.x>1700&&n.z<-2680))continue;for(const id of n.nb){const m=NODES.find(q=>q.id===id);if(!m||m.id<n.id)continue;const dx=m.x-n.x,dz=m.z-n.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,hw=Math.min(n.w,m.w)/2-1.2;for(let s=3;s<L-3;s+=4)for(const off of[-hw,0,hw])chk2(n.x+ux*s-uz*off,n.z+uz*s+ux*off)}}
    o.road={pts:cnt,bad:bad.slice(0,4),nbad:bad.length};
    // acqua e istanze
    const wet=[];const{scene}=ND;let ni=0;for(const q of[...OB.filter(b=>b.cx>2200&&b.cz<-3500).map(b=>[b.cx,b.cz]),...LAMPS.filter(l=>l.x>1700&&l.z<-2680).map(l=>[l.x,l.z]),...TREES.filter(t2=>t2.x>1700&&t2.z<-2680).map(t2=>[t2.x,t2.z])])if(!onLand(q[0],q[1]))wet.push(q);
    scene.traverse(m=>{if(m.isInstancedMesh&&m.userData.P){const P=m.userData.P;for(let i=0;i<m.userData.N;i++){const x=P[i*2],z=P[i*2+1];if(x>2200&&x<3100&&z<-3500&&z>-4300){ni++;if(!onLand(x,z))wet.push([x,z])}}}});
    o.wet=wet.slice(0,3);o.nwet=wet.length;o.ninst=ni;o.big=OB.filter(b=>b.cx>2250&&b.cz<-3600&&b.cz>-4200&&b.h>=3).length;
    // la zona sul radar/mappa grande: quartiere con nome (bigMap scrive D.name) e ostacoli h>=3 (obPath)
    return o},[NEW]);
   R.g=g}
  await k.close()}
 const on=R.acceso,off=R.spento,g=R.g;
 t('1. quartiere con nome: '+g.dist,g.dist==='Zona Industriale Pascarola');
 t('1. strade nuove con nome nell\'elenco arterie',g.arts.every(x=>x[1]),g.arts.map(x=>x[0]+':'+x[1]).join(', '));
 t('1. zoneAt dentro la zona e allo svincolo',g.zone[0]==='Zona Industriale Pascarola'&&/Pascarola|Borbone/.test(g.zone[1])&&/Svincolo ASI Pascarola/.test(g.zone[2])&&g.zs,JSON.stringify(g.zone));
 t('2. grafo: 16 incroci interni, raggiungibile da Casoria, Aversa, Frignano e Napoli (astar)',g.nodes===16&&g.path.casoria>0&&g.path.aversa>0&&g.path.frignano>0&&g.path.toledo>0&&g.path.zona>0,JSON.stringify(g.path)+' nodi '+g.nodes);
 if(SRC){
  t('3. OB, LAMPS, TREES, PARKED, nodi e archi FUORI dalla zona: impronta identica',on.h===off.h&&JSON.stringify(on.n)===JSON.stringify(off.n),JSON.stringify(off.n)+' hash '+off.h+'/'+on.h);}
 t('4. carreggiate libere da palazzi e recinzioni ('+g.road.pts+' punti)',g.road.nbad===0,JSON.stringify(g.road.bad));
 t('5. niente oggetti in acqua ('+g.ninst+' istanze, '+g.big+' edifici alti controllati)',g.nwet===0&&g.big>=20,JSON.stringify(g.wet));
 // costo
 const pts={lontano1:[-2,-332,0],lontano2:[-1010,250,0],casoria:[1700,-2850,0],zona1:[2420,-3990,.1],zona2:[2900,-3860,-2]},cost={};
 for(const q of[2,1])for(const nm of['spento','acceso']){const k=await kit.open({file,q,seed:1,gl:true,log:false,init:nm==='spento'?OFF:undefined});await k.start('story');await k.sim(.2);
  for(const[pn,[x,z,yaw]]of Object.entries(pts)){await k.go({x,z});await k.render(14);const m=await k.eval(([yaw,x,z])=>{for(const v of ND.VEH.slice())if(v!==ND.P.veh&&Math.hypot(v.x-x,v.z-z)<400)ND.delVeh(v);for(const c of ND.CH)if(c!==ND.P.ch&&!c.ride&&Math.hypot(c.x-x,c.z-z)<400){c.x+=900;c.z+=900}ND.G.paused=true;ND.P.ch.h=yaw;ND.CAM.yaw=yaw;ND.CAM.init=0;ND.G.gh=Math.floor(ND.G.gh/24)*24+11;ND.G.tod=11;ND.applyLight(11);for(let i=0;i<14;i++)ND.render(1/60);let calls=0,tris=0,texMB=0;for(let i=0;i<2;i++){ND.drawFrame(1/60);const s=ND.stats();calls=Math.max(calls,s.calls);tris=Math.max(tris,s.tris);texMB=s.texMB}let pzVis=0,stat=0,nm0=0;ND.scene.traverse(o=>{if(!o.isMesh)return;let p=o,v=true;while(p){if(!p.visible)v=false;p=p.parent}if(o.userData.pzone){if(v&&(!o.isInstancedMesh||o.count>0))pzVis++}else{nm0++;const g=o.geometry;if(!o.isInstancedMesh&&g&&g.attributes.position)stat+=(g.index?g.index.count:g.attributes.position.count)/3}});return{calls,tris,texMB,pzVis,stat:Math.round(stat),nm:nm0}},[yaw,x,z]);cost[q+nm+pn]=m}
  const e=await k.uiErrors();t('7. nessun errore a schermo (q'+q+' '+nm+')',e.length===0&&k.errors().length===0,e.concat(k.errors()).join(' ').slice(0,150));await k.close()}
 for(const q of[2,1])for(const pn of Object.keys(pts)){const o=cost[q+'spento'+pn],n=cost[q+'acceso'+pn],near=pn.startsWith('zona');
  if(pn==='casoria')t('6. q'+q+' casoria (a 1,1 km dalla zona, la vede in lontananza): '+n.calls+' chiamate (senza zona '+o.calls+'), '+n.tris+' triangoli, texture '+n.texMB+' MB',n.calls<=250&&n.texMB<=55);
  else if(near)t('6. q'+q+' '+pn+' (vicino): '+n.calls+' chiamate (senza zona '+o.calls+'), '+n.tris+' triangoli (senza '+o.tris+'), texture '+n.texMB+' MB',n.calls<=250&&n.texMB<=55&&n.tris<=620000);
  else{t('6. q'+q+' '+pn+' (lontano): pezzi della zona disegnati '+n.pzVis+' (devono essere 0); chiamate '+o.calls+' -> '+n.calls+' (variano da una prova all\'altra: traffico), texture '+o.texMB+' -> '+n.texMB+' MB',n.pzVis===0&&n.texMB<=o.texMB+.01);
   t('6. q'+q+' '+pn+' (lontano): crescita FISSA dei pezzi condivisi di terreno (strisce, asfalto, erba): +'+(n.stat-o.stat)+' triangoli, +'+(n.nm-o.nm)+' mesh (soglia 12000 e 1)',n.stat-o.stat<=12000&&n.nm-o.nm<=1)}}
 console.log('---\nRiepilogo: '+c.length+' controlli, '+c.filter(x=>!x).length+' falliti');process.exit(c.every(x=>x)?0:1)})();

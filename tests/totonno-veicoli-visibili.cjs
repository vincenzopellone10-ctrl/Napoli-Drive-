/* Totonno: tutte le carrozzerie visibili (bug del capo, iPhone all'alba 2026-12-02: si vedevano solo le ruote).
 * Per ogni qualità (0,1,2) e ora (giorno 12, alba 6.4, notte 22): un veicolo per tipo davanti alla telecamera, fatto
 * muovere con vstep (rollio e beccheggio della carrozzeria, dove nasceva il NaN), poi si disegnano SOLO le carrozzerie
 * su sfondo trasparente e si contano i pixel non trasparenti nella sagoma di ciascuna. Zero errori di shader (console).
 * Stop in frenata: su Media e Alta il fanale supera la soglia del bloom, su Bassa no.
 * In più: la rete di sicurezza shGuard sostituisce con Lambert un materiale con shader rotto.
 * Strada (Bassa e Media, fase 2 del 06/12): una berlina sola sulla carreggiata di 14 strade principali dritte, a 40-100 m da una telecamera
 * alta 2,6 m; pixel visibili contro il tetto senza polygonOffset (stessa scena). Prima il polygonOffsetFactor dei piani a terra (fino a -6)
 * tirava asfalto, strisce e marciapiedi davanti alla parte bassa dei veicoli: a 80-100 m metà berlina spariva (minimo 39% visibile).
 * Uso: node tests/totonno-veicoli-visibili.cjs [ND_SHOTS=cartella per le foto]. SwiftShader: gli fps non contano. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{let ok=true;
 for(const q of [0,1,2]){
  const k=await kit.open({q,seed:4242,file:process.env.ND_FILE||'src'});
  await k.start('story');await k.sim(1);await k.go('toledo');
  for(const h of [12,6.4,22]){
   const r=await k.eval(([h])=>{const G=ND.G,T=ND.T,VR=ND.VR();G.gh=Math.floor(G.gh/24)*24+Math.floor(h);G.tod=h;ND.applyLight(h);
    ND.render(1/60);const cam=ND.cam,ren=ND.ren,scene=ND.scene;
    const f=new T.Vector3();cam.getWorldDirection(f);f.y=0;f.normalize();const s=new T.Vector3(-f.z,0,f.x);
    // un veicolo per tipo (a quattro ruote e due ruote), in fila davanti alla telecamera, fatto muovere da vstep come nel gioco
    const seen={},L=[];for(const v of ND.VEH)if(!seen[v.t]&&!v.dead&&v!==ND.P.veh){seen[v.t]=1;L.push(v)}
    L.sort((a,b)=>(b.V.two?1:0)-(a.V.two?1:0));// i due ruote (sottili) più vicini
    L.forEach((v,i)=>{const d=14+(i%4)*7,o=((i/4|0)-1.5)*4.2+(i%2?1:-1)*.6;v.x=cam.position.x+f.x*d+s.x*o;v.z=cam.position.z+f.z*d+s.z*o;v.y=ND.groundY(v.x,v.z);v.h=Math.atan2(s.x,s.z);
     delete v.lv;delete v.pv;v.pitch=0;v.lean=0;v.vx=Math.sin(v.h)*3;v.vz=Math.cos(v.h)*3;v.state='free';v.moved=1;v.parked=0;v.ai=null;v.drv=null;
     for(let j=0;j<4;j++)ND.vstep(v,1/30,.5,.2,0)});
    ND.render(1/60);// vehRender + pipeline completa (compila tutto come nel gioco)
    const bad=L.filter(v=>!isFinite(v.pitch)||!isFinite(v.lean)).map(v=>v.t);
    // solo le carrozzerie, sfondo trasparente
    const bodies=new Set();for(const k in VR)if(VR[k]&&VR[k].body)for(const p of['body','l0','far'])if(VR[k][p])bodies.add(VR[k][p]);/*Totonno 0005: la carrozzeria di un tipo col modello 3D è nel livello 0 (vicino), 1 o 2 (lontano)*/
    const W=ren.domElement.width,H=ren.domElement.height,rt=new T.WebGLRenderTarget(W,H);
    const vis=[];scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){vis.push([o,o.visible]);if(!bodies.has(o))o.visible=false}});
    const bg=scene.background,fog=scene.fog,cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha(),lm=cam.layers.mask;scene.background=null;cam.layers.mask=-1;
    // una carrozzeria per volta (un'altra davanti non la può coprire né sostituire)
    const out=[],px=new Uint8Array(W*H*4);ren.setClearColor(0,0);
    for(const v of L){const p=new T.Vector3(v.x,v.y+(v.V.two?.7:.8),v.z).project(cam);if(p.z>1||Math.abs(p.x)>.95||Math.abs(p.y)>.95){out.push({t:v.t,fuori:1});continue}
     {const R=VR[v.t];for(const b of bodies)b.visible=(b===R.body||b===R.l0||b===R.far)&&b.count>0}ren.setRenderTarget(rt);ren.clear();ren.render(scene,cam);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);
     // sagoma: rettangolo a schermo degli 8 spigoli del veicolo (largo V.W, lungo V.L, alto 1,6 m)
     let x0=W,x1=0,y0=H,y1=0;const c=Math.cos(v.h),sn=Math.sin(v.h);for(const a of[-.5,.5])for(const b of[-.5,.5])for(const hh of[0,1.6]){const lx=a*v.V.W,lz=b*v.V.L,q=new T.Vector3(v.x+lx*c+lz*sn,v.y+hh,v.z-lx*sn+lz*c).project(cam);
      x0=Math.min(x0,(q.x+1)/2*W);x1=Math.max(x1,(q.x+1)/2*W);y0=Math.min(y0,(q.y+1)/2*H);y1=Math.max(y1,(q.y+1)/2*H)}
     let n=0;for(let y=Math.max(0,y0|0);y<=Math.min(H-1,y1|0);y++)for(let x=Math.max(0,x0|0);x<=Math.min(W-1,x1|0);x++)if(px[(y*W+x)*4+3]>0)n++;out.push({t:v.t,n})}
    for(const[o,v]of vis)o.visible=v;scene.background=bg;ren.setClearColor(cc,ca);cam.layers.mask=lm;rt.dispose();
    // stop in frenata (Media e Alta): muso giù -> fanale oltre la soglia del bloom
    let brk=-1;const car=L.find(v=>!v.V.two&&v.V.lp);if(car){car.pitch=.02;ND.render(1/60);const a=VR.lr.instanceColor.array;brk=0;for(let i=0;i<VR.lr.count;i++)brk=Math.max(brk,a[i*3]);car.pitch=0}
    return {L:L.length,bad,out,brk}},[h]);
   const hid=r.out.filter(o=>!o.fuori&&o.n<6).map(o=>o.t),fuori=r.out.filter(o=>o.fuori).length;
   ok=k.check('q'+q+' ore '+h+': '+r.L+' carrozzerie visibili',r.L>=8&&!hid.length&&!r.bad.length&&fuori<=2,'invisibili: '+(hid.join(',')||'nessuna')+', NaN: '+(r.bad.join(',')||'nessuno')+', fuori schermo '+fuori)&&ok;
   if(r.brk>=0)ok=k.check('q'+q+' ore '+h+': stop in frenata '+(q?'accesi (bagliore)':'come prima (Bassa)'),q?r.brk>2:r.brk<2,'rosso massimo '+r.brk.toFixed(2))&&ok;
   await k.render(1);await k.shot('totonno-veicoli-q'+q+'-h'+h+'.png')}
  if(q<2){// strada: la carrozzeria non deve sparire sotto asfalto e strisce (polygonOffset dei piani a terra)
   const E=await k.eval(()=>{const L=[];for(const n of ND.NODES){if(!n.main)continue;for(const id of n.nb){const m=ND.NODES.find(x=>x.id===id);if(!m||!m.main||id<n.id)continue;const d=Math.hypot(m.x-n.x,m.z-n.z);if(d>=120)L.push([n.x,n.z,m.x,m.z,d])}}
    L.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const o=[],st=Math.max(1,Math.floor(L.length/14));for(let i=0;i<L.length&&o.length<14;i+=st)o.push(L[i]);return o});
   const res=[];for(const e of E){const r=await k.eval(([e])=>{const T=ND.T,ren=ND.ren,scene=ND.scene,VR=ND.VR(),c=ND.P.ch;if(ND.P.veh)ND.exitVeh();const ux=(e[2]-e[0])/e[4],uz=(e[3]-e[1])/e[4];
    c.x=e[0];c.z=e[1];c.y=ND.groundY(c.x,c.z);ND.CAM.init=0;ND.sim(1/60);for(let i=0;i<13;i++)ND.render(1/60);// i pezzi di città attorno al punto (si aggiornano ogni 12 fotogrammi)
    const W=ren.domElement.width,H=ren.domElement.height,rt=new T.WebGLRenderTarget(W,H,{stencilBuffer:true}),px=new Uint8Array(W*H*4),wm=new T.MeshBasicMaterial({color:0xffffff,fog:false});
    const cam=new T.PerspectiveCamera(ND.cam.fov,W/H,ND.cam.near,ND.cam.far),cy=ND.groundY(e[0],e[1]);cam.position.set(e[0]-ux*2,cy+2.6,e[1]-uz*2);cam.lookAt(e[0]+ux*60,cy+1,e[1]+uz*60);cam.updateMatrixWorld();
    const vm=new Set();for(const kk in VR){const x=VR[kk];if(x&&x.isInstancedMesh)vm.add(x);else if(Array.isArray(x))x.forEach(y=>vm.add(y));else if(x&&typeof x==='object')for(const p in x)if(x[p]&&x[p].isInstancedMesh)vm.add(x[p])}
    // il resto della scena scrive solo la profondità (con il suo polygonOffset), la berlina è bianca su fondo trasparente
    const save=[],mats=new Map();scene.traverse(o=>{save.push([o,o.visible]);if(vm.has(o)||o.isPoints||o.isLine||o.isSprite){o.visible=false;return}const m=o.material;if(m)for(const x of Array.isArray(m)?m:[m])if(!mats.has(x))mats.set(x,x.colorWrite)});
    for(const x of mats.keys())x.colorWrite=false;const bg=scene.background;scene.background=null;const cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha();ren.setClearColor(0,0);
    const B=VR.sedan.body,mt=B.material,cnt=B.count,sv=B.instanceMatrix.array.slice(0,16),m4=new T.Matrix4(),qq=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(ux,uz));B.material=wm;B.count=1;B.visible=true;
    const count=()=>{ren.setRenderTarget(rt);ren.clear();ren.render(scene,cam);ren.readRenderTargetPixels(rt,0,0,W,H,px);let n=0;for(let i=3;i<px.length;i+=4)if(px[i])n++;return n};
    const out=[];for(const d of[40,60,80,100]){if(d>e[4]-6)continue;const x=e[0]+ux*d,z=e[1]+uz*d;m4.compose(new T.Vector3(x,ND.groundY(x,z),z),qq,new T.Vector3(1,1,1));B.setMatrixAt(0,m4);B.instanceMatrix.needsUpdate=true;
     const vis=count(),po=[];for(const x2 of mats.keys())if(x2.polygonOffset){po.push(x2);x2.polygonOffset=false}const ceil=count();for(const x2 of po)x2.polygonOffset=true;out.push([d,vis,ceil])}
    B.instanceMatrix.array.set(sv,0);B.count=cnt;B.material=mt;B.instanceMatrix.needsUpdate=true;ren.setRenderTarget(null);rt.dispose();wm.dispose();for(const[x2,cw]of mats)x2.colorWrite=cw;for(const[o,v]of save)o.visible=v;scene.background=bg;ren.setClearColor(cc,ca);return out},[e]);
    for(const o of r)if(o[2]>=20)res.push(o)}
   const rat=res.map(o=>o[1]/o[2]),mean=rat.reduce((a,b)=>a+b,0)/Math.max(1,rat.length),mn=Math.min(...rat),per=[40,60,80,100].map(d=>{const L=res.filter(o=>o[0]===d);return L.length?d+' m '+Math.round(100*L.reduce((a,o)=>a+o[1]/o[2],0)/L.length)+'%':''}).filter(x=>x).join(', ');
   ok=k.check('q'+q+' strada: berlina intera a 40-100 m (asfalto e strisce non la coprono)',rat.length>=20&&mn>=.9&&mean>=.97,rat.length+' prove, visibile in media '+Math.round(100*mean)+'%, minimo '+Math.round(100*mn)+'% ('+per+')')&&ok}
  if(q===2){// rete di sicurezza: un materiale con shader rotto deve passare a Lambert (l'errore di console di Three è voluto e si toglie)
   const g=await k.eval(()=>{const T=ND.T,m=new T.MeshStandardMaterial({color:0xff0000});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('void main() {','void main() { rotto_apposta;')};m.customProgramCacheKey=()=>'rotto';
    const me=new T.Mesh(new T.BoxGeometry(1,1,1),m);me.position.copy(ND.cam.position);ND.scene.add(me);ND.render(1/60);const n=ND.shGuard();const r={n,lam:me.material.isMeshLambertMaterial===true};ND.render(1/60);ND.scene.remove(me);return r});
   const e=k.errors().filter(x=>!/rotto_apposta|shader error|WebGLProgram|program not valid|INVALID_OPERATION/.test(x));k.clearErrors();for(const x of e)console.log('  ERRORE '+x);
   ok=k.check('rete di sicurezza: shader rotto -> Lambert',g.n>=1&&g.lam,JSON.stringify(g))&&!e.length&&ok}
  ok=(await k.close())&&ok}
 process.exitCode=ok?0:1})();

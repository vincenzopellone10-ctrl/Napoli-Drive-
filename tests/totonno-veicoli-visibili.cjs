/* Totonno: tutte le carrozzerie visibili (bug del capo, iPhone all'alba 2026-12-02: si vedevano solo le ruote).
 * Per ogni qualità (0,1,2) e ora (giorno 12, alba 6.4, notte 22): un veicolo per tipo davanti alla telecamera, fatto
 * muovere con vstep (rollio e beccheggio della carrozzeria, dove nasceva il NaN), poi si disegnano SOLO le carrozzerie
 * su sfondo trasparente e si contano i pixel non trasparenti nella sagoma di ciascuna. Zero errori di shader (console).
 * Stop in frenata: su Media e Alta il fanale supera la soglia del bloom, su Bassa no.
 * In più: la rete di sicurezza shGuard sostituisce con Lambert un materiale con shader rotto.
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
    const bodies=new Set();for(const k in VR)if(VR[k]&&VR[k].body)bodies.add(VR[k].body);
    const W=ren.domElement.width,H=ren.domElement.height,rt=new T.WebGLRenderTarget(W,H);
    const vis=[];scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){vis.push([o,o.visible]);if(!bodies.has(o))o.visible=false}});
    const bg=scene.background,fog=scene.fog,cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha(),lm=cam.layers.mask;scene.background=null;cam.layers.mask=-1;
    // una carrozzeria per volta (un'altra davanti non la può coprire né sostituire)
    const out=[],px=new Uint8Array(W*H*4);ren.setClearColor(0,0);
    for(const v of L){const p=new T.Vector3(v.x,v.y+(v.V.two?.7:.8),v.z).project(cam);if(p.z>1||Math.abs(p.x)>.95||Math.abs(p.y)>.95){out.push({t:v.t,fuori:1});continue}
     for(const b of bodies)b.visible=b===VR[v.t].body&&b.count>0;ren.setRenderTarget(rt);ren.clear();ren.render(scene,cam);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);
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
  if(q===2){// rete di sicurezza: un materiale con shader rotto deve passare a Lambert (l'errore di console di Three è voluto e si toglie)
   const g=await k.eval(()=>{const T=ND.T,m=new T.MeshStandardMaterial({color:0xff0000});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('void main() {','void main() { rotto_apposta;')};m.customProgramCacheKey=()=>'rotto';
    const me=new T.Mesh(new T.BoxGeometry(1,1,1),m);me.position.copy(ND.cam.position);ND.scene.add(me);ND.render(1/60);const n=ND.shGuard();const r={n,lam:me.material.isMeshLambertMaterial===true};ND.render(1/60);ND.scene.remove(me);return r});
   const e=k.errors().filter(x=>!/rotto_apposta|shader error|WebGLProgram|program not valid|INVALID_OPERATION/.test(x));k.clearErrors();for(const x of e)console.log('  ERRORE '+x);
   ok=k.check('rete di sicurezza: shader rotto -> Lambert',g.n>=1&&g.lam,JSON.stringify(g))&&!e.length&&ok}
  ok=(await k.close())&&ok}
 process.exitCode=ok?0:1})();

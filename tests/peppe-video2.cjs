/* Peppe, video 2 del capo (iPhone, notte e pioggia). Un controllo per bug riprodotto.
 * 1) Nebbia chiara beige: la telecamera DENTRO il cono dei fari di un'auto (auto 8 m dietro il giocatore, telecamera 4 m dietro di lui,
 *    cioe' ~4 m davanti ai fari, sull'asse) vedeva un velo additivo pieno (luminanza della scena 2,4 volte quella senza cono). Misura: aumento di
 *    luminanza media della scena dovuto al cono, in HDR lineare (con/senza cono). Soglia: < 0,015 (prima 0,023).
 * 2) K.O. in moto: nel fotogramma del risveglio il giocatore conservava la piega della moto (c.lean = v.lean, respawn non la azzerava).
 * Non riprodotti (nel rapporto): camminata piegata, passeggero bimbo sullo scooter. Uso: node tests/peppe-video2.cjs [src|index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]||'src',q:2,seed:4242,w:220,h:478});await k.start('story');await k.go('toledo');
 const R=await k.eval(()=>{const G=ND.G;G.gh=Math.floor(G.gh/24)*24+22;G.tod=22;ND.rain(1);ND.applyLight(22);
  const T=ND.T,ren=ND.ren,sc=ND.scene,cam=ND.cam,W=ren.domElement.width,H=ren.domElement.height;
  const cone=sc.children.find(o=>o.isInstancedMesh&&o.material.isShaderMaterial&&o.material.blending===T.AdditiveBlending&&o.renderOrder===6);
  const n=ND.NODES.find(n=>n.main&&Math.hypot(n.x+1019,n.z-352)<5),m=ND.NODES.find(x=>x.id===n.nb[0]),d=Math.hypot(m.x-n.x,m.z-n.z),ux=(m.x-n.x)/d,uz=(m.z-n.z)/d,h=Math.atan2(ux,uz);
  for(const v of ND.VEH)if(Math.hypot(v.x-n.x,v.z-n.z)<150)v.x+=3000;
  const X=n.x+ux*8,Z=n.z+uz*8,c=ND.P.ch;c.x=X;c.z=Z;c.y=ND.groundY(X,Z);c.h=h;ND.P.x=X;ND.P.z=Z;
  const car=ND.addVeh('suv',0,0,0,'traffic');car.parked=0;car.moved=1;car.drv=null;car.ai=null;car.state='free';
  const rt=new T.WebGLRenderTarget(W,H,{type:T.FloatType}),px=new Float32Array(W*H*4);
  const lum=()=>{ren.setRenderTarget(rt);ren.render(sc,cam);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);let s=0;for(let i=0;i<px.length;i+=4)s+=px[i]*.3+px[i+1]*.59+px[i+2]*.11;return s/(W*H)};
  let worst=0;for(const back of[6,8,10])for(const cy of[2.5,4]){car.x=X-ux*back;car.z=Z-uz*back;car.y=ND.groundY(car.x,car.z);car.h=h;car.vx=car.vz=0;
   for(let i=0;i<3;i++){ND.CAM.init=0;ND.CAM.yaw=h;ND.render(1/60)}
   cam.position.set(X-ux*4,ND.groundY(X,Z)+cy,Z-uz*4);cam.lookAt(X,c.y+1,Z);cam.updateMatrixWorld(true);
   cone.visible=true;const a=lum();cone.visible=false;const b=lum();worst=Math.max(worst,a-b)}
  return worst});
 k.check('nebbia: camera dentro il cono dei fari, il velo del cono resta piccolo (< 0,015)',R<.015,'aumento di luminanza '+R.toFixed(4));
 const o=await k.eval(()=>{const c=ND.P.ch;if(ND.P.veh)ND.exitVeh(true);c.x=-2;c.z=-332;c.y=ND.groundY(-2,-332);for(let i=0;i<120;i++)ND.sim(1/60);let r=null;
  for(let t=0;t<8&&!r;t++){if(ND.P.veh)ND.exitVeh(true);c.x=-2;c.z=-332;c.y=ND.groundY(-2,-332);const v=ND.addVeh('moto',c.x+2,c.z,t*.9,'free');if(!v)continue;ND.enterVeh(v);v.hp=1;ND.G.hp=5;ND.G.armor=0;
   for(let i=0;i<600;i++){ND.IN.jy=1;ND.sim(1/60);if(!ND.P.veh){for(let j=0;j<400&&(ND.DEATH.on||ND.P.ch.fl);j++)ND.sim(1/60);/*Ciro 19/12: si aspetta la fine della fase di morte (corpo a terra 2,6 s) prima di guardare il risveglio*/r={ko:ND.G.stats.ko,lean:c.lean||0,st:c.state};break}}}ND.IN.jy=0;return r});
 k.check('K.O. in moto: appena risvegliato lean = 0',o&&o.ko>=1&&Math.abs(o.lean)<1e-9,JSON.stringify(o));
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

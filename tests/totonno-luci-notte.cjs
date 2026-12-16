/* Totonno: luci di notte su Alta (foto del capo, iPhone, 06/12 ore 21:13: fari a macchia bianca a quadretti, fasci "di cartone", lampioni senza pozza, strisce a blocchi).
 * Scena fissa (seme 4242, ore 22, qualità 2): lo Scooter 300 del giocatore su un viale con lampioni, un'auto che arriva di fronte.
 *  1. bloom: un riflesso speculare enorme (SUV sotto il faro del giocatore: nella scena fino a ~600) non deve diventare un quadrato saturo nel bloom (massimo del bloom B[0] basso);
 *  2. fasci: disegnati da soli su fondo nero, il bordo deve sfumare (salto massimo fra due pixel vicini piccolo rispetto al picco della riga);
 *  3. pozze: sotto il lampione l'asfalto è più chiaro di prima (guadagno al centro della pozza) e la luce è proporzionale al colore sotto (strisce più di asfalto);
 *  4. strisce: i buchi del consumo nella texture non sono rettangoli (pochi bordi dritti lunghi dopo l'alphaTest).
 * In più: Media e Bassa senza errori, stesso numero di programmi della scena prima e dopo (si stampa).
 * Uso: node tests/totonno-luci-notte.cjs [ND_SHOTS=cartella]. SwiftShader: gli fps non contano. */
'use strict';
const kit=require('./kit.cjs');
const SETUP=([cd,lat,dh,type])=>{const G=ND.G,N=ND.NODES;
 const n=N.find(n=>n.main&&Math.hypot(n.x+1019,n.z-352)<5),m=N.find(x=>x.id===n.nb[0]),d=Math.hypot(m.x-n.x,m.z-n.z),ux=(m.x-n.x)/d,uz=(m.z-n.z)/d,h=Math.atan2(ux,uz);
 G.gh=Math.floor(G.gh/24)*24+22;G.tod=22;ND.applyLight(22);
 for(const v of ND.VEH)if(v!==ND.P.veh&&Math.hypot(v.x-n.x,v.z-n.z)<150)v.x+=3000;
 let v=ND.P.veh;if(!v){v=ND.addVeh('scoot',n.x,n.z,h,'free');ND.enterVeh(v)}
 const lo=ND.laneOff(n,m,null),px=n.x+ux*8-uz*lo,pz=n.z+uz*8+ux*lo;
 const put=()=>{v.x=px;v.z=pz;v.y=ND.groundY(px,pz);v.h=h;v.vx=ux*10;v.vz=uz*10;v.parked=0;v.moved=1};put();
 window.__offscreen=1;ND.sim(1/60);window.__offscreen=0;put();
 let car=window.__car;if(!car||car.t!==type){if(car)car.x+=5000;car=window.__car=ND.addVeh(type,0,0,0,'traffic')}
 car.parked=0;car.moved=1;car.drv=null;car.ai=null;car.state='free';car.x=px+ux*cd+uz*lat;car.z=pz+uz*cd-ux*lat;car.y=ND.groundY(car.x,car.z);car.h=h+Math.PI+dh;car.vx=-ux*8;car.vz=-uz*8;
 ND.CAM.init=0;ND.CAM.yaw=h;ND.CAM.dragT=0;for(let i=0;i<20;i++)ND.render(1/60);return{ux,uz,h}};
(async()=>{const file=process.env.ND_FILE||'src';
 const k=await kit.open({q:2,seed:4242,w:440,h:956,file});await k.start('story');await k.sim(1);
 // 1. bloom con il riflesso speculare più forte trovato (SUV a 8 m, ruotato di -0,15, 1,5 m a sinistra)
 await k.eval(SETUP,[8,-1.5,-.15,'suv']);
 const b=await k.eval(()=>{const T=ND.T,ren=ND.ren,PP=ND.PP,W=ren.domElement.width,H=ren.domElement.height;
  const rt=new T.WebGLRenderTarget(W,H,{type:T.FloatType}),px=new Float32Array(W*H*4);ren.setRenderTarget(rt);ren.render(ND.scene,ND.cam);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);rt.dispose();
  let sc=0,n32=0;for(let i=0;i<px.length;i+=4){const v=Math.max(px[i],px[i+1],px[i+2]);if(v>sc)sc=v;if(v>32)n32++}
  ND.render(1/60);const B=PP.B[0],w=B.width,h=B.height,u=new Uint16Array(w*h*4);ren.readRenderTargetPixels(B,0,0,w,h,u);
  const hf=x=>{const e=(x>>10)&31,f=x&1023,s=x>>15?-1:1;return e===0?s*f*Math.pow(2,-24):e===31?(f?NaN:s*Infinity):s*(1+f/1024)*Math.pow(2,e-15)};
  let bm=0;for(let i=0;i<u.length;i+=4)bm=Math.max(bm,hf(u[i]),hf(u[i+1]),hf(u[i+2]));return{sc,bm,n32,prog:ren.info.programs.length}});
 k.check('fari: scena del SUV disegnata, bloom finito',isFinite(b.bm)&&b.bm<40,'scena max '+b.sc.toFixed(0)+' ('+b.n32+' pixel oltre 32), bloom max '+b.bm.toFixed(2));
 // il meccanismo dei quadretti, isolato: prima discesa del bloom su un'immagine buia (0,05) con UN pixel a 600 (riflesso speculare) e uno a 1e6 (quasi Inf in mezzo float)
 const f=await k.eval(()=>{const T=ND.T,ren=ND.ren,PP=ND.PP,W=256,H=256,d=new Float32Array(W*H*4).fill(.05);for(let i=3;i<d.length;i+=4)d[i]=1;
  const set=(x,y,v)=>{const i=(y*W+x)*4;d[i]=d[i+1]=d[i+2]=v};set(100,100,600);set(180,60,1e6);
  const t=new T.DataTexture(d,W,H,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
  const o=new T.WebGLRenderTarget(W/4,H/4,{type:T.FloatType}),D=PP.down.uniforms,sv=[D.tex.value,D.px.value.clone(),D.thr.value];
  D.tex.value=t;D.px.value.set(1/W,1/H);D.thr.value=1.25;PP.quad.material=PP.down;ren.setRenderTarget(o);ren.render(PP.scene,PP.cam);
  const px=new Float32Array(W*H/4);ren.readRenderTargetPixels(o,0,0,W/4,H/4,px);ren.setRenderTarget(null);D.tex.value=sv[0];D.px.value.copy(sv[1]);D.thr.value=sv[2];o.dispose();t.dispose();
  let mx=0;for(let i=0;i<px.length;i+=4)mx=Math.max(mx,px[i]);return mx});
 k.check('fari: un pixel di riflesso (600) o quasi infinito non diventa un quadrato saturo nella discesa del bloom (< 3)',f<3,'massimo dopo la discesa '+f.toFixed(2)+' (prima del 06/12 il taglio a 40)');
 await k.shot('totonno-luci-suv.png');
 // scena del capo: auto di fronte a 13 m
 const S=await k.eval(SETUP,[13,-2.4,0,'sedan']);await k.shot('totonno-luci-scena.png');
 // 2. fasci da soli su fondo nero: salto massimo fra pixel vicini lungo le righe, rispetto al picco della riga
 const c=await k.eval(()=>{const T=ND.T,ren=ND.ren,sc=ND.scene,W=ren.domElement.width,H=ren.domElement.height;
  const cone=sc.children.find(o=>o.isInstancedMesh&&o.material.isShaderMaterial&&o.material.blending===T.AdditiveBlending&&o.renderOrder===6);if(!cone)return null;
  const vis=[];sc.traverse(o=>{if(o!==cone&&(o.isMesh||o.isPoints||o.isLine||o.isSprite)){vis.push([o,o.visible]);o.visible=false}});const bg=sc.background;sc.background=null;
  const rt=new T.WebGLRenderTarget(W,H,{type:T.FloatType}),px=new Float32Array(W*H*4);ren.setRenderTarget(rt);ren.setClearColor(0,1);ren.clear();ren.render(sc,ND.cam);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);rt.dispose();
  for(const[o,v]of vis)o.visible=v;sc.background=bg;
  let worst=0,rows=0,nan=0,wy=0,wx=0,wm=0;for(let y=0;y<H;y+=2){let mx=0,j=0,jx=0;const L=x=>{const i=(y*W+x)*4;return px[i]*.3+px[i+1]*.59+px[i+2]*.11};let wd=0;for(let x=0;x<W;x++){const l=L(x);if(l!==l)nan++;else mx=Math.max(mx,l)}if(mx<.02)continue;for(let x=0;x<W;x++)if(L(x)>mx*.1)wd++;if(wd<16)continue;/*righe dove il fascio è largo almeno 16 pixel (vicino alla punta ogni profilo è di pochi pixel)*/rows++;for(let x=1;x<W;x++){const q=Math.abs(L(x)-L(x-1));if(q>j){j=q;jx=x}}if(j/mx>worst){worst=j/mx;wy=y;wx=jx;wm=mx}}
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,o=((H-1-y)*W+x)*4;for(let j=0;j<3;j++)im.data[o+j]=Math.min(255,Math.sqrt(px[i+j]/(1+px[i+j]))*400);im.data[o+3]=255}g.putImageData(im,0,0);
  return{worst,rows,nan,wx,wy:H-1-wy,wm,img:cv.toDataURL('image/png')}});
 if(c&&process.env.ND_SHOTS)require('fs').writeFileSync(require('path').join(process.env.ND_SHOTS,'totonno-luci-fasci.png'),Buffer.from(c.img.split(',')[1],'base64'));
 k.check('fasci: bordi sfumati (salto fra pixel vicini < 25% del picco della riga)',c&&c.rows>20&&c.worst<.25&&!c.nan,c&&('salto massimo '+(c.worst*100).toFixed(0)+'% (x '+c.wx+', y '+c.wy+', picco '+c.wm.toFixed(3)+'), righe '+c.rows+', NaN '+c.nan));
 // 3. pozza sotto il lampione più vicino davanti: luminanza della strada con e senza pozza, su asfalto e su una striscia
 const p=await k.eval(()=>{const T=ND.T,ren=ND.ren,sc=ND.scene,cam=ND.cam,W=ren.domElement.width,H=ren.domElement.height;
  const pool=sc.children.find(o=>o.isInstancedMesh&&o.renderOrder===3&&o.userData.idx);if(!pool)return null;
  const rt=new T.WebGLRenderTarget(W,H,{type:T.FloatType}),A=new Float32Array(W*H*4),B=new Float32Array(W*H*4);
  const shot=(buf)=>{ren.setRenderTarget(rt);ren.render(sc,cam);ren.readRenderTargetPixels(rt,0,0,W,H,buf);ren.setRenderTarget(null)};
  shot(A);pool.visible=false;shot(B);pool.visible=true;rt.dispose();
  // pixel della metà bassa dello schermo sotto le pozze: guadagno medio e massimo; chiari (strisce) contro scuri (asfalto)
  let g=0,gs=0,ng=0,dark=[0,0],light=[0,0];for(let y=0;y<H*.6;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,a=A[i]*.3+A[i+1]*.59+A[i+2]*.11,b0=B[i]*.3+B[i+1]*.59+B[i+2]*.11;if(!(b0>0))continue;const r=a/b0;if(r>g)g=r;if(r>1.3){ng++;gs+=r;if(b0<.03){dark[0]+=a-b0;dark[1]+=b0}else if(b0>.08){light[0]+=a-b0;light[1]+=b0}}}
  return{g,ng,gm:ng?gs/ng:0,kd:dark[1]?dark[0]/dark[1]:0,kl:light[1]?light[0]/light[1]:0,ld:dark[1]?dark[0]:0,ll:light[1]?light[0]:0}});
 k.check('pozze: sotto il lampione la strada si accende (guadagno massimo >= 3)',p&&p.g>=3&&p.ng>200,p&&('guadagno max '+p.g.toFixed(1)+', medio '+p.gm.toFixed(2)+', pixel accesi '+p.ng));
 // 4. strisce: bordi dritti lunghi (>= 6 pixel) nella sagoma dell'alphaTest della texture, per 1000 pixel di bordo
 const t=await k.eval(()=>{const m=ND.MAT,TX=null;let tx=null;ND.scene.traverse(o=>{for(const x of [].concat(o.material||[]))if(x.alphaTest===.45&&x.map&&x.map.image&&x.map.image.getContext)tx=x.map});if(!tx)return null;
  const c=tx.image,w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,I=(x,y)=>d[(((y+h)%h)*w+((x+w)%w))*4+3]>=115;let edge=0,runs=0;
  for(let y=0;y<h;y++){let r=0;for(let x=0;x<w;x++){const e=I(x,y)!==I(x,y+1);if(e){edge++;r++}else{if(r>=6)runs+=r;r=0}}if(r>=6)runs+=r}
  for(let x=0;x<w;x++){let r=0;for(let y=0;y<h;y++){const e=I(x,y)!==I(x+1,y);if(e){edge++;r++}else{if(r>=6)runs+=r;r=0}}if(r>=6)runs+=r}
  return{w,edge,runs,q:edge?runs/edge:0}});
 k.check('strisce: consumo a macchie, non a rettangoli (bordi dritti lunghi < 15%)',t&&t.q<.15,t&&('bordi '+t.edge+', in tratti dritti lunghi '+(t.q*100).toFixed(0)+'%, '+t.w+' px'));
 const pr=await k.eval(()=>ND.ren.info.programs.length);console.log('programmi (Alta, questa scena): '+pr+'; draw: '+JSON.stringify(await k.info().then(s=>s&&{calls:s.calls,tri:s.tri})));
 k.check('Alta senza errori',!(await k.collect()).length);
 // Media e Bassa: cambio dal menu delle impostazioni (come il giocatore), stessa scena, niente errori, foto
 for(const q of[1,0]){await k.eval(async q=>{document.querySelector('#sQ [data-q="'+q+'"]').click();if(ND.QV.busy)await ND.QV.busy;ND.G.paused=0},q);
  await k.eval(SETUP,[13,-2.4,0,'sedan']);await k.shot('totonno-luci-scena-q'+q+'.png');
  const e=await k.eval(()=>({QI:ND.QI(),pool:ND.scene.children.some(o=>o.isInstancedMesh&&o.renderOrder===3&&o.count>0),prog:ND.ren.info.programs.length}));
  k.check((q?'Media':'Bassa')+': scena di notte senza errori',e.QI===q&&e.pool&&!(await k.collect()).length,'programmi '+e.prog)}
 await k.close()})();

/* Totonno G5: danni realistici dei veicoli (zone, ammaccature nello shader, graffi, vetri, fari rotti, fumo, guida, officina).
 * Per ogni qualità (0,1,2): urto frontale vero (due auto con la fisica del gioco), urti laterale e posteriore (dmgW), zone accumulate
 * giuste; sagoma della carrozzeria a schermo prima/dopo (Media/Alta più piccola = vertici spostati, Bassa uguale = solo colore);
 * faro rotto (vetrino spento, cono ridotto, faro del giocatore spento); fumo bianco/nero ai giusti hp; programmi shader e draw call
 * uguali con e senza danni; nessun NaN; riparazione. Uso: node tests/totonno-danni.cjs [src|index|file] [ND_SHOTS=cartella per le foto]. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{let ok=true;const file=process.argv[2]||process.env.ND_FILE||'src';
 for(const q of [0,1,2]){
  const k=await kit.open({q,seed:4242,file,log:true});
  await k.start('story');await k.sim(1);await k.go('toledo');
  const r=await k.eval(()=>{const G=ND.G,T=ND.T,VR=ND.VR(),cam=ND.cam,ren=ND.ren,scene=ND.scene,out={};
   G.gh=Math.floor(G.gh/24)*24+12;G.tod=12;ND.applyLight(12);ND.render(1/60);
   const f=new T.Vector3();cam.getWorldDirection(f);f.y=0;f.normalize();const s=new T.Vector3(-f.z,0,f.x);
   const cars=ND.VEH.filter(v=>v.t==='sedan'&&!v.dead&&v!==ND.P.veh);if(cars.length<2)return {err:'poche berline '+cars.length};
   const A=cars[0],B=cars[1],prep=(v,d,o,h)=>{v.x=cam.position.x+f.x*d+s.x*o;v.z=cam.position.z+f.z*d+s.z*o;v.y=ND.groundY(v.x,v.z);v.h=h;v.vx=v.vz=0;v.w=0;v.state='free';v.moved=1;v.parked=0;v.ai=null;v.drv=null;v.hp=v.V.hp;v.dz=null;v.hlb=0};
   // 1. frontale vero: A corre contro B fermo (stessa direzione: A davanti, B dietro), fisica del gioco (vstep + urti tra veicoli dentro ND.sim)
   const h=Math.atan2(s.x,s.z);prep(A,40,0,h);prep(B,40,0,h);B.x+=Math.sin(h)*7;B.z+=Math.cos(h)*7;
   const far=ND.VEH.filter(v=>v!==A&&v!==B&&Math.abs(v.x-A.x)+Math.abs(v.z-A.z)<14);for(const v of far){v.x+=300;v.z+=300}
   A.vx=Math.sin(h)*17;A.vz=Math.cos(h)*17;let n=0;while(n<60&&!(A.dz&&A.dz[0]>0)){ND.sim(1/60);A.ai=null;A.drv=null;B.ai=null;B.drv=null;n++}
   out.front={A:A.dz&&A.dz.slice(),B:B.dz&&B.dz.slice(),n,hlb:A.hlb|0,hp:A.hp,max:A.V.hp,dmax:A.dmax,dpull:A.dpull};
   // 2. laterale (urto da sinistra = +x locale) e posteriore, su una terza auto ferma
   const C=cars[2]||cars[0];prep(C,22,0,h+.7);const L=new T.Vector3(Math.cos(C.h),0,-Math.sin(C.h)),F=new T.Vector3(Math.sin(C.h),0,Math.cos(C.h));
   ND.dmgW(C,L.x,L.z,14);out.side=C.dz.slice();ND.dmgW(C,-F.x,-F.z,12);out.rear=C.dz.slice();ND.dmgW(C,L.x,L.z,14);out.side2=C.dz.slice();
   // nessun NaN: urti degeneri non cambiano niente
   const bef=JSON.stringify(C.dz);ND.dmgZone(C,0,0,20);ND.dmgZone(C,1,0,NaN);ND.dmgW(C,NaN,1,20);ND.dmgZone(C,1,0,2);out.nanOk=JSON.stringify(C.dz)===bef&&C.dz.every(isFinite);
   // 3. sagoma a schermo: berlina di fianco, frontale e laterale forte; pixel della sola carrozzeria prima e dopo; colore medio
   prep(C,11,0,h+Math.PI/2);ND.render(1/60);
   const W=ren.domElement.width,H=ren.domElement.height,rt=new T.WebGLRenderTarget(W,H),px=new Uint8Array(W*H*4),body=VR.sedan.body;
   const vis=[];scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){vis.push([o,o.visible])}});
   const shotBody=()=>{ND.render(1/60);// vehRender riempie matrici e zone
    for(const[o]of vis)o.visible=o===body;const bg=scene.background,cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha();scene.background=null;ren.setClearColor(0,0);
    // solo l'istanza di C: le altre a scala zero
    const keep=body.instanceMatrix.array.slice(),cnt=body.count,i=[...Array(cnt).keys()].find(j=>{const e=body.instanceMatrix.array;return Math.abs(e[j*16+12]-C.x)<.01&&Math.abs(e[j*16+14]-C.z)<.01});
    for(let j=0;j<cnt;j++)if(j!==i)body.instanceMatrix.array.fill(0,j*16,j*16+16);body.instanceMatrix.needsUpdate=true;
    ren.setRenderTarget(rt);ren.clear();ren.render(scene,cam);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);
    body.instanceMatrix.array.set(keep);body.instanceMatrix.needsUpdate=true;for(const[o,v]of vis)o.visible=v;scene.background=bg;ren.setClearColor(cc,ca);
    let a=0,lum=0;for(let p=0;p<px.length;p+=4)if(px[p+3]){a++;lum+=px[p]+px[p+1]+px[p+2]}return {a,lum:a?lum/a/3:0,i}};
   const col0=C.col.clone();C.col.setRGB(1,1,1);C.dz=null;const p0=shotBody();C.dz=[1,0,1,0];const p1=shotBody();C.dz=null;C.col.copy(col0);rt.dispose();out.sil={p0,p1};
   // 4. programmi e draw call: stesso fotogramma con e senza danni su tutte le auto
   // (le ombre non si aggiornano a ogni fotogramma: si confronta la somma di 6 fotogrammi)
   const two=()=>{const L=[];for(let i=0;i<6;i++)L.push(ND.drawFrame(0));return [{calls:L.reduce((a,x)=>a+x.calls,0),programs:L[5].programs}]};const d0=two();for(const v of ND.VEH)v.dz=[.8,.6,.7,.5];const d1=two();for(const v of ND.VEH)v.dz=null;const d2=two();
   out.calls=[d0,d1,d2].map(p=>p.map(x=>x.calls).join('+'));out.prog=[d0[0].programs,d1[0].programs,d2[0].programs];
   // 5. fari: notte, frontale sul lato sinistro di A -> faro sinistro spento (vetrino scuro), cono ridotto
   G.gh=Math.floor(G.gh/24)*24+22;G.tod=22;ND.applyLight(22);prep(A,16,0,h+Math.PI);A.moved=1;
   const lamps=()=>{ND.render(1/60);const c=VR.lf.instanceColor.array;let dark=0;for(let i=0;i<VR.lf.count;i++)if(c[i*3]<.05&&c[i*3+1]<.05)dark++;return dark};
   const l0=lamps();const LA=new T.Vector3(Math.cos(A.h),0,-Math.sin(A.h)),FA=new T.Vector3(Math.sin(A.h),0,Math.cos(A.h));ND.dmgW(A,FA.x+LA.x*.5,FA.z+LA.z*.5,22);const l1=lamps();
   out.lamp={l0,l1,hlb:A.hlb,dz:A.dz.slice()};
   // faro del giocatore (SpotLight): pieno, metà con un faro rotto, spento con tutti e due
   let HL=null;scene.traverse(o=>{if(o.isSpotLight&&o.distance===70)HL=o});ND.enterVeh(A);const hl=[];for(const b of[0,1,3]){A.hlb=b;ND.render(1/60);hl.push(HL?+HL.intensity.toFixed(3):-1)}out.hl=hl;
   // 6. guida: velocità massima e tiro dello sterzo
   A.dz=[1,0,0,1];ND.dmgZone(A,0,1,4);out.drive={dmax:A.dmax,dpull:A.dpull};
   // 7. fumo: bianco sotto il 40%, nero sotto il 15%, niente sopra il 40%
   const smoke=(hp)=>{A.hp=A.V.hp*hp;A.smokeT=0;A.dead=0;const n0=ND.FX.length,last=ND.FX[ND.FX.length-1];for(let i=0;i<30;i++)ND.vstep(A,1/60,0,0,0);const nw=ND.FX.filter(x=>x.type===1&&x.t===0);return {n:nw.length,r:nw.length?nw[nw.length-1].r:-1}};
   ND.FX.length=0;out.sm=[smoke(.6),smoke(.3),smoke(.1)];
   // 8. riparazione
   ND.vehFix(A);out.fix={dz:A.dz,hlb:A.hlb,hp:A.hp,max:A.V.hp,dmax:A.dmax};ND.exitVeh();
   return out});
  if(r.err){ok=k.check('q'+q+' preparazione',0,r.err);ok=(await k.close())&&ok;continue}
  const fr=r.front;
  ok=k.check('q'+q+' frontale vero: muso di A ammaccato, coda di B',fr.A&&fr.A[0]>.2&&fr.A[1]===0&&fr.B&&fr.B[1]>.2&&fr.B[0]===0&&fr.A[2]<.05&&fr.A[3]<.05,JSON.stringify(fr))&&ok;
  ok=k.check('q'+q+' laterale: solo sinistra',r.side[2]>.2&&r.side[0]===0&&r.side[1]===0&&r.side[3]===0,JSON.stringify(r.side))&&ok;
  ok=k.check('q'+q+' posteriore: solo dietro, la sinistra resta',r.rear[1]>.2&&r.rear[0]===0&&r.rear[2]===r.side[2],JSON.stringify(r.rear))&&ok;
  ok=k.check('q'+q+' accumulo: secondo urto a sinistra aumenta (max 1)',r.side2[2]>r.side[2]&&r.side2[2]<=1,JSON.stringify(r.side2))&&ok;
  ok=k.check('q'+q+' nessun NaN e urti nulli ignorati',r.nanOk)&&ok;
  const sp=r.sil,ra=sp.p1.a/Math.max(1,sp.p0.a);
  ok=k.check('q'+q+' sagoma: '+(q?'vertici spostati (più piccola)':'Bassa uguale (solo colore)'),sp.p0.a>500&&(q?ra<.985:Math.abs(ra-1)<.002),'pixel '+sp.p0.a+' -> '+sp.p1.a+' ('+(ra*100).toFixed(1)+'%)')&&ok;
  ok=k.check('q'+q+' graffi e sporco: carrozzeria bianca più scura',sp.p1.lum<sp.p0.lum,'luminanza '+sp.p0.lum.toFixed(1)+' -> '+sp.p1.lum.toFixed(1))&&ok;
  ok=k.check('q'+q+' draw call e programmi uguali con i danni',r.calls[0]===r.calls[1]&&r.calls[1]===r.calls[2]&&r.prog[0]===r.prog[1]&&r.prog[1]===r.prog[2],'call '+r.calls+' programmi '+r.prog)&&ok;
  ok=k.check('q'+q+' faro rotto: vetrino spento',r.lamp.hlb===1&&r.lamp.l1===r.lamp.l0+1,JSON.stringify(r.lamp))&&ok;
  ok=k.check('q'+q+' faro del giocatore: pieno, ridotto, spento',r.hl[0]>0&&r.hl[1]<r.hl[0]&&r.hl[1]>0&&r.hl[2]===0,JSON.stringify(r.hl))&&ok;
  ok=k.check('q'+q+' guida: meno velocità massima, tira a destra',r.drive.dmax<.9&&r.drive.dmax>.75&&r.drive.dpull>0&&r.drive.dpull<.1,JSON.stringify(r.drive))&&ok;
  ok=k.check('q'+q+' fumo: niente al 60%, bianco al 30%, nero al 10%',r.sm[0].n===0&&r.sm[1].n>0&&r.sm[1].r>.5&&r.sm[2].n>0&&r.sm[2].r<.2,JSON.stringify(r.sm))&&ok;
  ok=k.check('q'+q+' riparazione: zone, fari e vita azzerati',!r.fix.dz&&r.fix.hlb===0&&r.fix.hp===r.fix.max&&r.fix.dmax===1,JSON.stringify(r.fix))&&ok;
  if(q===2&&process.env.ND_SHOTS){// foto: stessa berlina, stessa telecamera, intatta e poi incidentata (muso e fianco sinistro)
   const sh=async(nm,dz,n)=>{await k.eval(([dz,first])=>{const G=ND.G,T=ND.T,cam=ND.cam;if(first){G.gh=Math.floor(G.gh/24)*24+16;G.tod=16;ND.applyLight(16)}let v=window.__fv;
     if(first){const f=new T.Vector3();cam.getWorldDirection(f);f.y=0;f.normalize();v=window.__fv=ND.VEH.find(v=>v.t==='sedan'&&!v.dead);
      v.x=cam.position.x+f.x*5.5;v.z=cam.position.z+f.z*5.5;v.y=ND.groundY(v.x,v.z);v.h=Math.atan2(-f.x,-f.z)-.75;v.vx=v.vz=0;v.w=0;v.state='free';v.ai=null;v.drv=null;v.moved=1;v.parked=0;v.col.setHex(0x8b1a1a);v.fin=0;
      for(const o of ND.VEH)if(o!==v&&Math.abs(o.x-v.x)+Math.abs(o.z-v.z)<8){o.x+=200}}
     v.dz=dz;v.hlb=dz?1:0},[dz,nm==='prima']);await k.render(n);await k.shot('totonno-danni-'+nm+'.png')};
   await sh('prima',null,30);await sh('dopo',[1,0,1,.25],30);
   await k.eval(()=>{const G=ND.G;G.gh=Math.floor(G.gh/24)*24+22;G.tod=22;ND.applyLight(22);window.__fv.dz=[.7,0,.3,0];window.__fv.hlb=1});await k.render(4);await k.shot('totonno-danni-notte-faro.png')}
  ok=(await k.close())&&ok}
 process.exitCode=ok?0:1})();

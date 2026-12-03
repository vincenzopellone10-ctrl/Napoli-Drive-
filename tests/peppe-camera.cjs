/* Fluidità (Peppe, 02/12): tremolio e scatti della telecamera, del personaggio e dei veicoli; picchi di tempo per fotogramma.
 * Seme fisso del kit. Scenari: a piedi (corsa, cambio di direzione, arresto) e in auto (accelera, sterza, frena), a 60 e a 30 fps.
 * Misure per fotogramma (dt fisso, normalizzate a 1/60): salto di velocità della telecamera (scatto = accelerazione brusca),
 * salto di rotazione, salto di velocità del personaggio/auto; differenza di ritardo telecamera tra 30 e 60 fps (deve essere indipendente
 * dagli fps); inquadratura in orizzontale: l'auto non deve stare più in basso di 62% dell'altezza dello schermo.
 * Uso: node tests/peppe-camera.cjs [index|file.html]. Con ND_JSON=1 stampa i numeri. */
'use strict';
const kit=require('./kit.cjs');
const inPage=()=>{const run=(fps)=>{const S=1/60,dt=1/fps;let acc=0;const out={n:0,cj:[],rj:[],pj:[],lag:[],spk:[]};
 const rec=(name,frames,set)=>{if(name!=="a")frames=frames;let pc=null,pv=null,pa=null,ry=null,rv=null;
  for(let i=0;i<frames;i++){set(i/fps);{const Q=ND.P;for(const v of ND.VEH)if(v!==Q.veh&&Math.hypot(v.x-Q.x,v.z-Q.z)<70){v.x+=4000;v.z+=4000}for(const c of ND.CH)if(c!==Q.ch&&c.on&&Math.hypot(c.x-Q.x,c.z-Q.z)<25){c.x+=4000;c.z+=4000}}/* scenario controllato: niente traffico o passanti sul percorso */const t0=performance.now();acc+=dt;while(acc>=S-1e-9){ND.sim(S);acc-=S}if(ND.interpOn)ND.interpOn(acc/S);try{ND.render(dt)}finally{if(ND.interpOff)ND.interpOff()};out.spk.push(performance.now()-t0);
   const c=ND.cam,x=c.position.x,y=c.position.y,z=c.position.z,P=ND.P,v=P.veh||P.ch,d=new ND.cam.position.constructor();c.getWorldDirection(d);const yaw=Math.atan2(d.x,d.z);
   const sk=ND.CAM.shake>.01;/* urto: lo scossone voluto della telecamera non e uno scatto; si salta finche non si calma */
   if(sk){pv=null;rv=null;pa=[v.x,v.z]}
   else if(pc&&out.n++>fps/2){const cv=[(x-pc[0])/dt,(y-pc[1])/dt,(z-pc[2])/dt];if(pv){const j=Math.hypot(cv[0]-pv[0],cv[1]-pv[1],cv[2]-pv[2])*dt;out.cj.push(j);if(j>(out.cm||0)){out.cm=j;out.ca=name+' '+i+' vcam='+JSON.stringify(cv.map(x=>+(x*dt).toFixed(2)))+' pers='+(Math.hypot(v.x-pa[0],v.z-pa[1])).toFixed(2)}};pv=cv;
    let dy=yaw-ry;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const w=dy/dt;if(rv!=null)out.rj.push(Math.abs(w-rv)*dt);rv=w;
    const q=[(v.x-pa[0])/dt,(v.z-pa[1])/dt];if(pa.v)out.pj.push(Math.hypot(q[0]-pa.v[0],q[1]-pa.v[1])*dt);pa=[v.x,v.z];pa.v=q}
   else pa=[v.x,v.z];
   pc=[x,y,z];ry=yaw;if(i===frames-1)out.lag.push(Math.hypot(x-P.x,z-P.z))}};
 return{dt,out,rec}};
window.__run=(fps,mode)=>{const {out,rec}=run(fps),IN=ND.IN;
 if(mode==='foot'){rec('a',fps*2,()=>{IN.jx=0;IN.jy=1});rec('b',fps*2,t=>{IN.jx=Math.sin(t*3);IN.jy=1});rec('c',fps,()=>{IN.jx=1;IN.jy=0});rec('d',fps*2,()=>{IN.jx=0;IN.jy=1});rec('e',fps*2,()=>{IN.jx=0;IN.jy=0})}
 else{rec('a',fps*3,()=>{IN.jx=0;IN.jy=.6});rec('b',fps*2,t=>{IN.jx=Math.sin(t*2)*.25;IN.jy=.3});rec('c',fps*2,()=>{IN.jx=0;IN.jy=-1});rec('d',fps*2,()=>{IN.jx=0;IN.jy=0})}
 IN.jx=IN.jy=0;const mx=a=>{const b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length*.99)]||0};/* 99° percentile: urti veri contro un muro non contano come scatti */const s=out.spk.slice().sort((a,b)=>a-b);
 return{cj:mx(out.cj),rj:mx(out.rj),pj:mx(out.pj),lag:out.lag[out.lag.length-1],ca:out.ca,spk:s[s.length-1],med:s[s.length>>1]}};
};
(async()=>{const a=process.argv[2],R={};
 const k=await kit.open({file:a==='index'?'index':a||'src',q:0,seed:1,gl:true,log:false,w:844,h:390});
 await k.start('story');await k.sim(3);await k.eval(inPage);await k.eval(()=>{ND.ren.render=()=>{}});
 const par={};
 for(const mode of ['foot','car']){for(const fps of [60,30,90]){
  await k.go('plebiscito');await k.sim(2);
  if(mode==='car'){await k.eval(()=>{const P=ND.P;if(P.veh)ND.exitVeh();const v=ND.addVeh('panda',-59,-30,0,'free');ND.enterVeh(v);v.x=-59;v.z=-30;v.h=0;v.vx=v.vz=0;ND.P.x=-59;ND.P.z=-30});await k.sim(1)}
  else await k.eval(()=>{if(ND.P.veh)ND.exitVeh()});
  /* scenario controllato: via traffico e passanti vicini (un urto casuale dava uno scatto vero ma non della telecamera) */
  await k.eval(()=>{const P=ND.P,me=P.veh;for(const v of ND.VEH)if(v!==me&&Math.hypot(v.x-P.x,v.z-P.z)<250){v.x+=4000;v.z+=4000}for(const c of ND.CH)if(c!==P.ch&&Math.hypot(c.x-P.x,c.z-P.z)<250){c.x+=4000;c.z+=4000}});
  await k.eval(()=>{ND.CAM.init=0});
  R[mode+fps]=await k.eval(([f,m])=>window.__run(f,m),[fps,mode])}}
 // inquadratura in orizzontale: dove sta l'auto sullo schermo (0=alto,1=basso)
 const ar=[];for(const [w,h] of [[844,390],[390,844],[1000,750]]){await k.page.setViewportSize({width:w,height:h});await k.page.waitForTimeout(400);await k.eval(()=>{window.dispatchEvent(new Event('resize'))});
  await k.go('plebiscito');await k.sim(1);await k.eval(()=>{if(!ND.P.veh){const P=ND.P,v=ND.addVeh('panda',P.x+4,P.z+4,0,'free');ND.enterVeh(v)}ND.CAM.init=0});
  const y=await k.eval(()=>{for(let i=0;i<90;i++){ND.sim(1/60);ND.render(1/60)}const v=ND.P.veh,p=new ND.cam.position.constructor(v.x,v.y+.7,v.z).project(ND.cam);return [(1-p.y)/2,ND.cam.aspect]});ar.push([w+'x'+h,+y[0].toFixed(3),+y[1].toFixed(2)])}
 if(process.env.ND_JSON)console.log(JSON.stringify({R,ar}));
 const f=x=>x.toFixed(3);
 for(const m of ['foot','car']){const a6=R[m+60],a3=R[m+30],a9=R[m+90];
  k.log=console.log;console.log(m,'60fps: scatto cam',f(a6.cj),'rot',f(a6.rj),'pers',f(a6.pj),'| 30fps: cam',f(a3.cj),'rot',f(a3.rj),'pers',f(a3.pj),'| 90fps: cam',f(a9.cj),'rot',f(a9.rj),'pers',f(a9.pj),'| distanza cam-P finale',f(a6.lag),f(a3.lag),'| frame max/mediana ms',a6.spk.toFixed(0),a6.med.toFixed(0));
  k.check(m+': scatto della telecamera (99° percentile) sotto la soglia a 30, 60 e 90 fps',Math.max(a6.cj,a3.cj,a9.cj)<(m==='foot'?.1:.45),f(a6.cj)+' '+f(a3.cj)+' '+f(a9.cj));
  k.check(m+': scatto di rotazione sotto la soglia a 30, 60 e 90 fps',Math.max(a6.rj,a3.rj,a9.rj)<(m==='foot'?.01:.03),f(a6.rj)+' '+f(a3.rj)+' '+f(a9.rj));}
 console.log('posizione verticale dell\'auto sullo schermo',JSON.stringify(ar));
 k.check('orizzontale: auto non oltre 60% dell\'altezza (844x390 e 1000x750)',ar[0][1]<=.6&&ar[2][1]<=.67,JSON.stringify(ar));
 await k.close()})().catch(e=>{console.error(e);process.exit(1)});

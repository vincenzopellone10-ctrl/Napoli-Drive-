/* Camminata fluida e stabile del giocatore (Nunzia). Seme fisso (seed 7). Misure, tutte sul giocatore a piedi:
 * 1) fluidità: ciclo di gioco simulato a 30 e 60 fps (passi fissi 1/60 + interpOn come il gioco vero), camminata e corsa a regime:
 *    "salto" = massimo scarto del movimento tra due fotogrammi dal valore atteso (posizione del personaggio e della telecamera in mm, direzione in gradi);
 * 2) scivolamento dei piedi in mm per passo (cammino percorso dal piede a terra) in camminata, corsa e furtiva;
 * 3) tremolio da fermo (massimo spostamento di scarpe e bacino tra fotogrammi in mm, 2 s);
 * 4) transizioni fermo>camminata>corsa>camminata>fermo: massimo salto della fase del passo e delle scarpe (mm/fotogramma);
 * 5) salita su un cordolo: massimo salto verticale del personaggio e quanto le scarpe affondano sotto il terreno.
 * Uso: node tests/nunzia-camminata-fluida.cjs [src|index]   (con ND_MISURA=1 non fallisce, stampa solo i numeri) */
'use strict';
const kit=require('./kit.cjs');
const SOLO=!!process.env.ND_MISURA;
(async()=>{
 const k=await kit.open({file:process.argv[2]||'src',q:1,log:true,seed:7});await k.start('story');await k.go('plebiscito');
 const R=await k.eval(()=>{
  window.__offscreen=1;const c=ND.P.ch,cr=ND.CR(),sh=cr.shoe.instanceMatrix.array,PI=Math.PI,out={};
  const away=()=>{for(const v of ND.VEH)if(Math.hypot(v.x-c.x,v.z-c.z)<60){v.x+=4000;v.z+=4000}};
  const clear=()=>{c.state='foot';c.vs=0;c.spd=0;c.crT=0;c.crouch=0;c.jy=0;c.vy=0;c.mdx=0;c.mdz=1;c.ph=0;c.gS=0;c.vr=0;c.tilt=0;ND.IN.jx=0;ND.IN.jy=0;ND.IN.aux=0;ND.CAM.init=0;ND.CAM.yaw=0;c.h=0};
  // punto libero e piano
  let X=null,Z=null;/* una striscia libera lunga 24 m verso +z (larga 3 m, quota piana) */for(let r=0;r<160&&X==null;r+=4)for(let a=0;a<6.28&&X==null;a+=.3){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;let ok=1;for(let d=-2;d<=24&&ok;d+=.5)for(let l=-1.5;l<=1.5&&ok;l+=.75)if(ND.solidAt(x+l,z+d)||Math.abs(ND.groundY(x+l,z+d)-ND.groundY(x,z))>.03)ok=0;if(ok){X=x;Z=z}}
  if(X==null)return{err:'nessun punto libero'};
  const place=(x,z,h)=>{clear();c.x=x;c.z=z;c.px=x;c.pz=z;c.y=ND.groundY(x,z);c.h=h||0;ND.P.x=x;ND.P.z=z;ND.CAM.yaw=h||0;ND.CAM.init=0};
  // un fotogramma "come il gioco": acc, passi fissi, interpolazione, telecamera, personaggi
  let acc=0;const frame=(dt)=>{acc+=dt;let n=0;while(acc>=1/60-1e-9&&n<5){away();ND.sim(1/60);acc-=1/60;n++}if(acc<0)acc=0;ND.interpOn(acc*60);const x=ND.P.ch.x,z=ND.P.ch.z,h=ND.P.ch.h,y=ND.P.ch.y;ND.camUpdate(dt);ND.charRender();const cp=ND.cam.position;const sp=[0,1].map(s=>{const o=(c.i*2+s)*16+12;return[sh[o],sh[o+1],sh[o+2]]});const r={x,z,h,y,cx:cp.x,cy:cp.y,cz:cp.z,sp};ND.interpOff();return r};
  // 1) fluidita'
  let rs=12345;const rr=()=>(rs=(rs*1664525+1013904223)>>>0)/4294967296;const flu=(jy,aux,fps,jit)=>{place(X,Z,0);ND.IN.jy=jy;ND.IN.aux=aux;const F=[];let dt=1/fps;for(let i=0;i<fps*5;i++){if(jit)dt=(1+.5*(rr()-.5))/fps;const f=frame(dt);f.dt=dt;F.push(f);if(i==0)ND.CAM.yaw=0}
   const G=F.slice(fps*2.5);let pj=0,hj=0,cj=0,yj=0;const v=Math.hypot(G[G.length-1].x-G[0].x,G[G.length-1].z-G[0].z)/G.slice(1).reduce((q,f)=>q+f.dt,0);
   for(let i=1;i<G.length;i++){const d=Math.hypot(G[i].x-G[i-1].x,G[i].z-G[i-1].z);pj=Math.max(pj,Math.abs(d-v*G[i].dt));let dh=G[i].h-G[i-1].h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));hj=Math.max(hj,Math.abs(dh));
    if(i>1&&!jit){const e=[G[i].cx-G[i-1].cx-(G[i-1].cx-G[i-2].cx),G[i].cz-G[i-1].cz-(G[i-1].cz-G[i-2].cz),G[i].cy-G[i-1].cy-(G[i-1].cy-G[i-2].cy)];cj=Math.max(cj,Math.hypot(...e));yj=Math.max(yj,Math.abs(G[i].y-2*G[i-1].y+G[i-2].y))}}
   return{v:+v.toFixed(2),posMm:+(pj*1000).toFixed(2),angGrad:+(hj*180/PI).toFixed(3),camMm:+(cj*1000).toFixed(2),yMm:+(yj*1000).toFixed(2)}};
  for(const[n,jy,aux]of[['cammina',.9,0],['corre',1,1]])for(const fps of[30,60])out['flu_'+n+'_'+fps]=flu(jy,aux,fps);
  out.flu_vario_corre=flu(1,1,60,1);out.flu_vario_cammina=flu(.9,0,45,1);
  // cambio direzione: a regime la direzione gira di 90 gradi di colpo (joystick); si misura l'angolo massimo per fotogramma a 60 fps e il tempo per ruotare di 80 gradi
  {place(X,Z,0);ND.IN.jy=1;ND.IN.aux=1;for(let i=0;i<120;i++)frame(1/60);ND.IN.jx=1;ND.IN.jy=0;let h0=c.h,mx=0,t80=-1,hs=[];for(let i=0;i<90;i++){const f=frame(1/60);hs.push(f.h);if(i)mx=Math.max(mx,Math.abs(Math.atan2(Math.sin(f.h-hs[i-1]),Math.cos(f.h-hs[i-1]))));if(t80<0&&Math.abs(f.h-h0)>80*PI/180)t80=(i+1)/60}
   out.curva={maxGradFot:+(mx*180/PI).toFixed(2),t80:+t80.toFixed(2),velFinale:+c.spd.toFixed(2)}}
  // avvio e arresto: dal fermo alla corsa e ritorno; massima variazione di velocita' tra due fotogrammi (mm/fotogramma, a 60 fps) = scatto dell'accelerazione
  {place(X,Z,0);for(let i=0;i<20;i++)frame(1/60);const vv=[];let pr=null;for(const[n,jy,aux]of[[90,1,1],[90,0,0]]){ND.IN.jy=jy;ND.IN.aux=aux;for(let i=0;i<n;i++){const f=frame(1/60);if(pr)vv.push(Math.hypot(f.x-pr.x,f.z-pr.z));pr=f}}
   let jk=0;for(let i=2;i<vv.length;i++)jk=Math.max(jk,Math.abs(vv[i]-2*vv[i-1]+vv[i-2]));let a1=0;for(let i=1;i<vv.length;i++)a1=Math.max(a1,Math.abs(vv[i]-vv[i-1]));out.avvio={accMaxMm:+(a1*1000).toFixed(2),scattoMm:+(jk*1000).toFixed(3)}}
  // 2) scivolamento: per ogni appoggio (piede piu' basso <6 cm) si somma il cammino del piede sul terreno
  const slip=(gait,jy,aux)=>{ND.SET.gait=gait;place(X,Z,0);ND.IN.jy=jy;ND.IN.aux=aux;ND.IN.jx=0;const L=[];let prev=null,cur=0,cn=0,bx=c.x,bz=c.z;
   for(let i=0;i<60*8;i++){const f=frame(1/60);const bump=Math.abs(Math.hypot(c.x-bx,c.z-bz)-(c.spd||0)/60)>.01;bx=c.x;bz=c.z;if(i<150)continue;if(bump){prev=null;cur=0;cn=0;continue}/* urto o spinta di un ostacolo: non e' passo */const hh=ND.groundY(f.x,f.z),p=f.sp.map(q=>[q[0],q[1]-c.y,q[2]]),s=p[0][1]<=p[1][1]?0:1,pe=p[s];
    if(pe[1]<.06&&prev&&prev.s===s){cur+=Math.hypot(pe[0]-prev.p[0],pe[2]-prev.p[2]);cn++}else{if(prev&&cn>2){L.push(cur)}cur=0;cn=0}
    prev=pe[1]<.06?{s,p:pe}:null}
   ND.IN.jy=0;ND.IN.aux=0;ND.SET.gait='gangster';const m=L.reduce((a,b)=>a+b,0)/Math.max(1,L.length);return{passi:L.length,medioMm:+(m*1000).toFixed(1),maxMm:+(Math.max(0,...L)*1000).toFixed(1)}};
  out.sl_camm=slip('gangster',.9,0);out.sl_corsa=slip('gangster',1,1);out.sl_furt=slip('furtiva',.9,0);
  // 3) tremolio da fermo
  {place(X,Z,0);ND.IN.jy=0;for(let i=0;i<60;i++)frame(1/60);let pr=null,mx=0,my=0,mp=0;const ph0=c.ph;for(let i=0;i<120;i++){const f=frame(1/60);if(pr){mx=Math.max(mx,Math.hypot(f.x-pr.x,f.z-pr.z),...f.sp.map((q,s)=>Math.hypot(q[0]-pr.sp[s][0],q[1]-pr.sp[s][1],q[2]-pr.sp[s][2])));my=Math.max(my,Math.abs(f.y-pr.y));mp=Math.max(mp,Math.abs(f.h-pr.h))}pr=f}
   out.fermo={maxMm:+(mx*1000).toFixed(3),yMm:+(my*1000).toFixed(3),hGrad:+(mp*180/PI).toFixed(4),spd:c.spd}}
  // 4) transizioni
  {place(X,Z,0);const prof=[[40,0,0],[120,.9,0],[120,1,1],[120,.9,0],[90,0,0],[60,.5,0],[60,0,0]];let pr=null,mph=0,msh=0,mshN=0;let prph=c.ph;
   for(const[n,jy,aux]of prof){ND.IN.jy=jy;ND.IN.aux=aux;for(let i=0;i<n;i++){const f=frame(1/60);const lo=f.sp.map(q=>[q[0]-f.x,q[1]-f.y,q[2]-f.z]);const ca=Math.cos(f.h),sa=Math.sin(f.h);const L2=lo.map(q=>[q[0]*ca-q[2]*sa,q[1],q[0]*sa+q[2]*ca]);
     if(pr){for(let s=0;s<2;s++)msh=Math.max(msh,Math.hypot(L2[s][0]-pr[s][0],L2[s][1]-pr[s][1],L2[s][2]-pr[s][2]))}pr=L2;mph=Math.max(mph,Math.abs(c.ph-prph));prph=c.ph}}
   out.trans={faseMax:+mph.toFixed(3),scarpaMm:+(msh*1000).toFixed(1)}}
  // 5) cordolo: cerca un salto di quota di 8-30 cm tra due punti a 15 cm
  {let found=null;for(let r=0;r<260&&!found;r+=6)for(let a=0;a<6.28&&!found;a+=.17){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;for(let b=0;b<6.28&&!found;b+=.7){const dx=Math.sin(b),dz=Math.cos(b),y0=ND.groundY(x,z),y1=ND.groundY(x+dx*.15,z+dz*.15);if(y1-y0>.08&&y1-y0<.35&&!ND.solidAt(x-dx*4,z-dz*4)&&!ND.solidAt(x+dx*4,z+dz*4)&&Math.abs(ND.groundY(x-dx*4,z-dz*4)-y0)<.03&&Math.abs(ND.groundY(x+dx*4,z+dz*4)-y1)<.03)found={x,z,dx,dz,dy:y1-y0}}}
   if(found){const h=Math.atan2(found.dx,found.dz);let mj=0,sink=0,dbg=null;for(const d0 of[4.6,5,5.4,5.8]){place(found.x-found.dx*d0,found.z-found.dz*d0,h);ND.IN.jy=.9;let pr=null;for(let i=0;i<170;i++){const f=frame(1/60);if(pr)mj=Math.max(mj,Math.abs(f.y-pr.y));pr=f;{const q=f.sp[0][1]<=f.sp[1][1]?f.sp[0]:f.sp[1];const sk=ND.groundY(q[0],q[2])-(q[1]-.04);if(sk>sink){sink=sk;dbg=[d0,i,+f.y.toFixed(3),+q[1].toFixed(3)]}}}}
    out.cordolo={altezzaMm:+(found.dy*1000).toFixed(0),saltoMaxMm:+(mj*1000).toFixed(1),affondaMm:+(sink*1000).toFixed(1),dbg}}else out.cordolo=null}
  ND.IN.jy=0;ND.IN.aux=0;ND.SET.gait='gangster';return out});
 if(R.err){k.check('punto libero',0,R.err);await k.close();return}
 console.log(JSON.stringify(R,null,1));
 if(!SOLO){
  for(const n of['cammina','corre'])for(const f of[30,60]){const o=R['flu_'+n+'_'+f];k.check(n+' '+f+' fps: salto di posizione '+o.posMm+' mm (v '+o.v+' m/s)',o.posMm<=(f===30?12:6));k.check(n+' '+f+' fps: salto di direzione '+o.angGrad+' gradi',o.angGrad<=.5);k.check(n+' '+f+' fps: telecamera liscia '+o.camMm+' mm',o.camMm<=(f===30?8:4));k.check(n+' '+f+' fps: altezza liscia '+o.yMm+' mm',o.yMm<=3)}
  for(const n of['flu_vario_corre','flu_vario_cammina']){const o=R[n];k.check(n+': tempo dei fotogrammi irregolare: posizione '+o.posMm+' mm, direzione '+o.angGrad+' gradi',o.posMm<=8&&o.angGrad<=.5)}
  k.check('cambio di direzione progressivo ('+R.curva.maxGradFot+' gradi per fotogramma) e reattivo ('+R.curva.t80+' s per 80 gradi)',R.curva.maxGradFot<=14&&R.curva.t80>0&&R.curva.t80<=.35);
  for(const[n,o,m]of[['camminata',R.sl_camm,60],['corsa',R.sl_corsa,150],['furtiva',R.sl_furt,60]])k.check(n+': piede a terra scivola '+o.medioMm+' mm per passo (max '+o.maxMm+', '+o.passi+' appoggi)',o.passi>=4&&o.medioMm<=m&&o.maxMm<=m*2.5);
  k.check('avvio e arresto: variazione di velocita\' per fotogramma '+R.avvio.accMaxMm+' mm, scatto '+R.avvio.scattoMm+' mm',R.avvio.accMaxMm<=17&&R.avvio.scattoMm<=9);
  k.check('fermo: tremolio '+R.fermo.maxMm+' mm tra fotogrammi',R.fermo.maxMm<=1&&R.fermo.yMm<=.5&&R.fermo.hGrad<=.01);
  k.check('transizioni: salto di fase '+R.trans.faseMax+' rad, scarpe '+R.trans.scarpaMm+' mm per fotogramma',R.trans.faseMax<=.5&&R.trans.scarpaMm<=300);
  k.check('cordolo: provato',!!R.cordolo);if(R.cordolo){k.check('cordolo '+R.cordolo.altezzaMm+' mm: salto verticale per fotogramma '+R.cordolo.saltoMaxMm+' mm',R.cordolo.saltoMaxMm<=R.cordolo.altezzaMm*.45);k.check('cordolo: scarpe sotto il terreno al massimo '+R.cordolo.affondaMm+' mm',R.cordolo.affondaMm<=90)}
 }
 const e=await k.collect();k.check('nessun errore',!e.length,e.join('|'));
 process.exitCode=await k.close()?0:1;
})();

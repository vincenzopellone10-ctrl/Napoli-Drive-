/* Prova del LOD delle chiome degli alberi (Pasquale, fase D3, 16/12): oltre QL.tl la chioma e' a 20 triangoli invece di 80.
 * Confronta nello STESSO gioco il livello spento (QL.tl enorme = tutte le chiome intere, come prima) e quello acceso, in 4 punti: Toledo a piedi, Toledo in auto, Garibaldi, campagna.
 * Misura triangoli e draw call (media di 6 fotogrammi) e confronta l'immagine (vicino alla camera, metà bassa, quasi uguale).
 * Uso: node tests/pasquale-lod-alberi.cjs [qualita 0/1/2, default 2] [cartella-foto]. */
const kit=require('./kit.cjs'),path=require('path'),fs=require('fs');
(async()=>{const q=+(process.argv[2]||2),dir=process.argv[3];
 const k=await kit.open({q,log:false,seed:12345});await k.start('story');
 const tl=await k.eval(()=>ND.QL[ND.QI()].tl);k.check('QL.tl presente e crescente con la qualità',tl>=50&&tl<=100,'tl '+tl);
 const pts={'toledo-piedi':kit.POINTS.toledo,'toledo-auto':Object.assign({veh:1},kit.POINTS.toledo),garibaldi:kit.POINTS.garibaldi,campagna:kit.POINTS.frignano};
 for(const id in pts){const pt=pts[id];await k.go(pt);await k.sim(20);
  const r=await k.eval(async([pt,tl])=>{ND.G.gh=11;ND.G.tod=11;ND.applyLight(11);
   if(pt.veh){const v=ND.addVeh('sedan',pt.x+3,pt.z,0,'parked');if(v)ND.enterVeh(v)}
   ND.CAM.init=0;
   let best=0,bn=-1;const L=ND.TREES.filter(t=>!t.reed);for(let a=0;a<6.3;a+=.3){ND.CAM.yaw=a;ND.drawFrame(1/60);let n=0;const dx0=Math.sin(a),dz0=Math.cos(a);for(const t of L){const dx=t.x-ND.cam.position.x,dz=t.z-ND.cam.position.z,d=Math.hypot(dx,dz);if(d>tl&&d<300&&(dx*-dx0+dz*-dz0)/d>.6)n++}if(n>bn){bn=n;best=a}}
   ND.CAM.yaw=best;ND.CAM.init=0;for(let i=0;i<30;i++)ND.drawFrame(1/60);
   const M=()=>{let c=0,t=0;for(let i=0;i<6;i++){const s=ND.drawFrame(1/60);c+=s.calls;t+=s.tris}return[c/6,t/6]},img=()=>{for(let i=0;i<3;i++)ND.drawFrame(1/60);return ND.ren.domElement.toDataURL('image/png')},o={};
   const q0=ND.QL[ND.QI()].tl;ND.QL[ND.QI()].tl=1e9;ND.instCull(1);o.m0=M();o.i0=img();ND.QL[ND.QI()].tl=q0;ND.instCull(1);o.m1=M();o.i1=img();o.fi=bn;
   const ld=u=>new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);res(g.getImageData(0,0,im.width,im.height))};im.src=u}),A=await ld(o.i0),B=await ld(o.i1);let nAll=0,nLow=0;const w=A.width,h=A.height;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4,d=Math.abs(A.data[j]-B.data[j])+Math.abs(A.data[j+1]-B.data[j+1])+Math.abs(A.data[j+2]-B.data[j+2]);if(d>30){nAll++;if(y>=h/2)nLow++}}
   o.diffAll=100*nAll/(w*h);o.diffLow=100*nLow/(w*h/2);o.url0=o.i0;o.url=o.i1;delete o.i0;delete o.i1;return o},[pt,tl]);
  const dT=100*(1-r.m1[1]/r.m0[1]),dC=r.m1[0]-r.m0[0];
  console.log(id.padEnd(13),'tri',Math.round(r.m0[1]),'->',Math.round(r.m1[1]),'(-'+dT.toFixed(1)+'%)','call',Math.round(r.m0[0]),'->',Math.round(r.m1[0]),'('+(dC>=0?'+':'')+dC.toFixed(1)+')','chiome lontane',r.fi,'diff pixel>30 tutta',r.diffAll.toFixed(2)+'%','metà bassa',r.diffLow.toFixed(2)+'%');
  k.check(id+': draw call non oltre +2',dC<=2,(dC>=0?'+':'')+dC.toFixed(1));
  k.check(id+': i triangoli non crescono',dT>=0,dT.toFixed(1)+'%');
  if(!pt.veh){k.check(id+': metà bassa quasi uguale (pixel>30 sotto 0,3%)',r.diffLow<.3,r.diffLow.toFixed(3)+'%');k.check(id+': immagine intera quasi uguale (sotto 4%)',r.diffAll<4,r.diffAll.toFixed(2)+'%')}
  if(dir){fs.mkdirSync(dir,{recursive:true});for(const[n,u]of[['prima',r.url0],['dopo',r.url]])fs.writeFileSync(path.join(dir,'pasquale-lod-alberi-q'+q+'-'+id+'-'+n+'.png'),Buffer.from(u.split(',')[1],'base64'))}}
 await k.close()})();

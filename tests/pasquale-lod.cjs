/* Prova del LOD per distanza (Pasquale, fase D2, 16/12): personaggi lontani = 1 mesh a pochi spicchi con le gambe animate nello shader (buildFar, QL.cl).
 * Confronta nello STESSO gioco il livello spento (QL.cl enorme = tutti interi, come prima) e quello acceso, in 4 punti: Toledo a piedi, Toledo in auto, Garibaldi, campagna (Frignano).
 * Misura triangoli e draw call (media di 6 fotogrammi, ombre comprese), scrive la percentuale, e confronta l'immagine: vicino alla camera (metà bassa) la differenza deve essere minima.
 * Uso: node tests/pasquale-lod.cjs [qualita 0/1/2, default 2] [cartella-foto]. Nel browser di prova niente scheda grafica: contano triangoli e chiamate, non gli fps. */
const kit=require('./kit.cjs'),path=require('path'),fs=require('fs');
(async()=>{const q=+(process.argv[2]||2),dir=process.argv[3];
 const k=await kit.open({q,log:false,seed:12345});await k.start('story');
 const cl=await k.eval(()=>ND.QL[ND.QI()].cl);k.check('QL.cl presente e crescente con la qualità',cl>=30&&cl<=60,'cl '+cl);
 const pts={'toledo-piedi':kit.POINTS.toledo,'toledo-auto':Object.assign({veh:1},kit.POINTS.toledo),garibaldi:kit.POINTS.garibaldi,campagna:kit.POINTS.frignano};
 const MIN=[3,8,6][q];/*Bassa ha 30 passanti e forme gia' semplici: calo minore*/let sT0=0,sT1=0,sC0=0,sC1=0;
 for(const id in pts){const pt=pts[id];await k.go(pt);await k.sim(20);
  const r=await k.eval(async([pt,cl])=>{ND.G.gh=11;ND.G.tod=11;ND.applyLight(11);
   if(pt.veh){const v=ND.addVeh('sedan',pt.x+3,pt.z,0,'parked');if(v)ND.enterVeh(v)}
   ND.CAM.init=0;
   // direzione col maggior numero di personaggi lontani (stesso colpo d'occhio nei due livelli)
   let best=0,bn=-1;for(let a=0;a<6.3;a+=.3){ND.CAM.yaw=a;ND.drawFrame(1/60);ND.cam.updateMatrixWorld();const f=new ND.T.Frustum();f.setFromProjectionMatrix(new ND.T.Matrix4().multiplyMatrices(ND.cam.projectionMatrix,ND.cam.matrixWorldInverse));let n=0;for(const c of ND.CH)if(c.vis&&c.role!=='player'&&Math.abs(c.x-ND.cam.position.x)+Math.abs(c.z-ND.cam.position.z)>cl&&f.containsPoint(new ND.T.Vector3(c.x,1,c.z)))n++;if(n>bn){bn=n;best=a}}
   ND.CAM.yaw=best;ND.CAM.init=0;for(let i=0;i<30;i++)ND.drawFrame(1/60);
   const M=()=>{let c=0,t=0;for(let i=0;i<6;i++){const s=ND.drawFrame(1/60);c+=s.calls;t+=s.tris}return[c/6,t/6]},img=()=>{for(let i=0;i<3;i++)ND.drawFrame(1/60);return ND.ren.domElement.toDataURL('image/png')},o={};
   ND.QL[ND.QI()].cl=1e9;o.m0=M();o.i0=img();ND.QL[ND.QI()].cl=cl;o.m1=M();o.i1=img();
   const far=ND.CF().b.count,vis=ND.CH.filter(c=>c.vis&&c.role!=='player').length;o.far=far;o.vis=vis;o.fi=bn;
   // differenza delle due immagini (in auto la telecamera segue il veicolo: solo triangoli e chiamate): tutta e metà bassa (vicino alla camera)
   const ld=u=>new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);res(g.getImageData(0,0,im.width,im.height))};im.src=u}),A=await ld(o.i0),B=await ld(o.i1);let nAll=0,nLow=0,sum=0;const w=A.width,h=A.height;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4,d=Math.abs(A.data[j]-B.data[j])+Math.abs(A.data[j+1]-B.data[j+1])+Math.abs(A.data[j+2]-B.data[j+2]);sum+=d;if(d>30){nAll++;if(y>=h/2)nLow++}}
   o.diffMean=sum/(w*h*3);o.diffAll=100*nAll/(w*h);o.diffLow=100*nLow/(w*h/2);o.url0=o.i0;o.url=o.i1;delete o.i0;delete o.i1;return o},[pt,cl]);
  const dT=100*(1-r.m1[1]/r.m0[1]),dC=100*(r.m1[0]/r.m0[0]-1);sT0+=r.m0[1];sT1+=r.m1[1];sC0+=r.m0[0];sC1+=r.m1[0];
  console.log(id.padEnd(13),'tri',Math.round(r.m0[1]),'->',Math.round(r.m1[1]),'('+(-dT).toFixed(1)+'%)','call',Math.round(r.m0[0]),'->',Math.round(r.m1[0]),'('+(dC>=0?'+':'')+dC.toFixed(1)+'%)','lontani',r.far,'su',r.vis,'diff immagine medio',r.diffMean.toFixed(2),'pixel>30 tutta',r.diffAll.toFixed(2)+'%','metà bassa',r.diffLow.toFixed(2)+'%');
  k.check(id+': i personaggi lontani esistono (il LOD lavora)',r.far>0,r.far+' pezzi-corpo');
  k.check(id+': triangoli in calo di almeno '+MIN+'% (qualità '+q+')',dT>=MIN,dT.toFixed(1)+'%');
  k.check(id+': draw call non oltre +3%',dC<=3,(dC>=0?'+':'')+dC.toFixed(1)+'%');
  if(!pt.veh){k.check(id+': immagine vicino alla camera quasi uguale (metà bassa, pixel>30 sotto 0,3%)',r.diffLow<.3,r.diffLow.toFixed(3)+'%');
  k.check(id+': immagine intera quasi uguale (pixel>30 sotto 4%: lontano si muovono foschia e nuvole)',r.diffAll<4,r.diffAll.toFixed(2)+'%')}
  if(dir){fs.mkdirSync(dir,{recursive:true});for(const[n,u]of[['prima',r.url0],['dopo',r.url]])fs.writeFileSync(path.join(dir,'pasquale-lod-q'+q+'-'+id+'-'+n+'.png'),Buffer.from(u.split(',')[1],'base64'))}}
 console.log('totale 4 punti: tri',(100*(sT1/sT0-1)).toFixed(1)+'%','call',(100*(sC1/sC0-1)).toFixed(1)+'%');
 // livelli del corpo: a piedi il giocatore resta intero, vicino e in scena nessuno è lontano
 const z=await k.eval(()=>{ND.QL[ND.QI()].cl=1e9;for(let i=0;i<3;i++)ND.drawFrame(1/60);return ND.CF().b.count});
 k.check('con il LOD spento nessun pezzo lontano si disegna',z===0,'pezzi '+z);
 await k.close()})();

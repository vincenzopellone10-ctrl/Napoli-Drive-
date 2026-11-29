/* Prova delle prestazioni (Pasquale, regole C5 e C7): draw call e triangoli nei 10 punti fissi del kit.
 * Sostituisce tests/misura.cjs di Nunzia (stessa misura, con media e istanze). Uso: node tests/prestazioni.cjs [file] [qualita] [cartella-foto]   (file: src|index|percorso, qualita 0/1/2, default src 1)
 * Con la cartella foto salva una foto per punto (pasquale-q1-toledo.png ...). Misure di tutto il fotogramma (ombre e post-processing compresi). */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',q=+(process.argv[3]||1),dir=process.argv[4];
 const k=await kit.open({file,q,log:false});await k.start('story');let mc=0,mt=0,sc=0,st=0,np=0;
 for(const id of Object.keys(kit.POINTS).filter(i=>!process.env.PUNTI||process.env.PUNTI.split(',').includes(i))){const pt=kit.POINTS[id];
  await k.go(id);const s=await k.eval(pt=>{ND.P.ch.h=0;ND.CAM.yaw=0;ND.CAM.init=0;if(!pt.night){ND.G.gh=Math.floor(ND.G.gh/24)*24+11;ND.G.tod=11;ND.applyLight(11)}for(let i=0;i<3;i++)ND.drawFrame(1/60);return ND.stats()},pt);
  mc=Math.max(mc,s.calls);mt=Math.max(mt,s.tris);sc+=s.calls;st+=s.tris;np++;
  console.log(id.padEnd(11),'call',String(s.calls).padStart(4),'tri',String(s.tris).padStart(8),'(scena+ombre',s.sceneCalls+'/'+s.sceneTris+')','oggetti',s.objVis,'istanze',s.instN,'geo',s.geometries,'tex',s.textures);
  if(dir)await k.shot(require('path').join(dir,'pasquale-q'+q+'-'+id+'.png'))}
 console.log('media',''.padEnd(5),'call',Math.round(sc/np),'tri',Math.round(st/np));
 k.check('draw call sotto 400 in tutti i punti',mc<400,'max '+mc);k.check('triangoli sotto 1 milione in tutti i punti',mt<1e6,'max '+mt);
 await k.close()})();

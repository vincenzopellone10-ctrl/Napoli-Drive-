/* Prova delle prestazioni (Pasquale, regole C5 e C7): draw call e triangoli nei 10 punti fissi del kit.
 * Sostituisce tests/misura.cjs di Nunzia (stessa misura, con media e istanze). Uso: node tests/prestazioni.cjs [file] [qualita] [cartella-foto]   (file: src|index|percorso, qualita 0/1/2, default src 1)
 * Con la cartella foto salva una foto per punto (pasquale-q1-toledo.png ...). Misure di tutto il fotogramma (ombre e post-processing compresi). */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',q=+(process.argv[3]||1),dir=process.argv[4];
 const k=await kit.open({file,q,log:false,seed:12345});await k.start('story');let mc=0,mt=0,sc=0,st=0,np=0,mp=0;
 for(const id of Object.keys(kit.POINTS).filter(i=>!process.env.PUNTI||process.env.PUNTI.split(',').includes(i))){const pt=kit.POINTS[id];
  await k.go(id);const s=await k.eval(pt=>{ND.P.ch.h=0;ND.CAM.yaw=0;ND.CAM.init=0;if(!pt.night){ND.G.gh=Math.floor(ND.G.gh/24)*24+11;ND.G.tod=11;ND.applyLight(11)}for(let i=0;i<3;i++)ND.drawFrame(1/60);return ND.stats()},pt);
  mp=Math.max(mp,s.programs);mc=Math.max(mc,s.calls);mt=Math.max(mt,s.tris);sc+=s.calls;st+=s.tris;np++;
  console.log(id.padEnd(11),'call',String(s.calls).padStart(4),'tri',String(s.tris).padStart(8),'(scena+ombre',s.sceneCalls+'/'+s.sceneTris+')','oggetti',s.objVis,'istanze',s.instN,'geo',s.geometries,'tex',s.textures);
  if(dir)await k.shot(require('path').join(dir,'pasquale-q'+q+'-'+id+'.png'))}
 console.log('media',''.padEnd(5),'call',Math.round(sc/np),'tri',Math.round(st/np));
 // Soglie per qualità (Pasquale, 03/12, rete di misura P0-3). Misurate al commit 96a54d1 con seme 12345 (massimo sui 10 punti / media) e alzate di circa il 20% di margine onesto:
 //   Bassa max 162 call, 342 k tri, media 115 call · Media max 221 call, 697 k tri, media 176 · Alta max 313 call, 1,05 M tri, media 205 · programmi 43/48/55 (dopo il warmUp, +10%).
 // Se un lavoro le supera, o è un peggioramento da spiegare, o la soglia si alza SOLO con la misura nuova scritta nel registro.
 const S=[{c:195,t:410e3,m:140,p:48},{c:265,t:840e3,m:215,p:54},{c:375,t:1.3e6,m:250,p:62}][q];
 k.check('draw call: massimo sotto '+S.c+' (qualità '+q+')',mc<=S.c,'max '+mc);k.check('draw call: media sotto '+S.m,sc/np<=S.m,'media '+Math.round(sc/np));
 k.check('triangoli: massimo sotto '+(S.t/1e3)+' mila',mt<=S.t,'max '+mt);k.check('programmi shader sotto '+S.p+' (il warmUp li compila tutti prima)',mp<=S.p,'max '+mp);
 await k.close()})();

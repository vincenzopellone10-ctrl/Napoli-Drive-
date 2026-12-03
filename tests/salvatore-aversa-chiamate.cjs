/* Chiamate di disegno ad Aversa su Media (Salvatore, Fase 3, 03/12/2026). Seme fisso, WebGL (SwiftShader), qualita Media.
 * Misura (come ND.stats(): scena + ombre) in 3 punti di Aversa x 4 direzioni di sguardo, dopo 14 fotogrammi (la visibilita dei blocchi si aggiorna ogni 12).
 * Prima: massimo 320 (Ingresso verso sud) e 314 (Parco Pozzi). Dopo: 216-230. Soglia 230 = massimo misurato dopo (216) + 6% per il traffico che cambia da un giro all'altro.
 * Toledo e Plebiscito non devono peggiorare: soglie = i massimi di prima (337 e 300), dopo erano 243-278 e 259-294.
 * Uso: node tests/salvatore-aversa-chiamate.cjs [index|percorso.html] */
'use strict';
const kit=require(process.env.ND_KIT||'./kit.cjs');
(async()=>{
 const a=process.argv[2],file=a==='index'?'index':a||'src';
 const k=await kit.open({file,q:1,seed:1,gl:true,log:false});await k.start('story');await k.sim(.5);
 const mis=async(x,z)=>{await k.go({x,z});let mx=0,w='';for(const yaw of[0,1.57,3.14,-1.57]){const c=await k.eval(yaw=>{ND.P.ch.h=yaw;ND.CAM.yaw=yaw;ND.CAM.init=0;ND.G.gh=Math.floor(ND.G.gh/24)*24+11;ND.G.tod=11;ND.applyLight(11);for(let i=0;i<14;i++)ND.render(1/60);ND.drawFrame(1/60);return ND.stats().calls},yaw);if(c>mx){mx=c;w=yaw}}return[mx,w]};
 let av=0,aw='';for(const [n,x,z] of[['ingresso',-213,-2526],['piazza',-200,-2770],['pozzi',-710,-2800]]){const [m,w]=await mis(x,z);k.log(n+' max '+m+' (sguardo '+w+')');if(m>av){av=m;aw=n+' '+w}}
 k.check('Aversa su Media sotto 230 chiamate (massimo di 3 punti x 4 direzioni)',av<230,av+' in '+aw);
 const t=(await mis(-2,-332))[0],p=(await mis(-59,62))[0];
 k.check('Toledo su Media non peggiore di prima (337)',t<=337,t);k.check('Plebiscito su Media non peggiore di prima (300)',p<=300,p);
 k.check('mesh accorpate al caricamento (mergeStatic)',await k.eval(()=>ND.MAT.merged>100),await k.eval(()=>ND.MAT.merged));
 await k.close()})();

/* Sfilata dei passanti (Nunzia): mette 14 passanti in fila davanti alla telecamera di giorno e fa la foto; conta donne e capi
 * (gonne, cappotti/giacche, borse, capelli raccolti/ricci/coda) e controlla che i pezzi disegnati siano quelli dei visibili.
 * Uso: node tests/vestiti.cjs [file] [foto.png] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]||'src',q:1});await k.start('story');await k.go('plebiscito');await k.sim(8,{offscreen:false});
 const st=await k.eval(()=>{const C=ND.CH.filter(c=>c.role==='civ'&&c.on);let gon=0,cap=0,bor=0,cap2=0,don=0;
  for(const c of C){if(c.skirtOn)gon++;if(c.coatOn)cap++;if(c.bagOn)bor++;if(c.hairX)cap2++;if(c.hs<1&&(c.longH||c.skirtOn||c.hairX||c.hairSt===2))don++}
  const P=ND.P.ch;P.h=0;ND.CAM.yaw=0;ND.CAM.init=0;ND.G.gh=Math.floor(ND.G.gh/24)*24+11;ND.G.tod=11;ND.applyLight(11);
  const F=C.slice(0,14);P.x=P.x;;F.forEach((c,j)=>{c.x=P.x-3.9+j*.6;c.z=P.z+3.4+(j%2)*1.1;c.y=ND.groundY(c.x,c.z);c.h=Math.PI+(j%3-1)*.5;c.spd=0;c.state='walk';c.loop=null;c.pin=1;c.talk=0});
  return{civ:C.length,gonne:gon,cappotti:cap,borse:bor,acconciature:cap2,donneStimate:don}});
 await k.render(3);
 const pz=await k.eval(()=>{const CR=ND.CR(),V=ND.CH.filter(c=>c.vis),n=f=>V.filter(f).length;
  return{vis:V.length,coat:[CR.coat?CR.coat.count:-1,n(c=>c.coatOn)],bag:[CR.bag?CR.bag.count:-1,n(c=>c.bagOn)],skirt:[CR.skirt.count,n(c=>c.skirtOn)],torso:[CR.torso.count,V.length]}});
 if(process.argv[3])await k.shot(process.argv[3]);
 console.log(JSON.stringify(st),JSON.stringify(pz));
 k.check('pezzi disegnati = personaggi visibili che li hanno',['coat','bag','skirt','torso'].every(x=>pz[x][0]===pz[x][1]||pz[x][0]===-1),JSON.stringify(pz));
 await k.sim(20);k.check('20 s senza errori',!k.errors().length);await k.close()})();

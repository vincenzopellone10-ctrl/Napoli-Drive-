/* Salvatore 19/12 (Caffè Borbone, Zona Industriale Pascarola): foto giorno, Alta, seme fisso, WebGL di prova (SwiftShader).
 * Uso: ND_TAG=prima|dopo node tools/foto-borbone.cjs  -> rapporti/foto/borbone-<tag>-<vista>.png
 * Coordinate delle viste = coordinate della zona (x, quota, z); i lotti A (stabilimento) e E (magazzino) sono ai lati del Viale dell'Industria (z=170). */
'use strict';
const kit=require('../tests/kit.cjs'),F=require('./foto-strade.cjs'),path=require('path'),fs=require('fs');
const OUT=path.join(kit.ROOT,'rapporti/foto'),a=-.05,c=Math.cos(a),s=Math.sin(a),W=(x,z)=>[2300+x*c-z*s,-4130+x*s+z*c];
const V={alto:[[105,300,170],[105,0,171],58],altoM:[[-290,340,175],[-290,0,176],58],strada:[[-70,3.5,170],[110,6,170],64],ingresso:[[94,2.4,140],[94,4.5,84],56],magazzino:[[-200,3,138],[-256,4.5,178],64],sbarra:[[-44,2.2,176],[-18,1.2,170],55,1]};
(async()=>{fs.mkdirSync(OUT,{recursive:true});const tag=process.env.ND_TAG||'dopo';process.env.ND_ORA='12';
 const k=await kit.open({q:2,w:844,h:480,seed:1,log:false,gl:true});await F.setup(k);
 for(const[n,[p,t,fov]]of Object.entries(V)){const pw=W(p[0],p[2]),tw=W(t[0],t[2]);if(V[n][3]){const bp=await k.eval(()=>[ND.PZ.bars[0].x,ND.PZ.bars[0].z]);await k.go({x:bp[0]+3,z:bp[1]+3});await k.eval(()=>{ND.G.paused=false;for(let i=0;i<100;i++)ND.sim(1/60);ND.G.paused=true;ND.drawFrame(1/60)})}else await k.go({x:pw[0],z:pw[1]});await k.render(16);await k.eval(([x,z])=>{ND.G.paused=true;__clear(x,z,300);__peds(x,z,300)},pw);if(V[n][3])await k.eval(()=>ND.drawFrame(1/60));
  const r=await F.shoot(k,{p:[pw[0],p[1],pw[1]],t:[tw[0],t[1],tw[1]],fov},{y0:0});fs.writeFileSync(path.join(OUT,'borbone-'+tag+'-'+n+'.png'),r.png);console.log('foto',tag,n)}
 await k.close()})();

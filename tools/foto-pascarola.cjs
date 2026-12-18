/* Salvatore 18/12 (Zona Industriale Pascarola): foto della zona dagli stessi punti, seme fisso, WebGL di prova (SwiftShader).
 * Uso: node tools/foto-pascarola.cjs   -> rapporti/foto/pascarola-<condizione>.png (5 file, ciascuno con 2 inquadrature affiancate)
 * Condizioni: alta-giorno (12), alta-tramonto (18), alta-notte (22), media-giorno (12), media-notte (22). ND_COND=alta-giorno limita.
 * Le inquadrature sono in coordinate locali della zona (x, quota, z) e vengono ruotate come la zona (origine 2300,-4130, angolo -0,05). */
'use strict';
const kit=require('../tests/kit.cjs'),F=require('./foto-strade.cjs'),path=require('path'),fs=require('fs');
const OUT=path.join(kit.ROOT,'rapporti/foto'),a=-.05,c=Math.cos(a),s=Math.sin(a),W=(x,z)=>[2300+x*c-z*s,-4130+x*s+z*c];
const V={alto:['dall\'alto: piazzali, capannoni e tralicci',[300,85,560],[300,0,330],66],dock:['baie di carico del capannone logistico',[120,1.8,135],[100,4,70],62],tir:['piazzale dei TIR',[60,1.8,230],[120,2.5,300],64],
 silos:['silos e cancello, sullo sfondo i tralicci',[330,2,160],[300,10,60],60],ingresso:['strada d\'ingresso e rotatoria dello svincolo',[-190,40,230],[-120,0,170],60],aband:['terreno abbandonato con traliccio',[540,2,10],[540,2,60],62]};
const COND=[['alta-giorno',2,12,['alto','dock']],['alta-tramonto',2,18,['tir','silos']],['alta-notte',2,22,['dock','ingresso']],['media-giorno',1,12,['alto','aband']],['media-notte',1,22,['tir','dock']]];
(async()=>{fs.mkdirSync(OUT,{recursive:true});const only=process.env.ND_COND;
 for(const[cond,q,ora,views]of COND){if(only&&only!==cond)continue;process.env.ND_ORA=String(ora);const k=await kit.open({q,w:844,h:480,seed:1,log:false,gl:true});await F.setup(k);const png=[];
  for(const n of views){const[,p,t,fov]=V[n],pw=W(p[0],p[2]),tw=W(t[0],t[2]);await k.go({x:pw[0],z:pw[1]});await k.render(16);await k.eval(([x,z])=>{ND.G.paused=true;__clear(x,z,300);__peds(x,z,300)},pw);png.push((await F.shoot(k,{p:[pw[0],p[1],pw[1]],t:[tw[0],t[1],tw[1]],fov},{y0:0})).png)}
  await k.close();
  const pg=await (await require('playwright').chromium.launch()).newPage({viewport:{width:1700,height:100}});
  const html='<body style="margin:0;background:#111;color:#eee;font:15px sans-serif"><div style="padding:4px 8px">Zona Industriale Pascarola · '+cond+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:3px">'+views.map((n,i)=>'<div><img style="width:100%;display:block" src="data:image/png;base64,'+png[i].toString('base64')+'"><div style="font-size:12px">'+V[n][0]+'</div></div>').join('')+'</div></body>';
  await pg.setContent(html);await pg.waitForTimeout(150);await pg.screenshot({path:path.join(OUT,'pascarola-'+cond+'.png'),fullPage:true});await pg.context().browser().close();console.log('foto '+cond)}})();

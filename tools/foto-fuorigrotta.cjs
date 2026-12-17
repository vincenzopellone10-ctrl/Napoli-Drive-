/* Salvatore 17/12 (Fase B, prototipo strada di Fuorigrotta): foto PRIMA | DOPO dagli stessi punti, stessa luce, stesso seme.
 * "Prima" = stesso file di gioco con il prototipo spento (window.__ndNoProto=1); "dopo" = acceso. Colonna sinistra prima, destra dopo.
 * Uso: node tools/foto-fuorigrotta.cjs [prefisso]   -> rapporti/foto/<prefisso>-<condizione>.png (default "strade-dopo-fuorigrotta")
 *      condizioni: alta-giorno (12), alta-tramonto (18), alta-notte (22), media-giorno, media-notte. ND_COND=alta-giorno limita.
 * Righe: 1 incrocio grande dall'alto, 2 viale a altezza auto verso l'incrocio, 3 Via Diocleziano a altezza auto, 4 piazza dello stadio dall'alto. */
'use strict';
const kit=require('../tests/kit.cjs'),F=require('./foto-strade.cjs'),path=require('path'),fs=require('fs');
const PRE=process.argv[2]||'strade-dopo-fuorigrotta',OUT=path.join(kit.ROOT,'rapporti/foto');
const COND=[['alta-giorno',2,12],['alta-tramonto',2,18],['alta-notte',2,22],['media-giorno',1,12],['media-notte',1,22]];
const VIEWS=[['incrocio dall\'alto',-2080,-20,{p:[-2110,70,-80],t:[-2080,0,-15],fov:55}],
 ['viale (altezza auto)',-2160,-14,{p:[-2175,1.6,-15],t:[-1980,2,-14],fov:60}],
 ['Via Diocleziano (altezza auto)',-2490,-19,{p:[-2490,1.7,-17],t:[-2700,2,-12],fov:62}],
 ['piazza dello stadio dall\'alto',-2004,208,{p:[-2044,65,150],t:[-2004,0,215],fov:55}]];
async function run(cond,q,ora,off){process.env.ND_ORA=String(ora);const k=await kit.open({q,w:844,h:480,seed:1,log:false,init:off?()=>{window.__ndNoProto=1}:undefined});await F.setup(k);const out=[];
 for(const[nm,x,z,cam]of VIEWS){await k.go({x,z});await k.eval(([x,z])=>{ND.G.paused=true;__clear(x,z,160);__peds(x,z,160)},[x,z]);out.push((await F.shoot(k,cam,{y0:0})).png)}
 await k.close();return out}
(async()=>{fs.mkdirSync(OUT,{recursive:true});const only=process.env.ND_COND;
 for(const[cond,q,ora]of COND){if(only&&only!==cond)continue;const A=await run(cond,q,ora,1),B=await run(cond,q,ora,0);
  const pg=await (await require('playwright').chromium.launch()).newPage({viewport:{width:1700,height:100}});
  const html='<body style="margin:0;background:#111;color:#eee;font:15px sans-serif"><div style="padding:4px 8px">'+cond+' · a sinistra PRIMA, a destra DOPO</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:3px">'+VIEWS.map((v,i)=>'<div><img style="width:100%;display:block" src="data:image/png;base64,'+A[i].toString('base64')+'"><div style="font-size:12px">PRIMA · '+v[0]+'</div></div><div><img style="width:100%;display:block" src="data:image/png;base64,'+B[i].toString('base64')+'"><div style="font-size:12px">DOPO · '+v[0]+'</div></div>').join('')+'</div></body>';
  await pg.setContent(html);await pg.waitForTimeout(150);await pg.screenshot({path:path.join(OUT,PRE+'-'+cond+'.png'),fullPage:true});await pg.context().browser().close();console.log('foto '+cond)}})();

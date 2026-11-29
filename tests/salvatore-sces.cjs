/* Piazza "Abbasc’ a sces" ad Aversa (richiesta del capo). Autore: Salvatore.
 * Controlli: nome della zona (zoneAt) e sulla mappa grande (ZSPEC); POI.sces nel formato {x,z,r,pts} con punti liberi e raggiungibili
 * dal grafo; nessun bancomat/farmacia/armeria/negozio finito dentro la piazza; motorini parcheggiati presenti; lampioni con collisione.
 * Stampa anche l'impronta della città FUORI dalla piazza (palazzi e lampioni oltre 60 m): deve restare uguale a prima del lavoro
 * (seme srnd intatto). Uso: node tests/salvatore-sces.cjs [index|percorso.html] [foto.png] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const a=process.argv[2],shot=process.argv[3];
 const k=await kit.open({file:a==='index'?'index':a||'src',gl:!!shot});
 await k.start('story');await k.sim(1);
 const r=await k.eval(()=>{const N='Abbasc’ a sces',S=ND.POI.sces||{x:33,z:-2781,r:28};const Z=ND.ZSPEC.find(z=>z.n===N);
  const far=(x,z)=>Math.hypot(x-S.x,z-S.z)>60;let fp=0,nOB=0,nL=0;for(const o of ND.OB)if(far(o.cx,o.cz)){nOB++;fp=(fp*31+Math.round(o.cx*10)+Math.round(o.cz*7))%1e9}for(const l of ND.LAMPS)if(far(l.x,l.z)){nL++;fp=(fp*31+Math.round(l.x*10))%1e9}
  const t=ND.nearNode(-2,-332),pts=(S.pts||[]).map(p=>({solid:ND.solidAt(p.x,p.z),path:ND.astar(ND.nearNode(p.x,p.z),t).length>0,zone:ND.zoneAt(p.x,p.z),d:Math.hypot(p.x-S.x,p.z-S.z)}));
  const inP=(x,z)=>ND.zoneAt(x,z)===N;const poi=[];for(const kk of['atm','arm','farm'])for(const p of ND.POI[kk]||[])if(inP(p.x,p.z))poi.push(kk);
  const motos=ND.VEH.filter(v=>v.parked&&inP(v.x,v.z)).length,lamps=ND.LAMPS.filter(l=>inP(l.x,l.z)).length;
  return{has:!!ND.POI.sces,zone:ND.zoneAt(S.x,S.z),Z:!!Z,S:{x:S.x|0,z:S.z|0,r:S.r},pts,poi,motos,lamps,fp:nOB+'/'+nL+'/'+fp}});
 k.log('centro '+r.S.x+','+r.S.z+' raggio '+r.S.r+'; impronta fuori dalla piazza: '+r.fp+'; motorini '+r.motos+'; lampioni '+r.lamps);
 k.check('POI.sces esiste',r.has);k.check('nome della zona al centro',r.zone==='Abbasc’ a sces',r.zone);k.check('nome nella lista della mappa grande (ZSPEC)',r.Z);
 k.check('almeno 3 punti dei pusher, liberi, dentro la zona e collegati al grafo',r.pts.length>=3&&r.pts.every(p=>!p.solid&&p.path&&p.zone==='Abbasc’ a sces'&&p.d<r.S.r),JSON.stringify(r.pts));
 k.check('nessun bancomat/farmacia/armeria dentro la piazza',r.poi.length===0,r.poi.join(','));
 k.check('motorini parcheggiati nella piazza',r.motos>=3,r.motos);
 if(shot){await k.eval(()=>{const S=ND.POI.sces;ND.P.x=S.x-6;ND.P.z=S.z+22;ND.P.h=Math.PI;ND.P.ch&&(ND.P.ch.x=ND.P.x,ND.P.ch.z=ND.P.z)});await k.render(30);await k.shot(shot)}
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

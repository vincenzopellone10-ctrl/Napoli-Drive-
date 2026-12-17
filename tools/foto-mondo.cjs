/* Totonno 17/12 (richiesta del capo "grafica della mappa da gioco top di gamma"): foto ripetibili del MONDO (edifici, cielo, mare).
 * 6 punti fissi, telecamera libera ad altezza d'uomo (1,7 m) che guarda lungo la strada un po' verso l'alto (si vedono le facciate),
 * seme fisso, HUD nascosto, niente passanti/auto vicini (si guarda la città, non il traffico). Ore: 12 (giorno), 17,3 (ora d'oro: sole basso, tramonto alle 18), 22 (notte).
 * 12 foto in tutto: 6 di giorno + 3 all'ora d'oro + 3 di notte.
 * Uso:
 *   node tools/foto-mondo.cjs foto [prefisso] [q]  -> rapporti/foto/<prefisso>-<punto>-<ora>.png (default "mondo-prima", q 2 = Alta)
 *   node tools/foto-mondo.cjs dettaglio [prefisso] [q] -> <prefisso>-dettaglio-{giorno,oradoro,notte}.png: facciata di Toledo da vicino, di sbieco (finestre)
 *   node tools/foto-mondo.cjs misure [q]           -> draw call, triangoli, programmi, memoria texture negli stessi 6 punti (giorno)
 * Variabili: ND_FILE=index, ND_SEED, ND_OUT.
 * 13 fotogrammi prima di ogni foto: la visibilita' dei pezzi di citta' si aggiorna ogni 12 (render, frameN%12).
 * NOTA: browser senza scheda grafica (SwiftShader): foto fedeli, tempi NO (regola C5). In prova il gioco gira da file:, quindi le foto
 * reali di intonaco/pietra (txLoad, solo https) NON ci sono: sull'iPhone la facciata ha in più la foto mescolata sul muro.
 */
'use strict';
const kit=require('../tests/kit.cjs'),path=require('path'),fs=require('fs');
const MODE=process.argv[2]||'foto',ROOT=kit.ROOT,OUT=process.env.ND_OUT||path.join(ROOT,'rapporti/foto');
// [nome, x, z, ore, bersaglio?]: punto sul grafo (nearNode); la telecamera sta 6 m dietro e guarda lungo il tratto piu' vicino.
// lungomare: sulla riva (6 m dentro la costa, COAST) guarda il Vesuvio lungo il golfo
const PTS=[['toledo',-2,-332,[12,17.3,22]],['quartieri',-128,-269,[12,22]],['plebiscito',-59,62,[12,17.3]],['lungomare',-700,313,[12,17.3],[4750,120,780]],['garibaldi',1018,-629,[12,22]],['aversa',-213,-2526,[12]]];
async function setup(k){
 await k.start('story');await k.sim(1);await k.go({x:-59,z:62});
 await k.eval(()=>{const G=ND.G;G.paused=true;ND.rain(0);
  const c=ND.cam,ps=c.position.set.bind(c.position),la=c.lookAt.bind(c);let fov=c.fov;
  c.position.set=function(x,y,z){const f=window.__fc;return f?ps(f.p[0],f.p[1],f.p[2]):ps(x,y,z)};
  c.lookAt=function(x,y,z){const f=window.__fc;return f?la(f.t[0],f.t[1],f.t[2]):la(x,y,z)};
  Object.defineProperty(c,'fov',{get(){return window.__fc?window.__fc.fov:fov},set(v){fov=v},configurable:true});
  {const st=document.createElement('style');st.textContent='body *{visibility:hidden!important}#c{visibility:visible!important}';document.head.appendChild(st)}
  window.__hour=h=>{const G=ND.G;G.gh=Math.floor(G.gh/24)*24+Math.floor(h);G.tod=h;ND.applyLight(h)};
  window.__quiet=(x,z,r)=>{for(const c of ND.CH)if(c!==ND.P.ch&&!c.ride&&Math.hypot(c.x-x,c.z-z)<r){c.x+=900;c.z+=900}for(const v of ND.VEH.slice())if(v!==ND.P.veh&&Math.hypot(v.x-x,v.z-z)<r)ND.delVeh(v)}})}
async function cam(k,px,pz,tg){return k.eval(([x,z,tg])=>{if(tg){const cz=z,gy=ND.groundY(x,cz);return{x,z:cz,c:{p:[x,gy+1.7,cz],t:tg,fov:62}}}const n=ND.nearNode(x,z);let b=null,bd=1e9;for(const id of n.nb){const m=ND.NODES.find(q=>q.id===id);const d=Math.hypot(m.x-n.x,m.z-n.z);if(d<bd&&d>8){bd=d;b=m}}
  const a=b?Math.atan2(b.x-n.x,b.z-n.z):0,fx=Math.sin(a),fz=Math.cos(a),gy=ND.groundY(n.x,n.z);
  return{x:n.x,z:n.z,c:{p:[n.x-fx*6,gy+1.7,n.z-fz*6],t:[n.x+fx*40,gy+9,n.z+fz*40],fov:62}}},[px,pz,tg||null])}
async function place(k,x,z,c){await k.go({x,z});await k.eval(([x,z,c])=>{ND.G.paused=true;__quiet(x,z,90);window.__fc=c;ND.cam.fov=c.fov;ND.cam.updateProjectionMatrix();ND.cam.updateMatrixWorld(true)},[x,z,c])}
async function foto(k,pre){fs.mkdirSync(OUT,{recursive:true});
 for(const[nm,px,pz,hs,tg]of PTS){const d=await cam(k,px,pz,tg);
  for(const h of hs){await place(k,d.x,d.z,d.c);await k.eval(h=>__hour(h),h);await k.render(13);
   const f=path.join(OUT,pre+'-'+nm+'-'+(h===12?'giorno':h===22?'notte':'oradoro')+'.png');fs.writeFileSync(f,await k.page.locator('#c').screenshot());k.log('foto '+path.relative(ROOT,f))}}}
async function dettaglio(k,pre){fs.mkdirSync(OUT,{recursive:true});const d=await cam(k,-2,-332),c=d.c,fx=c.t[0]-c.p[0],fz=c.t[2]-c.p[2],L=Math.hypot(fx,fz),ux=fx/L,uz=fz/L;
 // guarda la facciata a sinistra della strada: 40 gradi dall'asse, verso l'alto (secondo e terzo piano)
 const a=Math.atan2(ux,uz)+.7,cc={p:c.p,t:[c.p[0]+Math.sin(a)*30,c.p[1]+11,c.p[2]+Math.cos(a)*30],fov:50};
 for(const h of[12,17.3,22]){await place(k,d.x,d.z,cc);await k.eval(h=>__hour(h),h);await k.render(13);const f=path.join(OUT,pre+'-dettaglio-'+(h===12?'giorno':h===22?'notte':'oradoro')+'.png');fs.writeFileSync(f,await k.page.locator('#c').screenshot());k.log('foto '+f)}}
async function misure(k){const out=[];
 for(const[nm,px,pz,,tg]of PTS){const d=await cam(k,px,pz,tg);await place(k,d.x,d.z,d.c);await k.eval(()=>__hour(12));await k.render(13);
  // massimo di 4 fotogrammi consecutivi (le ombre a cascata si aggiornano a fotogrammi alterni)
  const s=await k.eval(()=>{const F=[0,1,2,3].map(()=>ND.drawFrame(1/60)),b=F[3];return{calls:Math.max(...F.map(f=>f.calls)),tris:Math.max(...F.map(f=>f.tris)),programs:b.programs,texMB:b.texMB,textures:b.textures,geometries:b.geometries}});
  out.push(Object.assign({punto:nm},s));console.log(nm.padEnd(11),JSON.stringify(s))}
 return out}
(async()=>{const q=+(process.argv[MODE==='misure'?3:4]||2);
 const k=await kit.open({q,w:844,h:480,seed:+(process.env.ND_SEED||1),log:true,file:process.env.ND_FILE||'src'});
 try{await setup(k);if(MODE==='foto')await foto(k,process.argv[3]||'mondo-prima');else if(MODE==='dettaglio')await dettaglio(k,process.argv[3]||'mondo-prima');else await misure(k);
  const e=k.errors();if(e.length){console.log('ERRORI',e);process.exitCode=1}}
 finally{await k.close()}})();

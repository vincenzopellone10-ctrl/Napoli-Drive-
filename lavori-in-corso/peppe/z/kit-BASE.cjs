/* Kit di prova condiviso di Napoli Drive (regola C1). Autore: Peppe.
 *
 * GUIDA D'USO
 *   const kit=require('./kit.cjs');
 *   (async()=>{
 *     const k=await kit.open({q:1});        // apre Chromium UNA volta (regola C2) e aspetta window.ND
 *     await k.start('story');                // ND.startGame(null,'story')
 *     await k.sim(60);                       // 60 s di gioco con ND.sim(1/60); __offscreen=1 (regola C4)
 *     await k.go('toledo');                  // teletrasporto in un punto fisso (regola C7), vedi kit.POINTS
 *     await k.shot('peppe-toledo.png');      // foto (nella cartella scratchpad o dove dici tu)
 *     const n=await k.eval(()=>ND.VEH.length); // qualsiasi codice nella pagina
 *     k.check('auto presenti',n>0);          // controllo: lo segna nel riepilogo
 *     await k.close();                       // chiude, stampa il riepilogo, exit code 1 se errori o controlli falliti
 *   })();
 *
 * OPZIONI di open(): file:'src'|'index' (o variabile d'ambiente ND_FILE=index), q:0|1|2 (qualità, default 1),
 *   w,h (default 844x390, telefono orizzontale), audio:0, draw:false (true = il gioco disegna da solo ogni fotogramma), gl:true (WebGL con SwiftShader), log:true (stampa i passi),
 *   init: funzione eseguita nella pagina prima del gioco (es. per mettere un salvataggio in localStorage).
 * ALTRE FUNZIONI: k.render(n) disegna n fotogrammi (serve per ciò che dipende dalla telecamera),
 *   k.errors() elenco errori raccolti, k.clearErrors(), k.step(nome,fn) esegue un passo e segna il tempo,
 *   k.page (pagina Playwright), k.info() draw call/triangoli se ND espone il renderer (altrimenti null).
 * ERRORI RACCOLTI: pageerror, console.error (tranne le risorse di rete bloccate apposta), testo di #errT e #mErr,
 *   eccezioni dentro k.eval/k.sim.
 * RETE: Three.js viene da node_modules/three (versione esatta 0.128.0 in package.json); font, jsdelivr, unpkg e
 *   tutto il resto fuori dal file locale sono bloccati.
 * NOTA: nel browser di prova la grafica è SwiftShader (niente scheda grafica): gli fps non contano (regola C5).
 */
'use strict';
const path=require('path'),fs=require('fs'),{execSync}=require('child_process');
function loadPW(){try{return require('playwright')}catch(e){const g=execSync('npm root -g').toString().trim();return require(path.join(g,'playwright'))}}
const ROOT=path.resolve(__dirname,'..');
const THREE_JS=path.join(ROOT,'node_modules/three/build/three.min.js');
// Punti fissi (regola C7): coordinate di mondo x,z (nodo stradale più vicino al luogo, preso con ND.nearNode). night:1 = alle 22.
const POINTS={
 quartieri:{n:'Quartieri Spagnoli',x:-128,z:-269},
 toledo:{n:'Via Toledo',x:-2,z:-332},
 plebiscito:{n:'Plebiscito',x:-59,z:62},
 castelovo:{n:"Castel dell'Ovo",x:-384,z:274},
 vomero:{n:'Vomero',x:-586,z:-719},
 chiaia:{n:'Chiaia di notte',x:-629,z:202,night:1},
 garibaldi:{n:'Garibaldi',x:1018,z:-629},
 stadio:{n:'Stadio',x:-2004,z:208},
 aversa:{n:'Ingresso di Aversa',x:-213,z:-2526},
 frignano:{n:'Frignano',x:-1077,z:-3417}
};
const NETERR=/Failed to load resource|net::ERR_/;
async function open(o={}){
 o=Object.assign({file:process.env.ND_FILE||'src',q:1,w:844,h:390,audio:0,gl:true,log:true,draw:false},o);
 const file=o.file==='index'?path.join(ROOT,'index.html'):o.file==='src'?path.join(ROOT,'src/napoli-drive.html'):path.resolve(o.file);
 if(!fs.existsSync(THREE_JS))throw new Error('Manca '+THREE_JS+': lancia npm install');
 const T0=Date.now(),log=(...a)=>{if(o.log)console.log('['+((Date.now()-T0)/1000).toFixed(1)+'s]',...a)};
 const {chromium}=loadPW();
 const browser=await chromium.launch(o.gl?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}:{});
 const page=await browser.newPage({viewport:{width:o.w,height:o.h},deviceScaleFactor:1});
 const errs=[],checks=[];
 page.on('pageerror',e=>errs.push('pageerror: '+(e&&e.message||e)));
 page.on('console',m=>{if(m.type()==='error'&&!NETERR.test(m.text()))errs.push('console: '+m.text())});
 const threeSrc=fs.readFileSync(THREE_JS,'utf8');
 await page.route('**/*',r=>{const u=r.request().url();
  if(u.startsWith('file:'))return r.continue();
  if(/three(\.js\/r128|@0\.128\.0)\/?.*three\.min\.js/.test(u)&&/cdnjs\.cloudflare\.com/.test(u))return r.fulfill({status:200,contentType:'application/javascript',body:threeSrc});
  return r.abort()});
 const set={q:o.q,audio:o.audio?1:0,voci:0,radio:-1};
 await page.addInitScript(([s,init])=>{try{if(!sessionStorage.getItem('__ndkit')){sessionStorage.setItem('__ndkit','1');localStorage.clear()}localStorage.setItem('nd_set',JSON.stringify(s))}catch(e){}if(init)(0,eval)('('+init+')()')},[set,o.init?o.init.toString():null]);
 await page.goto('file://'+file);
 await page.waitForFunction(()=>window.ND&&window.ND.G,null,{timeout:90000});
 // toglie l'intro
 // draw:false (default) lascia window.__splOn=1: il ciclo del gioco non disegna da solo (molto più veloce in SwiftShader),
 // si disegna solo con k.render(n). draw:true = gioco normale che disegna ogni fotogramma.
 await page.evaluate(d=>{window.__splOn=d?0:1;const s=document.getElementById('spl');if(s)s.remove()},!!o.draw);
 log('pronto: '+path.relative(ROOT,file)+', qualità '+o.q);
 const k={page,browser,POINTS,log,
  errors:()=>errs.slice(),clearErrors:()=>{errs.length=0},
  async uiErrors(){return page.evaluate(()=>{const a=[];for(const id of ['errT','mErr']){const e=document.getElementById(id);if(e&&e.textContent.trim())a.push('#'+id+': '+e.textContent.trim())}return a})},
  async collect(){for(const e of await k.uiErrors())if(!errs.includes(e))errs.push(e);return errs.slice()},
  async eval(fn,arg){try{return await page.evaluate(fn,arg)}catch(e){errs.push('eval: '+String(e.message||e).split('\n')[0]);throw e}},
  check(name,ok,extra){checks.push({name,ok:!!ok});log((ok?'OK   ':'FAIL ')+name+(extra!=null?' — '+extra:''));return !!ok},
  async step(name,fn){const t=Date.now();try{const r=await fn();log('passo "'+name+'" '+((Date.now()-t)/1000).toFixed(1)+'s');return r}catch(e){k.check('passo "'+name+'"',0,String(e.message||e).split('\n')[0]);return undefined}},
  async start(mode='story',data=null){await k.eval(([m,d])=>{ND.startGame(d,m)},[mode,data]);return k.collect()},
  // simula N secondi di gioco a 1/60; offscreen:true (default) mette window.__offscreen=1 (regola C4)
  async sim(sec,opt={}){const off=opt.offscreen!==false,n=Math.round(sec*60),CH=600;
   for(let i=0;i<n;i+=CH){const m=Math.min(CH,n-i);await k.eval(([m,off])=>{const prev=window.__offscreen;if(off)window.__offscreen=1;try{for(let j=0;j<m;j++)ND.sim(1/60)}finally{window.__offscreen=prev}},[m,off])}
   return k.collect()},
  async render(n=1){await k.eval(n=>{for(let i=0;i<n;i++)ND.render(1/60)},n)},
  // teletrasporto a piedi in un punto fisso o in {x,z}
  async go(p){const pt=typeof p==='string'?POINTS[p]:p;if(!pt)throw new Error('punto sconosciuto: '+p);
   await k.eval(pt=>{if(ND.P.veh)ND.exitVeh();const c=ND.P.ch;c.x=pt.x;c.z=pt.z;c.y=ND.groundY(pt.x,pt.z);c.spd=0;if(pt.night){ND.G.gh=Math.floor(ND.G.gh/24)*24+22;ND.G.tod=22;ND.applyLight(22)}ND.CAM.init=0;ND.sim(1/60)},pt);
   await k.render(2)},
  async shot(name,dir){const f=path.isAbsolute(name)?name:path.join(dir||process.env.ND_SHOTS||require('os').tmpdir(),name);await page.screenshot({path:f});log('foto: '+f);return f},
  async info(){return page.evaluate(()=>{const r=window.ND&&(ND.ren||ND.renderer||(ND.R&&ND.R()));if(!r||!r.info)return null;return{calls:r.info.render.calls,tri:r.info.render.triangles}})},
  async close(){await k.collect().catch(()=>{});await browser.close();
   const bad=checks.filter(c=>!c.ok);
   console.log('---\nRiepilogo: '+checks.length+' controlli, '+bad.length+' falliti, '+errs.length+' errori, '+((Date.now()-T0)/1000).toFixed(1)+' s');
   for(const e of errs)console.log('  ERRORE '+e);for(const c of bad)console.log('  FALLITO '+c.name);
   const ok=!bad.length&&!errs.length;if(!ok)process.exitCode=1;return ok}};
 await k.collect();
 return k}
module.exports={open,POINTS,ROOT};

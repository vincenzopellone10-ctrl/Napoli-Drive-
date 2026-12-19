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
 *   init: funzione eseguita nella pagina prima del gioco (es. per mettere un salvataggio in localStorage),
 *   seed: numero (seme fisso, vedi sotto; default nessuno = caso vero come prima),
 *   device: nome di un telefono di Playwright (es. 'iPhone 13'): schermo, tocco e isMobile di quel telefono (w,h non servono).
 * SEME FISSO (seed, regola C9): Math.random della pagina diventa un generatore a seme fisso (mulberry32) e l'orologio
 *   del ciclo del gioco resta fermo: il gioco va avanti SOLO con k.sim/k.render (niente passi in più col tempo reale
 *   tra una chiamata e l'altra, che cambiavano il caso da un giro all'altro). In questa modalità k.sim fa anche
 *   avanzare le scene animate (G.cut) come fa il ciclo vero. k.seed(n) riparte dal seme n a pagina aperta.
 *   Variabile d'ambiente ND_SEED: un numero sostituisce il seme della prova (per esplorare altri casi);
 *   ND_SEED=casuale ne sceglie uno a caso e lo stampa (per rifare il giro: ND_SEED=<quel numero>); ND_SEED=off toglie il seme.
 *   I timer veri del gioco (setTimeout, fumetti, telefonate) restano a tempo reale: se usano il caso, il giro può
 *   ancora cambiare un poco. Le prove che lo usano lo dicono in testa.
 * ALTRE FUNZIONI: k.render(n) disegna n fotogrammi (serve per ciò che dipende dalla telecamera),
 *   k.errors() elenco errori raccolti, k.clearErrors(), k.step(nome,fn) esegue un passo e segna il tempo,
 *   k.page (pagina Playwright), k.info() disegna un fotogramma e restituisce le misure di ND.stats() (draw call e
 *   triangoli di TUTTE le passate: ombre, scena, post-processing), k.seed(n).
 * FOTO: k.shot(nome,cartella) salva in cartella, oppure in ND_SHOTS (la propria cartella dello scratchpad, regola C1);
 *   senza nessuna delle due la foto si salta (niente più file sparsi in /tmp). Un percorso assoluto si usa così com'è.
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
 o=Object.assign({file:process.env.ND_FILE||'src',q:1,w:844,h:390,audio:0,gl:true,log:true,draw:false,seed:null},o);
 const es=process.env.ND_SEED;if(es!=null&&es!==''){o.seed=/^(off|no)$/i.test(es)?null:/^casuale$/i.test(es)?(Math.random()*4294967296)>>>0:(+es>>>0)}
 if(o.seed!=null)o.seed=o.seed>>>0;
 const file=o.file==='index'?path.join(ROOT,'index.html'):o.file==='src'?path.join(ROOT,'src/napoli-drive.html'):path.resolve(o.file);
 if(!fs.existsSync(THREE_JS))throw new Error('Manca '+THREE_JS+': lancia npm install');
 const T0=Date.now(),log=(...a)=>{if(o.log)console.log('['+((Date.now()-T0)/1000).toFixed(1)+'s]',...a)};
 const {chromium}=loadPW();
 const FA='--allow-file-access-from-files'/*Rafele NDM2: i modelli assets/veicoli/<tipo>.ndm arrivano con fetch anche da file:// (come da githack e dal pacchetto)*/,browser=await chromium.launch(o.gl?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',FA]}:{args:[FA]});
 let dev=null;if(o.device){dev=loadPW().devices[o.device];if(!dev)throw new Error('telefono sconosciuto: '+o.device)}
 const page=await browser.newPage(dev?Object.assign({},dev):{viewport:{width:o.w,height:o.h},deviceScaleFactor:1});
 const errs=[],checks=[];
 page.on('pageerror',e=>errs.push('pageerror: '+(e&&e.message||e)));
 page.on('console',m=>{if(m.type()==='error'&&!NETERR.test(m.text()))errs.push('console: '+m.text())});
 const threeSrc=fs.readFileSync(THREE_JS,'utf8');
 await page.route('**/*',r=>{const u=r.request().url();
  if(u.startsWith('file:'))return r.continue();
  if(/three(\.js\/r128|@0\.128\.0)\/?.*three\.min\.js/.test(u)&&/cdnjs\.cloudflare\.com/.test(u))return r.fulfill({status:200,contentType:'application/javascript',body:threeSrc});
  return r.abort()});
 const set={q:o.q,audio:o.audio?1:0,voci:0,radio:-1};if(o.sw!=='def'){set.sw=o.sw?1:0;set.swv=1}/* volante: le prove guidano col joystick (sw:0) salvo sw:1; sw:'def' = default vero */
 await page.addInitScript(([s,init,seed])=>{try{if(!sessionStorage.getItem('__ndkit')){sessionStorage.setItem('__ndkit','1');localStorage.clear()}localStorage.setItem('nd_set',JSON.stringify(s))}catch(e){}
  if(seed!=null){let a=seed>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};window.__kitSeed=n=>{a=n>>>0};
   // orologio fermo: il ciclo del gioco riceve sempre lo stesso istante (dt=0) e non simula da solo
   const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(t=>cb(window.__kitT!=null?window.__kitT:t));window.__kitT=0}
  if(init)(0,eval)('('+init+')()')},[set,o.init?o.init.toString():null,o.seed]);
 await page.goto('file://'+file);
 await page.waitForFunction(()=>window.ND&&window.ND.G&&!(ND.ndmWait&&ND.ndmWait()),null,{timeout:90000});/*Rafele NDM2: aspetta anche i file dei modelli (arrivano o falliscono): prove ripetibili*/
 // toglie l'intro
 // draw:false (default) lascia window.__splOn=1: il ciclo del gioco non disegna da solo (molto più veloce in SwiftShader),
 // si disegna solo con k.render(n). draw:true = gioco normale che disegna ogni fotogramma.
 await page.evaluate(d=>{window.__splOn=d?0:1;const s=document.getElementById('spl');if(s)s.remove()},!!o.draw);
 log('pronto: '+path.relative(ROOT,file)+', qualità '+o.q+(o.seed!=null?', seme '+o.seed+' (orologio fermo)':''));
 const k={page,browser,POINTS,log,seedN:o.seed,
  errors:()=>errs.slice(),clearErrors:()=>{errs.length=0},
  async uiErrors(){return page.evaluate(()=>{const a=[];for(const id of ['errT','mErr']){const e=document.getElementById(id);if(e&&e.textContent.trim())a.push('#'+id+': '+e.textContent.trim())}return a})},
  async collect(){for(const e of await k.uiErrors())if(!errs.includes(e))errs.push(e);return errs.slice()},
  async eval(fn,arg){try{return await page.evaluate(fn,arg)}catch(e){errs.push('eval: '+String(e.message||e).split('\n')[0]);throw e}},
  check(name,ok,extra){checks.push({name,ok:!!ok});log((ok?'OK   ':'FAIL ')+name+(extra!=null?' — '+extra:''));return !!ok},
  async step(name,fn){const t=Date.now();try{const r=await fn();log('passo "'+name+'" '+((Date.now()-t)/1000).toFixed(1)+'s');return r}catch(e){k.check('passo "'+name+'"',0,String(e.message||e).split('\n')[0]);return undefined}},
  async start(mode='story',data=null){await k.eval(([m,d])=>{ND.startGame(d,m)},[mode,data]);return k.collect()},
  // simula N secondi di gioco a 1/60; offscreen:true (default) mette window.__offscreen=1 (regola C4)
  async sim(sec,opt={}){const off=opt.offscreen!==false,n=Math.round(sec*60),CH=600;
   for(let i=0;i<n;i+=CH){const m=Math.min(CH,n-i);await k.eval(([m,off,sd])=>{const prev=window.__offscreen;if(off)window.__offscreen=1;try{for(let j=0;j<m;j++){if(sd&&ND.G.cut)ND.cutUpdate(1/60);else ND.sim(1/60)}}finally{window.__offscreen=prev}},[m,off,o.seed!=null])}
   return k.collect()},
  async seed(n){if(o.seed==null)throw new Error('k.seed: apri il kit con {seed:N}');k.seedN=n>>>0;await page.evaluate(n=>window.__kitSeed(n),n>>>0)},
  async render(n=1){await k.eval(n=>{for(let i=0;i<n;i++)ND.render(1/60)},n)},
  // teletrasporto a piedi in un punto fisso o in {x,z}
  async go(p){const pt=typeof p==='string'?POINTS[p]:p;if(!pt)throw new Error('punto sconosciuto: '+p);
   await k.eval(pt=>{if(ND.P.veh)ND.exitVeh();const c=ND.P.ch;c.x=pt.x;c.z=pt.z;c.y=ND.groundY(pt.x,pt.z);c.spd=0;if(pt.night){ND.G.gh=Math.floor(ND.G.gh/24)*24+22;ND.G.tod=22;ND.applyLight(22)}ND.CAM.init=0;ND.sim(1/60)},pt);
   await k.render(2)},
  async shot(name,dir){const d=dir||process.env.ND_SHOTS;if(!path.isAbsolute(name)&&!d){log('foto saltata (manca ND_SHOTS): '+name);return null}
   const f=path.isAbsolute(name)?name:path.join(d,name);fs.mkdirSync(path.dirname(f),{recursive:true});await page.screenshot({path:f});log('foto: '+f);return f},
  async info(){return k.eval(()=>{if(!window.ND||!ND.drawFrame)return null;const s=ND.drawFrame(0);return Object.assign({calls:s.calls,tri:s.tris},s)})},
  async close(){await k.collect().catch(()=>{});await browser.close();
   const bad=checks.filter(c=>!c.ok);
   console.log('---\nRiepilogo: '+checks.length+' controlli, '+bad.length+' falliti, '+errs.length+' errori, '+((Date.now()-T0)/1000).toFixed(1)+' s');
   for(const e of errs)console.log('  ERRORE '+e);for(const c of bad)console.log('  FALLITO '+c.name);
   const ok=!bad.length&&!errs.length;if(!ok)process.exitCode=1;return ok}};
 await k.collect();
 return k}
module.exports={open,POINTS,ROOT};

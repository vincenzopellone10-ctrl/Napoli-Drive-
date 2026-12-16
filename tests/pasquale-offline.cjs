/* Gioco senza rete (Pasquale, fase D): apre index.html con TUTTA la rete bloccata e controlla che
 * il gioco parta, Three.js r128 sia dentro il file, i quattro font siano caricati (document.fonts.check) e
 * non parta nessuna richiesta esterna (nemmeno tentata). Misura anche il tempo fino a window.ND.
 * Non usa kit.cjs apposta: il kit fornisce Three.js dal disco, qui deve stare nel file.
 * Uso: node tests/pasquale-offline.cjs [index] */
'use strict';
const path=require('path'),fs=require('fs'),{execSync}=require('child_process');
function loadPW(){try{return require('playwright')}catch(e){return require(path.join(execSync('npm root -g').toString().trim(),'playwright'))}}
const file=path.resolve(__dirname,'..',process.argv[2]&&process.argv[2]!=='index'?process.argv[2]:'index.html');
let bad=0;const check=(n,ok,x)=>{if(!ok)bad++;console.log((ok?'OK   ':'FAIL ')+n+(x!=null?' — '+x:''))};
(async()=>{
 const browser=await loadPW().chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await browser.newContext({viewport:{width:844,height:390}});
 const page=await ctx.newPage();
 const ext=[],errs=[];
 await ctx.route('**/*',r=>{const u=r.request().url();if(/^(file|data|blob|about):/.test(u))return r.continue();ext.push(u);return r.abort()});
 page.on('request',r=>{const u=r.url();if(!/^(file|data|blob|about):/.test(u))ext.push('(request) '+u)});
 page.on('pageerror',e=>errs.push(e.message));
 await ctx.setOffline(true);
 const t0=Date.now();
 await page.goto('file://'+file);
 await page.waitForFunction(()=>window.ND&&window.ND.G,null,{timeout:90000});
 const tND=Date.now()-t0;
 const r=await page.evaluate(async()=>{const f=document.fonts;await Promise.all(['40px Anton','20px Bangers','500 20px "Barlow Condensed"','600 20px "Barlow Condensed"','700 20px "Barlow Condensed"','800 20px "Barlow Condensed"','20px "Special Elite"'].map(x=>f.load(x)));
  return{three:typeof THREE!=='undefined'&&THREE.REVISION,fonts:['40px Anton','20px Bangers','500 20px "Barlow Condensed"','800 20px "Barlow Condensed"','20px "Special Elite"'].map(x=>f.check(x)),faces:[...f].filter(x=>x.status==='loaded').length,nd:typeof ND.startGame}});
 check('il gioco parte (window.ND pronto) in '+(tND/1000).toFixed(1)+' s (SwiftShader, rete spenta)',r.nd==='function');
 check('Three.js r128 dentro il file (THREE.REVISION '+r.three+')',r.three==='128');
 check('font caricati: Anton, Bangers, Barlow Condensed 500/800, Special Elite (document.fonts.check)',r.fonts.every(Boolean),r.fonts.join(','));
 check('7 facce di carattere caricate dal file ('+r.faces+')',r.faces===7);
 await page.evaluate(()=>{window.ND.startGame(null,'story')});await page.waitForTimeout(1500);
 const ui=await page.evaluate(()=>['errT','mErr'].map(i=>{const e=document.getElementById(i);return e?e.textContent.trim():''}).join(''));
 check('la partita comincia senza errori',!errs.length&&!ui,errs.concat(ui).join(' | '));
 check('nessuna richiesta esterna',!ext.length,ext.slice(0,5).join(' ; '));
 await browser.close();console.log(bad?'FALLITA':'PASSATA');process.exit(bad?1:0)})().catch(e=>{console.log('ERRORE',e.message);process.exit(1)});

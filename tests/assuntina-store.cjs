/* Prova per gli store (Assuntina): rete, salvataggi, memoria, pausa, avvio senza internet, verticale.
 * Uso: node tests/assuntina-store.cjs   (ND_FILE=index per index.html). Usa tests/kit.cjs, un solo browser.
 * I punti non ancora pronti per gli store (docs/store/stato-attuale.md: A1 motore da internet, D2 pausa al ritorno)
 * oggi si stampano come "NON PRONTO"; con ND_STORE_STRICT=1 diventano controlli che falliscono (da usare quando saranno sistemati).
 * ND_SHOTS=cartella per la foto in verticale (default: cartella temporanea). */
'use strict';
const kit=require('./kit.cjs');
const STRICT=process.env.ND_STORE_STRICT==='1';
const todo=(k,name,ok,extra)=>STRICT?k.check(name,ok,extra):k.log((ok?'PRONTO      ':'NON PRONTO  ')+name+(extra!=null?' — '+extra:''));
(async()=>{
 const T0=Date.now();
 const k=await kit.open({q:1});
 const tReady=(Date.now()-T0)/1000;
 // 1. richieste verso internet tentate dalla pagina (il kit le blocca tutte tranne Three.js)
 const hosts={};k.page.on('request',r=>{const u=r.url();if(!u.startsWith('file:')){const h=new URL(u).host;hosts[h]=(hosts[h]||0)+1}});
 await k.page.reload();await k.page.waitForFunction(()=>window.ND&&window.ND.G,null,{timeout:90000});
 await k.eval(()=>{window.__splOn=1;const s=document.getElementById('spl');if(s)s.remove()});
 k.log('host contattati all\'avvio: '+JSON.stringify(hosts));
 k.check('nessuna richiesta a host diversi dai CDN noti',Object.keys(hosts).every(h=>/cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com/.test(h)),JSON.stringify(hosts));
 await k.start('story');
 await k.sim(30);
 // 2. salvataggio: chiavi e dimensioni in localStorage, window.claude assente
 const st=await k.eval(()=>{ND.G.paused=0;document.dispatchEvent(new Event('visibilitychange'));const o={};for(let i=0;i<localStorage.length;i++){const kk=localStorage.key(i);o[kk]=localStorage.getItem(kk).length}return{keys:o,claude:typeof window.claude}});
 k.log('localStorage: '+JSON.stringify(st.keys)+' window.claude: '+st.claude);
 k.check('salvataggio presente in localStorage',st.keys.napoliDrive2>0);
 // 3. memoria e risorse grafiche
 const mem=await k.eval(()=>{const m=performance.memory||{};const s=ND.stats?ND.stats():{};return{js:Math.round((m.usedJSHeapSize||0)/1048576),geo:s.geometries,tex:s.textures,texMB:s.texMB,qi:s.qi}});
 k.log('memoria: '+JSON.stringify(mem));
 // 4. pausa e ripresa: l'app va in background (visibilitychange hidden) e torna
 const pr=await k.eval(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'));const a={pausedHidden:ND.G.paused,saveT:(ND.saveGet()||{}).t};
  delete document.hidden;delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange'));a.pausedBack=ND.G.paused;a.pauseOverlay=document.getElementById('pause').classList.contains('on');return a});
 k.log('pausa/ripresa: '+JSON.stringify(pr));
 k.check('salva quando l\'app va in background',!!pr.saveT);
 todo(k,'al ritorno dal background il gioco resta in pausa (atteso per gli store)',pr.pausedBack||pr.pauseOverlay,'oggi: paused='+pr.pausedBack+', menu pausa='+pr.pauseOverlay);
 // 5. verticale 390x844
 await k.page.setViewportSize({width:390,height:844});await k.render(2);
 const por=await k.eval(()=>({w:innerWidth,h:innerHeight,hud:!!document.querySelector('#hud.on')}));
 k.log('verticale: '+JSON.stringify(por));
 await k.shot('assuntina-verticale.png',process.env.ND_SHOTS);
 await k.page.setViewportSize({width:844,height:390});
 // 6. avvio senza internet: anche Three.js bloccato (come un'app senza rete se il motore restasse sul CDN)
 const p2=await k.browser.newPage({viewport:{width:844,height:390}});await p2.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await p2.goto(k.page.url());await p2.waitForTimeout(4000);
 const off=await p2.evaluate(()=>{const e=document.getElementById('mErr');return{three:typeof THREE,msg:e?e.textContent.trim():''}});
 k.log('senza internet: '+JSON.stringify(off));
 todo(k,'senza internet il gioco parte (motore incluso nel pacchetto)',off.three!=='undefined',off.msg);
 await p2.close();
 k.log('pronto in '+tReady.toFixed(1)+' s (browser di prova, non è un telefono)');
 await k.close();
})();

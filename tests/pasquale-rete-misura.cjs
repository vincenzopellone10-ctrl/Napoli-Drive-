/* Rete di misura (Pasquale, P0-3): il campionatore dei fotogrammi (ftPush/ftCalc/ftStats) e la modalità di misura (?bench).
 * 1) i calcoli sono giusti su dati noti (fps, p50/p95/p99, 1% low, >33 ms, >50 ms, sim e render) e l'anello di 600 gira senza crescere;
 * 2) ftPush non alloca memoria (profilo di allocazione di V8: meno di 2 KB in ftPush su 300000 chiamate, cioè solo costi una tantum) e costa meno di 0,05 ms per fotogramma
 *    (ftPush + 3 letture di performance.now, quanto fa frame()); il calcolo a richiesta costa meno di 2 ms;
 * 3) ND.stats() porta ft, programmi e texture; il contatore a schermo mostra p95, p99 e fotogrammi oltre 33 ms;
 * 4) la misura (?bench) fa le 5 scene con durate ridotte, non tocca il salvataggio e non fa richieste di rete.
 * Uso: node tests/pasquale-rete-misura.cjs [src|index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:1,log:false});await k.start('story');const page=k.page;
 // 1) calcoli su dati noti: 100 fotogrammi, 97 da 16,7 ms, 2 da 40 ms, 1 da 80 ms
 const c=await k.eval(()=>{const n=100,a=new Float32Array(n),s=new Float32Array(n),r=new Float32Array(n),t=new Float32Array(n);for(let i=0;i<n;i++){a[i]=16.7;s[i]=1;r[i]=5}a[10]=40;a[50]=40;a[90]=80;return ND.ft.calcRaw(a,s,r,n,t)});
 k.check('calcolo: fps medi 56,4 (ora '+c.fps+')',Math.abs(c.fps-1000*100/(97*16.7+160))<.2);
 k.check('calcolo: p50 16,7, p95 16,7, p99 40 (ora '+c.p50+'/'+c.p95+'/'+c.p99+')',c.p50===16.7&&c.p95===16.7&&c.p99===40);
 k.check('calcolo: massimo 80, 1% low = 12,5 fps (ora '+c.max+' / '+c.low1+')',c.max===80&&c.low1===12.5);
 k.check('calcolo: oltre 33 ms = 3, oltre 50 ms = 1 (ora '+c.o33+'/'+c.o50+')',c.o33===3&&c.o50===1);
 k.check('calcolo: sim 1 ms e render 5 ms medi',c.sim===1&&c.rend===5);
 const w=await k.eval(()=>{const F=ND.ft.FQ,i0=F.i;for(let i=0;i<1300;i++)ND.ft.push(.02,1,2);return{c:F.c,len:F.a.length,i:F.i,i0}});
 k.check('anello: dopo 1300 fotogrammi resta di 600 (conta '+w.c+', lunghezza '+w.len+')',w.c===600&&w.len===600&&w.i===(w.i0+1300)%600);
 // 2) niente allocazioni e costo
 const cdp=await page.context().newCDPSession(page);await cdp.send('HeapProfiler.enable');
 await cdp.send('HeapProfiler.startSampling',{samplingInterval:32,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
 const ms=await k.eval(()=>{const N=300000;let x=0;const t0=performance.now();for(let i=0;i<N;i++){const a=performance.now(),b=performance.now(),d=performance.now();ND.ft.push(.0167,b-a,d-b);x+=d}const dt=performance.now()-t0;const t1=performance.now();for(let i=0;i<50;i++)ND.ft.calc();return{frame:dt/N,calc:(performance.now()-t1)/50,x:x>0}});
 const prof=(await cdp.send('HeapProfiler.stopSampling')).profile;let inFt=0,tot=0;(function walk(n){tot+=n.selfSize;if(n.callFrame.functionName==='ftPush')inFt+=n.selfSize;for(const c of n.children)walk(c)})(prof.head);
 /* poche decine di byte una tantum (feedback e ottimizzazione di V8) non sono allocazioni per chiamata: una sola allocazione da 16 byte a chiamata darebbe 4,8 MB */
 k.check('ftPush: nessuna allocazione per chiamata (profilo V8: '+inFt+' byte in 300000 chiamate, tetto 2048; in tutto il giro '+tot+')',inFt<2048);
 k.check('costo per fotogramma (ftPush + 3 performance.now) sotto 0,05 ms (misurato '+(ms.frame*1000).toFixed(2)+' µs)',ms.frame<.05,ms.frame.toFixed(5)+' ms');
 k.check('calcolo a richiesta (ND.stats().ft) sotto 2 ms (misurato '+ms.calc.toFixed(3)+' ms)',ms.calc<2);
 // 3) ND.stats e contatore
 await k.eval(()=>{ND.SET.fps=1});await page.waitForTimeout(1500);
 const st=await k.eval(()=>{const s=ND.stats();const e=document.getElementById('fpsC');return{ft:s.ft,programs:s.programs,tex:s.textures,txt:e?e.textContent:'',vis:e&&e.style.display}});
 k.check('ND.stats(): ft con fps, p50, p95, p99, 1% low, >33, >50, sim, rend',['fps','p50','p95','p99','low1','o33','o50','sim','rend','max'].every(x=>typeof st.ft[x]==='number'),JSON.stringify(st.ft));
 k.check('ND.stats(): programmi e texture presenti ('+st.programs+' / '+st.ft.textures+')',st.programs>20&&st.ft.textures>50&&st.ft.calls>=0);
 k.check('contatore a schermo: p95, p99 e >33 ms ('+st.txt+')',/p95 \d+ · p99 \d+ ms · >33 ms: \d+/.test(st.txt)&&/peggiore/.test(st.txt));
 await k.eval(()=>{ND.SET.fps=0});
 // 4) misura con durate ridotte: 5 scene, salvataggio intatto, nessuna richiesta di rete
 const reqs=[];page.on('request',r=>{const u=r.url();if(!/^(file|data|blob|about):/.test(u)&&!/localhost|127\.0\.0\.1/.test(u)&&!/three\.min\.js/.test(u))reqs.push(u)});
 const snap=()=>k.eval(()=>JSON.stringify(Object.keys(localStorage).sort().map(x=>[x,localStorage.getItem(x)])));
 const before=await snap();
 await k.eval(()=>{const B=ND.bench.BN;B.bw=.3;B.bd=1;ND.bench.start()});
 for(let i=0;i<240;i++){await page.waitForTimeout(500);if(await k.eval(()=>!!ND.bench.BN.txt))break}
 const b=await k.eval(()=>({res:ND.bench.BN.res,txt:ND.bench.BN.txt||'',json:ND.bench.BN.json||'',ov:!!document.getElementById('bnCp'),ro:Math.random!==undefined}));
 k.check('misura: 5 scene (Giorno, Notte, Pioggia, Traffico, Guida) con campioni',b.res.length===5&&b.res.every(r=>r.frames>0&&r.calls>50&&r.tris>1e4&&r.p95>0),b.res.map(r=>r.n+' '+r.frames+' fr').join(', '));
 k.check('misura: riepilogo con pulsante "Copia risultati" e JSON valido',b.ov&&b.txt.includes('Giorno')&&b.txt.includes('p99')&&JSON.parse(b.json).scene.length===5);
 const after=await snap();
 k.check('misura: il salvataggio e le impostazioni non cambiano',before===after);
 k.check('misura: nessuna richiesta di rete ('+reqs.length+')',reqs.length===0,reqs.join(' '));
 await k.close()})();

/* Cambio di qualità senza scatti (Totonno, 03/12/2026). Ripete la sequenza della prova sull'iPhone (rapporti/misure/iphone-2026-12-03.md):
 * Bassa all'avvio, poi Alta, Media, Automatica (salita e discesa come fa perf) e ritorno a Bassa, sempre dal menu vero (#sQ) a partita iniziata.
 * Dopo ogni velo "Preparo la grafica…": 3 fotogrammi sul posto, poi 5 scene come ?bench=1 (giorno, notte, pioggia, traffico, guida), 14 fotogrammi l'una (i primi 2 dopo il teletrasporto non si cronometrano).
 * Controlla: il numero di programmi non cresce durante il gioco, nessun fotogramma oltre 50 ms, HQ = (Alta), vernice dei veicoli
 * Physical solo su Alta, tutti i materiali LAM del tipo giusto. Infine il percorso di ?bench=1&q=2 con Bassa salvata (Bassa poi Alta nella stessa sessione).
 * La pagina è servita in http (non file://), così le foto di assets/textures arrivano davvero come sul telefono.
 * Uso: node tests/totonno-cambio-qualita.cjs [src|index] [cartella-foto]. SwiftShader: i ms non sono quelli dell'iPhone, i programmi sì. */
const kit=require('./kit.cjs'),http=require('http'),fs=require('fs'),path=require('path');
const MIME={'.html':'text/html','.webp':'image/webp','.jpg':'image/jpeg','.js':'application/javascript'};
const srv=http.createServer((q,r)=>{const f=path.join(kit.ROOT,path.normalize(decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(kit.ROOT)){r.writeHead(403);r.end();return}
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
(async()=>{const file=process.argv[2]||'src',dir=process.argv[3]||process.env.ND_SHOTS;await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+srv.address().port,url=base+'/'+(file==='index'?'index.html':'src/napoli-drive.html');
 const k=await kit.open({q:0,w:480,h:270,log:false,seed:7});
 const nav=async u=>{await k.page.goto(u);await k.page.waitForFunction(()=>window.ND&&window.ND.G,null,{timeout:120000});await k.page.evaluate(()=>{window.__splOn=1;const s=document.getElementById('spl');if(s)s.remove()})};
 await k.page.route(u=>u.href.startsWith(base),r=>r.continue());
 let t=Date.now();await nav(url);k.log('avvio in Bassa: '+(Date.now()-t)+' ms');
 await k.start('story');await k.sim(1);
 // cambio dal menu vero; aspetta che il velo sparisca (il velo deve comparire subito se si è in partita)
 const change=q=>k.eval(async q=>{const t=performance.now();document.querySelector('#sQ [data-q="'+q+'"]').click();const v=!!document.getElementById('qVelo'),txt=v?document.getElementById('qVelo').textContent:'';
  if(ND.QV.busy)await ND.QV.busy;return{velo:v,txt,ms:Math.round(performance.now()-t),swap:ND.PF.swapP}},q);
 const state=()=>k.eval(()=>{const hq=ND.HQ(),v=ND.VMAT();let bad=0;for(const m of ND.LAMS)if(hq?!m.isMeshStandardMaterial:!m.isMeshLambertMaterial)bad++;
  return{QI:ND.QI(),HQ:hq,PP:ND.PP.on,vmat:v.type,lamBad:bad,prog:ND.ren.info.programs.length,velo:!!document.getElementById('qVelo'),paused:ND.G.paused,pend:ND.TXL.pend|0,foto:ND.txInfo().ok}});
 const coherent=(lab,s)=>{const hq=s.PP&&s.QI>=2?1:0;k.check(lab+': HQ coerente con la qualità',s.HQ===hq,'QI '+s.QI+' HQ '+s.HQ);
  k.check(lab+': vernice dei veicoli '+(hq?'Physical (Alta)':'non Physical (Bassa/Media)'),hq?s.vmat==='MeshPhysicalMaterial':s.vmat!=='MeshPhysicalMaterial',s.vmat);
  k.check(lab+': materiali LAM tutti '+(hq?'Standard':'Lambert'),s.lamBad===0,s.lamBad+' sbagliati');k.check(lab+': velo tolto e gioco ripreso',!s.velo&&!s.paused)};
 const S=[['Giorno','toledo',11,0],['Notte','chiaia',22,0],['Pioggia','toledo',17,1],['Traffico','garibaldi',18,0],['Guida','plebiscito',12,0]];
 const play=async lab=>{const p0=(await state()).prog;
  // i primi 3 fotogrammi subito dopo il velo, nello stesso posto (qui cadrebbe uno scatto di compilazione)
  let mx=await k.eval(()=>{const N=ND,gl=N.ren.getContext();let m=0;for(let i=0;i<3;i++){const a=performance.now();N.sim(1/60);N.render(1/60);gl.finish();m=Math.max(m,performance.now()-a)}return m}),mxs='subito dopo il velo',p1=p0;
  for(const[n,id,h,m]of S){const r=await k.eval(([pt,h,m,drive])=>{const N=ND,gl=N.ren.getContext(),c=N.P.ch;if(N.P.veh)N.exitVeh();c.x=pt.x;c.z=pt.z;c.y=N.groundY(pt.x,pt.z);c.spd=0;N.CAM.init=0;
    N.G.gh=Math.floor(N.G.gh/24)*24+h;N.G.tod=h;N.rain(m);N.applyLight(h);if(drive){const v=N.VEH.find(x=>x.state==='free'&&!x.V.two&&!x.dead);if(v)N.enterVeh(v)}let mx=0;
    for(let i=0;i<14;i++){N.CAM.yaw=i*.4;if(drive)N.IN.jy=1;const a=performance.now();N.sim(1/60);N.render(1/60);gl.finish();if(i>=2)mx=Math.max(mx,performance.now()-a)}/*i primi 2 dopo il teletrasporto (ombre e istanze di un posto nuovo) non sono gioco normale e non contano; i programmi sì*/N.IN.jy=0;return{mx,prog:N.ren.info.programs.length}},[kit.POINTS[id],h,m,n==='Guida']);
   if(r.mx>mx){mx=r.mx;mxs=n}p1=r.prog}
  k.check(lab+': programmi fermi durante il gioco',p1===p0,p0+' -> '+p1);k.check(lab+': nessun fotogramma oltre 50 ms dopo il velo',mx<50,Math.round(mx)+' ms ('+mxs+')');return{p0,p1,mx:Math.round(mx)}};
 const shot=async n=>{if(!dir)return;await k.go('toledo');await k.eval(()=>{ND.G.tod=11;ND.applyLight(11);ND.rain(0)});await k.render(3);await k.shot(path.join(dir,n))};
 const out=[];
 let s=await state();coherent('Bassa all\'avvio',s);out.push(['Bassa avvio',s.prog,await play('Bassa'),null]);await shot('totonno-qualita-bassa.png');
 for(const[q,lab]of[[2,'Alta'],[1,'Media'],[0,'Bassa (ritorno)']]){const c=await change(q);k.check(lab+': velo "Preparo la grafica…" a partita in corso',c.velo&&/Preparo la grafica/.test(c.txt));s=await state();coherent(lab,s);const p=await play(lab);out.push([lab,s.prog,p,c]);
  if(q===2)await shot('totonno-qualita-alta.png');if(q===1)await shot('totonno-qualita-media.png')}
 // Automatica: scelta dal menu, poi discesa come perf (fps sotto 28: prima la risoluzione, poi la qualità) e salita (fps sopra 55: solo al rientro dalla pausa)
 {const c=await change('auto');s=await state();coherent('Automatica (scelta: '+['Bassa','Media','Alta'][s.QI]+')',s);out.push(['Automatica',s.prog,await play('Automatica'),c]);
  const up=await k.eval(async()=>{const N=ND,raf=()=>new Promise(r=>requestAnimationFrame(()=>r()));if(N.QI()!==1){/*porta l'Automatica su Media con la discesa vera*/}
   for(let i=0;i<20&&N.QI()>1;i++){N.PF.t=10;N.PF.n=1;N.PF.cool=0;await raf();if(N.QV.busy)await N.QV.busy}
   const q0=N.QI();N.PF.down=0;N.PF.want=2;N.G.paused=1;await raf();await raf();const inPausa=N.QI();N.G.paused=0;await raf();const velo=!!document.getElementById('qVelo');if(N.QV.busy)await N.QV.busy;return{q0,inPausa,velo,q1:N.QI()}});
  k.check('Automatica: la salita ad Alta aspetta il rientro dalla pausa e passa dal velo',up.q0<=1&&up.inPausa===up.q0&&up.velo&&up.q1===2,JSON.stringify(up));
  s=await state();coherent('Automatica salita ad Alta',s);out.push(['Auto su Alta',s.prog,await play('Automatica su Alta'),null]);
  const dn=await k.eval(async()=>{const N=ND,raf=()=>new Promise(r=>requestAnimationFrame(()=>r()));let velo=0;for(let i=0;i<20&&N.QI()===2;i++){N.PF.t=10;N.PF.n=1;N.PF.cool=0;await raf();if(document.getElementById('qVelo'))velo=1;if(N.QV.busy)await N.QV.busy}return{q:N.QI(),velo}});
  k.check('Automatica: la discesa sotto 28 fps passa dal velo',dn.q===1&&dn.velo,JSON.stringify(dn));s=await state();coherent('Automatica scesa a Media',s);out.push(['Auto giù a Media',s.prog,await play('Automatica giù'),null]);
  const c2=await change(0);s=await state();coherent('ritorno a Bassa',s);out.push(['Bassa (fine)',s.prog,await play('Bassa (fine)'),c2])}
 for(const[l,pr,p,c]of out)console.log((l+'').padEnd(18),'programmi',pr,'->',p.p1,' max',p.mx,'ms',c?' cambio '+c.ms+' ms (materiali/foto/warmUp '+c.swap+')':'');
 // ?bench=1&q=2 con Bassa salvata: la pagina parte in Bassa e la misura passa ad Alta nella stessa sessione (la ricetta per l'iPhone)
 await k.eval(()=>{const s=JSON.parse(localStorage.getItem('nd_set'));s.q=0;localStorage.setItem('nd_set',JSON.stringify(s))});
 await nav(url+'?q=2');const b0=await state();
 const b=await k.eval(async()=>{ND.bench.start();const v=!!document.getElementById('qVelo');if(ND.QV.busy)await ND.QV.busy;const r={v,QI:ND.QI(),HQ:ND.HQ(),on:ND.bench.BN.on,k:ND.bench.BN.k,ph:ND.bench.BN.ph};ND.bench.BN.on=0;return r});
 k.check('bench con ?q=2 e Bassa salvata: parte in Bassa, poi Alta dietro il velo',b0.QI===0&&b.v&&b.QI===2&&b.HQ===1&&b.ph===0,JSON.stringify({prima:b0.QI,...b}));
 await k.close();srv.close()})().catch(e=>{console.error(e);srv.close();process.exit(1)});

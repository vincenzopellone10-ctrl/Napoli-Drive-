/* Peppe: audio che torna dopo l'uscita da Safari (iPhone). Simula: pagina nascosta, contesto audio 'interrupted' (finto, riparte solo con un tocco),
 * contesto chiuso, contesto 'running' ma fermo (bug di WebKit), radio accesa in auto. Deve FALLIRE sul codice di prima e PASSARE dopo.
 * Uso: node tests/peppe-audio-rientro.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:0,audio:1,log:false});
 await k.start('story');await k.page.mouse.click(400,200);
 await k.page.waitForFunction(()=>ND.AU.ctx&&ND.AU.ctx.state==='running',null,{timeout:5000}).catch(()=>{});
 const st=()=>k.eval(()=>ND.AU.ctx&&ND.AU.ctx.state);
 const hid=h=>k.eval(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))},h);
 const touch=()=>k.eval(()=>{dispatchEvent(new Event('touchend'))});
 // radio accesa in auto
 const car=await k.eval(()=>{const v=ND.VEH.find(v=>!v.V.two&&v.state==='free')||ND.addVeh('sedan',ND.P.x+3,ND.P.z,0,'free');if(!v)return 0;ND.enterVeh(v);ND.RADIO.st=0;ND.RADIO.o=null;return 1});
 k.check('auto con radio accesa',car===1);
 await k.eval(()=>{ND.G.paused=0;for(let i=0;i<120;i++)ND.sim(1/60);ND.AU.update(1/60)});
 const r0=await k.eval(()=>({t:ND.RADIO.t,ok:!!ND.RADIO.o&&ND.RADIO.o.context===ND.AU.ctx}));k.check('radio parte prima del test',r0.t>0&&r0.ok,JSON.stringify(r0));
 // 1) contesto finto 'interrupted': il resume vale solo dentro un tocco
 await k.eval(()=>{const c=ND.AU.ctx;window.__fk='interrupted';window.__gest=0;Object.defineProperty(c,'state',{configurable:true,get:()=>window.__fk});c.resume=()=>{if(window.__gest)window.__fk='running';return Promise.resolve()}});
 await hid(true);const sH=await st();await hid(false);await k.page.waitForTimeout(400);const sV=await st();
 k.check('nascosto: niente audio (non running)',sH!=='running',sH);
 k.check('rientro senza tocco: Safari rifiuta, resta fermo',sV!=='running',sV);
 await k.eval(()=>{window.__gest=1});await touch();await k.page.waitForTimeout(200);
 k.check('dopo il primo tocco torna running',(await st())==='running',await st());
 await k.eval(()=>{window.__gest=0;const c=ND.AU.ctx;delete c.state;delete c.resume});
 // 2) contesto chiuso: va ricreato e la radio deve ripartire sul nuovo
 const old=await k.eval(()=>{window.__oldC=ND.AU.ctx;return ND.AU.ctx.close().then(()=>1)});
 await hid(true);await hid(false);await touch();await k.page.waitForTimeout(500);
 const n=await k.eval(()=>({same:ND.AU.ctx===window.__oldC,state:ND.AU.ctx&&ND.AU.ctx.state}));
 k.check('contesto chiuso: ne nasce uno nuovo',!n.same&&!!n.state,JSON.stringify(n));
 await k.page.mouse.click(400,200);await k.page.waitForTimeout(300);
 await k.eval(()=>{ND.G.paused=0;for(let i=0;i<120;i++)ND.sim(1/60);ND.AU.update(1/60)});
 const r1=await k.eval(()=>({st:ND.AU.ctx&&ND.AU.ctx.state,t:ND.RADIO.t,ct:ND.AU.ctx&&ND.AU.ctx.currentTime,ok:!!ND.RADIO.o&&ND.RADIO.o.context===ND.AU.ctx&&ND.AU.m&&ND.AU.m.context===ND.AU.ctx}));
 k.check('nuovo contesto running',r1.st==='running',JSON.stringify(r1));
 k.check('la radio riprende sul nuovo contesto',r1.ok&&r1.t>r1.ct-1,JSON.stringify(r1));
 // 3) 'running' ma con l'orologio fermo (WebKit dopo l'uscita): va ricreato
 await k.eval(()=>{window.__oldC=ND.AU.ctx;Object.defineProperty(ND.AU.ctx,'currentTime',{configurable:true,get:()=>5})});
 await k.eval(()=>{dispatchEvent(new Event('pageshow'))});await k.page.waitForTimeout(1200);
 const m=await k.eval(()=>({same:ND.AU.ctx===window.__oldC}));
 k.check('contesto muto con orologio fermo: viene ricreato',!m.same,JSON.stringify(m));
 await k.page.mouse.click(400,200);await k.page.waitForTimeout(300);
 k.check('e torna running dopo un tocco',(await st())==='running',await st());
 const ok=await k.close();console.log(ok?'AUDIO RIENTRO OK':'AUDIO RIENTRO FALLITO')})().catch(e=>{console.error('AUDIO RIENTRO FALLITO:',e);process.exit(1)});

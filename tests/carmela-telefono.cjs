/* Suoni e animazioni del telefono (Carmela): clic sui tasti, apertura/chiusura, schermata che scivola. uso: node tests/carmela-telefono.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844});const p=k.page;await k.start('story');await k.sim(1);
await k.eval(()=>{window.__t=[];const t=ND.AU.tone;ND.AU.tone=function(...a){window.__t.push(a[2]+':'+a[0][0]);return t.apply(this,a)}});
await k.eval(()=>{ND.G.paused=0;ND.phoneOpen()});
k.check('apertura: suono e animazione del telefono',await k.eval(()=>__t.length>=1&&document.querySelector('#phone .ph').getAnimations().length>=1&&document.getElementById('phone').getAnimations().length>=1),'suoni '+await k.eval(()=>__t.join()));
await k.eval(()=>{__t.length=0});await p.waitForTimeout(400);
await p.click('.app >> nth=0');await p.waitForTimeout(60);
const a=await k.eval(()=>({sq:__t.filter(x=>x.startsWith('square')).length,an:document.getElementById('phS').getAnimations().length}));
k.check('tocco su un\'app: clic e schermata che scivola',a.sq>=1&&a.an>=1,JSON.stringify(a));
await p.waitForTimeout(300);await k.eval(()=>{__t.length=0});
await k.eval(()=>document.querySelector('.phHead button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
k.check('tasto indietro: clic',await k.eval(()=>__t.length===1&&__t[0].startsWith('square')));
await k.eval(()=>{document.querySelector('.phHead button').click()});await p.waitForTimeout(60);
const n=await k.eval(()=>({apps:document.querySelectorAll('.app').length,an:document.getElementById('phS').getAnimations().length}));
k.check('indietro alla home: animata e app presenti',n.apps>=8&&n.an>=1,JSON.stringify(n));
await k.eval(()=>{__t.length=0;ND.phoneClose()});
k.check('chiusura: suono',await k.eval(()=>__t.length>=1));
// audio spento: nessun errore e AU.tone da solo rispetta SET.audio (non lo cambiamo qui)
await p.emulateMedia({reducedMotion:'reduce'});await k.eval(()=>{ND.G.paused=0;ND.phoneOpen()});await p.waitForTimeout(100);await p.click('.app >> nth=0');
k.check('movimento ridotto: nessuna animazione della schermata',await k.eval(()=>document.getElementById('phS').getAnimations().length===0));
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));await k.close()})();

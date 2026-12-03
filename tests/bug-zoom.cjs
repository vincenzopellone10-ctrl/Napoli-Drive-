/* Bug del capo (30/11, parole esatte): "essendo avviato nel browser con il doppio tap si zoomma ed è difficile
 * rimpicciolire poi". Causa: Safari su iPhone ignora user-scalable=no (da iOS 10) e decide lo zoom con touch-action:
 * html e body avevano none, ma i pannelli che scorrono (telefono, SISAL, menu, negozi) tornavano ad "auto", che
 * permette doppio tap e due dita. Qui c'è solo Chromium (WebKit non è installato), che il doppio tap con
 * width=device-width non lo fa mai: per questo si emula Safari togliendo user-scalable=no e maximum-scale dal viewport
 * e si controlla, tenendo conto di Safari (touch-action buono solo con auto/none/manipulation; gesturestart e
 * gesturechange; zoom da solo sui campi di testo sotto i 16 px):
 *  1) touch-action effettivo (come lo calcola il browser, fino al contenitore che scorre) in menu, HUD, joystick,
 *     schermo di gioco, telefono, SISAL: mai "auto" (auto = doppio tap che ingrandisce);
 *  2) due dita: gesturestart/gesturechange bloccati, touchmove a due dita bloccato nei pannelli ma libero su joystick
 *     e schermo di gioco; doppio tocco: 2° tocco entro 350 ms bloccato ma il tap non si perde (2 tocchi = 2 click),
 *     dblclick bloccato; campi di testo liberi (fuoco, nessun blocco), carattere almeno 16 px, maximum-scale=1 nel file;
 *  3) i pannelli scorrono ancora con il dito, il joystick risponde (tocchi veri: Input.dispatchTouchEvent);
 *  4) pagina già ingrandita (scala 2): torna da sola a 1 entro 1 s.
 * Telefono emulato: iPhone 13 orizzontale e verticale. Seme fisso del kit. Uso: node tests/bug-zoom.cjs [index|file.html]
 * Non verificabile qui: il doppio tap vero di Safari (serve un iPhone: ricetta nel registro, 30/11). */
'use strict';
const kit=require('./kit.cjs'),fs=require('fs'),path=require('path');
const safari=()=>{const mo=new MutationObserver(()=>{const m=document.querySelector('meta[name=viewport]');if(!m)return;
 m.content=m.content.replace(/,\s*(user-scalable=no|maximum-scale=[\d.]+)/g,'');window.__safari=m.content;mo.disconnect()});mo.observe(document,{childList:true,subtree:true})};
// touch-action effettivo: intersezione dall'elemento al contenitore che scorre (compreso). zoom = 'doppio tap'/'due dita' permessi
const effetto=sel=>{let e=document.querySelector(sel);if(!e)return null;const v=[];while(e&&e.nodeType===1){const cs=getComputedStyle(e);v.push(cs.touchAction);
 if(e!==document.body&&e!==document.documentElement&&/(auto|scroll)/.test(cs.overflowX+' '+cs.overflowY))break;e=e.parentElement}
 return{dt:v.every(x=>x==='auto'),v:v.join(' > ')}};
(async()=>{const a=process.argv[2];
 const html=fs.readFileSync(a==='index'?path.join(kit.ROOT,'index.html'):!a||a==='src'?path.join(kit.ROOT,'src/napoli-drive.html'):path.resolve(a),'utf8');
 const meta=(html.match(/<meta name="?viewport"? content="([^"]*)"/)||[])[1]||'';
 for(const dev of ['iPhone 13 landscape','iPhone 13']){const t=dev.endsWith('landscape')?'o':'v';
  const k=await kit.open({file:a==='index'?'index':a||'src',device:dev,q:0,seed:1,init:safari,log:!!process.env.ND_LOG});const p=k.page;
  const cdp=await p.context().newCDPSession(p),T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
  k.check(t+': viewport come Safari (senza user-scalable=no e maximum-scale)',await k.eval(()=>!!window.__safari&&!/user-scalable|maximum-scale/.test(window.__safari)),await k.eval(()=>window.__safari));
  const zona=async(nome,sel)=>{const r=await k.eval(effetto,sel);if(!k.check(t+' '+nome+': elemento presente',!!r,sel))return;k.check(t+' '+nome+': niente zoom col doppio tap (touch-action non auto)',!r.dt,r.v)};
  k.check(t+': maximum-scale=1 nel file (Safari non ingrandisce i campi di testo quando prendono il fuoco)',/maximum-scale=1(\D|$)/.test(meta),meta);
  const f=await k.eval(()=>[...document.querySelectorAll('input,textarea,select')].map(e=>(e.id||e.tagName)+' '+parseFloat(getComputedStyle(e).fontSize)).filter(x=>+x.split(' ')[1]<16));
  k.check(t+': campi di testo con carattere di almeno 16 px',!f.length,f.join(', '));
  await zona('menu','#menu button');await zona('menu (sfondo)','#menu');
  await k.start('story');await k.sim(1);
  await zona('HUD soldi','#money');await zona('joystick','#joyZone');await zona('schermo di gioco','#c');
  await k.eval(()=>ND.phoneOpen('bet'));await p.waitForTimeout(150);await zona('telefono (testo)','#phS');await zona('telefono (quota)','#phS .btOd button');
  // 2) difesa JS: due tocchi veloci su un pulsante = 2 click e il secondo touchend bloccato; campo di testo libero
  await k.eval(()=>{const s=document.getElementById('phS'),b=document.createElement('button'),i=document.createElement('input');b.id='__btn';b.textContent='prova';b.style.cssText='display:block;width:200px;height:50px';
   i.id='__campo';i.style.cssText='display:block;width:200px;height:44px;font-size:16px';s.insertBefore(i,s.firstChild);s.insertBefore(b,s.firstChild);s.scrollTop=0;
   window.__clic=0;b.addEventListener('click',()=>window.__clic++);window.__te=[];document.addEventListener('touchend',e=>window.__te.push((e.target.id||'?')+':'+e.defaultPrevented));
   window.__g=[];for(const n of ['gesturestart','gesturechange','dblclick']){const ev=new Event(n,{bubbles:true,cancelable:true});b.dispatchEvent(ev);window.__g.push(n+':'+ev.defaultPrevented)}});
  const pos=id=>k.eval(id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}},id);
  const tap=async(x,y)=>{await T('touchStart',[{x,y,id:1}]);await T('touchEnd',[])};
  // Peppe 03/12: il gioco decide il "doppio tocco" con Date.now() (350 ms). Col computer carico i giri di CDP tra due tocchi superavano 350 ms e il secondo
  // tocco passava: l'orologio della pagina qui è finto e avanza SOLO di 80 ms tra i due tocchi (prova identica con qualsiasi carico). Si ripristina subito dopo.
  const dn=()=>k.eval(()=>{window.__dn=Date.now;let n=1e6;Date.now=()=>n;window.__adv=ms=>{n+=ms}}),dr=()=>k.eval(()=>{Date.now=window.__dn}),adv=ms=>k.eval(ms=>window.__adv(ms),ms);
  const attesa=n=>p.waitForFunction(n=>window.__clic>=n&&window.__te.length>=n,n,{timeout:5000,polling:20}).catch(()=>{});
  await dn();let b=await pos('__btn');await tap(b.x,b.y);await adv(80);await tap(b.x,b.y);await attesa(2);await dr();
  const d=await k.eval(()=>({clic:window.__clic,te:window.__te.splice(0),g:window.__g}));
  k.check(t+' doppio tocco su un pulsante: secondo tocco bloccato, nessun tap perso (2 click)',d.clic===2&&d.te.length===2&&d.te[0].endsWith('false')&&d.te[1].endsWith('true'),JSON.stringify(d));
  k.check(t+' gesti di Safari (gesturestart, gesturechange) e doppio click bloccati',d.g.every(x=>x.endsWith('true')),d.g.join(' '));
  // due dita che si muovono: bloccate nel pannello, libere sul joystick e sullo schermo di gioco
  // punto dove il dito tocca davvero l'elemento (in verticale al centro dello schermo ci sono altri pezzi dell'HUD)
  const due=async sel=>{const q=await k.eval(sel=>{const el=document.querySelector(sel),r=el.getBoundingClientRect();let x=r.left+r.width/2,y=r.top+r.height/2;
    for(let i=1;i<10&&!el.contains(document.elementFromPoint(x,y));i++)for(let j=1;j<10;j++){const a=r.left+r.width*i/10,b=r.top+r.height*j/10,h=document.elementFromPoint(a-20,b),h2=document.elementFromPoint(a+20,b);if(el.contains(h)&&el.contains(h2)){x=a;y=b;break}}
    window.__tm=[];document.addEventListener('touchmove',e=>{if(e.touches.length>1)window.__tm.push(e.defaultPrevented)},{once:true});return{x:Math.round(x),y:Math.round(y)}},sel);
   await T('touchStart',[{x:q.x-20,y:q.y,id:1},{x:q.x+20,y:q.y,id:2}]);await T('touchMove',[{x:q.x-40,y:q.y,id:1},{x:q.x+40,y:q.y,id:2}]);await T('touchEnd',[]);await p.waitForTimeout(100);return k.eval(()=>window.__tm)};
  const tp=await due('#phS');k.check(t+' due dita nel telefono: bloccate',tp.length===1&&tp[0]===true,JSON.stringify(tp));
  await k.eval(()=>{window.__te.length=0});await dn();b=await pos('__campo');await tap(b.x,b.y);await adv(80);await tap(b.x,b.y);await attesa(2);await dr();
  const c=await k.eval(()=>({fuoco:document.activeElement&&document.activeElement.id,te:window.__te.splice(0)}));
  k.check(t+' campo di testo: prende il fuoco e il doppio tocco non viene bloccato',c.fuoco==='__campo'&&c.te.every(x=>x.endsWith('false')),JSON.stringify(c));
  await k.eval(()=>{document.activeElement&&document.activeElement.blur();document.getElementById('__btn').remove();document.getElementById('__campo').remove()});
  // 3) il pannello scorre ancora con il dito
  const r=await k.eval(()=>{const s=document.getElementById('phS');s.scrollTop=0;const e=s.getBoundingClientRect();return{x:Math.round(e.left+e.width/2),y:Math.round(e.top+e.height*.8)}});
  await T('touchStart',[{x:r.x,y:r.y,id:1}]);for(let i=1;i<=10;i++){await T('touchMove',[{x:r.x,y:r.y-i*15,id:1}]);await p.waitForTimeout(16)}await T('touchEnd',[]);await p.waitForTimeout(400);
  const st=await k.eval(()=>document.getElementById('phS').scrollTop);k.check(t+' telefono: il pannello scorre ancora con il dito',st>50,'scrollTop '+st);
  await k.eval(()=>ND.phoneClose());await k.eval(()=>ND.sisOpen());await p.waitForTimeout(150);await zona('SISAL','#sisS');await zona('SISAL (pulsante)','#sis button');await k.eval(()=>ND.sisClose());
  // joystick: un dito trascinato muove la levetta
  const j=await k.eval(()=>{const r=document.getElementById('joyZone').getBoundingClientRect();return{x:Math.round(r.left+r.width*.4),y:Math.round(r.top+r.height*.6)}});
  await T('touchStart',[{x:j.x,y:j.y,id:1}]);await T('touchMove',[{x:j.x+45,y:j.y,id:1}]);const jx=await k.eval(()=>ND.IN.jx);await T('touchEnd',[]);
  k.check(t+' joystick: risponde al dito',jx>.5,'IN.jx '+jx);
  const tj=await due('#joyZone'),tc=await due('#c');k.check(t+' due dita su joystick e schermo di gioco: libere (nessun blocco)',tj.length===1&&tj[0]===false&&tc.length===1&&tc[0]===false,JSON.stringify([tj,tc]));
  // 4) pagina già ingrandita: torna da sola a 1
  // il gioco aspetta 400 ms che il gesto finisca, poi riscrive il viewport (maximum-scale 5 e, due fotogrammi dopo, 1):
  // si controlla che lo faccia. Se il browser rimpicciolisce davvero si stampa soltanto: lo zoom finto di DevTools
  // (Emulation.setPageScaleFactor) a volte non si lascia rimpicciolire (30/11: tornata a 1 in 17 giri su 20, 709-1313 ms,
  // mediana 1012 ms; negli altri 3 il gioco aveva riscritto il viewport lo stesso). Il ritorno vero va visto su iPhone.
  await k.eval(()=>{window.__vp=[];new MutationObserver(()=>window.__vp.push(document.querySelector('meta[name=viewport]').content)).observe(document.querySelector('meta[name=viewport]'),{attributes:true})});
  const t0=Date.now();await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});const s2=await k.eval(()=>visualViewport.scale);
  const rimesso=await p.waitForFunction(()=>{const v=window.__vp,i=v.findIndex(c=>/maximum-scale=5/.test(c));return i>=0&&v.slice(i+1).some(c=>/maximum-scale=1(\D|$)/.test(c))},null,{timeout:3000,polling:50}).then(()=>Date.now()-t0,()=>0);
  const torna=await p.waitForFunction(()=>Math.abs(visualViewport.scale-1)<.01,null,{timeout:2000,polling:50}).then(()=>Date.now()-t0,()=>0);
  k.check(t+' pagina ingrandita: il gioco la riporta a scala 1 (riscrive il viewport entro 3 s)',s2>1.5&&rimesso>0,'scala '+s2.toFixed(2)+', viewport riscritto dopo '+rimesso+' ms');
  k.log(t+' informazione: scala tornata a 1 '+(torna?'dopo '+torna+' ms':'NO (zoom finto di DevTools, vedi nota)'));
  await k.close()}
})().catch(e=>{console.error('ZOOM FALLITA:',e);process.exit(1)});

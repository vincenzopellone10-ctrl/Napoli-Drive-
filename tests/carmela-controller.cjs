/* Controller DualSense (Carmela): Gamepad API simulata (navigator.getGamepads) con un pad finto "Wireless Controller (054c)".
 * Controlla: stick sinistro e destro, R2 spara, L2 a piedi mira e in auto frena (Ciro, B2: R2 gas, L2 freno, R1 spara, □ freno a mano; dettagli in ciro-dualsense-frecce.cjs), ✕ azione, △ entra/scendi, menu con croce e ✕, ○ indietro, simboli sui pulsanti, vibrazione, scollegamento. uso: node tests/carmela-controller.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:844,h:390,init:()=>{window.__rum=[];window.__pad={id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:(t,o)=>{window.__rum.push(o.duration);return Promise.resolve('complete')}}};navigator.getGamepads=()=>window.__pad.connected?[window.__pad]:[null,null,null,null]}});const p=k.page;
const press=async(i,v=1)=>{await k.eval(([i,v])=>{__pad.buttons[i]={pressed:!!v,value:v}},[i,v]);await p.waitForTimeout(90)};
const tap=async i=>{await press(i,1);await press(i,0)};
const axes=a=>k.eval(a=>{__pad.axes=a},a);
// menu principale: nessun controller finché non si tocca un tasto (come i browser); poi il gioco lo vede
await k.eval(()=>dispatchEvent(new Event('gamepadconnected')));await p.waitForTimeout(150);
k.check('controller collegato: classe gp e simboli sui pulsanti',await k.eval(()=>document.body.classList.contains('gp')&&getComputedStyle(document.body).getPropertyValue('--gA').includes('✕')));
// menu: croce giù e ✕ per scegliere
const f0=await k.eval(()=>document.querySelector('.gpf')?.id||document.querySelector('.gpf')?.textContent.slice(0,12)||null);
await tap(13);const f1=await k.eval(()=>document.querySelector('.gpf')?.textContent.slice(0,14)||null);
k.check('menu: la croce sposta il focus (cornice gialla)',!!f0&&!!f1&&f0!==f1,f0+' -> '+f1);
await k.start('story');await k.sim(1);await p.waitForTimeout(150);
// a piedi: stick sinistro = joystick, destro = telecamera
const g0=await k.eval(()=>({jx:ND.IN.jx,jy:ND.IN.jy,yaw:ND.CAM.yaw}));
await axes([.9,-.8,.8,0]);await p.waitForTimeout(200);
const g1=await k.eval(()=>({jx:ND.IN.jx,jy:ND.IN.jy,yaw:ND.CAM.yaw}));
k.check('stick sinistro muove (destra e avanti)',g1.jx>.5&&g1.jy>.5,JSON.stringify(g1));k.check('stick destro gira la telecamera',Math.abs(g1.yaw-g0.yaw)>.05,g0.yaw+' -> '+g1.yaw);
await axes([.05,.1,0,0]);await p.waitForTimeout(120);
k.check('zona morta: stick quasi fermo non muove',await k.eval(()=>ND.IN.jx===0&&ND.IN.jy===0));
// R2 e L2
await press(7);const fi=await k.eval(()=>ND.IN.fire);await press(7,0);const fo=await k.eval(()=>ND.IN.fire);await press(6);const am=await k.eval(()=>[ND.IN.aim,ND.IN.aux]);await press(6,0);const am0=await k.eval(()=>ND.IN.aim);
k.check('R2 spara e rilascia; L2 a piedi mira (non è freno a mano)',fi===1&&fo===0&&am[0]===1&&am[1]===0&&am0===0,[fi,fo,am,am0].join());
k.check('vibrazione mentre si spara',await k.eval(()=>__rum.length)>=1,String(await k.eval(()=>__rum.length)));
// triangolo: sali sulla macchina vicina
await k.eval(()=>{const P=ND.P;const v=ND.addVeh('panda',P.x+2,P.z,Math.PI/2,'free');window.__v=v});await tap(3);
k.check('△ sale in macchina',await k.eval(()=>!!ND.P.veh));
await press(6);const ca=await k.eval(()=>[ND.IN.gpb,ND.IN.aim,ND.IN.aux]);await press(6,0);const ca0=await k.eval(()=>ND.IN.gpb);
k.check('in auto L2 è il freno (decisione del capo, B2): non mira e non è più il freno a mano',ca[0]>.9&&ca[1]===0&&ca[2]===0&&ca0===0,[ca,ca0].join());await tap(3);k.check('△ scende',await k.eval(()=>!ND.P.veh));
// danno: vibrazione forte
await k.eval(()=>{__rum.length=0;ND.G.hp-=20});await p.waitForTimeout(100);k.check('vibrazione quando prendi un colpo',await k.eval(()=>__rum.some(d=>d>=120)),JSON.stringify(await k.eval(()=>__rum)));
// Options = pausa, poi menu di pausa con croce e ✕; ○ torna al gioco
await tap(9);k.check('Options mette in pausa',await k.eval(()=>ND.G.paused===1||ND.G.paused===true));
await tap(13);await tap(0);await p.waitForTimeout(100);
await tap(9);await tap(1);
// telefono con ○ indietro
await k.eval(()=>{ND.G.paused=0;ND.phoneOpen()});await p.waitForTimeout(150);
k.check('telefono: il focus parte da un\'app',await k.eval(()=>!!document.querySelector('#phone .gpf')));
await tap(0);await p.waitForTimeout(150);const inApp=await k.eval(()=>document.querySelectorAll('.app').length===0);await tap(1);await p.waitForTimeout(150);
k.check('✕ apre un\'app e ○ torna alla home del telefono',inApp&&await k.eval(()=>document.querySelectorAll('.app').length>=8));
await tap(1);await p.waitForTimeout(100);k.check('○ dalla home chiude il telefono',await k.eval(()=>!document.getElementById('phone').classList.contains('on')));
// scollegamento: tutto si spegne senza errori
await axes([1,0,0,0]);await p.waitForTimeout(100);await k.eval(()=>{__pad.connected=false});await p.waitForTimeout(150);
k.check('scollegato: classe gp tolta e joystick a zero',await k.eval(()=>!document.body.classList.contains('gp')&&ND.IN.jx===0));
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));await k.close()})();

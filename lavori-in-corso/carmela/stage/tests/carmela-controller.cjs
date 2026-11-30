/* Prova del controller (Carmela, 30/11): Gamepad API con un DualSense finto (mappatura standard) e poi un controller Xbox finto.
 * Menu, gioco a piedi e in macchina, azione, telefono, pausa, mappa grande, simboli nei suggerimenti, vibrazione, ritorno al touch, scollegamento.
 * Un solo browser (regola C2). uso: node tests/carmela-controller.cjs [file.html] [cartella-foto] [prefisso] */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',dir=process.argv[3],pre=process.argv[4]||'gp';
const k=await kit.open({file,q:0,w:844,h:390,log:!!process.env.ND_LOG,init:()=>{
 const mk=id=>({id,index:0,connected:true,mapping:'standard',timestamp:0,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,touched:false,value:0})),
  vibrationActuator:{type:'dual-rumble',playEffect:(t,o)=>{window.__rb.push(o);return Promise.resolve('complete')}}});
 window.__rb=[];window.__pad=null;window.__mk=mk;navigator.getGamepads=()=>[window.__pad];
 window.__plug=id=>{window.__pad=id?mk(id):null;const e=new Event(id?'gamepadconnected':'gamepaddisconnected');e.gamepad=window.__pad;dispatchEvent(e)}}});
const p=k.page,shot=n=>k.shot(pre+'_'+n+'.png',dir);
const fr=(n=3)=>p.evaluate(n=>new Promise(r=>{let i=0;const f=()=>++i>=n?r():requestAnimationFrame(f);requestAnimationFrame(f)}),n);
const btn=async(i,on)=>{await p.evaluate(([i,on])=>{const b=window.__pad.buttons[i];b.pressed=!!on;b.value=on?1:0},[i,on]);await fr(3)};
const tap=async i=>{await btn(i,1);await btn(i,0)};
const ax=async(a)=>{await p.evaluate(a=>{window.__pad.axes=a},a);await fr(3)};
const S=()=>k.eval(()=>({gp:document.body.classList.contains('gp'),st:ND.G.state,paused:ND.G.paused,veh:!!ND.P.veh,f:(document.querySelector('.gpF')||{}).textContent||'',jx:ND.IN.jx,jy:ND.IN.jy,fire:ND.IN.fire,aux:ND.IN.aux,ui:document.body.classList.contains('gpUI')}));
// 1. menu iniziale con il controller: ✕ su "Nuova partita"
await p.evaluate(()=>window.__plug('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'));await fr(2);await tap(13);
let s=await S();k.check('controller collegato: modo controller e focus nel menu',s.gp&&s.ui&&/Nuova partita|Continua|Esplora/.test(s.f),JSON.stringify(s));await shot('menu');
const f0=s.f;await tap(13);s=await S();k.check('menu: la croce sposta il focus',s.f&&s.f!==f0,f0+' -> '+s.f);
await tap(12);s=await S();if(!/Nuova partita/.test(s.f)){await tap(12);s=await S()}
await tap(0);await fr(4);s=await S();k.check('menu: ✕ avvia la partita',s.st==='play'&&!s.ui,JSON.stringify(s));
await k.sim(1);await k.eval(()=>{ND.G.paused=0;for(const v of ND.VEH)if(Math.hypot(v.x-ND.P.x,v.z-ND.P.z)<8)v.x+=40});
const hint=await k.eval(()=>({b:getComputedStyle(document.getElementById('btns')).display,j:getComputedStyle(document.getElementById('joyZone')).display,x:getComputedStyle(document.getElementById('bCtx'),'::before').content,ph:getComputedStyle(document.getElementById('bPhone'),'::after').content,help:[...document.querySelectorAll('.gpk[data-k]')].map(e=>e.textContent).join('')}));
k.check('in gioco: comandi touch nascosti, simboli PlayStation (□ sul pulsante d\'azione, ↑ sul telefono, ✕ □ △ ○ nelle Impostazioni)',hint.b==='none'&&hint.j==='none'&&/□/.test(hint.x)&&/↑/.test(hint.ph)&&/✕/.test(hint.help)&&/△/.test(hint.help),JSON.stringify(hint));
// 2. a piedi: levetta sinistra, destra, spari e vibrazione
const p0=await k.eval(()=>({x:ND.P.x,z:ND.P.z,yaw:ND.CAM.yaw}));
await ax([0,-1,0,0]);s=await S();k.check('levetta sinistra in avanti: il personaggio cammina',s.jy>.9,JSON.stringify(s));await k.sim(1);
const p1=await k.eval(()=>({x:ND.P.x,z:ND.P.z}));k.check('si è spostato',Math.hypot(p1.x-p0.x,p1.z-p0.z)>2,JSON.stringify([p0,p1]));
await ax([0,0,0,0]);s=await S();k.check('levetta lasciata: fermo',s.jx===0&&s.jy===0);
await ax([0,0,1,0]);await fr(10);await ax([0,0,0,0]);const yaw=await k.eval(()=>ND.CAM.yaw);k.check('levetta destra: la telecamera gira',Math.abs(yaw-p0.yaw)>.05,p0.yaw.toFixed(2)+' -> '+yaw.toFixed(2));
const am0=await k.eval(()=>{ND.G.wp=1;ND.G.ammo.pistola=60;return ND.G.ammo.pistola});await btn(7,1);s=await S();await k.sim(.5);await btn(7,0);
const am1=await k.eval(()=>({a:ND.G.ammo.pistola,rb:window.__rb.length,fire:ND.IN.fire}));k.check('R2 a piedi: spara e il controller vibra',s.fire===1&&am1.a<am0&&am1.rb>0&&am1.fire===0,JSON.stringify([s.fire,am0,am1]));
await btn(0,1);s=await S();k.check('✕ tenuto a piedi: corsa',s.aux===1);await btn(0,0);
// 3. macchina: △ sale, R2 accelera, L2 frena, ✕ freno a mano, ○ clacson, △ scende
await k.eval(()=>{const v=ND.VEH.find(v=>!v.dead&&!v.V.two&&v.state!=='drive');v.x=ND.P.x+2.5;v.z=ND.P.z;v.vx=v.vz=0;ND.sim(1/60)});
await tap(3);s=await S();k.check('△ vicino a un\'auto: sale',s.veh,JSON.stringify(s));
await p.evaluate(()=>{const b=window.__pad.buttons[7];b.value=.8;b.pressed=true});await fr(3);s=await S();k.check('R2 in macchina: accelera (gas 0,8)',Math.abs(s.jy-.8)<.01&&s.fire===0,JSON.stringify(s));
await btn(7,0);await btn(6,1);s=await S();k.check('L2: frena e va in retromarcia',s.jy<-.9,JSON.stringify(s));await btn(6,0);
await btn(0,1);s=await S();k.check('✕ in macchina: freno a mano',s.aux===1);await btn(0,0);
await btn(1,1);const hn=await k.eval(()=>ND.GP.hn);await btn(1,0);const hn2=await k.eval(()=>ND.GP.hn);k.check('○ in macchina: clacson finché è premuto',hn===1&&hn2===0);
await shot('macchina');await tap(3);s=await S();k.check('△ di nuovo: scende',!s.veh,JSON.stringify(s));
// 4. □ = azione (cantina di casa), poi ○ chiude la finestra
await k.eval(()=>{const c=ND.P.ch,h=ND.POI.home;c.x=h.x;c.z=h.z;ND.G.inv={Amnesia:8};for(let i=0;i<20;i++)ND.sim(1/60)});await tap(2);
s=await S();const pan=await k.eval(()=>document.getElementById('pan').classList.contains('on'));k.check('□ esegue il pulsante d\'azione (deposito)',pan&&s.ui&&s.f.length>0,JSON.stringify(s));await shot('deposito');
await tap(1);s=await S();k.check('○ chiude la finestra e il gioco riparte',!(await k.eval(()=>document.getElementById('pan').classList.contains('on')))&&s.paused===0&&!s.ui,JSON.stringify(s));
// 5. telefono: ↑ apre, croce e ✕ aprono un'app, ○ torna alla home e poi chiude
await tap(12);s=await S();k.check('↑ apre il telefono con il focus su un\'app',(await k.eval(()=>document.getElementById('phone').classList.contains('on')))&&s.ui&&s.f.length>0,JSON.stringify(s));
let app=null;for(let i=0;i<8&&!app;i++){s=await S();if(/Telegram/.test(s.f)){await tap(0);app=await k.eval(()=>ND.phoneApp?ND.phoneApp():document.querySelector('#phS .phHead span')&&document.querySelector('#phS .phHead span').textContent)}else await tap(i<4?15:13)}
k.check('croce e ✕: apre Telegram',/Telegram/.test(String(app)),String(app));await shot('telefono');
await tap(1);const home=await k.eval(()=>!!document.querySelector('#phS .apps'));await tap(1);s=await S();
k.check('○: prima alla home del telefono, poi lo chiude',home&&!(await k.eval(()=>document.getElementById('phone').classList.contains('on')))&&s.paused===0,JSON.stringify(s));
// 6. Options: pausa e ripresa; touchpad: mappa grande con mirino, △ segnaposto, ○ chiude
await tap(9);s=await S();k.check('Options: pausa con focus su Riprendi',s.paused===1&&/Riprendi/.test(s.f),JSON.stringify(s));await shot('pausa');
await tap(9);s=await S();k.check('Options di nuovo: si riprende',s.paused===0&&!s.ui,JSON.stringify(s));
await tap(17);s=await S();k.check('touchpad: mappa grande',await k.eval(()=>document.getElementById('bigmap').classList.contains('on')),JSON.stringify(s));
await ax([1,0,0,0]);await fr(8);await ax([0,0,0,0]);await tap(3);const wp=await k.eval(()=>ND.G.wpt&&ND.G.wpt.n);k.check('mappa: levetta sposta, △ mette il segnaposto',wp==='Segnaposto',String(wp));
await shot('mappa');await tap(1);k.check('○ chiude la mappa',!(await k.eval(()=>document.getElementById('bigmap').classList.contains('on'))));
// 7. un tocco sullo schermo riporta i comandi touch; il controller li toglie di nuovo
await p.mouse.click(5,5);await p.evaluate(()=>{const e=new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true,clientX:400,clientY:200});document.getElementById('c').dispatchEvent(e)});await fr(2);
s=await S();k.check('tocco sullo schermo: di nuovo i comandi touch',!s.gp&&await k.eval(()=>getComputedStyle(document.getElementById('btns')).display!=='none'),JSON.stringify(s));
await tap(0);s=await S();k.check('un tasto del controller: di nuovo il modo controller',s.gp);
// 8. Xbox: lettere al posto dei simboli; scollegato: modo controller spento e lettura ferma
await p.evaluate(()=>window.__plug(null));await fr(3);s=await S();k.check('scollegato: modo controller spento',!s.gp&&(await k.eval(()=>ND.GP.raf))===0);
await p.evaluate(()=>window.__plug('Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)'));await fr(2);await tap(0);
const xb=await k.eval(()=>({x:document.body.classList.contains('gpx'),c:getComputedStyle(document.getElementById('bCtx'),'::before').content,help:[...document.querySelectorAll('.gpk[data-k]')].map(e=>e.textContent).join(' ')}));
k.check('Xbox: lettere A B X Y e RT al posto dei simboli PlayStation',xb.x&&/X/.test(xb.c)&&/\bA\b/.test(xb.help)&&/\bRT\b/.test(xb.help),JSON.stringify(xb));
await k.close()})();

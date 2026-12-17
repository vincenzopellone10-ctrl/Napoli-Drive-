/* Prova dei pannelli (Carmela): un solo pannello visibile alla volta (pausa, impostazioni, telefono) e sfondo opaco.
 * Bug dell'iPhone: Impostazioni aperte dalla pausa lasciavano la pausa sopra, testi mescolati. uso: node tests/carmela-pannelli.cjs [file.html] [cartella-foto] [prefisso] */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',dir=process.argv[3],pre=process.argv[4]||'pannelli';
const k=await kit.open({file,q:0,w:440,h:796,init:()=>{window.__pad={id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>window.__pad.connected?[window.__pad]:[null,null,null,null]}});
const p=k.page,shot=n=>k.shot(pre+'_'+n+'.png',dir);
const vis=()=>k.eval(()=>[...document.querySelectorAll('.ov.on')].map(o=>o.id).filter(i=>!/^(big|cap|agCut)$/.test(i)).join(','));
const click=id=>k.eval(id=>document.getElementById(id).click(),id);
const tap=async i=>{await k.eval(i=>{__pad.buttons[i]={pressed:true,value:1}},i);await p.waitForTimeout(90);await k.eval(i=>{__pad.buttons[i]={pressed:false,value:0}},i);await p.waitForTimeout(90)};
const one=async(n,want)=>{const v=await vis();k.check(n+': visibile "'+want+'"',v===want,v)};
await k.start('story');await k.sim(1);
await click('bPause');await one('pausa','pause');
await click('pSet');await one('pausa -> impostazioni (la pausa si nasconde)','settings');await shot('v_impostazioni');
const bg=await k.eval(()=>{const c=getComputedStyle(document.querySelector('#settings .panel')).backgroundColor.match(/[\d.]+/g);return +(c[3]??1)});k.check('sfondo pannello quasi opaco',bg>=.95,bg);
await click('sBack');await one('indietro: torna la pausa','pause');await shot('v_pausa');
k.check('ancora in pausa dopo Indietro',await k.eval(()=>!!ND.G.paused));
await click('pResume');await one('riprendi','');k.check('gioco ripartito',await k.eval(()=>!ND.G.paused));
// impostazioni aperte + tasto pausa (Esc / indietro / pauseGame)
await click('bPause');await click('pSet');await k.eval(()=>ND.pauseGame(1));await p.waitForTimeout(100);let v=await vis();k.check('impostazioni + pausa: al massimo un pannello',v.split(',').filter(Boolean).length<=1,v);
await k.eval(()=>{ND.pauseGame(0)});await click('bPause');await click('pSet');await k.eval(()=>ND.pauseGame(0));await one('impostazioni + pauseGame(0): tutto chiuso','');k.check('gioco ripartito (2)',await k.eval(()=>!ND.G.paused));
// telefono + pausa
await k.eval(()=>ND.phoneOpen());await p.waitForTimeout(150);await k.eval(()=>ND.pauseGame(1));await one('telefono + pausa: solo telefono','phone');await shot('v_telefono');
await k.eval(()=>ND.phoneClose());await p.waitForTimeout(250);
await click('bPause');await k.eval(()=>ND.phoneOpen());await p.waitForTimeout(150);await one('pausa poi telefono: solo telefono','phone');await k.eval(()=>ND.phoneClose());await p.waitForTimeout(250);await k.eval(()=>ND.pauseGame(0));
// controller Options
await tap(9);await one('Options: pausa','pause');await click('pSet');await one('Options, poi Impostazioni','settings');await tap(9);v=await vis();k.check('Options con impostazioni aperte: al massimo un pannello',v.split(',').filter(Boolean).length<=1,v);
await k.eval(()=>{ND.pauseGame(0)});await click('bPause');await click('pSet');await p.setViewportSize({width:844,height:390});await p.waitForTimeout(400);await one('orizzontale impostazioni','settings');await shot('o_impostazioni');
await click('sBack');await one('orizzontale indietro','pause');await click('pResume');
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));await k.close()})();

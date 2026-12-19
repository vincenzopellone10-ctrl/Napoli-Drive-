/* Sisal Casinò (Carmela): pagamenti della roulette, 0 che perde, saldo insufficiente, ruota animata, icone e foto. uso: node tests/carmela-roulette.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844});const p=k.page;await k.start('story');await k.sim(1);
const R=await k.eval(()=>{const o={},C=ND.CAS,G=ND.G;G.state='play';G.cut=null;G.money=1000;
 o.pay=[ND.rlPay({R:10},1),ND.rlPay({R:10},2),ND.rlPay({N:10},2),ND.rlPay({E:10},4),ND.rlPay({O:10},5),ND.rlPay({L:10},18),ND.rlPay({H:10},19),ND.rlPay({n7:5},7),ND.rlPay({n7:5},8)];
 o.zero=[ND.rlPay({R:10,N:10,E:10,O:10,L:10,H:10},0),ND.rlPay({n0:5},0)];
 const w0=G.betWS&&G.betWS.n||0;ND.rlPlace('R');ND.rlPlace('n17');o.m1=G.money;C.chip=100;ND.rlPlace('N');o.m2=G.money;ND.rlUndo();o.m3=G.money;
 const b4=G.bank,r=ND.rlGo(17,1);o.res=r;o.m4=G.money;o.b4=G.bank-b4;/*Ciro 19/12: vincite dell'app sul conto*/o.win=(G.betWS&&G.betWS.n||0)-w0;o.cleared=Object.keys(C.b).length;
 G.money=3;G.bank=0;C.chip=5;o.rej=ND.rlPlace('R');o.m5=G.money;o.msg=C.msg;
 let bad=0;for(let i=0;i<300;i++){G.money=500;C.n=null;C.chip=5;ND.rlPlace('R');ND.rlGo(null,1);const n=C.n;if(!(Number.isInteger(n)&&n>=0&&n<=36))bad++}o.ok=bad;
 G.money=1000;C.chip=10;ND.rlPlace('R');const t0=performance.now();ND.rlGo(5);o.sp=C.spin;return o});
k.check('pagamenti semplici 2x e numero secco 36x',JSON.stringify(R.pay)==='[20,0,20,20,20,20,20,180,0]',JSON.stringify(R.pay));
k.check('lo 0 fa perdere le puntate semplici (e il secco paga 36x)',R.zero[0]===0&&R.zero[1]===180,JSON.stringify(R.zero));
k.check('saldo scalato subito e Annulla rimborsa',R.m1===990&&R.m2===890&&R.m3===990,[R.m1,R.m2,R.m3]+'');
k.check('17 è nero: Rosso 5 perde, secco 17 da 5 paga 180 (contanti 990, +180 sul conto)',R.res===true&&R.m4===990&&R.b4===180,R.res+' '+R.m4+' '+R.b4);
k.check('vincita registrata in Vincenti e puntate azzerate',R.win===1&&R.cleared===0,R.win+' '+R.cleared);
k.check('saldo insufficiente rifiutato',R.rej===false&&R.m5===3&&/insufficienti/.test(R.msg),R.msg);
k.check('300 giri: sempre un numero 0-36',R.ok===0);
await p.waitForTimeout(100);
// animazione vera
await k.eval(()=>{ND.CAS.spin=0;ND.CAS.b={};ND.CAS.u=[];ND.G.money=1000;ND.G.paused=0;ND.phoneOpen('cas')});
await p.waitForTimeout(100);
await p.screenshot({path:process.env.FOTO_DIR?process.env.FOTO_DIR+'/roulette-ferma.png':'/dev/null'}).catch(()=>{});
await k.eval(()=>{const b=[...document.querySelectorAll('#phS .rlG button')];b[0].click()});await k.eval(()=>{[...document.querySelectorAll('#phS .rlG.n button')][17].click()});
const t0=Date.now();await k.eval(()=>{[...document.querySelectorAll('#phS button')].find(b=>/^GIRA/.test(b.textContent)).click()});
await p.waitForTimeout(1500);
if(process.env.FOTO_DIR)await p.screenshot({path:process.env.FOTO_DIR+'/roulette-gira.png'});
const dis=await k.eval(()=>[...document.querySelectorAll('#phS .rlG button')].every(b=>b.disabled));
let fin=false;for(let i=0;i<80&&!fin;i++){await p.waitForTimeout(100);fin=await k.eval(()=>!ND.CAS.spin)}
const dt=(Date.now()-t0)/1000;
k.check('animazione 3-5 s (browser senza GPU: margine)',fin&&dt>2.8&&dt<6.5,dt.toFixed(1)+'s');k.check('pulsanti bloccati mentre gira',dis);
await p.waitForTimeout(150);
if(process.env.FOTO_DIR){await p.screenshot({path:process.env.FOTO_DIR+'/roulette-fine.png'});await k.eval(()=>ND.phoneOpen());await p.waitForTimeout(400);await p.screenshot({path:process.env.FOTO_DIR+'/telefono-home.png'})}
const ic=await k.eval(()=>{ND.phoneOpen();const a=[...document.querySelectorAll('.app')];return{n:a.length,svg:a.filter(x=>x.querySelector('svg')).length,names:a.map(x=>x.textContent)}});
k.check('14 app (con Uber, commit 47941c0), tutte con icona SVG',ic.n===14&&ic.svg===14,JSON.stringify(ic));
k.check('nome in NOMI',await k.eval(()=>ND.NOMI.sisalCasino==='Sisal Casinò'));
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,300));await k.close()})();

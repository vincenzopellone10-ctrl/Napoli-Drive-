/* Carmela 19/12: grafica dell'app delle corse «Passaggio» (ex Uber): icona, mappa con le macchinine, scelta corsa con auto disegnate,
 * ricerca autista, scheda autista, auto che arriva, viaggio sulla mappa (saltabile), «Sei arrivato» con stelle; paga solo con «Scendi e paga».
 * 390x844 e 844x390, giorno e notte. uso: node tests/carmela-uber-grafica.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844});const p=k.page;
await k.start('story');await k.sim(1);
const bad=()=>k.eval(()=>{const S=document.getElementById('phS'),r=[];for(const b of S.querySelectorAll('button')){const q=b.getBoundingClientRect();if(!q.width)continue;const sc=b.closest('.pgSheet');if(q.height<43.5||q.width<43.5){if(!sc||q.top>=sc.getBoundingClientRect().top-1)r.push([b.id||b.className,Math.round(q.width),Math.round(q.height)])}}
 return{small:r.slice(0,6),hx:S.scrollWidth>S.clientWidth+1,cut:[...S.querySelectorAll('.pgCard b,.pgCard small,.pgBig,.pgDrv b,.pgConf')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)}});
const I=await k.eval(()=>{const G=ND.G;G.paused=0;ND.phoneClose();ND.phoneOpen();const a=[...document.querySelectorAll('#phS .app')].find(b=>/Uber/.test(b.textContent));return{icon:!!a,svg:!!(a&&a.querySelector('svg')),txt:a&&a.textContent,uber:0}});
k.check('icona Uber disegnata (icona SVG propria, non il quadrato nero con la scritta)',I.icon&&I.svg,JSON.stringify(I));
await k.shot('uber-grafica-icona.png');
for(const[w,h,t]of[[390,844,'v'],[844,390,'o']]){await p.setViewportSize({width:w,height:h});
 for(const night of[0,1]){const tag=t+(night?'-notte':'-giorno');
  await k.eval(n=>{const G=ND.G;G.paused=0;G.pw='a';G.money=500;G.bank=500;G.tod=n?22:12;ND.applyLight(G.tod);ND.UBR.sel=null;ND.UBR.an=null;ND.UBR.msg='';ND.phoneClose();ND.phoneOpen('uber')},night);await p.waitForTimeout(400);
  const H=await k.eval(()=>({rows:document.querySelectorAll('#phS .ubRow').length,cv:!!document.querySelector('#phS .nvCv'),t:document.querySelector('#phS .pgBig')?.textContent}));
  k.check(tag+': home con mappa, «Dove vuoi andare?» e mete con prezzo',H.rows>=4&&H.cv&&/Dove vuoi andare/.test(H.t),JSON.stringify(H));let b=await bad();k.check(tag+': home senza pulsanti piccoli né testo tagliato',!b.small.length&&!b.hx&&!b.cut.length,JSON.stringify(b));
  await k.shot('uber-grafica-home-'+tag+'.png');
  await k.eval(()=>{const r=[...document.querySelectorAll('#phS .ubRow')].find(r=>/Maj Nott/.test(r.textContent))||document.querySelector('#phS .ubRow');r.click()});await p.waitForTimeout(450);
  const C=await k.eval(()=>({cards:[...document.querySelectorAll('#phS .ubGo')].map(b=>({t:b.textContent,svg:!!b.querySelector('svg'),on:b.classList.contains('on')})),pw:document.querySelectorAll('#phS .pwRow button').length,conf:document.getElementById('ubConf')?.textContent,nm:document.getElementById('ubConf')?.getBoundingClientRect().height}));
  k.check(tag+': scelta corsa con auto disegnate, tempo, arrivo, prezzo, «Paga con» e «Scegli …»',C.cards.length===2&&C.cards.every(c=>c.svg&&/€/.test(c.t)&&/min/.test(c.t)&&/arrivo \d\d:\d\d/.test(c.t))&&C.pw===3&&/Scegli UberX/.test(C.conf)&&C.nm>=44,JSON.stringify(C));
  b=await bad();k.check(tag+': scelta corsa senza pulsanti piccoli né testo tagliato',!b.small.length&&!b.hx&&!b.cut.length,JSON.stringify(b));await k.shot('uber-grafica-scelta-'+tag+'.png');
  await p.click('.ubGo[data-k=k]');const L=await k.eval(()=>({conf:document.getElementById('ubConf').textContent,on:document.querySelector('.ubGo.on').dataset.k}));
  k.check(tag+': scegliendo Lusso il pulsante segue',L.on==='k'&&/Black/.test(L.conf),JSON.stringify(L));await p.click('.ubGo[data-k=x]');
  // corsa
  const m0=await k.eval(()=>({m:ND.G.money,b:ND.G.bank,x:ND.P.ch.x,z:ND.P.ch.z}));
  await p.click('#ubConf');await p.waitForTimeout(350);
  const A0=await k.eval(()=>({ph:ND.UBR.an&&ND.UBR.an.ph,t:document.querySelector('#phS .pgBig')?.textContent,spin:!!document.querySelector('.pgSpin'),m:ND.G.money}));
  k.check(tag+': ricerca dell’autista, ancora nessun addebito',A0.ph===0&&/Ricerca dell’autista/.test(A0.t)&&A0.spin&&A0.m===m0.m,JSON.stringify(A0));await k.shot('uber-grafica-ricerca-'+tag+'.png');
  await p.waitForFunction(()=>ND.UBR.an&&ND.UBR.an.ph===1,null,{timeout:4000});await p.waitForTimeout(500);
  const A1=await k.eval(()=>({t:document.querySelector('#phS .pgBig')?.textContent,drv:document.querySelector('.pgDrv b')?.textContent,plate:document.querySelector('.pgPlate')?.textContent,car:document.querySelector('.pgDrv small')?.textContent}));
  k.check(tag+': scheda autista (nome, stelle, auto, targa) e auto in arrivo',/arriva tra/.test(A1.t)&&A1.drv&&/^★ \d,\d/.test(A1.car)&&/^[A-Z]{2} \d{3} [A-Z]{2}$/.test(A1.plate),JSON.stringify(A1));b=await bad();k.check(tag+': scheda autista senza pulsanti piccoli né tagliato',!b.small.length&&!b.hx&&!b.cut.length,JSON.stringify(b));await k.shot('uber-grafica-autista-'+tag+'.png');
  await p.waitForFunction(()=>ND.UBR.an&&ND.UBR.an.ph===2,null,{timeout:4000});await p.waitForTimeout(700);
  const A2=await k.eval(()=>({t:document.querySelector('#phS .pgBig')?.textContent,skip:!!document.querySelector('.pgSkip')}));
  k.check(tag+': viaggio animato con «Salta»',/In viaggio verso/.test(A2.t)&&A2.skip,JSON.stringify(A2));await k.shot('uber-grafica-viaggio-'+tag+'.png');
  const t1=Date.now();await p.click('#phS .nvMapB',{position:{x:60,y:120}});await p.waitForTimeout(250);
  const A3=await k.eval(()=>({ph:ND.UBR.an&&ND.UBR.an.ph,t:document.querySelector('#phS .pgBig')?.textContent,stars:document.querySelectorAll('.pgStars button').length,price:document.querySelector('.pgPrice')?.textContent,done:document.getElementById('ubDone')?.textContent,m:ND.G.money,b:ND.G.bank}));
  k.check(tag+': un tocco sulla mappa salta al «Sei arrivato» con prezzo e cinque stelle; ancora nessun addebito',A3.ph===3&&/Sei arrivato/.test(A3.t)&&A3.stars===5&&/€/.test(A3.price)&&/Scendi e paga/.test(A3.done)&&A3.m===m0.m&&A3.b===m0.b,JSON.stringify(A3));
  await p.click('.pgStars button:nth-child(4)');const A4=await k.eval(()=>document.querySelectorAll('.pgStars button.on').length);k.check(tag+': le stelle si danno (4)',A4===4,A4);
  b=await bad();k.check(tag+': «Sei arrivato» senza pulsanti piccoli né tagliato',!b.small.length&&!b.hx&&!b.cut.length,JSON.stringify(b));await k.shot('uber-grafica-arrivato-'+tag+'.png');
  await p.click('#ubDone');await p.waitForTimeout(200);
  const A5=await k.eval(m=>({closed:!document.getElementById('phone').classList.contains('on'),sleep:document.getElementById('sleep').classList.contains('on'),paid:Math.round((m.m+m.b-ND.G.money-ND.G.bank)*100)/100,moved:Math.hypot(ND.P.ch.x-m.x,ND.P.ch.z-m.z)>50,ride:ND.UBR.ride,an:ND.UBR.an}),m0);
  k.check(tag+': «Scendi e paga»: addebito, arrivo a piedi, telefono chiuso',A5.closed&&A5.sleep&&A5.paid>=8&&A5.moved&&A5.ride===1&&!A5.an,JSON.stringify(A5));
  await k.eval(()=>ND.uberEnd());await k.eval(()=>{ND.UBR.an=null});
  const tt=Date.now()-t1;k.check(tag+': tutto il giro automatico entro 6 s (più il tocco)',tt<9000,tt+' ms')}}
// annulla durante la ricerca: niente addebito
await p.setViewportSize({width:390,height:844});
const Z=await k.eval(()=>{const G=ND.G;G.paused=0;G.money=300;G.bank=0;G.pw='c';ND.UBR.sel={x:ND.POI.bar.x,z:ND.POI.bar.z,n:'Maj Nott'};ND.phoneClose();ND.phoneOpen('uber');const ok=ND.ubStart('x');document.getElementById('ubNo').click();return{ok,an:ND.UBR.an,m:G.money,ride:ND.UBR.ride}});
k.check('annullare la ricerca: niente corsa e niente soldi presi',Z.ok&&!Z.an&&Z.m===300&&!Z.ride,JSON.stringify(Z));
const Y=await k.eval(()=>{ND.G.money=1;ND.G.bank=0;ND.UBR.sel={x:ND.POI.bar.x,z:ND.POI.bar.z,n:'Maj Nott'};const ok=ND.ubStart('x');return{ok,msg:ND.UBR.msg,an:ND.UBR.an}});
k.check('soldi insufficienti: la corsa non parte, messaggio chiaro',!Y.ok&&!Y.an&&/insufficienti/.test(Y.msg),JSON.stringify(Y));
await k.eval(()=>{ND.phoneClose();ND.UBR.sel=null;ND.UBR.msg=''});
k.check('nessun errore',!k.errors().length&&!(await k.uiErrors()).length,JSON.stringify(k.errors()).slice(0,200));
await k.close()})();

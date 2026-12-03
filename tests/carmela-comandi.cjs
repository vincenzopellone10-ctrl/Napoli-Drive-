/* Comandi realistici (Carmela): pedale solo in auto a 4 ruote, pressione analogica, leva/clacson/Scendi/Salta/NOS senza sovrapposizioni
 * in 390x844, 844x390 e 932x430; riga "Stile di camminata". uso: node tests/carmela-comandi.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844});const p=k.page;await k.start('story');await k.sim(1);
const vis=id=>k.eval(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&r.width>0},id);
k.check('a piedi: pedale nascosto, Salta visibile',!(await vis('bGas'))&&await vis('bJump'));
const car=(t)=>k.eval(t=>{if(ND.P.veh)ND.exitVeh();const v=ND.addVeh(t,ND.P.ch.x+3,ND.P.ch.z,Math.PI/2,'free');ND.enterVeh(v);ND.sim(1/60)},t);
await car('moto');k.check('in moto: pedale nascosto',!(await vis('bGas')));
await car('panda');await k.render(2);k.check('in auto: pedale visibile, Salta nascosto',(await vis('bGas'))&&!(await vis('bJump')));
const thr=()=>k.eval(()=>window.ND.IN?ND.IN.thr:null);
for(const [w,h] of [[390,844],[844,390],[932,430]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(250);
 const o=await k.eval(()=>{const W=innerWidth,H=innerHeight,ids=['bGas','bFire','bCar','bAux','bHorn','bNos','speedo','joyBase','bCtx','radarBox','bPause','bPhone'],R={},bad=[];
  for(const id of ids){const e=document.getElementById(id);if(!e)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const r=e.getBoundingClientRect();if(!r.width)continue;R[id]=r;if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1)bad.push(id+' fuori');if(/^b(Gas|Fire|Car|Aux|Horn)$/.test(id)&&(r.width<43.5*0+44*(innerHeight<431?.8:1)-1||r.height<44*(innerHeight<431?.8:1)-1))bad.push(id+' piccolo '+r.width+'x'+r.height)}
  const ks=Object.keys(R);for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=R[ks[i]],b=R[ks[j]];if(/radarBox|bPause|bPhone|joyBase|bCtx|speedo/.test(ks[i]+ks[j])&&!/bGas|bFire|bCar|bAux|bHorn|bNos/.test(ks[i]+ks[j]))continue;if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)bad.push(ks[i]+'/'+ks[j])}
  const g=R.bGas,s=R.speedo;if(g&&s&&Math.min(g.right,s.right)-Math.max(g.left,s.left)>0&&Math.min(g.bottom,s.bottom)-Math.max(g.top,s.top)>0)bad.push('pedale sul contachilometri');return bad});
 k.check(w+'x'+h+': comandi in auto dentro lo schermo, senza sovrapposizioni',!o.length,o.join('; '));
 await k.shot('comandi-'+w+'x'+h+'-auto.png')}
// pressione analogica con il mouse (pointer events): tocco = 1, scorrere in basso cala fino a .35, rilascio = 0
await p.setViewportSize({width:844,height:390});await p.waitForTimeout(250);
const bx=await k.eval(()=>{const r=document.getElementById('bGas').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
await p.mouse.move(bx[0],bx[1]);await p.mouse.down();k.check('tocco semplice: IN.thr=1',(await thr())===1,await thr());
await p.mouse.move(bx[0],bx[1]+30);const m=await thr();k.check('dito scorre in basso: gas analogico tra .35 e 1',m<1&&m>=.35,m);
await p.mouse.move(bx[0]+200,bx[1]+120);k.check('dito fuori dal pedale: resta premuto (capture), minimo .35',(await thr())>=.35,await thr());
await p.mouse.up();k.check('rilascio: IN.thr=0',(await thr())===0,await thr());
await p.mouse.move(bx[0],bx[1]);await p.mouse.down();await k.eval(()=>{ND.exitVeh()});k.check('scendendo il pedale si nasconde e IN.thr=0',!(await vis('bGas'))&&(await thr())===0);await p.mouse.up();
// Impostazioni: Stile di camminata
await k.eval(()=>document.getElementById('pSet').onclick());const sg=await k.eval(()=>{const b=[...document.getElementById('sGt').children];return b.map(x=>x.dataset.gt+':'+Math.round(x.getBoundingClientRect().height))});
k.check('riga Stile di camminata con 4 scelte alte almeno 44 px',sg.length===4&&sg.every(s=>+s.split(':')[1]>=44),sg.join(' '));
for(const g of ['relax','sport','furtiva','gangster']){await k.eval(g=>{document.querySelector('#sGt [data-gt="'+g+'"]').click()},g);const r=await k.eval(()=>({g:ND.SET.gait,sel:document.querySelector('#sGt .sel').dataset.gt,st:JSON.parse(localStorage.getItem('nd_set')).gait}));k.check('stile '+g+' scelto, evidenziato e salvato',r.g===g&&r.sel===g&&r.st===g,JSON.stringify(r))}
await k.shot('comandi-390x844-impostazioni.png');await k.eval(()=>document.getElementById('sBack').onclick());
// tasto Salta: area e stato premuto
await k.eval(()=>{const b=document.getElementById('bJump');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))});
k.check('Salta: stato premuto',await k.eval(()=>document.getElementById('bJump').classList.contains('dn')));
// foto a piedi
await k.shot('comandi-844x390-piedi.png');await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250);await k.shot('comandi-390x844-piedi.png');
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));await k.close()})();

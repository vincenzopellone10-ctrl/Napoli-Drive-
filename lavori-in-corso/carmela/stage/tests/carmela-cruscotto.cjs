/* Prova del contachilometri a cruscotto (Carmela, 30/11): lancetta e arco dei giri su canvas, velocità digitale, marcia (N, R, 1-5, D),
 * scala adatta al veicolo, ridisegno solo quando cambia qualcosa, costo per disegno, e HUD in macchina senza sovrapposizioni nei 4 formati fissi.
 * Un solo browser (regola C2). uso: node tests/carmela-cruscotto.cjs [file.html] [cartella-foto] [prefisso] */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',dir=process.argv[3],pre=process.argv[4]||'spd';
const k=await kit.open({file,q:0,w:844,h:390,log:!!process.env.ND_LOG});const p=k.page,shot=n=>k.shot(pre+'_'+n+'.png',dir);
await k.start('story');await k.sim(1);
// sale su una Panda vicina; v = velocità in avanti in m/s (negativa = retromarcia), fr = fotogrammi disegnati
const drive=(t,v,fr)=>k.eval(([t,v,fr])=>{let c=ND.P.veh;if(!c||c.t!==t){if(c){c.vx=c.vz=0;ND.exitVeh(true)}c=ND.addVeh(t,ND.P.x+3,ND.P.z,0,'free');c.vx=c.vz=0;ND.sim(1/60);ND.enterVeh(c)}
 ND.IN.jy=0;c.vx=Math.sin(c.h)*v;c.vz=Math.cos(c.h)*v;for(let i=0;i<fr;i++){c.vx=Math.sin(c.h)*v;c.vz=Math.cos(c.h)*v;ND.render(1/60)}
 return {spd:document.getElementById('spdV').textContent,g:document.getElementById('spdG').textContent,dv:ND.SPD.dv,top:ND.SPD.sc.top,n:ND.SPD.n,vis:getComputedStyle(document.getElementById('speedo')).display,cw:document.getElementById('spdC').width}},[t,v,fr]);
let r=await drive('panda',0,6);
k.check('in macchina il cruscotto si vede, fermo in folle',r.vis==='block'&&r.spd==='0'&&r.g==='N'&&r.cw>=100,JSON.stringify(r));
r=await drive('panda',20,14);k.check('Panda a 72 km/h: cifre 72, terza marcia, scala fino a 140',r.spd==='72'&&r.g==='3'&&r.top===140,JSON.stringify(r));
k.check('la lancetta arriva alla velocità (animata)',Math.abs(r.dv-72)<2,'mostrata '+r.dv.toFixed(1));await shot('o_panda_72');
const n0=r.n;r=await drive('panda',20,12);k.check('velocità ferma: il quadrante non si ridisegna',r.n-n0<=2,'ridisegni in 12 fotogrammi: '+(r.n-n0));
r=await drive('panda',30,14);k.check('Panda a 108 km/h: quarta marcia (la quinta da 112 km/h)',r.spd==='108'&&r.g==='4',JSON.stringify(r));
r=await drive('panda',32,14);k.check('Panda a 115 km/h: quinta marcia',r.spd==='115'&&r.g==='5',JSON.stringify(r));
r=await drive('panda',-3,10);k.check('retromarcia: R',r.g==='R'&&r.spd==='11',JSON.stringify(r));
r=await drive('sport',55,14);k.check('Supercar a 198 km/h: scala fino a 260',r.spd==='198'&&r.top===260,JSON.stringify(r));await shot('o_supercar');
r=await drive('scoot',12,10);k.check('scooter: marcia D (variatore)',r.g==='D'&&r.spd==='43',JSON.stringify(r));
// costo: 300 disegni con la lancetta che cambia sempre (browser senza scheda grafica: solo per confronto)
const ms=await k.eval(()=>{const c=ND.P.veh,T=[];for(let i=0;i<300;i++){const v=5+(i%40);c.vx=Math.sin(c.h)*v;c.vz=Math.cos(c.h)*v;ND.SPD.t=performance.now()-50;const a=performance.now();ND.spdDraw();T.push(performance.now()-a)}T.sort((a,b)=>a-b);return {med:+T[150].toFixed(3),p95:+T[285].toFixed(3)}});
k.check('costo di un disegno del cruscotto sotto 1 ms (mediana)',ms.med<1,JSON.stringify(ms));
// HUD in macchina, tutto acceso insieme, nei 4 formati fissi
const IDS=['news','obj','bubble','zoneName','bCtx','bPause','bPhone','radarBox','topR','bFire','bCar','bAux','bHorn','speedo','vehName','bRadio'];
await drive('panda',8,4);
for(const [w,h,t] of [[844,390,'o'],[740,360,'o2'],[1024,768,'tab'],[390,844,'v']]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(400);
 const q=await k.eval(async ids=>{for(let i=0;i<2;i++)ND.render(1/60);const z=document.getElementById('zoneName');z.textContent='Quartieri Spagnoli';z.style.opacity=1;const b=document.getElementById('bCtx');b.textContent='Deposita €1.234,56';b.style.display='block';
  ND.news('Napoli 1-0 Pisa','⚽','Gol del Napoli!');ND.bubble('Consiglio','Segui la linea viola sulla mappa e fermati vicino al cliente.');const vis=()=>['news','bubble','zoneName'].every(id=>+getComputedStyle(document.getElementById(id)).opacity>.95),t0=performance.now();while(performance.now()-t0<3000&&!vis())await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,400));
  const o={};for(const id of ids){const e=document.getElementById(id),q=e.getBoundingClientRect(),cs=getComputedStyle(e);if(!q.width||!q.height||cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)continue;o[id]=[q.left,q.top,q.right,q.bottom].map(Math.round)}return o},IDS);
 const ids=Object.keys(q),ov=[],out=[];for(let i=0;i<ids.length;i++){const a=q[ids[i]];if(a[0]<0||a[1]<0||a[2]>w||a[3]>h)out.push(ids[i]);for(let j=i+1;j<ids.length;j++){const b=q[ids[j]];if(ids[i]==='speedo'&&ids[j]==='vehName'||ids[j]==='speedo'&&ids[i]==='vehName')continue;if(Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1)ov.push(ids[i]+'/'+ids[j])}}
 k.check(t+' '+w+'x'+h+': in macchina HUD senza sovrapposizioni ('+ids.length+' elementi)',!ov.length&&ids.length>=15,ov.join(', ')||ids.join(' '));k.check(t+' '+w+'x'+h+': in macchina tutto dentro lo schermo',!out.length,out.join(' '));
 await k.render(1);await shot(t+'_macchina')}
await k.close()})();

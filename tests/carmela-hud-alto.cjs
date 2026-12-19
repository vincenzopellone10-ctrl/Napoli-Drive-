/* Carmela: parte alta dell'HUD in ordine. Verticale 430x932 e orizzontale 932x430, con zone sicure da notch (--st/--sl/--sr),
 * sfida attiva (testo intero e pillola compatta), radio accesa, soldi lunghi (€21.894.166 e €999.999.999), 5 stelle, obiettivi e fumetto:
 * nessuna sovrapposizione tra radar, pausa/telefono/radio, orologio, soldi, banca, stelle, sfida, obiettivo. Pugni: nascosto in auto, tondo a piedi
 * e non sopra gli altri tasti d'azione. uso: node tests/carmela-hud-alto.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:430,h:932});const p=k.page;await k.start('story');await k.sim(1);
const veh=()=>k.eval(()=>{const {G,P,W}=ND;if(P.veh)ND.exitVeh();const v=ND.addVeh('panda',P.ch.x+3,P.ch.z,Math.PI/2,'free');ND.enterVeh(v);G.known=1;G.mis=null;G.wp=0;W.stars=5;ND.hudStars();ND.CHL.t=999;ND.chalStart('drift');ND.RADIO.st=1;ND.hudRadio();ND.hudObj();ND.bubble('Passante','Chiamate l’ambulanza! Presto!');ND.sim(1/60);ND.hudAux()});
await veh();
const ids=['radarBox','bPause','bPhone','bRadio','clock','money','bankV','stars','chalBox','obj'];
const rects=()=>k.eval(ids=>{const R={};for(const id of ids){const e=document.getElementById(id);if(!e)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const r=e.getBoundingClientRect();if(r.width>0)R[id]=[r.left,r.top,r.right,r.bottom]}return R},ids);
const ov=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1;
for(const [w,h,sl,sr,st,nome] of [[430,932,0,0,47,'verticale'],[932,430,47,47,0,'orizzontale']]){
 await p.setViewportSize({width:w,height:h});await k.eval(([sl,sr,st])=>{const s=document.documentElement.style;s.setProperty('--sl',sl+'px');s.setProperty('--sr',sr+'px');s.setProperty('--st',st+'px')},[sl,sr,st]);
 for(const money of [0,21894166,999999999])for(const fase of ['sfida-intera','sfida-compatta']){
  await k.eval(([m,f])=>{ND.G.money=m;ND.G.bank=m;ND.hudMoney();ND.CHL.c.t=f==='sfida-intera'?29:19;ND.chalHud();ND.hudStack()},[money,fase]);await p.waitForTimeout(150);
  const R=await rects(),bad=[],ks=Object.keys(R);
  for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++)if(ov(R[ks[i]],R[ks[j]]))bad.push(ks[i]+'/'+ks[j]);
  for(const id of ks){const r=R[id];if(r[0]<sl-1||r[2]>w-sr+1||r[1]<st-1||r[3]>h+1)bad.push(id+' fuori zona sicura '+r.map(Math.round))}
  k.check(nome+' € '+money+' '+fase+': nessuna sovrapposizione, dentro la zona sicura',!bad.length&&R.chalBox&&R.money&&R.bRadio&&R.stars,bad.join('; '));
  const mt=await k.eval(()=>{const e=document.getElementById('money'),c=document.getElementById('chalBox');return[e.scrollWidth<=e.clientWidth+1,c.scrollWidth<=c.clientWidth+1,c.getBoundingClientRect().height<=60]});
  k.check(nome+' testi non tagliati (soldi e sfida)',mt.every(Boolean),mt.join());}
 const dim=await k.eval(()=>['bPause','bPhone','bRadio'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)}));
 k.check(nome+': pausa, telefono e radio 44x44',dim.every(d=>d==='44x44'),dim.join(' '));
 k.check(nome+': Pugni nascosto in auto',await k.eval(()=>getComputedStyle(document.getElementById('wpBox')).display==='none'));
 await k.shot('hud-alto-'+nome+'-auto.png');
 // a piedi con i pugni
 await k.eval(()=>{ND.exitVeh();ND.G.wp=0;ND.sim(1/60);ND.hudAux();const c=document.getElementById('bCtx');c.textContent='Cantina di casa (deposito)';c.style.display='block'});await p.waitForTimeout(150);
 const o=await k.eval(()=>{const R={};for(const id of ['wpBox','bFire','bCar','bAux','bAim','bJump','bCtx','joyBase','speedo']){const e=document.getElementById(id),cs=getComputedStyle(e);if(cs.display==='none')continue;const r=e.getBoundingClientRect();R[id]=[r.left,r.top,r.right,r.bottom]}return{R,t:document.getElementById('wpName').textContent,rad:getComputedStyle(document.getElementById('wpBox')).borderRadius}});
 const bw=o.R.wpBox,bad=[];for(const id in o.R)if(id!=='wpBox'&&id!=='joyBase'&&ov(bw,o.R[id]))bad.push(id);
 k.check(nome+': Pugni a piedi visibile, tondo, non sopra gli altri tasti ('+o.t+')',!!bw&&o.rad==='50%'&&!bad.length&&bw[2]<=w-sr&&bw[3]<=h,bad.join(',')+' '+o.rad);
 const hp=await k.eval(()=>{const e=document.getElementById('wpBox');return Math.min(e.offsetWidth,e.offsetHeight)});k.check(nome+': Pugni almeno 44 px',hp>=44,hp);
 await k.shot('hud-alto-'+nome+'-piedi.png');await veh()}
// radio: stato e nome stazione solo nel messaggio
await k.eval(()=>{ND.RADIO.st=-1;ND.hudRadio()});const off=await k.eval(()=>{const b=document.getElementById('bRadio');return[b.textContent,b.classList.contains('on')]});
await k.eval(()=>{ND.radioCycle()});const on=await k.eval(()=>{const b=document.getElementById('bRadio');return[b.textContent,b.classList.contains('on'),document.getElementById('notify').textContent]});
k.check('radio: solo icona, accesa/spenta nello stato, nome stazione nel messaggio',off[0]==='📻'&&!off[1]&&on[0]==='📻'&&on[1]&&/📻/.test(on[2]),JSON.stringify([off,on]));
// sfida: da intera a compatta
await k.eval(()=>{ND.CHL.t=999;ND.chalStart('drift')});const t1=await k.eval(()=>document.getElementById('chalBox').textContent);
await k.sim(5);const t2=await k.eval(()=>document.getElementById('chalBox').textContent);
k.check('sfida: testo intero all\'inizio, poi pillola compatta con conteggio',/derapate/.test(t1)&&!/derapate/.test(t2)&&/0\/3/.test(t2),t1+' | '+t2);
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));await k.close()})();

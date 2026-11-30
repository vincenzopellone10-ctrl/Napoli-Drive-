/* Prova dell'interfaccia (Carmela): menu, HUD, notizie, tasto Entra, distanza GPS e finestre
 * su telefono verticale 390x844 e orizzontale 844x390 (più 740x360 per il menu); HUD senza sovrapposizioni
 * in 844x390, 740x360, 1024x768 e 390x844 (30/11). Un solo browser (regola C2).
 * uso: node tests/interfaccia.cjs [file.html] [cartella-foto] [prefisso]  (default: src, cartella temporanea, "ui") */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',dir=process.argv[3],pre=process.argv[4]||'ui';
const k=await kit.open({file,q:0,w:844,h:390,log:!!process.env.ND_LOG});const p=k.page;
const shot=n=>k.shot(pre+'_'+n+'.png',dir);
// controlla i pulsanti visibili dentro un contenitore: almeno 44 px di altezza e larghezza
const small=sel=>k.eval(sel=>{const r=[];for(const b of document.querySelectorAll(sel+' button')){const q=b.getBoundingClientRect(),cs=getComputedStyle(b);if(!q.width||cs.visibility==='hidden')continue;if(q.height<43.5||q.width<43.5)r.push((b.id||b.textContent.trim().slice(0,14))+' '+Math.round(q.width)+'x'+Math.round(q.height))}return r},sel);
const VS=[[390,844,'v'],[844,390,'o']];
for(const [w,h,t] of [[844,390,'o'],[740,360,'o2'],[390,844,'v']]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(200);
 const tt=await k.eval(()=>document.getElementById('mTitle').getBoundingClientRect().top);k.check('menu '+w+'x'+h+': titolo intero',tt>=0,'top '+Math.round(tt));await shot(t+'_menu')}
await k.start('story');await k.sim(1);
// radar: lo sfondo è in cache e si ridisegna poche volte anche correndo; tempi nel log (SwiftShader, non sono i tempi del telefono)
{const r=await k.eval(()=>{const RG=document.getElementById('radar').getContext('2d'),P=ND.P,x0=P.x,n0=ND.RBG.n;let t=performance.now(),mx=0;
 for(let i=0;i<600;i++){P.x=x0+i*.6;const a=performance.now();ND.radarDraw();RG.getImageData(0,0,1,1);mx=Math.max(mx,performance.now()-a)}
 const ms=(performance.now()-t)/600,rb=ND.RBG.n-n0;P.x=x0;ND.radarDraw();return {ms:+ms.toFixed(2),max:+mx.toFixed(1),rb}});
 k.check('radar: sfondo in cache (pochi ridisegni correndo per 360 m)',r.rb>=1&&r.rb<=8,JSON.stringify(r))}
for(const [w,h,t] of VS){await p.setViewportSize({width:w,height:h});
 // a piedi, nessun veicolo vicino
 await k.eval(()=>{ND.G.paused=0;for(const v of ND.VEH)if(Math.hypot(v.x-ND.P.x,v.z-ND.P.z)<8)v.x+=40;for(let i=0;i<20;i++)ND.sim(1/60);document.getElementById('bubble').style.opacity=0});
 const b1=await k.eval(()=>{const b=document.getElementById('bCar');return getComputedStyle(b).visibility+'|'+b.textContent});
 k.check(t+': tasto auto nascosto senza veicoli vicino',b1.startsWith('hidden'),b1);
 const d1=await k.eval(()=>{ND.G.wpt={x:ND.P.x+300,z:ND.P.z+400,n:'Prova'};ND.GPS.t=0;for(let i=0;i<20;i++)ND.sim(1/60);return document.getElementById('gpsD').textContent});
 k.check(t+': distanza dalla meta visibile',/^\d+ m$|^\d+,\d km$/.test(d1),d1);
 await k.render(1);await k.eval(()=>ND.news('Napoli 2-0 Lazio — FORZA NAPOLI!','⚽','Finale'));await p.waitForTimeout(900);
 const nb=await k.eval(()=>{const e=document.getElementById('news'),r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),Math.round(r.left),Math.round(r.right),e.className,getComputedStyle(e).transform]});
 await shot(t+'_risultato');
 k.check(t+': risultato in alto e dentro lo schermo (in verticale sotto la fila di radar e tasti)',nb[0]>=0&&nb[1]<h*(t==='v'?.3:.2)&&nb[2]>=0&&nb[3]<=w,nb.join(','));
 await k.render(2);await shot(t+'_piedi');
 // vicino a un'auto: compare "Entra"
 const b2=await k.eval(()=>{const v=ND.VEH.find(v=>!v.dead&&v.state!=='drive')||ND.VEH[0];v.x=ND.P.x+2.5;v.z=ND.P.z;for(let i=0;i<20;i++)ND.sim(1/60);const b=document.getElementById('bCar');return getComputedStyle(b).visibility+'|'+b.textContent});
 k.check(t+': tasto Entra vicino a un veicolo',b2==='visible|Entra',b2);
 // distanza che cambia avvicinandosi
 const dd=await k.eval(()=>{ND.GPS.t=0;for(let i=0;i<30;i++)ND.sim(1/60);const e=document.getElementById('gpsD'),a=e.textContent,q=ND.GPS.pts;if(q.length<3)return null;const m=q[Math.floor(q.length/2)],c=ND.P.ch;c.x=m.x;c.z=m.z;ND.GPS.t=0;for(let i=0;i<30;i++)ND.sim(1/60);return [a,e.textContent]});
 const kmv=x=>x&&(/km/.test(x)?parseFloat(x.replace(',','.'))*1000:parseFloat(x));
 k.check(t+': la distanza cala a metà percorso del GPS',dd&&kmv(dd[1])<kmv(dd[0]),JSON.stringify(dd));
 await k.eval(()=>{ND.G.wpt=null;ND.G.ord=null;ND.G.pick=null;ND.G.mis=null;ND.G.prem=null;for(let i=0;i<20;i++)ND.sim(1/60)});
 k.check(t+': niente distanza senza meta',await k.eval(()=>getComputedStyle(document.getElementById('gpsD')).display==='none'));
 // obiettivo in alto: grande quando cambia, poi piccolo e sfocato; toccandolo torna grande; non copre joystick e telecamera
 const ob=await k.eval(async()=>{const e=document.getElementById('obj');ND.G.mode='story';const t0=e.textContent;for(let i=0;i<4&&e.textContent===t0;i++){ND.G.ord=null;ND.newOrder()}const big=!e.classList.contains('mini');
  await new Promise(r=>setTimeout(r,3000));const mini=e.classList.contains('mini')&&/blur/.test(getComputedStyle(e).filter);const q=e.getBoundingClientRect(),hit=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
  const tap=e.contains(hit);(hit||e).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const again=!e.classList.contains('mini');
  const j=document.getElementById('joyZone').getBoundingClientRect(),jh=document.elementFromPoint(j.left+j.width/2,j.bottom-60),c=document.getElementById('c'),ch=document.elementFromPoint(innerWidth/2,innerHeight*.62);
  return {big,mini,tap,again,joy:!!(jh&&jh.closest('#joyZone')),cam:ch===c||!!(ch&&ch.closest('#c')),h:Math.round(q.height)}});
 k.check(t+': obiettivo grande quando cambia',ob.big);k.check(t+': obiettivo piccolo e sfocato dopo 2,5 s',ob.mini);
 k.check(t+': obiettivo toccabile e di nuovo grande',ob.tap&&ob.again,'altezza '+ob.h);k.check(t+': joystick e telecamera ancora liberi',ob.joy&&ob.cam,JSON.stringify(ob));
 await k.eval(()=>ND.render(1/60));await shot(t+'_obiettivo_toccato');
 const hs=await small('#ctl');k.check(t+': comandi HUD almeno 44 px',!hs.length,hs.join('; '));
 const W=[['tel',()=>ND.phoneOpen(),'#phone'],['tel_tg',()=>ND.phoneOpen('tg'),'#phone'],['tel_live',()=>ND.phoneOpen('live'),'#phone'],['sisal',()=>ND.sisOpen(),'#sis'],
  ['negozio',()=>ND.shopOpen(ND.POI.shops.find(s=>s.k==='pizza')),'#pan'],['barbiere',()=>ND.barberOpen(ND.POI.shops.find(s=>s.k==='barber')||ND.POI.shops[0]),'#pan'],
  ['deposito',()=>{ND.G.inv={Amnesia:8};ND.depOpen('Cantina di casa')},'#pan'],['armeria',()=>ND.openShop(),'#shop'],['mappa',()=>ND.bigMapOpen(),'#bigmap'],['pausa',()=>document.getElementById('bPause').click(),'#pause']];
 for(const [n,fn,sel] of W){await k.eval(`(${fn})()`);await p.waitForTimeout(250);const s=await small(sel);k.check(t+' '+n+': pulsanti almeno 44 px',!s.length,s.slice(0,6).join('; '));
  if(n==='mappa')await k.render(1);await shot(t+'_'+n);
  await k.eval(()=>{for(const f of [ND.phoneClose,ND.sisClose,ND.panelClose,ND.closeShop,ND.bigMapClose,()=>document.getElementById('pResume').click()])try{f()}catch(e){}})}
}
// distanza (pelo 8 di Marettiell): da 995 a 999 m si scrive in km; sotto i 10 m i metri veri
{const hd=await k.eval(()=>{const G=ND.G,P=ND.P;G.ord=null;G.pick=null;G.mis=null;G.prem=null;const r=[];for(const d of [997,2,14]){G.wpt={x:P.x+d,z:P.z,n:'Prova'};ND.GPS.pts=[];ND.hudDist();r.push(document.getElementById('gpsD').textContent)}G.wpt=null;ND.hudDist();return r});
 k.check('distanza: 997 m = 1,0 km, 2 m = 2 m, 14 m = 10 m',hd.join('|')==='1,0 km|2 m|10 m',hd.join('|'))}
// Carmela 30/11: niente sovrapposizioni nell'HUD nei 4 formati fissi (regola C7), con tutto acceso insieme:
// notifica del gol, obiettivo lungo e grande, fumetto, nome del quartiere, pulsante d'azione, tasti, radar, soldi e arma
const HUD=['news','obj','bubble','zoneName','bCtx','bPause','bPhone','radarBox','topR','bFire','bCar','bAux'];
for(const [w,h,t] of [[844,390,'o'],[740,360,'o2'],[1024,768,'tab'],[390,844,'v']]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(250);
 const r=await k.eval(async ids=>{const G=ND.G;G.paused=0;G.mode='story';if(!G.ord||G.ord.stage!=='go'){G.ord=null;ND.newOrder()}G.prem={who:'Totonno ’o Barbiere',q:5,p:'Cali',due:G.gh+3,id:'sarno'};
  const v=ND.VEH.find(v=>!v.dead&&v.state!=='drive');v.x=ND.P.x+2.5;v.z=ND.P.z;for(let i=0;i<15;i++)ND.sim(1/60);
  ND.hudObj();ND.objBig(5);const z=document.getElementById('zoneName');z.textContent='Quartieri Spagnoli';z.style.opacity=1;const b=document.getElementById('bCtx');b.textContent='Cantina di casa (deposito)';b.style.display='block';
  ND.bubble('Consiglio','Muoviti col joystick a sinistra. Vicino a un veicolo tocca Entra.');ND.news('Napoli 1-0 Pisa','⚽','Gol del Napoli!');const vis=()=>['news','bubble','zoneName'].every(id=>+getComputedStyle(document.getElementById(id)).opacity>.95),t0=performance.now();while(performance.now()-t0<3000&&!vis())await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,400));
  const o={};for(const id of ids){const e=document.getElementById(id),q=e.getBoundingClientRect(),cs=getComputedStyle(e);if(!q.width||!q.height||cs.display==='none'||cs.visibility==='hidden')continue;o[id]=[q.left,q.top,q.right,q.bottom].map(Math.round)}return o},HUD);
 const ids=Object.keys(r),ov=[],out=[];for(let i=0;i<ids.length;i++){const a=r[ids[i]];if(a[0]<0||a[1]<0||a[2]>w||a[3]>h)out.push(ids[i]+' '+a.join(','));for(let j=i+1;j<ids.length;j++){const b=r[ids[j]];if(Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1)ov.push(ids[i]+'/'+ids[j])}}
 k.check(t+' '+w+'x'+h+': HUD senza sovrapposizioni ('+ids.length+' elementi)',!ov.length&&ids.length>=11,ov.join(', ')||ids.join(' '));
 k.check(t+' '+w+'x'+h+': HUD tutto dentro lo schermo',!out.length,out.join('; '));
 await k.render(1);await shot(t+'_hud_insieme');
 await k.eval(()=>{document.getElementById('news').classList.remove('on');ND.hudStack()})}
await k.close()})();

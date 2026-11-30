/* Prova dell'orientamento a scelta (Carmela, 30/11, decisione 8B del capo; requisiti in docs/store/orientamento.md):
 * Impostazioni con Automatico / Orizzontale / Verticale salvate in nd_set; blocco con screen.orientation o con il plugin di Capacitor;
 * avviso "gira il telefono" con due uscite e gioco in pausa; rotazione a partita in corso a piedi e in macchina; notch finto.
 * Un solo browser (regola C2). uso: node tests/carmela-orientamento.cjs [file.html] [cartella-foto] [prefisso] */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',dir=process.argv[3],pre=process.argv[4]||'ori';
const k=await kit.open({file,q:0,w:844,h:390,log:!!process.env.ND_LOG,init:()=>{window.__lk=[];const so=screen.orientation;if(so){so.lock=x=>{window.__lk.push(x);return Promise.resolve()};so.unlock=()=>{window.__lk.push('unlock')}}}});
const p=k.page,shot=n=>k.shot(pre+'_'+n+'.png',dir);
const st=()=>k.eval(()=>{const e=document.getElementById('oriMsg');return {on:e.classList.contains('on'),t:document.getElementById('oriT').textContent,paused:ND.G.paused,ori:ND.SET.ori,saved:(JSON.parse(localStorage.getItem('nd_set'))||{}).ori,lk:window.__lk.join(',')}});
const size=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(500)};
const click=id=>k.eval(id=>document.getElementById(id).click(),id),opt=v=>k.eval(v=>document.querySelector('#sO button[data-o="'+v+'"]').click(),v);
const small=sel=>k.eval(sel=>{const r=[];for(const b of document.querySelectorAll(sel+' button')){const q=b.getBoundingClientRect();if(!q.width)continue;if(q.height<43.5||q.width<43.5)r.push(b.textContent.trim().slice(0,14)+' '+Math.round(q.width)+'x'+Math.round(q.height))}return r},sel);
// rettangoli visibili degli elementi dell'HUD (opacità 0 e display none esclusi)
const rects=ids=>k.eval(ids=>{const o={};for(const id of ids){const e=document.getElementById(id);if(!e)continue;const q=e.getBoundingClientRect(),cs=getComputedStyle(e);if(!q.width||!q.height||cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)continue;o[id]=[q.left,q.top,q.right,q.bottom].map(Math.round)}return o},ids);
const overlaps=r=>{const ids=Object.keys(r),ov=[];for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=r[ids[i]],b=r[ids[j]];if(Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1)ov.push(ids[i]+'/'+ids[j])}return ov};
const HUD=['obj','zoneName','bCtx','bPause','bPhone','radarBox','topR','bFire','bCar','bAux','bHorn','joyBase'];
await k.start('story');await k.sim(1);
// 1. Impostazioni: tre scelte da 44 px, all'inizio Automatico e nessun avviso
await click('bPause');await click('pSet');
const so=await k.eval(()=>[...document.querySelectorAll('#sO button')].map(b=>b.textContent+(b.classList.contains('sel')?'*':'')).join(' '));
k.check('Impostazioni: Automatico / Orizzontale / Verticale, all\'inizio Automatico',so==='Automatico* Orizzontale Verticale',so);
const s0=await small('#settings');k.check('Impostazioni: pulsanti almeno 44 px',!s0.length,s0.join('; '));
k.check('Automatico: nessun avviso',!(await st()).on);await shot('o_impostazioni');
// 2. Orizzontale: blocco chiesto e salvato; in verticale avviso, pausa e due uscite
await opt('land');let s=await st();k.check('Orizzontale: blocco "landscape" chiesto e scelta salvata',s.lk.split(',').pop()==='landscape'&&s.saved==='land'&&s.ori==='land'&&!s.on,JSON.stringify(s));
await click('sBack');await click('pResume');
await size(390,844);s=await st();k.check('Orizzontale e telefono in verticale: avviso e gioco in pausa',s.on&&/orizzontale/.test(s.t)&&s.paused===1,JSON.stringify(s));
const s1=await small('#oriMsg');k.check('avviso: pulsanti almeno 44 px',!s1.length,s1.join('; '));await shot('v_avviso_orizzontale');
await click('oriSkip');s=await st();k.check('"Gioca così per ora": l\'avviso sparisce e il gioco riparte',!s.on&&s.paused===0,JSON.stringify(s));
await size(844,390);s=await st();k.check('girato in orizzontale: niente avviso',!s.on);
await size(390,844);s=await st();k.check('di nuovo in verticale: l\'avviso torna',s.on,JSON.stringify(s));
await click('oriAuto');s=await st();k.check('"Usa la rotazione automatica": avviso via, scelta Automatico salvata, blocco tolto',!s.on&&s.ori==='auto'&&s.saved==='auto'&&/unlock$/.test(s.lk)&&s.paused===0,JSON.stringify(s));
// 3. Verticale con il telefono in orizzontale
await size(844,390);await click('bPause');await click('pSet');await opt('port');s=await st();
k.check('Verticale e telefono in orizzontale: avviso "in verticale"',s.on&&/verticale/.test(s.t)&&/portrait/.test(s.lk),JSON.stringify(s));await shot('o_avviso_verticale');
await size(390,844);s=await st();k.check('girato in verticale: niente avviso',!s.on);
await opt('auto');await click('sBack');await click('pResume');s=await st();k.check('di nuovo Automatico e gioco ripartito',!s.on&&s.ori==='auto'&&s.paused===0,JSON.stringify(s));
// 4. nell'app: il plugin di Capacitor al posto di screen.orientation
const cap=await k.eval(()=>{const L=[],n=window.__lk.length;window.Capacitor={Plugins:{ScreenOrientation:{lock:o=>{L.push(o.orientation);return Promise.resolve()},unlock:()=>{L.push('unlock');return Promise.resolve()}}}};
 for(const v of['land','port','auto'])document.querySelector('#sO button[data-o="'+v+'"]').click();delete window.Capacitor;return {L:L.join(','),web:window.__lk.length-n}});
k.check('app: blocco con il plugin ScreenOrientation di Capacitor',cap.L==='landscape,portrait,unlock'&&cap.web===0,JSON.stringify(cap));
await k.eval(()=>{document.getElementById('oriMsg').classList.remove('on');document.getElementById('oriSkip').click()});
// 5. rotazione a partita in corso, a piedi e in macchina (Automatico): stessa posizione, niente errori, HUD dentro lo schermo
for(const how of ['piedi','macchina']){await size(844,390);
 if(how==='macchina')await k.eval(()=>{const v=ND.VEH.find(v=>!v.dead&&!v.V.two&&v.state!=='drive');v.x=ND.P.x+2.5;v.z=ND.P.z;v.vx=v.vz=0;ND.sim(1/60);ND.enterVeh(v);ND.sim(1/60)});
 const a=await k.eval(()=>({x:ND.P.x,z:ND.P.z,veh:!!ND.P.veh}));
 for(const [w,h] of [[390,844],[844,390],[390,844]]){await size(w,h);await k.render(1);
  const r=await rects(HUD.concat(['speedo','bRadio'])),out=Object.entries(r).filter(([id,q])=>q[0]<0||q[1]<0||q[2]>w||q[3]>h).map(([id,q])=>id+' '+q.join(','));
  k.check(how+' '+w+'x'+h+': HUD dentro lo schermo dopo la rotazione',!out.length&&Object.keys(r).length>=9,out.join('; ')||Object.keys(r).join(' '));
  if(how==='piedi'){const ov=overlaps(r);k.check(how+' '+w+'x'+h+': HUD senza sovrapposizioni dopo la rotazione',!ov.length,ov.join(', '))}
  await shot((w>h?'o':'v')+'_rotazione_'+how)}
 const b=await k.eval(()=>({x:ND.P.x,z:ND.P.z,veh:!!ND.P.veh,ui:[...document.querySelectorAll('#errT,#mErr')].map(e=>e.textContent).join('')}));
 k.check(how+': stessa posizione e nessun errore dopo 3 rotazioni',Math.hypot(b.x-a.x,b.z-a.z)<2&&b.veh===a.veh&&!b.ui,JSON.stringify([a,b]));
 if(how==='macchina')await k.eval(()=>{ND.P.veh.vx=ND.P.veh.vz=0;ND.exitVeh(true)})}
// 6. notch finto (valori tipici di un iPhone con Dynamic Island, da confermare sul telefono): niente sotto il notch
for(const [w,h,vars,t] of [[844,390,{'--sl':'47px','--sr':'47px','--sb':'21px'},'o'],[390,844,{'--st':'59px','--sb':'34px'},'v']]){await size(w,h);
 await k.eval(v=>{const s=document.documentElement.style;for(const n of ['--st','--sb','--sl','--sr'])s.removeProperty(n);for(const n in v)s.setProperty(n,v[n]);dispatchEvent(new Event('resize'));const z=document.getElementById('zoneName');z.textContent='Quartieri Spagnoli';z.style.opacity=1;const b=document.getElementById('bCtx');b.textContent='Cantina di casa (deposito)';b.style.display='block'},vars);
 await p.waitForTimeout(500);await k.render(1);const r=await rects(HUD),sl=parseInt(vars['--sl']||0),sr=parseInt(vars['--sr']||0),stp=parseInt(vars['--st']||0);
 const bad=Object.entries(r).filter(([id,q])=>id!=='zoneName'||t==='o'?(q[0]<sl-1||q[2]>w-sr+1||q[1]<stp-1):q[1]<stp-1).map(([id,q])=>id+' '+q.join(','));
 k.check(t+' '+w+'x'+h+' con notch finto: niente sotto il notch',!bad.length,bad.join('; '));const ov=overlaps(r);k.check(t+' '+w+'x'+h+' con notch finto: HUD senza sovrapposizioni',!ov.length,ov.join(', '));
 await shot(t+'_notch')}
await k.eval(()=>{const s=document.documentElement.style;for(const n of ['--st','--sb','--sl','--sr'])s.removeProperty(n)});
await k.close()})();

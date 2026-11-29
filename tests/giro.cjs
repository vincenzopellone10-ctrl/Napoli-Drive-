/* Giro completo (un solo browser, regola C2): passa per le funzioni principali e tocca i pulsanti di ogni finestra.
 * Telefono (tutte le app e i loro pulsanti), SISAL, negozi, barbiere, farmacia, serra, deposito, bar (drink), Hitman,
 * guida, lampione abbattuto + salvataggio, distanza dalla meta (segnaposto, cliente premium), verticale/orizzontale.
 * Dopo ogni passo: niente errori, nessuna finestra rimasta aperta, gioco non in pausa, soldi e inventario non negativi.
 * Uso: node tests/giro.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':'src',gl:false});
 await k.start('story');await k.sim(3);
 // funzioni di servizio dentro la pagina
 await k.eval(()=>{
  const OVS=['phone','sis','pan','shop','barDlg','dlg','bigmap','atmDlg','num','ask','big','cap'];
  window.__open=()=>OVS.filter(id=>{const e=document.getElementById(id);return e&&e.classList.contains('on')});
  window.__closeAll=()=>{for(let i=0;i<3;i++){if(window.__open().includes('sis'))ND.sisClose();if(window.__open().includes('phone'))ND.phoneClose();if(window.__open().includes('pan'))ND.panelClose();if(window.__open().includes('shop'))ND.closeShop();if(window.__open().includes('barDlg'))ND.closeBar();if(window.__open().includes('dlg'))ND.dlgClose();if(window.__open().includes('bigmap'))ND.bigMapClose();if(window.__open().includes('num')){const b=document.getElementById('numNo');if(b)b.click()}}};
  const vis=b=>b.offsetParent!==null&&!b.disabled;
  // apre con open(), clicca (uno alla volta, riaprendo) fino a max pulsanti visibili dentro root, escludendo le X
  window.__clickAll=(open,root,max)=>{let n=0;for(let i=0;i<(max||14);i++){open();const R=document.querySelector(root);if(!R)break;const B=[...R.querySelectorAll('button')].filter(b=>vis(b)&&!/X$|Close|Chiudi/.test(b.id)&&!/^(✕|×|Chiudi|Indietro)$/.test(b.textContent.trim()));if(i>=B.length)break;B[i].click();n++;for(let j=0;j<5;j++)ND.sim(1/60)}return n};
  window.__bad=()=>{const G=ND.G,a=[];if(!(G.money>=0))a.push('contanti '+G.money);if(!(isFinite(G.bank)))a.push('banca '+G.bank);for(const[k2,v]of Object.entries(G.inv||{}))if(!(v>=0))a.push('inv '+k2+'='+v);for(const[k2,v]of Object.entries(G.dep||{}))if(!(v>=0))a.push('dep '+k2+'='+v);return a};
  ND.G.money=50000;ND.G.bank=50000});
 const after=async name=>{const r=await k.eval(()=>{window.__closeAll();for(let i=0;i<30;i++)ND.sim(1/60);return{open:window.__open(),p:ND.G.paused,bad:window.__bad()}});
  k.check(name+': finestre chiuse e gioco ripartito',!r.open.length&&!r.p,JSON.stringify(r.open)+' pausa '+r.p);
  if(r.bad.length)k.check(name+': soldi/inventario validi',0,r.bad.join(', '));
  const e=await k.collect();if(e.length)k.check(name+': nessun errore',0,e.join(' | '));k.clearErrors()};
 await k.step('telefono, tutte le app',async()=>{
  const n=await k.eval(()=>{ND.phoneOpen();const A=[...document.querySelectorAll('#phS button.app')].length;let c=0;
   for(let i=0;i<A;i++){ND.phoneOpen();const b=document.querySelectorAll('#phS button.app')[i];if(!b)continue;const lbl=b.textContent;b.click();for(let j=0;j<5;j++)ND.sim(1/60);
    if(window.__open().includes('phone'))c+=window.__clickAll(()=>{if(!window.__open().includes('phone')){ND.phoneOpen();const bb=[...document.querySelectorAll('#phS button.app')].find(x=>x.textContent===lbl);if(bb)bb.click()}},'#phS',10);window.__closeAll()}
   return{A,c}});k.log('app: '+n.A+', pulsanti toccati: '+n.c);k.check('il telefono ha app',n.A>3,n.A)});
 await after('telefono');
 await k.step('SISAL',async()=>{const n=await k.eval(()=>window.__clickAll(()=>{if(!window.__open().includes('sis'))ND.sisOpen()},'#sis',20));k.log('SISAL pulsanti: '+n);
  await k.sim(8)});
 await after('SISAL');
 await k.step('negozi',async()=>{const r=await k.eval(()=>{const S=ND.POI.shops||[];const kinds={};let c=0;for(const s of S){if(kinds[s.k])continue;kinds[s.k]=1;c+=window.__clickAll(()=>{if(!window.__open().includes('pan')){ND.shopOpen(s)}},'#pan',8);window.__closeAll()}return{tipi:Object.keys(kinds),c}});
  k.log('negozi: '+r.tipi.join(',')+' — pulsanti '+r.c);k.check('ci sono negozi',r.tipi.length>0)});
 await after('negozi');
 await k.step('farmacia, serra, deposito',async()=>{await k.eval(()=>{ND.G.depOwn=1;window.__clickAll(()=>{if(!window.__open().includes('pan'))ND.farmOpen()},'#pan',6);window.__closeAll();
  window.__clickAll(()=>{if(!window.__open().includes('pan'))ND.serraOpen()},'#pan',6);window.__closeAll();
  window.__clickAll(()=>{if(!window.__open().includes('pan'))ND.depOpen('Il tuo garage — deposito')},'#pan',10)})});
 await after('farmacia/serra/deposito');
 await k.step('bar e drink',async()=>{const r=await k.eval(()=>{const u0=ND.G.units||0;window.__clickAll(()=>{if(!window.__open().includes('barDlg'))ND.openBar()},'#barDlg',6);return{u0,u:ND.G.units}});
  k.check('i drink fanno effetto',r.u>r.u0,JSON.stringify(r));await k.sim(20)});
 await after('bar');
 await k.step('Hitman',async()=>{const r=await k.eval(()=>{const H=ND.HIT;H.t=.01;let f=0,cut=0;const pv=window.__offscreen;window.__offscreen=1;
   try{for(;f<60*150&&H.st!=='wait';f++){ND.sim(1/60);if(ND.G.cut)cut++}}finally{window.__offscreen=pv}
   const st=H.st;if(st==='wait'){ND.P.ch.x=H.c.x+1;ND.P.ch.z=H.c.z+1;ND.hitTalk();for(let i=0;i<60*6;i++)ND.sim(1/60)}return{st,sec:(f/60)|0,dopo:H.st,cut}});
  k.log('Hitman: '+JSON.stringify(r));k.check('Hitman arriva e si può parlare',r.st==='wait',JSON.stringify(r))});
 await after('Hitman');
 await k.step('guida',async()=>{const r=await k.eval(()=>{let v=ND.nearestVeh&&ND.nearestVeh();if(!v||Math.hypot(v.x-ND.P.x,v.z-ND.P.z)>8)v=ND.addVeh('panda',ND.P.ch.x+3,ND.P.ch.z,ND.P.ch.h,'free');ND.enterVeh(v);let mx=0;
   for(let i=0;i<600;i++){ND.IN.jy=1;ND.IN.jx=i>300?.4:0;ND.sim(1/60);mx=Math.max(mx,Math.hypot(v.vx,v.vz))}ND.IN.jy=0;ND.IN.jx=0;for(let i=0;i<240;i++)ND.sim(1/60);const inV=ND.P.veh===v;ND.exitVeh(true);for(let i=0;i<30;i++)ND.sim(1/60);return{mx,inV,foot:ND.P.veh==null}});
  k.check('si guida (oltre 20 km/h)',r.mx*3.6>20,(r.mx*3.6).toFixed(0)+' km/h');k.check('si scende dal veicolo',r.foot)});
 await after('guida');
 await k.step('lampioni',async()=>{const r=await k.eval(()=>{const L=ND.LAMPS,M=ND.LAMPM(),m=new (window.THREE.Matrix4)();
   const isZ=(mesh,i)=>{mesh.getMatrixAt(i,m);return m.elements.every(x=>x===0)};const cnt=mesh=>{let n=0;for(let i=0;i<mesh.count;i++)if(!isZ(mesh,i))n++;return n};
   const iN=L.findIndex(l=>l.alive&&!l.cand),iC=L.findIndex(l=>l.alive&&l.cand);const b={arm:cnt(M.arm),head:cnt(M.head),cand:cnt(M.cand)};
   ND.knockLamp(iN,0);if(iC>=0)ND.knockLamp(iC,0);const a={arm:cnt(M.arm),head:cnt(M.head),cand:cnt(M.cand)};
   const okN=isZ(M.arm,M.slot[iN])&&isZ(M.head,M.slot[iN]),okC=iC<0||isZ(M.cand,M.slot[iC]);
   dispatchEvent(new Event('pagehide'));ND.startGame(ND.loadData(),'story');for(let i=0;i<60;i++)ND.sim(1/60);
   return{b,a,okN,okC,iC,dead:[L[iN].alive,iC>=0?L[iC].alive:null]}});
  k.check('lampione normale: spariscono solo braccio e testa suoi',r.okN&&r.a.arm===r.b.arm-1&&r.a.head===r.b.head-1&&r.a.cand===r.b.cand-(r.iC>=0?1:0),JSON.stringify(r));
  k.check('lampione a candelabro: sparisce solo la sua sfera',r.okC)});
 await after('lampioni + salvataggio');
 await k.step('distanza dalla meta',async()=>{const fmt=/^(\d+ m|\d+,\d km)$/;
  const r=await k.eval(()=>{const o={};const g=()=>{ND.hudDist();const e=document.getElementById('gpsD');return{t:e.textContent,vis:e.style.display!=='none'}};
   ND.G.ord=null;ND.G.pick=null;ND.G.mis=null;ND.G.prem=null;ND.G.wpt=null;o.nessuna=g();
   ND.G.wpt={x:ND.P.x+300,z:ND.P.z,n:'Segnaposto'};o.segnaposto=g();
   ND.G.prem={id:'x',who:'Prova',p:'Amnesia',q:1,pay:1,due:ND.G.gh+24,x:ND.P.x+2500,z:ND.P.z};o.premium=g();ND.G.prem=null;
   ND.G.wpt={x:ND.P.x+2,z:ND.P.z,n:'Segnaposto'};o.vicino=g();ND.G.wpt=null;return o});
  k.check('senza meta la distanza è nascosta',!r.nessuna.vis,JSON.stringify(r.nessuna));
  for(const n of['segnaposto','premium','vicino'])k.check('distanza '+n+' leggibile',r[n].vis&&fmt.test(r[n].t),r[n].t)});
 await k.step('verticale e orizzontale',async()=>{for(const [w,h] of [[390,844],[844,390],[740,360]]){await k.page.setViewportSize({width:w,height:h});await k.page.waitForTimeout(400);
   const r=await k.eval(()=>{ND.G.wpt={x:ND.P.x+800,z:ND.P.z,n:'Segnaposto'};ND.hudDist();ND.render(1/60);const out=[];
    for(const id of ['gpsD','radarBox','bPhone','bCar','money']){const e=document.getElementById(id);if(!e||e.offsetParent===null)continue;const b=e.getBoundingClientRect();if(b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1)out.push(id)}
    ND.phoneOpen();const ph=document.querySelector('#phone .ph')||document.getElementById('phone');const pb=ph.getBoundingClientRect();ND.phoneClose();ND.G.wpt=null;return{fuori:out,tel:[pb.width|0,pb.height|0]}});
   k.check(w+'x'+h+': HUD dentro lo schermo',!r.fuori.length,JSON.stringify(r))}});
 await after('formati');
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

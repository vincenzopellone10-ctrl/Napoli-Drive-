/* Scambio merce/soldi nelle consegne (Nunzia, 19/12): scena a piedi (2 varianti) e in auto (dal finestrino), interruzione (tasto, polizia),
 * soldi uguali a prima, draw call. Foto se ND_SHOTS: scambio-prima-*.png (senza scena), scambio-*.png, scambio-auto-*.png.
 * Uso: node tests/nunzia-scambio.cjs [index|percorso] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':process.argv[2]||'src',q:1,log:false,seed:1234});
 await k.start('story');await k.sim(2);await k.go('plebiscito');await k.sim(1);
 const F=n=>k.eval(n=>{for(let i=0;i<n;i++){ND.sim(1/60);ND.render(1/60)}},n);
 const setup=async()=>k.eval(()=>{ND.DLG.on=0;ND.G.paused=0;document.getElementById('dlg').classList.remove('on');ND.G.hp=100;ND.W.stars=0;ND.IN.jx=ND.IN.jy=0;ND.G.ord=null;ND.newOrder();const o=ND.G.ord,c=o.ped,P=ND.P;c.x=P.x+3.6;c.z=P.z+1.2;c.y=ND.groundY(c.x,c.z);c.loop=c.loop;ND.invAdd(o.p,o.q+1);ND.CAM.init=0;window.__c=c;return{p:o.p,q:o.q,pay:o.pay}});
 const deal=async()=>k.eval(()=>{const o=ND.G.ord,m0=ND.G.money;ND.dealDo({k:'ord',p:o.p,q:o.q,pay:o.pay,c:o.ped},o.q);o.stage='prova';/* i timer veri girano piu' veloci dei fotogrammi di prova: niente finestra del bancomat nelle foto */return{m0,pay:o.pay}});
 // 1) prima: senza scena
 await setup();await F(20);await k.shot('scambio-prima-0.png');
 await k.eval(()=>{window.__f=ND.FXH.deal;ND.FXH.deal=null});
 const a=await deal();for(const n of[30,30,40]){await F(n)}await k.shot('scambio-prima-1.png');
 const a2=await k.eval(m=>ND.G.money-m,a.m0);k.check('senza scena: soldi = paga ('+a2+' / '+a.pay+')',Math.abs(a2-a.pay)<1e-6);
 await k.eval(()=>{ND.FXH.deal=window.__f});
 // 2) con scena a piedi
 await setup();await F(20);await k.shot('scambio-0.png');
 await k.eval(()=>{window.__pp=[ND.P.ch.propL||null,ND.P.ch.propR||null]});const b=await deal();const s0=await k.eval(()=>({dl:!!ND.XA.dl,mode:ND.XA.dl&&ND.XA.dl.mode,T:ND.XA.dl&&ND.XA.dl.T,pin:window.__c.pin}));
 k.check('la scena parte a piedi (mode '+s0.mode+', durata '+s0.T+' s)',s0.dl&&s0.mode<2&&s0.T>=2&&s0.T<=3&&s0.pin===1,JSON.stringify(s0));
 let tt=0,peak=0,props=0,cam0=await k.eval(()=>ND.cam.position.distanceTo(ND.P.ch&&new ND.cam.position.constructor(ND.P.x,ND.P.ch.y+1.5,ND.P.z)));
 for(const [n,i] of [[20,1],[25,2],[25,3],[25,4],[30,5]]){await F(n);const r=await k.eval(()=>({pl:[ND.P.ch.propL,ND.P.ch.propR],cl:[window.__c.propL,window.__c.propR],cd:ND.XA.cd,d:Math.hypot(window.__c.x-ND.P.x,window.__c.z-ND.P.z)}));if([...r.pl,...r.cl].some(x=>x==='pack'||x==='cash'))props++;if(i===3){const inf=await k.info();peak=inf?inf.calls:0;k.check('cliente a distanza di braccio ('+r.d.toFixed(2)+' m) e camera avvicinata (cd '+r.cd.toFixed(2)+')',r.d<1.4&&r.cd>.3)}await k.shot('scambio-'+i+'.png')}
 k.check('pacchetto/banconote passano di mano (visti in '+props+' fotogrammi)',props>=3);
 await F(60);
 const window_pp=(await k.eval(()=>window.__pp.join()));const e=await k.eval(m=>({dl:!!ND.XA.dl,pin:window.__c.pin,pl:[ND.P.ch.propL||null,ND.P.ch.propR||null],cl:[window.__c.propL||null,window.__c.propR||null],dm:ND.G.money-m,dlg:!!ND.XA.dl}),b.m0);
 k.check('la scena finisce, oggetti tolti, cliente libero ('+JSON.stringify(e)+')',!e.dl&&!e.pin&&e.pl.join()===window_pp&&!e.cl.some(x=>x==='pack'||x==='cash'));
 k.check('soldi uguali a prima ('+e.dm+' / '+b.pay+')',Math.abs(e.dm-b.pay)<1e-6);
 const base=await k.info();k.check('draw call: durante la scena '+peak+' contro '+(base&&base.calls)+' a riposo (le mie mesh: 0, uso i prop gia\' esistenti)',!base||peak<=base.calls+6);
 // 3) varianti: si vedono tutte e due (generatore mio)
 const modes=await k.eval(()=>{const c=window.__c,s=new Set();for(let i=0;i<24;i++){ND.XA.dl&&ND.xaDealEnd();ND.xaDeal(c,null,1,'ord');if(ND.XA.dl)s.add(ND.XA.dl.mode)}ND.xaDealEnd();return[...s]});
 k.check('almeno 2 varianti a piedi ('+modes+')',modes.includes(0)&&modes.includes(1));
 // 4) interruzione: tasto e polizia
 const ir=await k.eval(()=>{const c=window.__c,o={};ND.xaDealEnd();ND.xaDeal(c,null,1,'ord');for(let i=0;i<30;i++){ND.sim(1/60);ND.render(1/60)}ND.IN.jx=1;for(let i=0;i<8;i++){ND.sim(1/60);ND.render(1/60)}o.key=!ND.XA.dl;ND.IN.jx=0;
  ND.xaDeal(c,null,1,'ord');for(let i=0;i<30;i++){ND.sim(1/60);ND.render(1/60)}ND.W.stars=1;for(let i=0;i<4;i++){ND.sim(1/60);ND.render(1/60)}o.pol=!ND.XA.dl;ND.W.stars=0;o.pin=c.pin;return o});
 k.check('si interrompe se premi un tasto / arriva la polizia',ir.key&&ir.pol&&!ir.pin,JSON.stringify(ir));
 // 5) in auto: dal finestrino
 await setup();await k.eval(()=>{const P=ND.P,c=window.__c,v=ND.addVeh('panda',P.x+2,P.z-3,0,'free',0x2e86de);v.parked=1;ND.enterVeh(v);window.__v=v;ND.CAM.init=0;c.x=v.x+6;c.z=v.z+1;ND.invAdd(ND.G.ord.p,ND.G.ord.q+1)});
 await F(25);await k.shot('scambio-auto-0.png');
 const g=await k.eval(()=>{const o=ND.G.ord,m0=ND.G.money;ND.dealDo({k:'ord',p:o.p,q:o.q,pay:o.pay,c:o.ped},o.q);o.stage='prova';return{m0,pay:o.pay,mode:ND.XA.dl&&ND.XA.dl.mode}});
 k.check('in auto: variante finestrino (mode '+g.mode+')',g.mode===2);
 for(const [n,i] of [[35,1],[30,2],[30,3],[30,4]]){await F(n);await k.shot('scambio-auto-'+i+'.png')}
 const d2=await k.eval(([m,c])=>{const v=window.__v,cl=window.__c;return{d:Math.hypot(cl.x-v.x,cl.z-v.z),ok:ND.P.veh===v}},[0,0]);
 await F(60);const g2=await k.eval(m=>({dl:!!ND.XA.dl,dm:ND.G.money-m,still:ND.P.veh===window.__v}),g.m0);
 k.check('in auto: scena finita, soldi uguali ('+g2.dm+' / '+g.pay+'), sei ancora al volante',!g2.dl&&Math.abs(g2.dm-g.pay)<1e-6&&g2.still);
 const er=await k.collect();k.check('nessun errore',!er.length,er.join('|'));
 const ok=await k.close();console.log(ok?'SCAMBIO OK':'SCAMBIO FALLITO')})().catch(e=>{console.error('SCAMBIO FALLITO:',e);process.exit(1)});

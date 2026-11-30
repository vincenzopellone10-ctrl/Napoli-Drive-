const R=String.raw;module.exports=[
// HTML: aiuto dei comandi nelle Impostazioni e barra dei suggerimenti
[R`<p>WASD o frecce per muoverti, Spazio per sparare, F per salire o scendere, Shift per freno a mano o corsa, Q per cambiare arma, H per il clacson, E per l’azione.</p>`,R`<p>WASD o frecce per muoverti, Spazio per sparare, F per salire o scendere, Shift per freno a mano o corsa, Q per cambiare arma, H per il clacson, E per l’azione.</p>
 <div class="lbl">Controller (PlayStation, Xbox e altri)</div>
 <p class="gpHelp">Levetta sinistra: muovi e sterzi. Destra: telecamera. <span class="gpk" data-k="r2">R2</span>spari a piedi, acceleri in macchina · <span class="gpk" data-k="l2">L2</span>freni · <span class="gpk" data-k="r1">R1</span>spari · <span class="gpk a" data-k="a">✕</span>corri o freno a mano · <span class="gpk y" data-k="y">△</span>entri e scendi · <span class="gpk x" data-k="x">□</span>azione · <span class="gpk b" data-k="b">○</span>clacson, nei menu indietro · <span class="gpk" data-k="l1">L1</span>arma · <span class="gpk">↑</span>telefono · <span class="gpk">↓</span>radio · <span class="gpk" data-k="tp">▭</span>mappa · <span class="gpk">≡</span>pausa.</p>`],
[R`<div id="oriMsg" role="dialog"`,R`<div id="gpHint" aria-hidden="true"></div>
<div id="oriMsg" role="dialog"`],
// CSS
[R`#zoneName{top:46%;width:-webkit-fit-content;width:fit-content;margin:0 auto}}`,R`#zoneName{top:46%;width:-webkit-fit-content;width:fit-content;margin:0 auto}}
/* Carmela 30/11: controller. Con il controller in mano i comandi touch spariscono e compaiono i simboli; un tocco sullo schermo li fa tornare */
body.gp #joyZone,body.gp #btns{display:none}
.gpk{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 5px;margin-right:5px;border-radius:11px;background:#0b0d14;border:1px solid rgba(255,255,255,.35);font:800 13px/1 Arial,sans-serif;color:#fff;vertical-align:middle;white-space:nowrap}
.gpk.a{color:#7ab4ff}.gpk.b{color:#ff7070}.gpk.x{color:#ff8fd0}.gpk.y{color:#43d1a5}body.gpx .gpk.a{color:#5bd16b}body.gpx .gpk.b{color:#ff6b5b}body.gpx .gpk.x{color:#4aa8ff}body.gpx .gpk.y{color:#ffd23f}
.gpHelp{line-height:1.9}
body.gp #bCtx::before{content:var(--gpX,'□');display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;margin-right:8px;border-radius:12px;background:#241634;color:#ff8fd0;font:900 15px/1 Arial,sans-serif;vertical-align:middle}body.gpx #bCtx::before{color:#4aa8ff}
body.gp #wpBox{position:relative}
body.gp #bPhone::after,body.gp #bPause::after,body.gp #wpBox::after,body.gp #radarBox::after,body.gp #bRadio::after{position:absolute;right:-6px;bottom:-8px;padding:1px 5px;border-radius:8px;background:#0b0d14;border:1px solid rgba(255,255,255,.35);font:800 10px/1.3 Arial,sans-serif;color:#fff;pointer-events:none}
body.gp #bPhone::after{content:'↑'}body.gp #bPause::after{content:'≡'}body.gp #bRadio::after{content:'↓'}body.gp #wpBox::after{content:'L1'}body.gpx #wpBox::after{content:'LB'}body.gp #radarBox::after{content:'▭ mappa';bottom:auto;top:-4px;right:-8px}body.gpx #radarBox::after{content:'⧉ mappa'}
.gpF{outline:3px solid var(--sun)!important;outline-offset:2px;box-shadow:0 0 0 6px rgba(255,194,74,.28)!important}
#gpHint{position:fixed;right:calc(var(--sr) + 8px);bottom:calc(var(--sb) + 8px);z-index:58;display:none;gap:12px;padding:5px 10px;border-radius:14px;background:rgba(9,7,16,.86);border:1px solid var(--line);font-size:14px;font-weight:700;color:var(--ink);pointer-events:none;white-space:nowrap}
body.gp.gpUI #gpHint{display:flex}`],
// TELECAMERA: le scosse fanno vibrare il controller
[R`function shake(a){CAM.shake=Math.max(CAM.shake,a)}`,R`function shake(a){CAM.shake=Math.max(CAM.shake,a);if(GP.on)gpRumble(Math.min(1,a),Math.min(1,a*.6),Math.round(90+a*160))}`],
// MAPPA GRANDE: mirino al centro quando si usa il controller (△ mette lì il segnaposto)
[R`g.lineTo(-9*k,10*k);g.closePath();g.fill();g.stroke();g.restore()}`,R`g.lineTo(-9*k,10*k);g.closePath();g.fill();g.stroke();g.restore();
 if(GP.on){const cx=c.width/2,cy=c.height/2;g.strokeStyle='#ffc24a';g.lineWidth=2*k;g.beginPath();g.arc(cx,cy,12*k,0,7);g.moveTo(cx-20*k,cy);g.lineTo(cx-6*k,cy);g.moveTo(cx+6*k,cy);g.lineTo(cx+20*k,cy);g.moveTo(cx,cy-20*k);g.lineTo(cx,cy-6*k);g.moveTo(cx,cy+6*k);g.lineTo(cx,cy+20*k);g.stroke()}}`],
// COMANDI: controller
[R`// ================= SALVATAGGIO =================`,R`// Carmela 30/11: controller con la Gamepad API (mappatura standard: DualSense, DualShock, Xbox e simili); si legge a ogni fotogramma solo quando ce n'è uno collegato.
// Gioco: levetta sinistra muove e sterza, destra gira la telecamera; R2 spara a piedi e accelera, L2 frena, R1 spara; ✕ corri o freno a mano; △ entra e scendi;
// □ azione; ○ e L3 clacson; L1 arma; su telefono; giù radio; touchpad o Create mappa; Options pausa. Menu e finestre: croce (o levetta) per spostarsi, ✕ sceglie, ○ indietro, levetta destra scorre.
const GP={on:0,raf:0,b:[],t:0,f:null,root:null,mv:0,fire:0,aux:0,hn:0,rep:0,repT:0,hp:-1,am:-1,ps:1},
 GPG={ps:{a:'✕',b:'○',x:'□',y:'△',r2:'R2',l2:'L2',r1:'R1',l1:'L1',tp:'▭'},xb:{a:'A',b:'B',x:'X',y:'Y',r2:'RT',l2:'LT',r1:'RB',l1:'LB',tp:'⧉'}},
 GPR=['oriMsg','bigmap','phone','dlg','num','sis','pan','ask','atmDlg','settings','pause','shop','barDlg','menu'];
function gpPad(){let p=null;try{for(const g of navigator.getGamepads?navigator.getGamepads():[]){if(!g||!g.connected)continue;if(g.mapping==='standard')return g;p=p||g}}catch(e){}return p}
function gpRumble(s,w,ms){if(!GP.on)return;const p=gpPad();if(!p)return;try{const a=p.vibrationActuator;if(a&&a.playEffect){const r=a.playEffect('dual-rumble',{startDelay:0,duration:ms||120,weakMagnitude:cl(w,0,1),strongMagnitude:cl(s,0,1)});if(r&&r.catch)r.catch(()=>{})}else if(p.hapticActuators&&p.hapticActuators[0])p.hapticActuators[0].pulse(cl(s,0,1),ms||120)}catch(e){}}
function gpG(){return GP.ps?GPG.ps:GPG.xb}
function gpMode(on){on=on?1:0;if(GP.on===on)return;GP.on=on;const B=document.body;B.classList.toggle('gp',!!on);
 if(!on){gpFocus(null);GP.root=null;B.classList.remove('gpUI');gpIdle();return}
 const p=gpPad();GP.ps=!/xbox|045e|xinput/i.test(p?p.id:'');B.classList.toggle('gpx',!GP.ps);const K=gpG();B.style.setProperty('--gpX','"'+K.x+'"');for(const e of document.querySelectorAll('.gpk[data-k]'))e.textContent=K[e.dataset.k];
 if(G.state==='play')news(K.r2+' spara · '+K.a+' corri · '+K.y+' entra · '+K.x+' azione · '+K.b+' clacson','🎮','Controller collegato')}
// lascia i comandi di gioco tenuti dal controller (quando si apre una finestra o si torna al touch)
function gpIdle(){if(GP.mv){IN.jx=IN.jy=0;GP.mv=0}if(GP.fire){IN.fire=0;GP.fire=0}if(GP.aux){IN.aux=0;GP.aux=0}if(GP.hn){hornStop();GP.hn=0}}
function gpFocus(e){if(GP.f&&GP.f!==e)GP.f.classList.remove('gpF');GP.f=e;if(e){e.classList.add('gpF');try{e.scrollIntoView({block:'nearest',inline:'nearest'})}catch(x){}}}
function gpRootNow(){for(const id of GPR){const e=$(id);if(e&&e.classList.contains('on'))return e}return null}
function gpItems(Rt){const o=[];for(const e of Rt.querySelectorAll('button,.tgRow,.match')){if(e.tagName==='BUTTON'?e.disabled:typeof e.onclick!=='function')continue;const q=e.getBoundingClientRect();if(q.width<2||q.height<2||getComputedStyle(e).visibility==='hidden')continue;o.push(e)}return o}
// spostamento del focus nella direzione (dx,dy): il più vicino davanti, poco spostato di lato; se non c'è niente, scorre l'elenco
function gpNav(dx,dy){const Rt=GP.root;if(!Rt)return;const L=gpItems(Rt),f=GP.f&&L.includes(GP.f)?GP.f:null;if(!f){const p=L.find(e=>e.classList.contains('pri'));if(L.length)gpFocus(p||L[0]);else gpScroll(dy);return}if(!dx&&!dy)return;
 const a=f.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bs=1e9;
 for(const e of L){if(e===f)continue;const q=e.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2,d=(x-ax)*dx+(y-ay)*dy;if(d<=4)continue;const s=d+Math.abs(dx?y-ay:x-ax)*2.2;if(s<bs){bs=s;best=e}}
 if(best)gpFocus(best);else gpScroll(dy)}
function gpScroll(d,px){if(!d)return;let s=GP.f||(GP.root&&GP.root.querySelector('#phS,#sisS,.panel,#pan .panel'));while(s&&s!==document.body){if(s.scrollHeight>s.clientHeight+4&&/(auto|scroll)/.test(getComputedStyle(s).overflowY)){s.scrollBy({top:px?d*px:d*s.clientHeight*.6,behavior:px?'auto':'smooth'});return}s=s.parentElement}}
// ○ nei menu: indietro (il tasto indietro di Ciro per telefono, mappa e finestre)
function gpBack(){const Rt=GP.root;if(!Rt)return;const id=Rt.id;if(id==='oriMsg')return $('oriSkip').click();if(id==='ask')return $('askNo').click();if(id==='atmDlg')return $('aKeep').click();if(id==='pause')return pauseGame(0);if(id==='menu')return;
 if(id==='settings'&&G.state!=='play')return $('sBack').onclick();if(id==='dlg'){const b=[...Rt.querySelectorAll('#dlgB button')].reverse().find(b=>!b.disabled&&/esci|lascia|annulla|rifiut|chiudi|indietro|niente|\bno\b/i.test(b.textContent));if(b)b.click();return}
 if(typeof backBtn==='function')backBtn()}
function gpHintSet(Rt){const h=$('gpHint'),K=gpG();if(!h)return;h.innerHTML='<span><span class="gpk a">'+K.a+'</span>Scegli</span>'+(Rt.id==='menu'?'':'<span><span class="gpk b">'+K.b+'</span>Indietro</span>')+(Rt.id==='bigmap'?'<span><span class="gpk y">'+K.y+'</span>Segnaposto</span><span><span class="gpk">'+K.l1+' '+K.r1+'</span>Zoom</span>':'')}
function gpStart(){if(!GP.raf)GP.raf=requestAnimationFrame(gpPoll)}
function gpPoll(now){GP.raf=0;const p=gpPad();if(!p){gpMode(0);GP.b=[];return}GP.raf=requestAnimationFrame(gpPoll);const dt=GP.t?cl((now-GP.t)/1000,0,.1):1/60;GP.t=now;
 const B=p.buttons.map(b=>b&&(b.pressed||b.value>.5)?1:0),V=p.buttons.map(b=>b?+b.value||0:0),A=p.axes||[],dz=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85,hit=i=>!!B[i]&&!GP.b[i];
 const lx=dz(A[0]||0),ly=dz(A[1]||0),rx=dz(A[2]||0),ry=dz(A[3]||0);
 if(!GP.on){if(B.some(x=>x)||Math.abs(lx)+Math.abs(ly)+Math.abs(rx)+Math.abs(ry)>.3)gpMode(1);else{GP.b=B;return}}
 if(window.__splOn&&$('spl')){if(hit(0)||hit(9))$('spl').click();GP.b=B;return}
 const Rt=gpRootNow();if(Rt!==GP.root){GP.root=Rt;gpFocus(null);document.body.classList.toggle('gpUI',!!Rt);if(Rt){gpHintSet(Rt);gpNav(0,0)}}
 const block=!!Rt&&Rt.id!=='ask'&&Rt.id!=='atmDlg';
 if(Rt){let nx=(B[15]?1:0)-(B[14]?1:0),ny=(B[13]?1:0)-(B[12]?1:0);const dp=hit(12)||hit(13)||hit(14)||hit(15);
  if(Rt.id==='bigmap'){if(lx||ly){const k=Math.min(2,DPR)*560*dt/BM.s;BM.ox+=lx*k;BM.oz+=ly*k;bmDraw()}if(hit(5)){BM.s=cl(BM.s*1.4,.08,4);bmDraw()}if(hit(4)){BM.s=cl(BM.s/1.4,.08,4);bmDraw()}
   if(hit(3)){G.wpt={x:BM.ox,z:BM.oz,n:'Segnaposto'};notify('Segnaposto impostato');gpsNow();gpsUpdate(0);bmDraw()}}
  else if(block&&!nx&&!ny){if(Math.abs(lx)>.5)nx=Math.sign(lx);else if(Math.abs(ly)>.5)ny=Math.sign(ly)}
  if(nx||ny){if(dp||GP.repT<=0){gpNav(nx,ny);GP.repT=GP.rep?.12:.38;GP.rep=1}else GP.repT-=dt}else{GP.rep=0;GP.repT=0}
  if(ry&&block)gpScroll(Math.sign(ry),Math.abs(ry)*dt*900);
  if(hit(0)){if(GP.f&&GP.f.isConnected)GP.f.click();else gpNav(0,0)}
  if(hit(1))gpBack();
  if(hit(9)){if(Rt.id==='pause')pauseGame(0);else if(Rt.id==='phone')phoneClose()}
  if(GP.f&&!GP.f.isConnected)gpFocus(null);if(!GP.f&&Rt.classList.contains('on'))gpNav(0,0);
  if(block){gpIdle();GP.b=B;return}}
 if(G.state!=='play'||G.cut){GP.b=B;return}
 const v=P.veh;
 if(JOY.id===null){let jx=lx,jy=-ly;if(v){const t=(V[7]||0)-(V[6]||0);if(Math.abs(t)>.05)jy=t}if(jx||jy){IN.jx=jx;IN.jy=jy;GP.mv=1}else if(GP.mv){IN.jx=IN.jy=0;GP.mv=0}}
 if(rx||ry){CAM.yaw=wrapA(CAM.yaw-rx*dt*2.8);CAM.pitch=cl(CAM.pitch+ry*dt*1.1,-.05,.55);CAM.dragT=1.6}if(hit(11))CAM.dragT=0;
 const fire=v?B[5]:B[7]||B[5];if(fire!==GP.fire){GP.fire=fire;IN.fire=fire}
 if(B[0]!==GP.aux){GP.aux=B[0];IN.aux=B[0]}
 const hn=v?B[1]||B[10]:0;if(hn!==GP.hn){GP.hn=hn;if(hn)hornStart(v);else hornStop()}
 if(hit(3))carBtn();if(hit(2)&&CTX.fn)CTX.fn();if(hit(4))cycleWP();if(hit(12))phoneOpen();if(hit(13)&&v)radioCycle();if(hit(17)||hit(8))bigMapOpen();if(hit(9))pauseGame(1);
 if(GP.hp>=0&&G.hp<GP.hp-.5)gpRumble(.7,.4,160);GP.hp=G.hp;const am=G.ammo[WP[G.wp].id];if(GP.am>=0&&am<GP.am)gpRumble(.1,.5,45);GP.am=am;GP.b=B}
addEventListener('gamepadconnected',gpStart);addEventListener('gamepaddisconnected',()=>{if(!gpPad())gpMode(0)});
addEventListener('pointerdown',e=>{if(GP.on&&e.pointerType&&e.pointerType!=='mouse')gpMode(0)},{capture:true,passive:true});
// ================= SALVATAGGIO =================`],
[R`SET,ORI,oriCheck,SPD,spdDraw,`,R`SET,ORI,oriCheck,SPD,spdDraw,GP,gpMode,`]
];

const R=String.raw;module.exports=[
// impostazione salvata in nd_set (predefinito: automatico, come prima)
[R`s=Object.assign({q:'auto',audio:1,voci:1,radio:0,fps:0},s);s.fps=s.fps?1:0;`,R`s=Object.assign({q:'auto',audio:1,voci:1,radio:0,fps:0,ori:'auto'},s);s.fps=s.fps?1:0;if(!['auto','land','port'].includes(s.ori))s.ori='auto';`],
// riga nelle Impostazioni
[R`<div class="row" id="sQ"><button data-q="auto">Auto</button><button data-q="0">Bassa</button><button data-q="1">Media</button><button data-q="2">Alta</button></div>`,R`<div class="row" id="sQ"><button data-q="auto">Auto</button><button data-q="0">Bassa</button><button data-q="1">Media</button><button data-q="2">Alta</button></div>
 <div class="lbl">Schermo</div>
 <div class="row" id="sO"><button data-o="auto">Automatico</button><button data-o="land">Orizzontale</button><button data-o="port">Verticale</button></div>`],
// avviso "gira il telefono" (sopra a tutto, con due uscite)
[R`<div id="err"><span id="errT"></span><button id="errX">Chiudi</button></div>`,R`<div id="err"><span id="errT"></span><button id="errX">Chiudi</button></div>
<div id="oriMsg" role="dialog" aria-live="polite"><div class="oriBox"><div class="oriPh"></div><h2 id="oriT">Gira il telefono</h2><p>Hai scelto questa posizione nelle Impostazioni.</p><div class="mb"><button class="pri" id="oriAuto">Usa la rotazione automatica</button><button id="oriSkip">Gioca così per ora</button></div></div></div>`],
[R`/* Carmela 30/11: HUD senza sovrapposizioni`,R`/* Carmela 30/11: avviso "gira il telefono" (decisione 8B; dove il gioco non può bloccare la rotazione, per esempio Safari su iPhone) */
#oriMsg{position:fixed;inset:0;z-index:55;display:none;align-items:center;justify-content:center;text-align:center;background:rgba(9,7,16,.95);padding:calc(var(--st) + 16px) calc(var(--sr) + 16px) calc(var(--sb) + 16px) calc(var(--sl) + 16px);touch-action:manipulation}
#oriMsg.on{display:flex}.oriBox{max-width:360px}.oriBox h2{font-family:var(--display);font-weight:400;font-size:34px;letter-spacing:1px;color:var(--sun);margin:0 0 6px}.oriBox p{font-size:17px;color:var(--ink2);margin:0 0 16px}.oriBox .mb{width:100%}
.oriPh{width:46px;height:80px;margin:0 auto 18px;border:4px solid var(--ink);border-radius:11px;position:relative;animation:oriL 2.4s ease-in-out infinite}.oriPh::after{content:'';position:absolute;left:50%;bottom:5px;width:12px;height:3px;margin-left:-6px;border-radius:2px;background:var(--ink)}
#oriMsg.port .oriPh{animation-name:oriP}@keyframes oriL{0%,30%{transform:rotate(0)}55%,85%{transform:rotate(-90deg)}100%{transform:rotate(0)}}@keyframes oriP{0%,30%{transform:rotate(-90deg)}55%,85%{transform:rotate(0)}100%{transform:rotate(-90deg)}}
@media (prefers-reduced-motion:reduce){.oriPh{animation:none}}
/* Carmela 30/11: HUD senza sovrapposizioni`],
// joystick: dopo una rotazione torna al suo posto, fuori dal notch
[R`function joyReset(){const z=$('joyZone').getBoundingClientRect(),b=$('joyBase');b.style.left=Math.min(110,z.width*.4)+'px';`,R`function joyReset(){const z=$('joyZone').getBoundingClientRect(),b=$('joyBase'),sl=Math.max(0,$('radarBox').getBoundingClientRect().left-12);b.style.left=(Math.min(110,z.width*.4)+sl)+'px';`],
// logica dell'orientamento (fine della zona COMANDI)
[R`// ================= SALVATAGGIO =================`,R`// Carmela 30/11 (decisione 8B, docs/store/orientamento.md): orientamento a scelta. Nell'app blocca il plugin di Capacitor (ScreenOrientation),
// nel browser screen.orientation.lock dove c'è (Chrome su Android a schermo intero); dove non si può (Safari su iPhone) compare l'avviso "gira il telefono", con due uscite
const ORI={skip:0,pz:0},OVP=['pause','settings','phone','sis','pan','shop','barDlg','dlg','num','bigmap'];
function oriLock(){const o=SET.ori,C=window.Capacitor,SO=C&&C.Plugins&&C.Plugins.ScreenOrientation,k=o==='land'?'landscape':'portrait';
 try{if(SO){const p=o==='auto'?SO.unlock():SO.lock({orientation:k});if(p&&p.catch)p.catch(()=>{});return}const so=screen.orientation;if(!so)return;if(o==='auto'){if(so.unlock)so.unlock()}else if(so.lock){const p=so.lock(k);if(p&&p.catch)p.catch(()=>{})}}catch(e){}}
function oriCheck(){const e=$('oriMsg');if(!e)return;const o=SET.ori,ok=o==='auto'||(o==='land')===(innerWidth>innerHeight);if(ok)ORI.skip=0;const on=!ok&&!ORI.skip;
 if(on){$('oriT').textContent=o==='land'?'Gira il telefono in orizzontale':'Gira il telefono in verticale';e.classList.toggle('port',o==='port')}
 if(on===e.classList.contains('on'))return;e.classList.toggle('on',on);
 if(on){if(G.state==='play'&&!G.paused){G.paused=1;ORI.pz=1}}else if(ORI.pz){ORI.pz=0;if(G.state==='play'&&!OVP.some(id=>$(id).classList.contains('on')))G.paused=0}}
// dopo una rotazione o un cambio di misura (tablet, pieghevoli): joystick, avviso, colonna in alto e finestre aperte si risistemano; la partita non riparte
function oriResize(){if(JOY.id===null&&G.state==='play')joyReset();oriCheck();hudStack();
 if($('phone').classList.contains('on')&&PH.app==='bet'){const S=$('phS'),y=S.scrollTop;phoneDraw();S.scrollTop=y}
 if($('sis').classList.contains('on')&&SIS.tab==='calcio'&&!SIS.busy){const S=$('sisS'),y=S.scrollTop;sisDraw();S.scrollTop=y}
 if($('bigmap').classList.contains('on'))bmResize()}
let ORt=0;addEventListener('resize',()=>{clearTimeout(ORt);ORt=setTimeout(oriResize,150)});addEventListener('orientationchange',()=>{clearTimeout(ORt);ORt=setTimeout(oriResize,250)});
// ================= SALVATAGGIO =================`],
// Impostazioni: selezione e collegamento
[R`function selQ(){`,R`function selQ(){[...$('sO').children].forEach(b=>b.classList.toggle('sel',b.dataset.o===SET.ori));`],
[R`$('aGo').onclick=goATM;$('aKeep').onclick=keepCash;$('shopX').onclick=closeShop}`,R`$('aGo').onclick=goATM;$('aKeep').onclick=keepCash;$('shopX').onclick=closeShop;
 [...$('sO').children].forEach(b=>b.onclick=()=>{SET.ori=b.dataset.o;store.set('nd_set',SET);ORI.skip=0;oriLock();oriCheck();selQ()});
 $('oriAuto').onclick=()=>{SET.ori='auto';store.set('nd_set',SET);oriLock();oriCheck();selQ()};$('oriSkip').onclick=()=>{ORI.skip=1;oriCheck()};oriLock();oriCheck()}`],
// mappa grande: dopo una rotazione il disegno prende la misura nuova (stesso zoom e stesso centro)
[R`function bigMapClose(){ov('bigmap',0);G.paused=0}`,R`function bigMapClose(){ov('bigmap',0);G.paused=0}
function bmResize(){const c=BM.c;if(!c)return;const r=c.getBoundingClientRect(),k=Math.min(2,DPR);c.width=r.width*k;c.height=r.height*k;bmDraw()}`],
// pulsante d'azione negli schermi bassi: ancorato sotto soldi e arma (con la barra di sistema in basso non sale più sotto i soldi)
[R`.btPal .btGo{font-size:13px;line-height:1.15}}`,R`.btPal .btGo{font-size:13px;line-height:1.15}}
@media (max-height:430px){#bCtx{top:calc(var(--st) + 150px);bottom:auto}}@media (max-height:375px){#bCtx{top:calc(var(--st) + 136px)}}`],
// prove
[R`fbLive,betSettle,betOk,betWinAdd,`,R`SET,ORI,oriCheck,fbLive,betSettle,betOk,betWinAdd,`]
];

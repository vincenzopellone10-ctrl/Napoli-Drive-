const R=String.raw;module.exports=[
// CSS: HUD senza sovrapposizioni e schedina accanto alle partite in orizzontale
[R`.tkB{height:34px;margin:8px auto 2px}.tkC{text-align:center;font-size:11px;letter-spacing:2px}
</style>`,R`.tkB{height:34px;margin:8px auto 2px}.tkC{text-align:center;font-size:11px;letter-spacing:2px}
/* Carmela 30/11: HUD senza sovrapposizioni (orizzontale, verticale, tablet). In alto al centro, tra radar e tasti, notifica, obiettivo e fumetto
   stanno uno sotto l'altro (hudStack); il nome del quartiere sta sotto il radar; il pulsante d'azione sopra i tasti, mai sopra soldi e arma */
#obj,#bubble,#news{left:calc(var(--sl) + 156px);right:calc(var(--sr) + 290px);margin-left:auto;margin-right:auto;width:-webkit-fit-content;width:fit-content}
#obj{max-width:none;transform:none;transition:transform .35s ease,filter .35s,opacity .35s,margin-top .3s ease}
#obj.mini{transform:scale(.72)}
#bubble{transform:none;max-width:460px;transition:opacity .25s,margin-top .3s ease}
#news{width:auto;max-width:380px;transform:translateY(-140%)}
#news.on{transform:none}
#zoneName{left:calc(var(--sl) + 12px);right:auto;top:calc(var(--st) + 172px);bottom:auto;max-width:150px;font-size:24px;line-height:1.05;text-align:left}
#ruota{top:calc(var(--st) + 232px)}
#bCtx{max-width:276px;min-height:44px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-height:430px){#obj,#bubble,#news{left:calc(var(--sl) + 132px)}#zoneName{top:calc(var(--st) + 148px);font-size:20px;max-width:120px}#ruota{top:calc(var(--st) + 198px)}}
@media (max-height:375px){#topR{gap:0}#clock{font-size:13px}#money{font-size:27px}#bankV{font-size:12px}#stars{font-size:17px}#btns{transform:scale(.8);bottom:calc(var(--sb) + 10px)}#bCtx{bottom:calc(var(--sb) + 182px);padding:9px 16px;font-size:16px}}
@media (max-width:520px){#obj,#bubble{left:calc(var(--sl) + 6vw);right:calc(var(--sr) + 6vw)}#obj,#bubble{max-width:none}#news{left:calc(var(--sl) + 12px);right:calc(var(--sr) + 12px);top:calc(var(--st) + 160px);max-width:none}#zoneName{left:0;right:0;top:51%;max-width:none;font-size:clamp(24px,5vw,34px);text-align:center}#ruota{top:calc(var(--st) + 166px)}#bCtx{max-width:88vw}}
.btStp{display:none;align-items:center;gap:6px;margin:6px 0}.btStp button{min-width:44px;min-height:44px;border:1px solid #cfc9b8;border-radius:9px;background:#fff;color:#222;font-weight:900;font-size:20px;padding:0}.btStp b{flex:1;text-align:center;font-size:16px;font-variant-numeric:tabular-nums}
/* in orizzontale: schede e partite a sinistra, schedina a destra alta quanto lo schermo (betUI la misura), con GIOCA sempre in vista */
.phCash{display:none;margin-left:auto;font-size:15px;font-weight:800;color:#5bd16b;font-variant-numeric:tabular-nums}
@media (orientation:landscape) and (max-height:500px){.ph{width:min(680px,94vw)}.phHead{margin:0 0 4px}.phCash{display:block}.bt>.btCash{display:none}.btPal{display:grid;grid-template-columns:minmax(0,1fr) 224px;gap:8px;align-items:start}
 .btPal>.btSlip{position:sticky;top:0;bottom:auto;margin-top:0;padding:8px;display:flex;flex-direction:column;overflow:hidden}.btPal>.btSlip.empty{display:block;padding:14px 10px}.btPal .btSlRs{flex:1 1 auto;min-height:0;overflow:auto;touch-action:pan-y}
 .btPal .btSlip .btSlR{display:flex}.btPal .btSlip .btSt{display:none}.btPal .btStp{display:flex}.btPal .btSlip .btSlT{border-bottom:2px dashed #c9c4b5;padding-bottom:6px;margin-bottom:2px;cursor:default}.btPal .btSlT b::after{content:none}
 .btPal .btOd{grid-template-columns:repeat(3,1fr)}.btPal .btGoR{flex:none}.btPal .btCl{padding:0 9px;font-size:13px}.btPal .btGo{font-size:13px;line-height:1.15}}
@media (orientation:landscape) and (max-height:500px) and (min-width:700px){.btPal .btOd{grid-template-columns:repeat(6,1fr)}}
</style>`],
// notifica: la colonna in alto si ricompone quando compare e quando sparisce
[R`e.classList.add('on');clearTimeout(NWt);NWt=setTimeout(()=>e.classList.remove('on'),4200)}`,R`e.classList.add('on');hudStack();clearTimeout(NWt);NWt=setTimeout(()=>{e.classList.remove('on');hudStack()},4200)}
// Carmela 30/11: in alto al centro notifica, obiettivo e fumetto uno sotto l'altro, mai sovrapposti; si calcola con le posizioni finali (non a metà animazione)
function hudStack(){const n=$('news'),o=$('obj'),b=$('bubble');if(!o||!b)return;const tp=e=>parseFloat(getComputedStyle(e).top)||0,ot=tp(o),om=n&&n.classList.contains('on')?Math.max(0,tp(n)+n.offsetHeight+6-ot):0,oh=o.textContent?o.offsetHeight*(o.classList.contains('mini')?.72:1):0;
 o.style.marginTop=om+'px';b.style.marginTop=Math.max(0,ot+om+oh+6-tp(b))+'px'}
addEventListener('resize',()=>setTimeout(hudStack,160));`],
[R`e.appendChild(document.createTextNode(l));e.style.opacity=1;clearTimeout(BTt);`,R`e.appendChild(document.createTextNode(l));e.style.opacity=1;hudStack();clearTimeout(BTt);`],
[R`const OBJ={k:null,t:0};function objBig(s){const e=$('obj');e.classList.remove('mini');clearTimeout(OBJ.t);OBJ.t=setTimeout(()=>e.classList.add('mini'),s*1000)}`,R`const OBJ={k:null,t:0};function objBig(s){const e=$('obj');e.classList.remove('mini');hudStack();clearTimeout(OBJ.t);OBJ.t=setTimeout(()=>{e.classList.add('mini');hudStack()},s*1000)}`],
[R`const key=t||'';if(key!==progLast){progLast=key;if(t)sub.textContent=t;else hudObj()}}`,R`const key=t||'';if(key!==progLast){progLast=key;if(t){sub.textContent=t;hudStack()}else hudObj()}}`],
// pulsante d'azione: etichetta corta (sta sopra i tasti anche sugli schermi bassi)
[R`lab=MIC.smokeT>0?'Bombolone acceso… 💨':'Accendi un bombolone per far salire la ruota a Michele';`,R`lab=MIC.smokeT>0?'Bombolone acceso… 💨':'Accendi il bombolone 💨';`],
// distanza: 995-999 m diventa "1,0 km"; sotto i 10 m i metri veri
[R`s=d<1000?Math.max(10,Math.round(d/10)*10)+' m':(d/1000).toFixed(1).replace('.',',')+' km'}`,R`const r10=Math.round(d/10)*10;s=d<10?Math.max(1,Math.round(d))+' m':r10<1000?r10+' m':(d/1000).toFixed(1).replace('.',',')+' km'}`],
// contatore fps con la virgola (zona di Pasquale, solo il formato)
[R`' · '+RL.calls+' call · '+(RL.tris/1e6).toFixed(2)+'M tri';`,R`' · '+RL.calls+' call · '+(RL.tris/1e6).toFixed(2).replace('.',',')+' M tri';`],
// Vincenti: ultime 100 + numero e totale a parte (zona di Ciro: salvataggio e bollette, una parola ciascuno)
[R`bets:G.bets,betWin:G.betWin||[],betN:G.betN|0,`,R`bets:G.bets,betWin:G.betWin||[],betWS:G.betWS||null,betN:G.betN|0,`],
[R`G.slip=[];G.bets=[];G.betWin=[];G.betN=0;`,R`G.slip=[];G.bets=[];G.betWin=[];G.betWS=null;G.betN=0;`],
[R`G.bets=ar(d.bets);G.betWin=ar(d.betWin);G.betN=d.betN|0;`,R`G.bets=ar(d.bets);G.betWin=ar(d.betWin);G.betWS=d.betWS&&typeof d.betWS==='object'?d.betWS:null;G.betWS=betWS();G.betWin=G.betWin.slice(-BWMAX);G.betN=d.betN|0;`],
[R`B.win=v;B.ts=G.gh;(G.betWin=G.betWin||[]).push(JSON.parse(JSON.stringify(B)));`,R`B.win=v;B.ts=G.gh;betWinAdd(JSON.parse(JSON.stringify(B)));`],
// schedine: le vincite dei giochi virtuali (decisione 12A) e il tetto di 100
[R`function betCard(B){const c=el('div','tk'+(B.s===1?' win':B.s===2?' lost':'')),hd=el('div','tkH');hd.append(el('b',null,B.w==='sis'?'SISAL · Ricevitoria Napoli':'BetNapoli · Gioco online'),el('span',null,'Bolletta N. '+`,R`// Vincenti (Carmela 30/11): restano le ultime 100 vincite; numero e totale di tutte stanno a parte in G.betWS={n,v}. Decisione 12A: anche cavalli, calcio virtuale e gratta e vinci (B.k)
const BWMAX=100;function betWS(){const s=G.betWS;if(s&&typeof s==='object'&&isFinite(s.n)&&isFinite(s.v))return s;const W2=G.betWin||[];return{n:W2.length,v:Math.round(W2.reduce((a,B)=>a+(+B.win||B.st*B.o||0),0)*100)/100}}
function betWinAdd(B){const s=betWS(),W2=G.betWin=G.betWin||[];W2.push(B);if(W2.length>BWMAX)W2.splice(0,W2.length-BWMAX);s.n++;s.v=Math.round((s.v+(+B.win||0))*100)/100;G.betWS=s}
function sisWin(k,st,o,v,d){G.betN=(G.betN|0)+1;let code='';for(let i=0;i<16;i++)code+=ri(0,9);betWinAdd({k,w:'sis',n:G.betN,gh:G.gh,st,o,win:v,s:1,d,code})}
function betVRow(B){const D=B.d||{},K={cav:['Cavalli virtuali · ippodromo di Agnano',D.h,'Vincente @ '+q2(B.o),'VINTO 1°'],virt:['Calcio virtuale · Coppa Partenope',(D.h||'?')+' – '+(D.a||'?'),'Esito '+(MKL[D.mk]||D.mk)+' @ '+q2(B.o),'VINTO '+(D.r||'')],gv:[NOMI.grattaVinci,D.g?'“'+D.g+'”':'Biglietto',(D.sym?'Tre '+D.sym+' · ':'')+'x'+B.o,'VINTO']}[B.k]||['Gioco virtuale','','','VINTO'],r=el('div','tkR'),d=el('div');
 d.append(el('small',null,K[0]),el('b',null,K[1]||''),el('span',null,K[2]));r.append(d,el('em','st w',K[3]));return r}
function betCard(B){const c=el('div','tk'+(B.s===1?' win':B.s===2?' lost':'')),hd=el('div','tkH');hd.append(el('b',null,B.w==='sis'?'SISAL · Ricevitoria Napoli':'BetNapoli · Gioco online'),el('span',null,(B.k?'Biglietto N. ':'Bolletta N. ')+`],
[R` for(const s of B.sel){const[h,a]=betTeams(s),[k,t]=betSelSt(s),r=el('div','tkR'),d=el('div');`,R` if(B.k)c.appendChild(betVRow(B));else for(const s of B.sel){const[h,a]=betTeams(s),[k,t]=betSelSt(s),r=el('div','tkR'),d=el('div');`],
[R`for(const[a,b]of[['Puntata','€'+fmt(B.st)],['Quota totale',q2(B.o)],`,R`for(const[a,b]of[['Puntata','€'+fmt(B.st)],B.k==='gv'?['Moltiplicatore','x'+B.o]:['Quota totale',q2(B.o)],`],
[R`nO=G.bets.filter(b=>!b.s).length,WN=G.betWin||[];`,R`nO=G.bets.filter(b=>!b.s).length,WN=G.betWin||[],WS=betWS();`],
[R`['win','Vincenti'+(WN.length?' ('+WN.length+')':'')]]`,R`['win','Vincenti'+(WS.n?' ('+WS.n+')':'')]]`],
[R`if(G.bets.length)S.appendChild(el('p','phNote','Qui restano le ultime 20 bollette. Quelle vinte sono conservate per sempre in “Vincenti”.'));return}`,R`if(G.bets.length)S.appendChild(el('p','phNote','Qui restano le ultime 20 bollette. Quelle vinte restano anche in “Vincenti”.'));return}`],
[R`if(BT.tab==='win'){const tot=WN.reduce((a,B)=>a+(B.win||B.st*B.o),0),hb=el('div','btWin');hb.append(el('span',null,'Totale vinto'),el('b',null,'€'+fmt(Math.round(tot*100)/100)),el('small',null,WN.length+(WN.length===1?' bolletta vincente':' bollette vincenti')));S.appendChild(hb);
  if(!WN.length)S.appendChild(el('p','phNote','Ancora nessuna vincita. Quando una bolletta vince, resta qui per sempre.'));for(const B of WN.slice().reverse())S.appendChild(betCard(B));return}`,R`if(BT.tab==='win'){const hb=el('div','btWin');hb.append(el('span',null,'Totale vinto'),el('b',null,'€'+fmt(WS.v)),el('small',null,WS.n+(WS.n===1?' vincita':' vincite')+' tra bollette, cavalli, calcio virtuale e '+NOMI.grattaVinci));S.appendChild(hb);
  if(!WN.length)S.appendChild(el('p','phNote','Ancora nessuna vincita. Qui finiscono le bollette vinte e le vincite di cavalli, calcio virtuale e '+NOMI.grattaVinci+'.'));for(const B of WN.slice().reverse())S.appendChild(betCard(B));if(WS.n>WN.length)S.appendChild(el('p','phNote','Qui vedi le ultime '+BWMAX+' vincite; il totale le conta tutte.'));return}`],
// palinsesto e schedina in un contenitore: in orizzontale stanno affiancati
[R` if(note)S.appendChild(el('p','phNote',note));
 for(const c of['sa','cl']){`,R` const PL=el('div','btPal'),EV=el('div','btEvs');PL.appendChild(EV);S.appendChild(PL);EV.appendChild(tb);if(note)EV.appendChild(el('p','phNote',note));
 for(const c of['sa','cl']){`],
[R`hhmm(L.ko)));S.appendChild(lh);
  if(on)S.appendChild(el('p','phNote','Partite iniziate:`,R`hhmm(L.ko)));EV.appendChild(lh);
  if(on)EV.appendChild(el('p','phNote','Partite iniziate:`],
[R`ev.appendChild(gr)}S.appendChild(ev)})}
 const sl=el('div','btSlip'+(G.slip.length?'':' empty')+(BT.open?' open':''));S.appendChild(sl);`,R`ev.appendChild(gr)}EV.appendChild(ev)})}
 const sl=el('div','btSlip'+(G.slip.length?'':' empty')+(BT.open?' open':''));PL.appendChild(sl);`],
// schedina: elenco che scorre dentro, puntata "− €5 +" in orizzontale, altezza misurata sullo schermo
[R`PL.appendChild(sl);if(!G.slip.length){sl.textContent='Schedina vuota · tocca una quota per aggiungerla';return}`,R`PL.appendChild(sl);const fit=()=>{if(!sc||getComputedStyle(PL).display!=='grid'){sl.style.maxHeight='';return}const t=PL.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop;sl.style.maxHeight=Math.max(150,sc.clientHeight-t-10)+'px'};if(!G.slip.length){sl.textContent='Schedina vuota · tocca una quota per aggiungerla';fit();return}`],
[R`hd.onclick=()=>{BT.open=!BT.open;redraw()};sl.appendChild(hd);`,R`hd.onclick=()=>{BT.open=!BT.open;redraw()};sl.appendChild(hd);const RW=el('div','btSlRs');sl.appendChild(RW);`],
[R`x.onclick=()=>{G.slip=G.slip.filter(z=>z!==s);redraw()};sl.appendChild(r)}`,R`x.onclick=()=>{G.slip=G.slip.filter(z=>z!==s);redraw()};RW.appendChild(r)}`],
[R`ch.appendChild(b)}sl.appendChild(ch);`,R`ch.appendChild(b)}RW.appendChild(ch);const SV=[2,5,10,20,50,100],sp=el('div','btStp'),bm=el('button',null,'−'),bp=el('button',null,'+'),si=Math.max(0,SV.indexOf(BT.st));bm.setAttribute('aria-label','Puntata più bassa');bp.setAttribute('aria-label','Puntata più alta');bm.disabled=!si;bp.disabled=si>=SV.length-1;bm.onclick=()=>{BT.st=SV[Math.max(0,si-1)];redraw()};bp.onclick=()=>{BT.st=SV[Math.min(SV.length-1,si+1)];redraw()};sp.append(bm,el('b',null,'Puntata €'+SV[si]),bp);sl.appendChild(sp);`],
[R`rr.append(cl,go);sl.appendChild(rr)}`,R`rr.append(cl,go);sl.appendChild(rr);fit()}`],
// BetNapoli: in orizzontale i contanti stanno nella testata dell'app
[R`if(PH.app==='bet'){head('BetNapoli',home);const B2=`,R`if(PH.app==='bet'){head('BetNapoli',home);S.lastChild.appendChild(el('small','phCash','Contanti €'+fmt(G.money)));const B2=`],
// giochi virtuali vinti in Vincenti (decisione 12A)
[R`if(ok){const v=Math.round(R.st*R.pick.o*100)/100;G.money+=v;AU.fanfare();`,R`if(ok){const v=Math.round(R.st*R.pick.o*100)/100;G.money+=v;sisWin('cav',R.st,R.pick.o,v,{h:R.pick.n});AU.fanfare();`],
[R`if(w){const v=Math.round(V.st*V.o*100)/100;G.money+=v;AU.fanfare();`,R`if(w){const v=Math.round(V.st*V.o*100)/100;G.money+=v;sisWin('virt',V.st,V.o,v,{h:V.h,a:V.a,mk:V.mk,r:h+'-'+a});AU.fanfare();`],
[R`if(T2.m){const v=T2.g.p*T2.m;G.money+=v;AU.fanfare();`,R`if(T2.m){const v=T2.g.p*T2.m;G.money+=v;sisWin('gv',T2.g.p,T2.m,v,{g:T2.g.n,sym:T2.cells.find(s=>T2.cells.filter(q=>q===s).length===3)});AU.fanfare();`],
// prove (regola C6)
[R`fbLive,betSettle,betOk,news,hudDist,`,R`fbLive,betSettle,betOk,betWinAdd,betWS,hudStack,news,hudDist,`]
];

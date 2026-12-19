/* Ciro 19/12: destinazione dalla mappa grande e app Uber.
 * Tocco sulla mappa -> scheda (nome del luogo, Imposta destinazione / Chiama Uber / Annulla); la destinazione del giocatore guida il navigatore
 * anche con una missione attiva (la missione resta come stella); Uber pagato con contanti, banca, Auto; soldi insufficienti; punto d'arrivo libero;
 * orologio che avanza; veicolo che resta dov'era; divieti (polizia, carico dell'Inturchiato, Michele a bordo, veicolo in corsa, meta vicina);
 * salvataggio degli ultimi luoghi (anche salvataggi vecchi); app nel telefono; pause che si chiudono.
 * uso: node tests/ciro-uber-destinazione.cjs [src|index|percorso]   (foto con ND_SHOTS=cartella) */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844,seed:1919});await k.start('story');await k.sim(1);await k.go('toledo');
const VOM={x:-586,z:-719};
// 1. tocco vero sulla mappa (pointerdown/up senza trascinare) nel punto del Vomero
const M=await k.eval(V=>{const G=ND.G,o={};G.state='play';G.cut=null;ND.bigMapOpen();const BM=ND.BM,c=document.getElementById('bmC'),r=c.getBoundingClientRect(),kk=c.width/r.width;
 const cx=r.left+(c.width/2+(V.x-BM.ox)*BM.s)/kk,cy=r.top+(c.height/2+(V.z-BM.oz)*BM.s)/kk,ev=(t)=>c.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:cx,clientY:cy,bubbles:true}));
 ev('pointerdown');ev('pointerup');const card=document.getElementById('bmCard');o.card=!!card;o.pk=BM.pk&&{x:Math.round(BM.pk.x),z:Math.round(BM.pk.z),n:BM.pk.n};o.btn=card?[...card.querySelectorAll('button')].map(b=>[b.id,b.textContent,b.getBoundingClientRect().height]):[];
 o.wpt0=G.wpt;o.paused=G.paused;const bar=document.getElementById('bmBar').getBoundingClientRect(),cr=card&&card.getBoundingClientRect();o.over=cr?(cr.top<bar.bottom):1;o.inside=cr?(cr.left>=0&&cr.right<=innerWidth&&cr.bottom<=innerHeight):0;return o},VOM);
k.check('tocco sulla mappa: scheda con nome del luogo e 3 pulsanti grandi, niente segnaposto finché non scegli',M.card&&M.pk&&Math.hypot(M.pk.x-VOM.x,M.pk.z-VOM.z)<15&&M.pk.n&&M.pk.n!=='Segnaposto'&&M.btn.length===3&&M.btn.every(b=>b[2]>=44)&&!M.wpt0&&M.paused,JSON.stringify(M));
k.check('scheda dentro lo schermo e senza coprire i pulsanti in alto',M.inside&&!M.over,JSON.stringify(M));
await k.eval(()=>{const P=ND.P;ND.bmPick(P.x+40,P.z-120)});await k.render(1);await k.shot('mappa-destinazione-scheda.png');await k.eval(()=>{ND.BM.pk=null})
// Annulla e poi Imposta destinazione
const D=await k.eval(V=>{const G=ND.G,o={};document.getElementById('bmNo').click();o.gone=!document.getElementById('bmCard')&&!ND.BM.pk&&!G.wpt;ND.bmPick(V.x,V.z);document.getElementById('bmDest').click();
 o.wpt=G.wpt&&{n:G.wpt.n,u:G.wpt.u};o.gone2=!document.getElementById('bmCard');o.rec=(G.ubR||[]).length;ND.bigMapClose();o.paused=G.paused;return o},VOM);
k.check('Annulla toglie la scheda senza destinazione; Imposta destinazione la mette (u=1) col nome e la ricorda; chiudendo la mappa la pausa si toglie',D.gone&&D.wpt&&D.wpt.u===1&&D.wpt.n===M.pk.n&&D.gone2&&D.rec===1&&!D.paused,JSON.stringify(D));
// 2. con una missione attiva la destinazione del giocatore guida il navigatore; la missione resta come obiettivo (gpsMis)
const N=await k.eval(()=>{const G=ND.G,o={},s=ND.SUP[0];G.ord=null;G.mis={id:s.id,x:900,z:-600,st:'go'};ND.GPS.t=0;ND.gpsUpdate(0);ND.hudObj();
 const t=ND.gpsTarget(),q=ND.GPS.pts,e=q[q.length-1];o.tgW=t===G.wpt;o.mis=!!ND.gpsMis()&&ND.gpsMis()===G.mis;o.lineEnd=e?Math.round(Math.hypot(e.x-G.wpt.x,e.z-G.wpt.z)):-1;o.obj=document.getElementById('obj').textContent;
 document.getElementById('bmR').click();o.after=ND.gpsTarget()===G.mis;o.w=G.wpt;ND.GPS.t=0;ND.gpsUpdate(0);ND.hudObj();o.obj2=document.getElementById('obj').textContent;
 // arrivo: a meno di 14 m la destinazione si toglie da sola
 G.wpt={x:ND.P.x+5,z:ND.P.z,n:'Prova',u:1};ND.GPS.t=0;ND.gpsUpdate(0);o.arr=G.wpt;G.mis=null;ND.hudObj();return o});
k.check('con missione attiva il navigatore segue la destinazione del giocatore (radar, linea GPS, riga obiettivo)',N.tgW&&N.mis&&N.lineEnd>=0&&N.lineEnd<120&&/Navigatore/.test(N.obj),JSON.stringify(N));
k.check('tolta la destinazione torna la missione; arrivati a 14 m la destinazione si toglie',N.after&&!N.w&&!/Navigatore/.test(N.obj2)&&N.arr===null,JSON.stringify(N));
// 3. Uber con i contanti, dal Toledo al Vomero
await k.go('toledo');
const U=await k.eval(V=>{const G=ND.G,P=ND.P,o={};G.wpt=null;ND.UBR.sel={x:V.x,z:V.z,n:'Vomero'};G.pw='c';G.money=100;G.bank=50;const q=ND.uberQuote(ND.UBR.sel,'x');o.q=q;const gh=G.gh;
 o.ok=ND.uberGo('x');o.m=G.money;o.b=G.bank;o.dgh=Math.round((G.gh-gh)*60);o.d=Math.round(Math.hypot(P.ch.x-V.x,P.ch.z-V.z));o.free=ND.spotOk(P.ch.x,P.ch.z)&&!ND.roadHit(P.ch.x,P.ch.z)&&!ND.solidAt(P.ch.x,P.ch.z)&&ND.onLand(P.ch.x,P.ch.z);
 o.foot=!P.veh&&P.ch.state==='foot';o.paused=G.paused;o.sleep=document.getElementById('sleep').classList.contains('on');o.txt=document.getElementById('sleepT').textContent;o.rec=G.ubR[0]&&G.ubR[0].n;return o},VOM);
k.check('UberX con i contanti: paga il prezzo stimato dai contanti, banca intatta',U.ok&&Math.abs(U.m-(100-U.q.p))<0.011&&U.b===50&&U.q.p>=8,JSON.stringify(U));
k.check('arrivo a piedi vicino alla meta su un punto libero (marciapiede, non muro né mare)',U.foot&&U.d<70&&U.free,JSON.stringify(U));
k.check('l’orologio avanza del tempo di viaggio; schermata "In viaggio" con pausa',U.dgh===U.q.min&&U.q.min>=6&&U.paused&&U.sleep&&/verso Vomero/.test(U.txt)&&U.rec==='Vomero',JSON.stringify(U));
await k.render(1);await k.shot('uber-viaggio.png');
await new Promise(r=>setTimeout(r,2700));
const E=await k.eval(()=>({paused:ND.G.paused,sleep:document.getElementById('sleep').classList.contains('on'),ride:ND.UBR.ride}));
k.check('dopo la schermata di viaggio la pausa si toglie da sola',!E.paused&&!E.sleep&&!E.ride,JSON.stringify(E));
await k.sim(0.5);
// 4. con la banca, partendo da un veicolo fermo: il veicolo resta dov'era
const B=await k.eval(()=>{const G=ND.G,P=ND.P,o={};const v=ND.VEH.filter(v=>v.state!=='off'&&!v.V.two).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];
 if(v){v.vx=v.vz=0;ND.enterVeh(v);}o.inV=!!P.veh;const vx=v&&v.x,vz=v&&v.z;ND.UBR.sel={x:-2,z:-332,n:'Via Toledo'};G.pw='b';G.money=5;G.bank=200;const q=ND.uberQuote(ND.UBR.sel,'k');o.q=q;o.ok=ND.uberGo('k');
 o.m=G.money;o.b=G.bank;o.vStay=v?Math.hypot(v.x-vx,v.z-vz)<0.5:false;o.foot=!P.veh;o.d=Math.round(Math.hypot(P.ch.x+2,P.ch.z+332));ND.uberEnd();o.paused=G.paused;return o});
k.check('Uber Black con la banca: €'+(B.q&&B.q.p)+' dalla banca, contanti intatti; minimo €25',B.ok&&B.m===5&&Math.abs(B.b-(200-B.q.p))<0.011&&B.q.p>=25,JSON.stringify(B));
k.check('salito su un veicolo fermo: scendi, il veicolo resta dov’era, arrivi a piedi',B.inV&&B.vStay&&B.foot&&B.d<70&&!B.paused,JSON.stringify(B));
// 5. soldi insufficienti e divieti: niente corsa e niente soldi presi
const X=await k.eval(V=>{const G=ND.G,P=ND.P,o={},sel={x:V.x,z:V.z,n:'Vomero'},try1=(f,un)=>{ND.UBR.sel=sel;ND.UBR.msg='';f();const m=G.money,b=G.bank,x=P.ch.x;const r=ND.uberGo('x');const out={r,msg:ND.UBR.msg,same:G.money===m&&G.bank===b&&P.ch.x===x};un&&un();return out};
 G.pw='a';o.poor=try1(()=>{G.money=2;G.bank=1});G.money=500;G.bank=500;
 o.pol=try1(()=>{ND.W.stars=2},()=>{ND.W.stars=0});
 o.ci=try1(()=>{ND.CI.cur={n:'prova'}},()=>{ND.CI.cur=null});
 o.mic=try1(()=>{o.ms=ND.MIC.st;ND.MIC.st='captured'},()=>{ND.MIC.st=o.ms});
 o.near=try1(()=>{ND.UBR.sel=null});ND.UBR.sel={x:P.ch.x+30,z:P.ch.z,n:'Qui vicino'};o.near=(()=>{const m=G.money,r=ND.uberGo('x');return{r,msg:ND.UBR.msg,same:G.money===m}})();
 const v=ND.VEH.filter(v=>v.state!=='off'&&!v.V.two).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];ND.enterVeh(v);v.vx=8;v.vz=0;
 o.run=try1(()=>{});v.vx=0;ND.exitVeh(1);return o},VOM);
k.check('soldi insufficienti: corsa rifiutata col messaggio, soldi intatti',X.poor.r===false&&X.poor.same&&/insufficienti/.test(X.poor.msg),JSON.stringify(X.poor));
k.check('divieti: polizia, carico dell’Inturchiato, Michele a bordo, meta vicina, veicolo in corsa',['pol','ci','mic','near','run'].every(n=>X[n].r===false&&X[n].same&&X[n].msg),JSON.stringify(X));
// 6. app nel telefono
await k.go('toledo');
const A=await k.eval(()=>{const G=ND.G,o={};G.pw='a';G.money=300;ND.UBR.msg='';ND.UBR.sel=null;ND.phoneOpen();o.icon=[...document.querySelectorAll('#phS .app')].some(b=>/Uber/.test(b.textContent));ND.phoneClose();ND.phoneOpen('uber');
 const rows=[...document.querySelectorAll('#phS .ubRow')];o.rows=rows.length;o.txt=rows.map(r=>r.textContent).slice(0,3);o.paused=G.paused;return o});
await k.shot('uber-app-mete.png');
const A2=await k.eval(()=>{const o={};const r=[...document.querySelectorAll('#phS .ubRow')].find(r=>/Maj Nott/.test(r.textContent))||document.querySelector('#phS .ubRow');r.click();
 o.go=[...document.querySelectorAll('#phS .ubGo')].map(b=>b.textContent);o.pw=document.querySelectorAll('#phS .pwRow button').length;return o});
await k.shot('uber-app-corsa.png');
const A3=await k.eval(()=>{const G=ND.G,o={};ND.phoneClose();o.paused=G.paused;return o});
k.check('app Uber nel telefono: icona, mete rapide con prezzo e tempo',A.icon&&A.rows>=4&&A.txt.every(t=>/€/.test(t)&&/min/.test(t))&&A.paused,JSON.stringify(A));
k.check('scelta la meta: UberX e Black con prezzo, selettore Paga con a 3 scelte; chiudendo il telefono la pausa si toglie',A2.go.length===2&&A2.go.every(t=>/€/.test(t))&&A2.pw===3&&!A3.paused,JSON.stringify([A2,A3]));
// prezzi verosimili: centro -> Aversa
const PR=await k.eval(()=>{const G=ND.G;G.gh=Math.floor(G.gh/24)*24+12;G.tod=12;const d={x:ND.POI.bar.x,z:ND.POI.bar.z};return{x:ND.uberQuote(d,'x'),k:ND.uberQuote(d,'k')}});
k.check('prezzo verosimile Toledo -> Aversa (UberX tra €20 e €45, Black più caro)',PR.x.p>=20&&PR.x.p<=45&&PR.k.p>PR.x.p*1.5,JSON.stringify(PR));
// 7. salvataggio: ultimi luoghi
const S=await k.eval(()=>{const G=ND.G,o={};const d=JSON.parse(JSON.stringify(ND.serialize()));o.n=d.ubR.length;o.first=d.ubR[0]&&d.ubR[0].n;ND.startGame(d,'story');o.after=G.ubR.map(r=>r.n);
 delete d.ubR;ND.startGame(d,'story');o.old=G.ubR;d.ubR=[{x:'a'},null,{x:1,z:2,n:'ok'}];ND.startGame(d,'story');o.bad=G.ubR;o.ride=ND.UBR.ride;o.pk=ND.BM.pk;return o});
k.check('ultimi luoghi salvati e ricaricati; salvataggio vecchio o rovinato senza errori',S.n>=2&&S.after.length===S.n&&S.after[0]===S.first&&Array.isArray(S.old)&&S.old.length===0&&S.bad.length===1&&S.bad[0].n==='ok'&&!S.ride&&!S.pk,JSON.stringify(S));
await k.close()})();

/* Carmela 19/12: menu di pausa ordinato e app Vaje (navigatore del telefono).
 * Voce "Navigatore" della pausa -> app; ricerca (maj, toledo, pascarola, napoletano, errori, senza accenti); anteprima con minuti/km/arrivo; "Vai ora" imposta
 * la destinazione del giocatore (G.wpt.u) che vince sulla missione; recenti salvati; tastiera; 390x844 e 844x390; giorno e notte. uso: node tests/carmela-navigatore.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844});const p=k.page;
await k.start('story');await k.sim(1);
const SH=process.env.ND_SHOTS;
// 1. menu di pausa
const M=await k.eval(()=>{ND.G.paused=0;ND.pauseGame(1);const ids=[...document.querySelectorAll('#pause .mb button')].map(b=>b.id),o={ids,stats:document.querySelectorAll('#pStats span').length,txt:document.getElementById('pStats').textContent,old:!!document.getElementById('pNavB')};
 const bad=[];for(const b of document.querySelectorAll('#pause button')){const r=b.getBoundingClientRect();if(r.height<44||b.scrollWidth>b.clientWidth+1)bad.push(b.id)}o.bad=bad;return o});
k.check('pausa: Riprendi, Mappa, Navigatore, Impostazioni, Modo, Salva (niente voci fisse del navigatore)',M.ids.join()==='pResume,pMap,pNav,pSet,pMode,pMenu'&&!M.old&&M.stats===4,JSON.stringify(M));
k.check('pausa: pulsanti >=44 px e testo non tagliato',!M.bad.length,JSON.stringify(M.bad));
await k.shot('pausa-dopo.png');
await p.click('#pNav');await p.waitForTimeout(300);
const A=await k.eval(()=>({app:ND.PH?ND.PH.app:null,on:document.getElementById('phone').classList.contains('on'),pause:document.getElementById('pause').classList.contains('on'),bar:!!document.getElementById('nvBar'),paused:ND.G.paused}));
k.check('la voce Navigatore apre direttamente l’app Vaje (pausa chiusa, gioco fermo)',A.on&&!A.pause&&A.bar&&A.paused,JSON.stringify(A));
await k.shot('nav-home-giorno.png');
// 2. ricerca
await p.click('#nvBar');await p.waitForTimeout(250);
const F=await k.eval(()=>document.activeElement&&document.activeElement.id);
k.check('toccando la barra si apre il campo e prende il fuoco',F==='nvIn',F);
const sug=async q=>{await p.fill('#nvIn',q);await p.waitForTimeout(80);return k.eval(()=>[...document.querySelectorAll('#phS .nvRow')].map(r=>r.querySelector('b').textContent))};
const S1=await sug('maj');k.check('«maj» -> Maj Nott',/Maj Nott/.test(S1[0]||''),JSON.stringify(S1));
await k.shot('nav-ricerca-maj.png');
const S2=await sug('toledo');k.check('«toledo» -> Toledo (via o negozio)',S2.length&&S2.every(n=>/toledo/i.test(n)),JSON.stringify(S2));
const S3=await sug('pascarola');k.check('«pascarola» -> Zona Industriale Pascarola',S3.some(n=>/Pascarola/.test(n)),JSON.stringify(S3));
const S4=await sug('MAJ NOTTE');k.check('maiuscole e una lettera in più: ancora Maj Nott',/Maj Nott/.test(S4[0]||''),JSON.stringify(S4));
const S5=await sug('spitale');k.check('napoletano: «spitale» -> Ospedale',S5.some(n=>/Ospedale/.test(n)),JSON.stringify(S5));
const S6=await sug('pizzeri');k.check('parola parziale: «pizzeri» -> pizzeria',S6.some(n=>/Pizzeria/.test(n)),JSON.stringify(S6));
const S7=await sug('xqzxqz');const E=await k.eval(()=>!!document.querySelector('#phS .nvEmpty'));k.check('niente risultati: messaggio chiaro',!S7.length&&E);
const S8=await sug('vomer');k.check('quartiere parziale «vomer» -> Vomero',S8.some(n=>/Vomero/.test(n)),JSON.stringify(S8));
await sug('pascarola');await k.shot('nav-ricerca-pascarola.png');
// 3. anteprima
await k.eval(()=>document.querySelector('#phS .nvRow').click());await p.waitForTimeout(500);
const V=await k.eval(()=>({go:!!document.getElementById('nvGo'),h:document.getElementById('nvGo').getBoundingClientRect().height,eta:document.querySelector('.nvEta').textContent,rt:ND.NV.rt&&ND.NV.rt.pts.length,hx:document.getElementById('phS').scrollWidth>document.getElementById('phS').clientWidth+1}));
k.check('anteprima: minuti, km, ora di arrivo, percorso e «Vai ora» (>=44 px)',V.go&&V.h>=44&&/min/.test(V.eta)&&/km/.test(V.eta)&&/\d\d:\d\d/.test(V.eta)&&V.rt>=2&&!V.hx,JSON.stringify(V));
await k.shot('nav-anteprima-giorno.png');
// 4. Vai ora con una missione attiva
const G0=await k.eval(()=>{const G=ND.G;G.ord=null;G.mis={id:ND.SUP[0].id,x:ND.P.x+300,z:ND.P.z+300,st:'go'};const d=ND.NV.sel;document.getElementById('nvGo').click();const t=ND.gpsTarget();return{wpt:G.wpt&&{n:G.wpt.n,u:G.wpt.u},tgW:t===G.wpt,d:d.n,closed:!document.getElementById('phone').classList.contains('on'),paused:G.paused,rec:(G.ubR||[]).some(r=>r.n===d.n)}});
k.check('«Vai ora»: destinazione del giocatore, il navigatore la segue anche con la missione, telefono chiuso, gioco riparte, recente salvato',G0.wpt&&G0.wpt.u===1&&G0.tgW&&G0.closed&&!G0.paused&&G0.rec,JSON.stringify(G0));
await k.eval(()=>{ND.G.mis=null});
// 5. riaprendo: destinazione attiva con Ferma, e Recenti
await k.eval(()=>{ND.navOpen()});await p.waitForTimeout(300);
const H=await k.eval(()=>({stop:!!document.getElementById('nvStop'),rec:document.querySelectorAll('#phS .nvSheet .nvRow').length,fav:document.querySelectorAll('#phS .nvChip').length}));
k.check('home Vaje: destinazione attiva con «Ferma», preferiti e recenti',H.stop&&H.rec>=1&&H.fav>=2,JSON.stringify(H));
await k.shot('nav-home-recenti.png');
await p.click('#nvStop');const W=await k.eval(()=>({w:ND.G.wpt}));k.check('«Ferma» toglie la destinazione',!W.w,JSON.stringify(W));
// 6. salvataggio dei recenti
const SV=await k.eval(()=>{const d=ND.serialize?ND.serialize():null;return d?JSON.stringify(d).indexOf('ubR')>=0||JSON.stringify(d).indexOf('"ub')>=0:true});
k.check('i recenti entrano nel salvataggio',SV);
await k.eval(()=>ND.phoneClose());
// 7. formati, tastiera e notte
for(const[w,h,t]of[[390,844,'v'],[844,390,'o']]){await p.setViewportSize({width:w,height:h});
 for(const night of[0,1]){await k.eval(n=>{const G=ND.G;G.paused=0;G.tod=n?22:12;ND.applyLight(G.tod);ND.navOpen()},night);await p.waitForTimeout(350);
  const U=await k.eval(()=>{const S=document.getElementById('phS'),r=[];for(const b of S.querySelectorAll('button')){const q=b.getBoundingClientRect(),sc=b.closest('.nvChips,.nvSheet,.nvRes');if(!q.width)continue;if(q.height<43.5||q.width<43.5){if(!sc||(q.top>=sc.getBoundingClientRect().top-1))r.push([b.id||b.className,Math.round(q.width),Math.round(q.height)])}}return{small:r.slice(0,6),hx:S.scrollWidth>S.clientWidth+1,cut:[...S.querySelectorAll('.nvBar,.nvChip')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)}});
  k.check(t+(night?' notte':' giorno')+': home senza pulsanti piccoli, né scorrimento orizzontale, né testo tagliato',!U.small.length&&!U.hx&&!U.cut.length,JSON.stringify(U));
  await k.shot('nav-home-'+t+(night?'-notte':'-giorno')+'.png');
  await p.click('#nvBar');await p.waitForTimeout(200);await p.fill('#nvIn','toledo');await p.waitForTimeout(100);
  const K=await k.eval(()=>{const i=document.getElementById('nvIn'),r=i.getBoundingClientRect();return{fs:parseFloat(getComputedStyle(i).fontSize),h:r.height,rows:document.querySelectorAll('.nvRow').length,hx:document.getElementById('phS').scrollWidth>document.getElementById('phS').clientWidth+1}});
  k.check(t+(night?' notte':' giorno')+': campo >=16 px e >=44 px, suggerimenti',K.fs>=16&&K.h>=44&&K.rows>=1&&!K.hx,JSON.stringify(K));
  await k.shot('nav-digita-'+t+(night?'-notte':'-giorno')+'.png');
  await k.eval(()=>document.querySelector('#phS .nvRow').click());await p.waitForTimeout(450);
  const Z=await k.eval(()=>{const g=document.getElementById('nvGo').getBoundingClientRect(),m=document.querySelector('.nvMapB').getBoundingClientRect();return{go:Math.round(g.height),inView:g.bottom<=innerHeight+1&&g.top>=0,map:Math.round(m.height)}});
  k.check(t+(night?' notte':' giorno')+': anteprima con «Vai ora» visibile e mappa utile',Z.inView&&Z.go>=44&&Z.map>=90,JSON.stringify(Z));
  await k.shot('nav-anteprima-'+t+(night?'-notte':'-giorno')+'.png');
  await k.eval(()=>ND.phoneClose());}}
// 8. dal telefono (icona) e uscita
await p.setViewportSize({width:390,height:844});
const I=await k.eval(()=>{ND.G.paused=0;ND.phoneOpen();const a=[...document.querySelectorAll('#phS .app')].find(b=>/Vaje/.test(b.textContent));if(!a)return{icon:0};a.click();return{icon:1,bar:!!document.getElementById('nvBar'),mode:ND.NV.mode}});
k.check('icona Vaje nel telefono: apre la home dell’app',I.icon&&I.bar&&I.mode==='home',JSON.stringify(I));
await k.eval(()=>document.getElementById('nvHome').click());const J=await k.eval(()=>({apps:document.querySelectorAll('#phS .app').length}));k.check('«‹» riporta alla schermata dei telefono',J.apps>=10,JSON.stringify(J));
await k.eval(()=>ND.phoneClose());
k.check('nessun errore',!k.errors().length&&!(await k.uiErrors()).length,JSON.stringify(k.errors()).slice(0,200));
await k.close()})();

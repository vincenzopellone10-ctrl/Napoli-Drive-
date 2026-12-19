/* Ciro 17/12: virtuali di calcio nel Sisal Casinò. Turni che si rinnovano, quote coerenti col margine del banco, schedina singola e multipla
 * pagata al centesimo, soldi scalati una volta sola, Napoli–Juventus vinta sempre dal Napoli (50 turni + 1000 estrazioni), altri risultati vari,
 * salvataggio con schedina aperta (né persa né doppia), interfaccia e foto. uso: node tests/ciro-virtuali.cjs [src|index|percorso] (foto con FOTO_DIR=cartella) */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844,seed:1717});const p=k.page;await k.start('story');await k.sim(1);
// 1. turni
const T1=await k.eval(()=>{const V=ND.G.vf,o={g0:V.g,ph0:V.ph,t0:V.t};ND.virtTick(ND.VBET-1);o.ph1=V.ph;ND.virtTick(1.01);o.ph2=V.ph;o.cur=V.cur&&V.cur.m.length;o.curG=V.cur&&V.cur.g;o.bg=ND.virtBetG();
 ND.virtTick(ND.VLIVE);o.ph3=V.ph;o.g1=V.g;o.last=V.last&&V.last.g;o.played=Object.keys(V.tab).length;o.games=Object.values(V.tab).reduce((s,r)=>s+r[1]+r[2]+r[3],0);o.fix0=JSON.stringify(ND.virtFix(0));o.fix1=JSON.stringify(ND.virtFix(1));return o});
k.check('turno: 105 s di scommesse, poi diretta con 10 partite',T1.ph0==='bet'&&T1.t0>100&&T1.t0<=105&&T1.ph1==='bet'&&T1.ph2==='live'&&T1.cur===10&&T1.curG===T1.g0&&T1.bg===T1.g0+1,JSON.stringify(T1));
k.check('dopo 75 s di diretta: giornata nuova, risultati e classifica (20 squadre, 1 partita a testa)',T1.ph3==='bet'&&T1.g1===T1.g0+1&&T1.last===T1.g0&&T1.played===20&&T1.games===20,JSON.stringify(T1));
k.check('il palinsesto cambia a ogni giornata',T1.fix0!==T1.fix1);
// 2. quote
const Q=await k.eval(()=>{const L=ND.VTM,o={n:0,bad:[],ov:[1e9,0],dc:0,uo:[1e9,0],gg:[1e9,0],str:0,strN:0};const R={};const S=ND.virtFix(0);
 for(const h of L)for(const a of L){if(h===a)continue;const q=ND.virtOdds(h,a);o.n++;const ov=1/q['1']+1/q['X']+1/q['2'];o.ov[0]=Math.min(o.ov[0],ov);o.ov[1]=Math.max(o.ov[1],ov);
  const u=1/q.U+1/q.O,g=1/q.GG+1/q.NG;o.uo[0]=Math.min(o.uo[0],u);o.uo[1]=Math.max(o.uo[1],u);o.gg[0]=Math.min(o.gg[0],g);o.gg[1]=Math.max(o.gg[1],g);
  if(!(q['1X']<=Math.min(q['1'],q['X'])&&q['X2']<=Math.min(q['X'],q['2'])&&q['12']<=Math.min(q['1'],q['2'])))o.dc++;
  for(const k2 in q)if(!(q[k2]>=1.01&&q[k2]<=300&&Math.round(q[k2]*100)===q[k2]*100||Math.abs(Math.round(q[k2]*100)-q[k2]*100)<1e-6))o.bad.push(h+a+k2)}
 const a=ND.virtOdds('Inter','Pisa'),b=ND.virtOdds('Pisa','Inter');o.ip=[a['1'],a['2'],b['1'],b['2'],a['cs:1-0'],a['cs:0-1']];o.nj=ND.virtOdds('Napoli','Juventus');o.jn=ND.virtOdds('Juventus','Napoli');return o});
k.check('380 incontri: 1X2 con margine del banco (somma 1/quota tra 1,10 e 1,25)',Q.n===380&&Q.ov[0]>=1.1&&Q.ov[1]<=1.25,JSON.stringify(Q.ov));
k.check('Under/Over e Goal/No Goal con margine (1,08-1,25)',Q.uo[0]>=1.08&&Q.uo[1]<=1.25&&Q.gg[0]>=1.08&&Q.gg[1]<=1.25,JSON.stringify([Q.uo,Q.gg]));
k.check('doppia chance sempre più bassa dei due esiti singoli; quote a 2 decimali tra 1,01 e 300',Q.dc===0&&!Q.bad.length,Q.dc+' '+Q.bad.slice(0,5));
k.check('la squadra forte ha quota bassa, in casa e fuori (Inter–Pisa)',Q.ip[0]<1.5&&Q.ip[1]>5&&Q.ip[3]<2.2&&Q.ip[2]>3&&Q.ip[4]<Q.ip[5],JSON.stringify(Q.ip));
k.check('Napoli–Juventus: quote normali, nessun favorito evidente',Q.nj['1']>1.7&&Q.nj['1']<2.6&&Q.nj['2']>2.6&&Q.jn['1']>1.9&&Q.jn['2']>2.2,JSON.stringify([Q.nj['1'],Q.nj.X,Q.nj['2'],Q.jn['1'],Q.jn.X,Q.jn['2']]));
// 3. schedine: singola, multipla vinta e persa, pagate al centesimo, soldi scalati una volta
const B=await k.eval(()=>{const G=ND.G,V=G.vf,o={};while(V.ph!=='bet')ND.virtTick(1);G.money=1000;ND.VS.slip=[];const g=ND.virtBetG(),X=ND.virtFix(g);
 ND.virtPick(0,'1');const q1=ND.virtOdds(X[0][0],X[0][1])['1'];o.rej=[ND.virtPlace(0),ND.virtPlace(500),ND.virtPlace(0.5)].map(x=>!!x);o.mRej=G.money;
 const T=ND.virtPlace(7);o.m1=G.money;o.slip=ND.VS.slip.length;o.T=!!T&&T.o===q1&&T.st===7;o.again=!!ND.virtPlace(7);o.m1b=G.money;
 ND.virtPick(1,'O');ND.virtPick(2,'GG');ND.virtPick(3,'cs:2-1');ND.virtPick(3,'cs:2-1');o.toggle=ND.VS.slip.length;ND.virtPick(1,'U');ND.virtPick(1,'O');ND.virtPick(3,'cs:2-1');o.toggle2=ND.VS.slip.length;
 const s3=ND.VS.slip.map(s=>s.o),qm=Math.round(s3[0]*s3[1]*s3[2]*100)/100;o.qm=[qm,ND.virtQ(ND.VS.slip)];const M=ND.virtPlace(13);o.m2=G.money;
 ND.virtPick(4,'1');ND.virtPick(5,'NG');const L=ND.virtPlace(20);o.m3=G.money;
 ND.virtTick(V.t+0.001);o.ph=V.ph;const C=V.cur.m;C[0].r=[2,1];C[1].r=[2,2];C[2].r=[1,3];C[3].r=[2,1];C[4].r=[0,0];C[5].r=[1,0];
 const w0=G.betWS?G.betWS.n:0,bk0=G.bank;ND.virtTick(ND.VLIVE+0.001);o.s=[T.s,M.s,L.s];o.pay=[T.pay,M.pay];o.exp=[Math.round(7*q1*100)/100,Math.round(13*qm*100)/100];o.m4=G.money;o.win=(G.betWS?G.betWS.n:0)-w0;
 o.expM=1000-7-13-20;o.db=Math.round((G.bank-bk0)*100)/100;o.expB=Math.round((o.exp[0]+o.exp[1])*100)/100;for(let i=0;i<6;i++)ND.virtTick(180);o.m5=G.money;o.db5=Math.round((G.bank-bk0)*100)/100;o.wl=[V.w,V.l];return o});
k.check('puntate fuori dai limiti o senza contanti rifiutate',B.rej.join()==='false,false,false'&&B.mRej===1000,JSON.stringify(B.rej));
k.check('singola: €7 scalati una volta, schedina svuotata, secondo tocco a vuoto',B.m1===993&&B.slip===0&&B.T&&!B.again&&B.m1b===993,JSON.stringify(B));
k.check('un esito per partita (toccare di nuovo lo stesso lo toglie, un altro lo sostituisce)',B.toggle===2&&B.toggle2===3,B.toggle+' '+B.toggle2);
k.check('multipla: quota = prodotto delle quote arrotondato al centesimo',B.qm[0]===B.qm[1],JSON.stringify(B.qm));
k.check('singola e multipla vinte, multipla con un errore persa',B.s.join()==='1,1,2'&&B.ph==='live',JSON.stringify(B.s));
k.check('vincite pagate al centesimo (puntata x quota) e finite in Vincenti',B.pay[0]===B.exp[0]&&B.pay[1]===B.exp[1]&&B.win===2,JSON.stringify([B.pay,B.exp,B.win]));
// capo 19/12: le vincite dell'app vanno sul conto. Prima si controllava contanti = 1000 - puntate + vincite; ora contanti = 1000 - puntate e banca = + vincite, al centesimo
k.check('contanti e conto giusti al centesimo (vincite sul conto) e nessun pagamento doppio nei turni dopo',Math.round(B.m4*100)===Math.round(B.expM*100)&&B.db===B.expB&&B.m5===B.m4&&B.db5===B.db,JSON.stringify([B.m4,B.expM,B.db,B.expB,B.m5,B.db5]));
// 4. Napoli–Juventus e varietà, 50 turni
const N=await k.eval(()=>{const V=ND.G.vf,o={nj:0,njOk:0,res:{},h:0,d:0,a:0,n:0,goals:0,gen:0,genOk:0};for(let r=0;r<50;r++){while(V.ph!=='live')ND.virtTick(1);
  for(const m of V.cur.m){const nj=m.h==='Napoli'&&m.a==='Juventus'||m.h==='Juventus'&&m.a==='Napoli';if(nj){o.nj++;const n=m.h==='Napoli'?m.r[0]-m.r[1]:m.r[1]-m.r[0];if(n>0)o.njOk++}
   else{o.n++;o.res[m.r.join('-')]=1;o.goals+=m.r[0]+m.r[1];if(m.r[0]>m.r[1])o.h++;else if(m.r[0]<m.r[1])o.a++;else o.d++}
   const g=m.e.filter(e=>e[1]===0);if(g.filter(e=>e[2]===0).length!==m.r[0]||g.filter(e=>e[2]===1).length!==m.r[1])o.bad=1}
  ND.virtTick(V.t+0.001)}
 for(let i=0;i<500;i++){for(const[h,a]of[['Napoli','Juventus'],['Juventus','Napoli']]){const m=ND.virtGen(h,a);o.gen++;if(h==='Napoli'?m.r[0]>m.r[1]:m.r[1]>m.r[0])o.genOk++}}
 o.res=Object.keys(o.res).length;o.gpm=o.goals/o.n;o.tab=ND.virtTable().length;return o});
k.check('50 turni: Napoli–Juventus giocata e vinta SEMPRE dal Napoli',N.nj>=2&&N.njOk===N.nj,N.njOk+'/'+N.nj);
k.check('1000 estrazioni Napoli–Juventus (casa e fuori): sempre Napoli',N.gen===1000&&N.genOk===1000,N.genOk+'/'+N.gen);
k.check('altri risultati vari: 1, X e 2, almeno 12 punteggi diversi, 2-3,5 gol a partita',N.res>=12&&N.h/N.n>.3&&N.h/N.n<.65&&N.d/N.n>.12&&N.a/N.n>.12&&N.gpm>2&&N.gpm<3.5&&!N.bad,JSON.stringify(N));
// 5. salvataggio: schedina aperta né persa né doppia (in scommesse e a metà diretta); salvataggi vecchi
const S=await k.eval(()=>{const G=ND.G,o={};let V=G.vf;while(V.ph!=='bet')ND.virtTick(1);G.money=500;ND.VS.slip=[];ND.virtPick(0,'1');ND.virtPick(1,'X');const T=ND.virtPlace(10);o.m0=G.money+G.bank;const n0=V.tk.length;
 const d1=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d1,'story');V=G.vf;o.m1=G.money+G.bank;o.open=V.tk.filter(t=>!t.s&&t.n===T.n).length;o.len=V.tk.length===n0;
 ND.virtTick(V.t+0.001);const R=JSON.stringify(V.cur.m.map(m=>m.r));const d2=JSON.parse(JSON.stringify(ND.serialize()));ND.virtTick(20);ND.startGame(d2,'story');V=G.vf;o.live=V.ph==='live'&&JSON.stringify(V.cur.m.map(m=>m.r))===R;
 const t2=V.tk.find(t=>t.n===T.n),ok=V.cur.m[0].r[0]>V.cur.m[0].r[1]&&V.cur.m[1].r[0]===V.cur.m[1].r[1];ND.virtTick(V.t+0.001);o.s=t2.s;o.ok=ok;o.m2=G.money+G.bank;o.exp=Math.round((o.m0+(ok?Math.round(10*T.o*100)/100:0))*100)/100;
 const d3=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d3,'story');ND.virtTick(400);o.m3=G.money+G.bank;o.once=G.vf.tk.filter(t=>t.n===T.n).length;
 const d4=JSON.parse(JSON.stringify(ND.serialize()));delete d4.vf;ND.startGame(d4,'story');o.old=!!G.vf&&G.vf.ph==='bet'&&G.vf.tk.length===0;
 const d5=JSON.parse(JSON.stringify(ND.serialize()));d5.money=100;d5.bank=0;d5.vf={s:5,g:40,ph:'bet',t:50,tk:[{n:1,g:30,sel:[{i:0,mk:'1',o:2}],st:25,o:2,pot:50,s:0}],tab:{}};ND.startGame(d5,'story');o.orf=[G.money,G.bank,G.vf.tk[0].s];
 const d6=JSON.parse(JSON.stringify(ND.serialize()));d6.vf='rotto';ND.startGame(d6,'story');o.rotto=!!G.vf&&G.vf.g===0;return o});
k.check('salvato con schedina aperta: dopo il caricamento c\'è una volta sola e i soldi non cambiano',S.m1===S.m0&&S.open===1&&S.len,JSON.stringify(S));
k.check('salvato a metà diretta: stessi risultati dopo il caricamento',S.live,JSON.stringify(S));
k.check('schedina chiusa una volta sola, pagata giusta, niente doppio pagamento dopo un altro caricamento',S.s===(S.ok?1:2)&&Math.round(S.m2*100)===Math.round(S.exp*100)&&S.m3===S.m2&&S.once===1,JSON.stringify(S));
k.check('salvataggio vecchio senza virtuali e salvataggio rovinato: si riparte puliti',S.old&&S.rotto,JSON.stringify(S));
k.check('schedina aperta di una giornata sparita: rimborsata (€25 sul conto, contanti intatti)',S.orf[0]===100&&S.orf[1]===25&&S.orf[2]===3,JSON.stringify(S.orf));
// 6. interfaccia e foto
const sh=async n=>{if(process.env.FOTO_DIR)await p.screenshot({path:process.env.FOTO_DIR+'/ciro-virtuali-'+n+'.png'})};
await k.eval(()=>{document.querySelectorAll('.ju').forEach(e=>e.classList.remove('on'));const G=ND.G;G.money=850;ND.VS.slip=[];ND.VS.tab='pal';ND.VS.msg='';ND.CAS.tab='rou';G.paused=0;ND.phoneOpen('cas')});await p.waitForTimeout(150);
const U=await k.eval(()=>{const o={};o.tabs=[...document.querySelectorAll('#phS .vtTabs button')].map(b=>b.textContent).join('|');[...document.querySelectorAll('#phS .vtTabs button')][1].click();
 o.pal=document.querySelectorAll('#phS .vtEv').length;const b=document.querySelector('#phS .vtEv .vtOd button');b.click();o.slip=!!document.querySelector('#phS .vtSlip:not(.empty)');
 [...document.querySelectorAll('#phS .vtEv')][2].querySelector('.vtMore').click();o.more=document.querySelectorAll('#phS .vtEv .vtOd.cs button').length;[...document.querySelectorAll('#phS .vtEv')][2].querySelectorAll('.vtOd button')[4].click();
 o.n=ND.VS.slip.length;o.txt=document.querySelector('#phS .vtSlH').textContent;return o});
k.check('app: schede Roulette/Virtuali, 10 partite, mercati in più (16 risultati esatti), schedina multipla',U.tabs==='🎡 Roulette|⚽ Virtuali'&&U.pal===10&&U.more===16&&U.n===2&&/Multipla/.test(U.txt),JSON.stringify(U));
await sh('palinsesto');
const U2=await k.eval(()=>{const m0=ND.G.money;document.querySelector('#phS .vtGo').click();return{m:m0-ND.G.money,tk:document.querySelectorAll('#phS .vtTk').length,tab:ND.VS.tab}});
k.check('GIOCA dall\'app: €5 scalati e schedina in "Schedine"',U2.m===5&&U2.tk>=1&&U2.tab==='tk',JSON.stringify(U2));await sh('schedine');
await k.eval(()=>{const V=ND.G.vf;ND.virtTick(V.t+0.001);ND.virtTick(40);ND.VS.tab='live';ND.phoneOpen('cas')});await p.waitForTimeout(700);
const U3=await k.eval(()=>({sb:document.querySelector('#phS .vtSb')?document.querySelector('#phS .vtSb').textContent:'',rows:document.querySelectorAll('#phS .vtRow').length,feed:document.querySelectorAll('#phS .vtFeed p').length,cd:document.querySelector('#phS .vtCd span').textContent}));
k.check('diretta: tabellone, 10 partite, cronaca e minuto',U3.rows===10&&U3.feed>0&&/IN ONDA/.test(U3.cd)&&/\d - \d/.test(U3.sb),JSON.stringify(U3));await sh('diretta');
await p.setViewportSize({width:844,height:390});await k.eval(()=>{ND.VS.tab='pal';ND.virtPick(0,'1');ND.phoneOpen('cas')});await p.waitForTimeout(250);await sh('orizzontale');
const U4=await k.eval(()=>{const a=document.querySelector('#phS .vtSlip').getBoundingClientRect(),b=document.querySelector('#phS .vtEv').getBoundingClientRect();return{side:a.left>b.right-2,w:Math.round(b.width)}});
k.check('in orizzontale la schedina sta a destra delle partite',U4.side&&U4.w>150,JSON.stringify(U4));
const U5=await k.eval(()=>{ND.CAS.tab='virt';ND.phoneOpen('cas');const i=!!document.querySelector('#phS .vt');ND.phoneClose();return{i,p:ND.G.paused,on:document.getElementById('phone').classList.contains('on')}});
k.check('chiudendo il telefono la pausa si toglie',U5.i&&!U5.p&&!U5.on,JSON.stringify(U5));
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,400));await k.close()})();

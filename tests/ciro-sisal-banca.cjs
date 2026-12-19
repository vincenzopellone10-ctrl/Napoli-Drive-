/* Ciro 18/12: giocate SISAL pagate con Contanti, Banca o Auto (prima i contanti, il resto dalla banca).
 * Controlla virtuali, roulette, bollette del calcio e gratta e vinci con soli contanti, sola banca e misto. Vincite: dal TELEFONO (roulette, Serie A virtuale,
 * gratta e vinci online) sempre sul conto (capo 19/12); alla ricevitoria in strada tornano dove è partita la puntata (in proporzione); saldo insufficiente; nessun soldo dal nulla; salvataggio e ricarica (scelta e schedina aperta, anche a metà diretta); selettore nell'app.
 * uso: node tests/ciro-sisal-banca.cjs [src|index|percorso] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844,seed:1818});await k.start('story');await k.sim(1);
k.check('partita nuova: paga con Auto',await k.eval(()=>ND.G.pw==='a'));
// 1. virtuali: contanti, banca, misto; vincita forzata nel posto giusto
const V=await k.eval(()=>{const G=ND.G,V=G.vf,o={};while(V.ph!=='bet')ND.virtTick(1);const g=ND.virtBetG(),X=ND.virtFix(g),q=ND.virtOdds(X[0][0],X[0][1])['1'];o.q=q;
 const put=(pw,m,b,st)=>{G.pw=pw;G.money=m;G.bank=b;ND.VS.slip=[];ND.virtPick(0,'1');const T=ND.virtPlace(st);return{T:!!T,pb:T?T.pb:null,m:G.money,b:G.bank,msg:ND.VS.msg,n:T?T.n:0}};
 o.c=put('c',100,500,10);o.b=put('b',100,500,10);o.a=put('a',3,500,10);o.aC=put('a',50,500,10);
 o.noC=put('c',5,1000,10);o.noB=put('b',1000,4,10);o.noA=put('a',2,3,10);
 // vincita: tutte le schedine su partita 0 esito "1": si forza 2-0
 const m0=G.money,b0=G.bank;ND.virtTick(V.t+0.001);V.cur.m[0].r=[2,0];ND.virtTick(V.t+0.001);
 const pay=Math.round(10*q*100)/100;o.pay=pay;o.dm=Math.round((G.money-m0)*100)/100;o.db=Math.round((G.bank-b0)*100)/100;
 o.exp={m:Math.round((pay+pay*0.3+pay)*100)/100,b:Math.round((pay+(pay-Math.round(pay*0.7*100)/100))*100)/100};o.s=V.tk.slice(-4).map(T=>T.s);return o});
k.check('virtuali solo contanti: €10 dai contanti, banca intatta',V.c.T&&V.c.pb===0&&V.c.m===90&&V.c.b===500,JSON.stringify(V.c));
k.check('virtuali solo banca: €10 dalla banca, contanti intatti',V.b.T&&V.b.pb===10&&V.b.m===100&&V.b.b===490,JSON.stringify(V.b));
k.check('virtuali Auto con €3 in tasca: 3 dai contanti e 7 dalla banca',V.a.T&&V.a.pb===7&&V.a.m===0&&V.a.b===493,JSON.stringify(V.a));
k.check('virtuali Auto con contanti che bastano: banca intatta',V.aC.T&&V.aC.pb===0&&V.aC.m===40&&V.aC.b===500,JSON.stringify(V.aC));
k.check('saldo insufficiente rifiutato (contanti, banca, tutti e due) senza toccare i soldi',!V.noC.T&&V.noC.m===5&&V.noC.b===1000&&/insufficienti/.test(V.noC.msg)&&!V.noB.T&&V.noB.b===4&&V.noB.m===1000&&!V.noA.T&&V.noA.m===2&&V.noA.b===3&&/contanti e banca/.test(V.noA.msg),JSON.stringify([V.noC,V.noB,V.noA]));
// 4 schedine vinte (contanti, banca, misto 3/7, Auto contanti): app del telefono = tutte e 4 sul conto, nemmeno un centesimo in contanti (capo 19/12; prima tornavano in proporzione)
const tot=Math.round(V.pay*4*100)/100;
k.check('virtuali dal telefono: tutte le vincite sul conto, qualunque pagamento; totale esatto',V.s.every(s=>s===1)&&V.dm===0&&Math.abs(V.db-tot)<0.011,JSON.stringify({dm:V.dm,db:V.db,pay:V.pay,s:V.s}));
// 2. roulette
const R=await k.eval(()=>{const G=ND.G,C=ND.CAS,o={};G.state='play';G.cut=null;C.spin=0;C.b={};C.u=[];C.pb=0;C.sess=0;C.chip=5;
 G.pw='b';G.money=0;G.bank=100;o.p1=ND.rlPlace('n17');o.b1=[G.money,G.bank];ND.rlGo(17,1);o.b2=[G.money,G.bank];
 G.pw='a';G.money=3;G.bank=100;ND.rlPlace('R');o.u1=[G.money,G.bank];ND.rlUndo();o.u2=[G.money,G.bank,C.pb];
 G.pw='a';G.money=3;G.bank=100;C.chip=10;ND.rlPlace('R');o.m1=[G.money,G.bank];ND.rlGo(1,1);o.m2=[G.money,G.bank];o.nt=document.getElementById('notify').textContent;
 G.pw='c';G.money=4;G.bank=100;C.chip=5;o.rej=ND.rlPlace('R');o.r1=[G.money,G.bank];o.msg=C.msg;
 G.pw='a';G.money=0;G.bank=0;o.rej2=ND.rlPlace('R');o.msg2=C.msg;return o});
k.check('roulette con la banca: fiche dalla banca e vincita (secco 17, €180) in banca',R.p1&&R.b1+''==='0,95'&&R.b2+''==='0,275',JSON.stringify(R));
k.check('roulette Annulla: rimborso diviso come la puntata (3 contanti, 2 banca)',R.u1+''==='0,98'&&R.u2+''==='3,100,0',JSON.stringify(R));
k.check('roulette misto (3 contanti + 7 banca) su Rosso vinto: €20 tutti sul conto (telefono)',R.m1+''==='0,93'&&R.m2+''==='0,113'&&/accreditata sul conto/.test(R.nt),JSON.stringify(R));
k.check('roulette solo contanti insufficienti: rifiutata, messaggio chiaro',R.rej===false&&R.r1+''==='4,100'&&/insufficienti/.test(R.msg)&&R.rej2===false&&/insufficienti/.test(R.msg2),R.msg+' | '+R.msg2);
// 3. bollette del calcio: si pagano come scelto, la vincita resta in banca come prima
const B=await k.eval(()=>{const G=ND.G,o={};G.gh=Math.floor(G.gh/24)*24+12;const r=G.fb.sa.r;G.slip=[];ND.betAdd('sa',r,0,'1',2);G.pw='b';G.money=50;G.bank=200;const n0=G.bets.length;ND.betPlace(10,'app');const b=G.bets[G.bets.length-1];
 o.b=[G.money,G.bank,G.bets.length-n0,b.pb,b.st];G.slip=[];ND.betAdd('sa',r,1,'1',2);G.pw='a';G.money=4;G.bank=200;ND.betPlace(10,'app');const c=G.bets[G.bets.length-1];o.a=[G.money,G.bank,c.pb,c.st];
 G.slip=[];ND.betAdd('sa',r,2,'1',2);G.pw='c';G.money=0;G.bank=200;const n1=G.bets.length;ND.betPlace(10,'app');o.no=[G.money,G.bank,G.bets.length-n1];G.slip=[];return o});
k.check('bolletta con la banca: €10 dalla banca',B.b+''==='50,190,1,10,10',JSON.stringify(B.b));
k.check('bolletta Auto con €4: 4 contanti + 6 banca',B.a+''==='0,194,6,10',JSON.stringify(B.a));
k.check('bolletta solo contanti senza contanti: non giocata',B.no+''==='0,200,0',JSON.stringify(B.no));
// 4. gratta e vinci alla ricevitoria, pagato dalla banca, vincita in banca
const GV=await k.eval(()=>{const G=ND.G,S=ND.SIS,o={};G.state='play';G.cut=null;G.pw='b';G.money=10;G.bank=50;S.tab='gratta';S.gv=null;ND.sisOpen();
 const bt=[...document.querySelectorAll('#sisS button')].find(b=>/Compra/.test(b.textContent));bt.click();o.p=[G.money,G.bank,S.gv&&S.gv.pb];S.gv.m=5;ND.gvReveal(document.createElement('canvas'),S.gv);o.w=[G.money,G.bank];
 o.row=document.querySelectorAll('#sisS .pwRow button').length;o.m=document.getElementById('sisM').textContent;ND.sisClose();o.paused=G.paused;return o});
k.check('gratta e vinci con la banca: €2 dalla banca, x5 = €10 in banca',GV.p+''==='10,48,2'&&GV.w+''==='10,58',JSON.stringify(GV));
k.check('ricevitoria: selettore a 3 scelte e saldo contanti + banca in alto; chiudendo la pausa si toglie',GV.row===3&&/Banca/.test(GV.m)&&!GV.paused,JSON.stringify(GV));
// 4b. capo 19/12: gratta e vinci dal TELEFONO pagato in contanti -> vincita sul conto; alla RICEVITORIA in strada pagato in contanti -> contanti, misto -> diviso
const GT=await k.eval(()=>{const G=ND.G,S=ND.SIS,o={};G.state='play';G.cut=null;G.paused=0;
 G.pw='c';G.money=10;G.bank=50;ND.PH.gv=null;ND.phoneOpen('gv');[...document.querySelectorAll('#phS button')].find(b=>/Compra/.test(b.textContent)).click();const T=ND.PH.gv;o.p=[G.money,G.bank,T&&T.pb,T&&T.ph];
 T.m=5;ND.gvReveal(document.createElement('canvas'),T);o.w=[G.money,G.bank];o.nt=document.getElementById('notify').textContent;ND.phoneClose();
 G.pw='c';G.money=10;G.bank=50;S.tab='gratta';S.gv=null;ND.sisOpen();[...document.querySelectorAll('#sisS button')].find(b=>/Compra/.test(b.textContent)).click();o.sp=[G.money,G.bank,S.gv.pb,!!S.gv.ph];S.gv.m=5;ND.gvReveal(document.createElement('canvas'),S.gv);o.sw=[G.money,G.bank];
 G.pw='a';G.money=1;G.bank=50;S.gv=null;ND.sisClose();ND.sisOpen();[...document.querySelectorAll('#sisS button')].find(b=>/Compra/.test(b.textContent)).click();S.gv.m=5;ND.gvReveal(document.createElement('canvas'),S.gv);o.mw=[G.money,G.bank];ND.sisClose();o.paused=G.paused;return o});
k.check('gratta e vinci dal telefono pagato in contanti: €2 dai contanti, x5 = €10 sul conto, con l’avviso',GT.p+''==='8,50,0,1'&&GT.w+''==='8,60'&&/Vincita di €10 accreditata sul conto/.test(GT.nt),JSON.stringify(GT));
k.check('gratta e vinci alla ricevitoria in strada pagato in contanti: la vincita resta in contanti',GT.sp+''==='8,50,0,false'&&GT.sw+''==='18,50',JSON.stringify(GT));
k.check('ricevitoria in strada, pagato misto (1 contanti + 1 banca): €10 divisi 5 e 5; chiudendo si toglie la pausa',GT.mw+''==='5,54'&&!GT.paused,JSON.stringify(GT));
// 5. salvataggio e ricarica: scelta del pagamento e schedina aperta pagata con la banca (anche a metà diretta), pagata una volta sola
const S=await k.eval(()=>{const G=ND.G,o={};let V=G.vf;while(V.ph!=='bet')ND.virtTick(1);G.pw='b';G.money=20;G.bank=300;ND.VS.slip=[];ND.virtPick(0,'1');const T=ND.virtPlace(20);o.T=T.pb;
 ND.virtTick(V.t+0.001);V.cur.m[0].r=[3,0];ND.virtTick(5);o.ph=V.ph;const d=JSON.parse(JSON.stringify(ND.serialize()));o.dpw=d.pw;ND.startGame(d,'story');V=G.vf;
 o.after=[G.pw,G.money,G.bank,V.ph,(V.tk.find(t=>t.n===T.n)||{}).pb];ND.virtTick(V.t+0.001);const t2=V.tk.find(t=>t.n===T.n);o.s=t2.s;o.w=[G.money,G.bank];o.pay=t2.pay;
 const d2=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d2,'story');ND.virtTick(400);o.again=[G.money,G.bank];
 const d3=JSON.parse(JSON.stringify(ND.serialize()));delete d3.pw;ND.startGame(d3,'story');o.old=G.pw;d3.pw='xyz';ND.startGame(d3,'story');o.bad=G.pw;return o});
k.check('salvataggio: la scelta "Banca" resta; schedina aperta a metà diretta resta pagata dalla banca',S.T===20&&S.ph==='live'&&S.dpw==='b'&&S.after[0]==='b'&&S.after[1]===20&&S.after[2]===280&&S.after[3]==='live'&&S.after[4]===20,JSON.stringify(S));
k.check('dopo la ricarica la vincita va in banca, una volta sola',S.s===1&&S.w[0]===20&&Math.abs(S.w[1]-(280+S.pay))<0.011&&S.again+''===S.w+'',JSON.stringify(S));
k.check('salvataggio vecchio o rovinato: Auto',S.old==='a'&&S.bad==='a',S.old+' '+S.bad);
// 6. selettore nell'app delle virtuali: cambia la scelta e il pulsante GIOCA
const U=await k.eval(()=>{const G=ND.G,o={};G.state='play';G.cut=null;G.paused=0;G.pw='c';G.money=1;G.bank=500;let V=G.vf;while(V.ph!=='bet')ND.virtTick(1);ND.VS.slip=[];ND.VS.tab='pal';ND.VS.st=5;ND.virtPick(0,'1');ND.CAS.tab='virt';ND.phoneOpen('cas');
 const go=()=>document.querySelector('#phS .vtGo');o.g1=[go().disabled,go().textContent];const bb=[...document.querySelectorAll('#phS .pwRow button')];o.n=bb.map(b=>b.textContent).join(',');
 bb.find(b=>b.textContent==='Auto').click();o.pw=G.pw;o.g2=[go().disabled,go().textContent];o.disp=document.querySelector('#phS .pwRow small').textContent;ND.phoneClose();o.paused=G.paused;return o});
k.check('app virtuali: selettore Contanti/Banca/Auto; con €1 in tasca solo contanti non si gioca, con Auto sì',U.n==='Contanti,Banca,Auto'&&U.g1[0]===true&&U.pw==='a'&&U.g2[0]===false&&/Disponibile €501/.test(U.disp)&&!U.paused,JSON.stringify(U));
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,300));await k.close()})();

/* Ciro 17/12: roulette del Sisal Casinò. Regola della casa: solo il 10 in gioco -> esce il 10 (100 giri). Con altre puntate la ruota resta normale
 * (distribuzione su 3700 giri). Pagamenti: numero 35:1, colore/pari-dispari/metà 1:1, dozzine 2:1; lo 0 fa perdere le semplici. uso: node tests/ciro-roulette.cjs [src|index|percorso] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844,seed:2424});await k.start('story');await k.sim(1);
const R=await k.eval(()=>{const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]),C=ND.CAS,G=ND.G,o={ten:0,tenM:0,cnt:new Array(37).fill(0),ten2:0,red:0,n:0};G.state='play';G.cut=null;
 const spin=bets=>{C.b={};C.u=[];C.spin=0;C.sess=0;for(const[kk,c]of bets){C.chip=c;ND.rlPlace(kk)}ND.rlGo(null,1);return C.n};
 for(let i=0;i<100;i++){G.money=1000;if(spin([['n10',5]])===10)o.ten++}
 G.money=1000;const m0=G.money+G.bank;spin([['n10',10],['n10',5]]);o.tenM=[C.n,G.money+G.bank-m0];/*capo 19/12: la vincita va sul conto, si conta contanti + banca*/
 for(let i=0;i<3700;i++){G.money=1000;const n=spin(i%2?[['n10',5],['R',5]]:[['n10',5],['n7',5]]);o.cnt[n]++;if(n===10)o.ten2++;o.n++}
 for(let i=0;i<1000;i++){G.money=1000;if(RED.has(spin([['R',5]])))o.red++}
 o.max=Math.max(...o.cnt);o.min=Math.min(...o.cnt);
 o.pay={n:ND.rlPay({n10:5},10),nL:ND.rlPay({n10:5},11),R:ND.rlPay({R:10},3),N:ND.rlPay({N:10},2),E:ND.rlPay({E:10},4),O:ND.rlPay({O:10},5),L:ND.rlPay({L:10},18),H:ND.rlPay({H:10},19),D1:ND.rlPay({D1:10},12),D2:ND.rlPay({D2:10},13),D3:ND.rlPay({D3:10},36),D1x:ND.rlPay({D1:10},13),z:ND.rlPay({R:10,E:10,D1:10},0),z0:ND.rlPay({n0:5},0)};
 o.txt=document.body.innerText.indexOf('10')>=0;return o});
k.check('solo il 10 in gioco: esce il 10 in 100 giri su 100',R.ten===100,R.ten);
k.check('più fiche, sempre solo sul 10: esce il 10 e paga 36 volte (incasso €540 su €15)',R.tenM[0]===10&&R.tenM[1]===525,JSON.stringify(R.tenM));
k.check('10 insieme ad altre puntate: ruota normale (il 10 esce come gli altri, 3700 giri)',R.ten2>40&&R.ten2<170&&R.min>40&&R.max<170,JSON.stringify({ten:R.ten2,min:R.min,max:R.max}));
k.check('solo Rosso: esce rosso circa 18 volte su 37 (1000 giri)',R.red>420&&R.red<560,R.red);
const P=R.pay;k.check('pagamenti: numero 35:1, semplici 1:1, dozzine 2:1 (incasso con la puntata)',P.n===180&&P.nL===0&&P.R===20&&P.N===20&&P.E===20&&P.O===20&&P.L===20&&P.H===20&&P.D1===30&&P.D2===30&&P.D3===30&&P.D1x===0,JSON.stringify(P));
k.check('lo 0 fa perdere semplici e dozzine, il secco sullo 0 paga',P.z===0&&P.z0===180,JSON.stringify(P));
await k.eval(()=>{const C=ND.CAS;C.spin=0;C.b={};C.u=[];C.sess=0;C.tab='rou';ND.G.money=500;ND.phoneOpen('cas')});
const U=await k.eval(()=>{const s=[...document.querySelectorAll('#phS .rlG.s button')].map(b=>b.textContent);const t=document.getElementById('phS').innerText;return{s,hint:/10/.test(t.replace(/€?\d+ giocate|\d+\/\d+|€\d+|\b\d{1,2}\b/g,''))}});
k.check('tavolo: 9 puntate semplici con le dozzine; nessun testo che riveli il trucco',U.s.length===9&&U.s.includes('1ª 12')&&!U.hint,JSON.stringify(U));
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,300));await k.close()})();

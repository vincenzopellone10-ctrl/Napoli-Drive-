/* Unità della merce (Peppe): 1 pezzo = 1 g; solo le vape pen restano a pezzi. Controlla le stringhe dei fornitori,
 * i messaggi generati per ogni prodotto di PRD, l'inventario e il dialogo di scambio; quantità e prezzi invariati.
 * Uso: node tests/peppe-grammi.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':'src',gl:false,log:false});await k.start('story');
 const r=await k.eval(()=>{const G=ND.G,o={bad:[],un:[],txt:[]};const VP='Vape pen';
  const chk=(w,t)=>{o.txt.push(t);if(/\bpezz[io]\b|\bpz\b|l’uno|l'uno/.test(t))o.bad.push(w+': '+t)};
  /*stringhe dei fornitori*/
  for(const s of ND.SUP)chk('sup '+s.id,(s.rule||'')+' '+(s.hi||''));
  /*unità per ogni prodotto*/
  for(const p of ND.PRD){const v=p.n===VP;o.un.push([p.n,ND.qty(5,p.n),ND.qtyL(5,p.n),ND.prUn(p.n),ND.unitOf(p.n),v])}
  /*messaggi generati: supBuy per ogni prodotto di ogni fornitore (soldi e quantità invariati: si controlla il totale scalato)*/
  o.buy=[];for(const s of ND.SUP.concat([ND.SUPV])){for(const k in s.items){if(k==='Piantina')continue;const q=s.items[k][0][0];G.money=1e6;G.bank=0;G.msgs[s.id]=[];const m0=G.money;const ok=ND.supBuy(s,k,q);const txt=(G.msgs[s.id]||[]).map(x=>x.t).join(' | ');o.buy.push({s:s.id,k,q,ok,spent:Math.round((m0-G.money)*100)/100,pr:s.items[k][0][1]});if(s.id!=='intuv')chk('buy '+k,txt);else if(k!==VP)chk('buyv '+k,txt)}}
  /*inventario nell'app Zaino e dialogo di scambio per ogni prodotto*/
  o.inv=[];G.inv={};for(const p of ND.PRD)if(p.n!=='Piantina')G.inv[p.n]=7;ND.phoneOpen('zaino');const ph=document.getElementById('phone').innerText;
  for(const p of ND.PRD){if(p.n==='Piantina')continue;const re=new RegExp(p.n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' — 7 ?(\\S+)');const m=ph.match(re);o.inv.push([p.n,m&&m[1]])}
  return o});
 const vape=r.un.filter(u=>u[5]),other=r.un.filter(u=>!u[5]);
 k.check('nessun testo di merce con "pezzi"/"pz"/"l’uno" (tranne vape pen)',r.bad.length===0,r.bad.join(' // '));
 k.check('unità: ogni prodotto non-vape in g/grammi/’o grammo',other.length>=15&&other.every(u=>u[1]==='5 g'&&u[2]==='5 grammi'&&u[3]==='’o grammo'&&u[4]==='g'),JSON.stringify(other[0]));
 k.check('unità: vape pen a pezzi',vape.length===1&&vape[0][1]==='5 pz'&&vape[0][2]==='5 pezzi'&&vape[0][3]==='l’una'&&vape[0][4]==='pezzi',JSON.stringify(vape));
 k.check('inventario (Zaino): g per ogni prodotto, pz per le vape pen',r.inv.length>=16&&r.inv.every(x=>x[0]==='Vape pen'?x[1]==='pz':x[1]==='g'),JSON.stringify(r.inv.filter(x=>x[1]!=='g')));
 k.check('acquisti: quantità e prezzi invariati (spesa = q × prezzo)',r.buy.length>=10&&r.buy.every(b=>b.ok&&Math.abs(b.spent-Math.round(b.q*b.pr*100)/100)<.011),JSON.stringify(r.buy.filter(b=>!b.ok||Math.abs(b.spent-Math.round(b.q*b.pr*100)/100)>=.011)));
 await k.close()})().catch(e=>{console.error(e);process.exit(1)});

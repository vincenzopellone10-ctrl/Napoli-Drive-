/* Prova delle scommesse (Carmela): app BetNapoli e SISAL, schedina, "Le mie bollette" con stato dal vivo,
 * "Vincenti" che restano dopo salvataggio e ricarica. Un solo browser, verticale 390x844 e orizzontale 844x390.
 * 30/11: in orizzontale la schedina aperta lascia vedere le partite; Vincenti con le vincite di cavalli, calcio virtuale
 * e gratta e vinci (decisione 12A del capo); tetto di 100 schedine con numero e totale di tutte le vincite.
 * uso: node tests/scommesse.cjs [file.html] [cartella-foto] [prefisso] */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',dir=process.argv[3],pre=process.argv[4]||'bet';
const k=await kit.open({file,q:0,w:390,h:844,log:!!process.env.ND_LOG});const p=k.page,shot=n=>k.shot(pre+'_'+n+'.png',dir);
const small=sel=>k.eval(sel=>{const r=[];for(const b of document.querySelectorAll(sel+' button')){const q=b.getBoundingClientRect();if(!q.width||getComputedStyle(b).visibility==='hidden')continue;if(q.height<43.5||q.width<43.5)r.push((b.id||b.textContent.trim().slice(0,12))+' '+Math.round(q.width)+'x'+Math.round(q.height))}return r},sel);
// euro come nel gioco (fmt)
const eur=v=>'€'+(Math.round(v*100)/100).toLocaleString('it-IT',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2});
await k.start('story');await k.sim(1);
await k.eval(()=>{const G=ND.G;G.money=1000;G.gh=Math.floor(G.gh/24)*24+12})// mezzogiorno: palinsesto aperto
for(const [w,h,t] of [[390,844,'v'],[844,390,'o']]){await p.setViewportSize({width:w,height:h});
 for(const [where,open,root,scr] of [['app',()=>ND.phoneOpen('bet'),'#phone','#phS'],['sisal',()=>{ND.sisOpen()},'#sis','#sisS']]){
  await k.eval(`ND.G.slip=[];(${open})()`);await k.eval(r=>document.querySelector(r+' .btTabs button').click(),root);await p.waitForTimeout(200);
  const lab=await k.eval(r=>[...document.querySelector(r+' .btOd').querySelectorAll('small')].map(e=>e.textContent).join(' '),root);
  k.check(t+' '+where+': quote in ordine 1 X 2',lab==='1 X 2 Over 1,5 Over 2,5 Goal',lab);
  // due eventi diversi a ogni giro: le bollette non vincono o perdono tutte insieme (instabilità vista da Marettiell)
  const gi=(t==='v'?0:2)+(where==='app'?0:4);
  await k.eval(([r,gi])=>{const B=document.querySelectorAll(r+' .btOd');B[gi%B.length].querySelectorAll('button')[0].click();const B2=document.querySelectorAll(r+' .btOd');B2[(gi+1)%B2.length].querySelectorAll('button')[2].click()},[root,gi]);await p.waitForTimeout(150);
  const sl=await k.eval(r=>({on:document.querySelectorAll(r+' .btOd button.on').length,rows:document.querySelectorAll(r+' .btSlR').length,go:(document.querySelector(r+' .btGo')||{}).textContent}),root);
  k.check(t+' '+where+': schedina con 2 eventi evidenziati',sl.on===2&&sl.rows===2,JSON.stringify(sl));
  const s1=await small(root);k.check(t+' '+where+': pulsanti almeno 44 px',!s1.length,s1.slice(0,5).join('; '));
  if(t==='o'){// orizzontale: con la schedina aperta si vedono partite intere e la schedina intera
   const vis=await k.eval(([r,s])=>{const S=document.querySelector(s).getBoundingClientRect(),sl=document.querySelector(r+' .btSlip').getBoundingClientRect();let n=0;
    for(const e of document.querySelectorAll(r+' .btEv')){const q=e.getBoundingClientRect();if(q.top>=S.top-1&&q.bottom<=S.bottom+1&&(q.right<=sl.left||q.left>=sl.right||q.bottom<=sl.top||q.top>=sl.bottom))n++}
    const go=document.querySelector(r+' .btGo').getBoundingClientRect();return {n,slip:sl.top>=S.top-1&&go.bottom<=S.bottom+1}},[root,scr]);
   k.check(t+' '+where+': schedina aperta e partite visibili insieme',vis.n>=1&&vis.slip,JSON.stringify(vis))}
  await shot(t+'_'+where+'_palinsesto');
  const nb=await k.eval(()=>ND.G.bets.length);await k.eval(r=>document.querySelector(r+' .btGo').click(),root);await p.waitForTimeout(150);
  const tk=await k.eval(r=>({n:ND.G.bets.length,cards:document.querySelectorAll(r+' .tk').length,rows:document.querySelector(r+' .tk').querySelectorAll('.tkR').length,st:document.querySelector(r+' .tk .st').textContent,num:document.querySelector(r+' .tkH').textContent}),root);
  k.check(t+' '+where+': bolletta giocata e mostrata come schedina',tk.n===nb+1&&tk.cards>=1&&tk.rows===2&&/DA GIOCARE/.test(tk.st)&&/Bolletta N\. \d{6}/.test(tk.num),JSON.stringify(tk));
  await shot(t+'_'+where+'_bollette');
  await k.eval(()=>{try{ND.phoneClose()}catch(e){}try{ND.sisClose()}catch(e){}})}}
// partite in corso: stato dal vivo
const L=await k.eval(()=>{const L=ND.fbLive('sa');ND.G.gh=L.ko+.5;ND.fbUpdate();return {r:L.r,res:L.res}});
await k.eval(()=>{ND.phoneOpen('bet')});
const live=await k.eval(()=>[...document.querySelectorAll('#phone .tk .st')].map(e=>e.textContent));
k.check('stato LIVE con punteggio nelle bollette',live.some(x=>/^LIVE \d+’ \d+-\d+$/.test(x)),live.slice(0,3).join(' | '));await shot('o_app_live');await k.eval(()=>ND.phoneClose());
// bolletta sicuramente vincente: al 90' scommetto sull'esito già scritto, poi la partita finisce
await k.eval(()=>{const L=ND.fbLive('sa');ND.G.gh=L.ko+105/60;ND.fbUpdate();const r=L.res[0],mk=['1','X','2'].find(m=>ND.betOk(m,r));ND.G.slip=[];ND.betAdd('sa',L.r,0,mk,1.8);ND.betPlace(10,'sis');ND.G.gh=L.ko+111/60;ND.fbUpdate()});
const win=await k.eval(()=>({w:(ND.G.betWin||[]).length,last:ND.G.bets[ND.G.bets.length-1].s,res:!!ND.G.bets[ND.G.bets.length-1].sel[0].res,tot:ND.betWS().v}));
k.check('la bolletta vinta finisce in Vincenti',win.w>=1&&win.last===1&&win.res,JSON.stringify(win));
await k.eval(()=>{ND.sisOpen();[...document.querySelectorAll('#sis .btTabs button')][2].click()});await p.waitForTimeout(150);
const wt=await k.eval(()=>({tot:document.querySelector('#sis .btWin b').textContent,cards:document.querySelectorAll('#sis .tk.win').length,e18:[...document.querySelectorAll('#sis .tk.win')].some(c=>/Vinto€18\b/.test(c.querySelector('.tkT').textContent))}));
// il totale è la somma delle vincite salvate (anche le altre bollette della prova possono vincere): 18 € della bolletta sicura sempre presente
k.check('Vincenti: totale, bollette e la bolletta sicura da €18',wt.cards===win.w&&wt.tot===eur(win.tot)&&wt.e18,JSON.stringify(wt)+' atteso '+eur(win.tot));await shot('o_sisal_vincenti');
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(150);await shot('v_sisal_vincenti');await k.eval(()=>ND.sisClose());
// salvataggio e ricarica: le vincenti restano anche se l'elenco delle bollette si svuota
const sv=await k.eval(()=>{ND.G.bets=[];const n=ND.G.betWin.length,d=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d,'story');return {prima:n,dopo:(ND.G.betWin||[]).length,num:ND.G.betN}});
k.check('Vincenti restano dopo salvataggio e ricarica',sv.dopo===sv.prima&&sv.prima>=1&&sv.num>=3,JSON.stringify(sv));
const nw=await k.eval(()=>{ND.startGame(null,'story');return {n:(ND.G.betWin||[]).length,s:ND.betWS()}});k.check('nuova partita: Vincenti vuoto',nw.n===0&&nw.s.n===0&&nw.s.v===0,JSON.stringify(nw));
// decisione 12A: vincite di cavalli, calcio virtuale e gratta e vinci in Vincenti (solo la prima estrazione è forzata a vincere)
const first=()=>{const r0=Math.random;let f=1;Math.random=()=>f?(f=0,1e-4):r0()};
await k.eval(()=>{ND.G.money=1000;ND.sisOpen();[...document.querySelectorAll('#sisTabs button')][1].click();document.querySelector('#sisS .match').click()});
await k.eval(`(${first})();[...document.querySelectorAll('#sisS button')].find(b=>/Gioca €/.test(b.textContent)).click()`);
await p.waitForFunction(()=>(ND.G.betWin||[]).some(B=>B.k==='cav'),null,{timeout:25000}).catch(()=>{});
await k.eval(()=>{[...document.querySelectorAll('#sisTabs button')][2].click();[...document.querySelectorAll('#sisS .odds button')].find(b=>/^X /.test(b.textContent)).click()});
// calcio virtuale: con estrazioni basse segnano tutte e due a ogni azione, quindi finisce pari (esito X)
await k.eval(()=>{window.__r0=Math.random;Math.random=()=>1e-4;[...document.querySelectorAll('#sisS button')].find(b=>/Fischio/.test(b.textContent)).click()});
await p.waitForFunction(()=>(ND.G.betWin||[]).some(B=>B.k==='virt'),null,{timeout:25000}).catch(()=>{});await k.eval(()=>{Math.random=window.__r0});
await p.waitForTimeout(2200);
await k.eval(()=>{[...document.querySelectorAll('#sisTabs button')][3].click()});
await k.eval(`(${first})();[...document.querySelectorAll('#sisS button')].find(b=>/Compra/.test(b.textContent)).click()`);
await k.eval(()=>[...document.querySelectorAll('#sisS button')].find(b=>/Scopri tutto/.test(b.textContent)).click());
const vw=await k.eval(()=>{const W=ND.G.betWin;return {k:W.map(B=>B.k).join(','),n:W.length,s:ND.betWS(),sum:Math.round(W.reduce((a,B)=>a+B.win,0)*100)/100,money:ND.G.money}});
k.check('12A: cavalli, calcio virtuale e gratta e vinci finiscono in Vincenti',vw.k==='cav,virt,gv'&&vw.s.n===3&&vw.s.v===vw.sum,JSON.stringify(vw));
await k.eval(()=>{[...document.querySelectorAll('#sisTabs button')][0].click();[...document.querySelectorAll('#sis .btTabs button')][2].click()});await p.waitForTimeout(150);
const vc=await k.eval(()=>({cards:document.querySelectorAll('#sis .tk.win').length,txt:[...document.querySelectorAll('#sis .tk.win small')].map(e=>e.textContent).join('|'),tot:document.querySelector('#sis .btWin b').textContent}));
k.check('12A: tre schedine virtuali in Vincenti, con il totale',vc.cards===3&&/Cavalli virtuali/.test(vc.txt)&&/Calcio virtuale/.test(vc.txt)&&/Gratta e Vinci/.test(vc.txt)&&vc.tot===eur(vw.sum),JSON.stringify(vc));
await shot('v_sisal_vincenti_virtuali');await p.setViewportSize({width:844,height:390});await p.waitForTimeout(150);await shot('o_sisal_vincenti_virtuali');await k.eval(()=>ND.sisClose());
// tetto: restano le ultime 100, numero e totale contano tutte (anche dopo salvataggio e ricarica, e da un salvataggio vecchio senza totale)
const cap=await k.eval(()=>{const s0=ND.betWS(),n0=s0.n,v0=s0.v;for(let i=0;i<105;i++)ND.betWinAdd({w:'app',n:900+i,gh:ND.G.gh,st:1,o:2,win:2,s:1,sel:[]});const a={len:ND.G.betWin.length,n:ND.betWS().n,v:ND.betWS().v,n0,v0};
 const d=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d,'story');a.len2=ND.G.betWin.length;a.n2=ND.betWS().n;a.v2=ND.betWS().v;
 d.betWS=null;d.betWin=[];for(let i=0;i<120;i++)d.betWin.push({w:'app',n:i,st:1,o:3,win:3,s:1,sel:[]});ND.startGame(d,'story');a.len3=ND.G.betWin.length;a.n3=ND.betWS().n;a.v3=ND.betWS().v;return a});
k.check('Vincenti: ultime 100, numero e totale di tutte',cap.len===100&&cap.n===cap.n0+105&&cap.v===Math.round((cap.v0+210)*100)/100,JSON.stringify(cap));
k.check('Vincenti: tetto e totale restano dopo la ricarica',cap.len2===100&&cap.n2===cap.n&&cap.v2===cap.v);
k.check('Vincenti: salvataggio vecchio con 120 vincite -> 100 tenute, totale di 120',cap.len3===100&&cap.n3===120&&cap.v3===360,JSON.stringify(cap));
await k.close()})();

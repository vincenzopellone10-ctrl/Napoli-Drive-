/* Prova delle scommesse (Carmela): app BetNapoli e SISAL, schedina, "Le mie bollette" con stato dal vivo,
 * "Vincenti" che restano dopo salvataggio e ricarica. Un solo browser, verticale 390x844 e orizzontale 844x390.
 * uso: node tests/scommesse.cjs [file.html] [cartella-foto] [prefisso] */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',dir=process.argv[3],pre=process.argv[4]||'bet';
const k=await kit.open({file,q:0,w:390,h:844,log:!!process.env.ND_LOG});const p=k.page,shot=n=>k.shot(pre+'_'+n+'.png',dir);
const small=sel=>k.eval(sel=>{const r=[];for(const b of document.querySelectorAll(sel+' button')){const q=b.getBoundingClientRect();if(!q.width||getComputedStyle(b).visibility==='hidden')continue;if(q.height<43.5||q.width<43.5)r.push((b.id||b.textContent.trim().slice(0,12))+' '+Math.round(q.width)+'x'+Math.round(q.height))}return r},sel);
await k.start('story');await k.sim(1);
await k.eval(()=>{const G=ND.G;G.money=1000;G.gh=Math.floor(G.gh/24)*24+12})// mezzogiorno: palinsesto aperto
for(const [w,h,t] of [[390,844,'v'],[844,390,'o']]){await p.setViewportSize({width:w,height:h});
 for(const [where,open,root] of [['app',()=>ND.phoneOpen('bet'),'#phone'],['sisal',()=>{ND.sisOpen()},'#sis']]){
  await k.eval(`ND.G.slip=[];(${open})()`);await k.eval(r=>document.querySelector(r+' .btTabs button').click(),root);await p.waitForTimeout(200);
  const lab=await k.eval(r=>[...document.querySelector(r+' .btOd').querySelectorAll('small')].map(e=>e.textContent).join(' '),root);
  k.check(t+' '+where+': quote in ordine 1 X 2',lab==='1 X 2 Over 1,5 Over 2,5 Goal',lab);
  await k.eval(r=>{document.querySelectorAll(r+' .btOd button')[0].click();document.querySelectorAll(r+' .btOd button')[8].click()},root);await p.waitForTimeout(150);
  const sl=await k.eval(r=>({on:document.querySelectorAll(r+' .btOd button.on').length,rows:document.querySelectorAll(r+' .btSlR').length,go:(document.querySelector(r+' .btGo')||{}).textContent}),root);
  k.check(t+' '+where+': schedina con 2 eventi evidenziati',sl.on===2&&sl.rows===2,JSON.stringify(sl));
  const s1=await small(root);k.check(t+' '+where+': pulsanti almeno 44 px',!s1.length,s1.slice(0,5).join('; '));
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
const win=await k.eval(()=>({w:(ND.G.betWin||[]).length,last:ND.G.bets[ND.G.bets.length-1].s,res:!!ND.G.bets[ND.G.bets.length-1].sel[0].res}));
k.check('la bolletta vinta finisce in Vincenti',win.w>=1&&win.last===1&&win.res,JSON.stringify(win));
await k.eval(()=>{ND.sisOpen();[...document.querySelectorAll('#sis .btTabs button')][2].click()});await p.waitForTimeout(150);
const wt=await k.eval(()=>({tot:document.querySelector('#sis .btWin b').textContent,cards:document.querySelectorAll('#sis .tk.win').length}));
k.check('Vincenti: totale e bollette',wt.cards===win.w&&/€18/.test(wt.tot),JSON.stringify(wt));await shot('o_sisal_vincenti');
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(150);await shot('v_sisal_vincenti');await k.eval(()=>ND.sisClose());
// salvataggio e ricarica: le vincenti restano anche se l'elenco delle bollette si svuota
const sv=await k.eval(()=>{ND.G.bets=[];const n=ND.G.betWin.length,d=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d,'story');return {prima:n,dopo:(ND.G.betWin||[]).length,num:ND.G.betN}});
k.check('Vincenti restano dopo salvataggio e ricarica',sv.dopo===sv.prima&&sv.prima>=1&&sv.num>=3,JSON.stringify(sv));
const nw=await k.eval(()=>{ND.startGame(null,'story');return (ND.G.betWin||[]).length});k.check('nuova partita: Vincenti vuoto',nw===0);
await k.close()})();

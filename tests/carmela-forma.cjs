/* Forma del telefono in verticale (Carmela): stessa larghezza e altezza in ogni app e sotto-schermata, senza allargarsi, in 3 schermi stretti. uso: node tests/carmela-forma.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844});const p=k.page;await k.start('story');await k.sim(1);
await k.eval(()=>{ND.G.money=123456789;ND.G.bank=987654321});
for(const[w,h]of[[390,844],[360,640],[430,932],[320,568]]){await p.setViewportSize({width:w,height:h});
 const R=await k.eval(()=>{const out={};const rc=()=>{const q=document.querySelector('#phone .ph').getBoundingClientRect(),s=document.getElementById('phS');return[Math.round(q.width),Math.round(q.height),Math.round(q.left),s.scrollWidth>s.clientWidth+1?1:0]};
  ND.G.paused=0;ND.phoneOpen();out.home=rc();for(const a of['tg','live','bet','zaino','gar','stats','wa','ig']){ND.phoneOpen(a);out[a]=rc()}
  ND.phoneOpen('wa');document.querySelector('.waRow').click();out.chat=rc();ND.phoneOpen('ig');document.querySelectorAll('.igTab button')[1].click();out.reel=rc();document.querySelectorAll('.igTab button')[2].click();document.querySelector('.igRow').click();out.prof=rc();
  document.documentElement.style.setProperty('--x','1');ND.phoneClose();return out});
 const base=R.home,diff=Object.entries(R).filter(([n,v])=>v[0]!==base[0]||v[1]!==base[1]||v[2]!==base[2]).map(([n,v])=>n+':'+v.join('x'));
 const hs=Object.entries(R).filter(([n,v])=>v[3]).map(([n])=>n);
 k.check(w+'x'+h+': il telefono ha sempre la stessa forma ('+base.slice(0,2).join('x')+')',!diff.length,diff.join(' ')||'uguale ovunque');
 k.check(w+'x'+h+': nessuna schermata scorre in orizzontale',!hs.length,hs.join(','));
 k.check(w+'x'+h+': il telefono sta dentro lo schermo',base[0]<=w&&base[1]<=h&&base[2]>=0,JSON.stringify(base));
}
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));await k.close()})();

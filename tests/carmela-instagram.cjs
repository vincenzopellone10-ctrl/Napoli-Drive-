/* Prova dell'app Instagram del telefono (Carmela): feed, mi piace, reel, profili, in 390x844 e 844x390.
 * uso: node tests/carmela-instagram.cjs [src|index]  (foto in ND_SHOTS se c'è) */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844});const p=k.page;
await k.start('story');await k.sim(1);
const ui=sel=>k.eval(sel=>{const r=[],S=document.getElementById('phS').getBoundingClientRect();for(const b of document.querySelectorAll('#phS button')){const q=b.getBoundingClientRect(),cs=getComputedStyle(b);if(!q.width||cs.visibility==='hidden')continue;const sc=b.closest('.igC');if(sc){const c=sc.getBoundingClientRect();if(q.bottom<c.top||q.top>c.bottom)continue}if(q.height<43.5||q.width<43.5)r.push((b.className||b.textContent).slice(0,20)+' '+Math.round(q.width)+'x'+Math.round(q.height))}
 const o=document.getElementById('phS');return{small:r.slice(0,6),hx:o.scrollWidth>o.clientWidth+1,cx:[...document.querySelectorAll('#phS .igC')].some(c=>c.scrollWidth>c.clientWidth+1)}},sel);
for(const[w,h,t]of[[390,844,'v'],[844,390,'o']]){await p.setViewportSize({width:w,height:h});
 await k.eval(()=>{ND.G.paused=0;ND.phoneOpen('ig')});await k.eval(()=>document.querySelectorAll('.igTab button')[0].click());await p.waitForTimeout(300);
 let d=await k.eval(()=>({n:document.querySelectorAll('.igP').length,cv:document.querySelectorAll('.igImg').length,ig:!!document.querySelector('.igTab')}));
 k.check(t+': feed con post e barra',d.n>=3&&d.ig,JSON.stringify(d));
 let u=await ui();k.check(t+': feed pulsanti 44px e niente scorrimento orizzontale',!u.small.length&&!u.hx&&!u.cx,JSON.stringify(u));await k.shot('ig_'+t+'_feed.png');
 // mi piace con il pulsante
 const l=await k.eval(()=>{const b=document.querySelector('.igAc button'),a=document.querySelector('.igLk').textContent;b.click();return[a,document.querySelector('.igLk').textContent,b.className]});
 k.check(t+': mi piace sale di uno',l[0]!==l[1],l.join('|'));
 // immagine disegnata (non vuota) dopo lo scorrimento
 const px=await k.eval(()=>{const c=document.querySelector('.igImg'),g=c.getContext('2d'),a=g.getImageData(0,0,540,540).data;let s=new Set();for(let i=0;i<a.length;i+=4*500)s.add(a[i]>>4);return s.size});k.check(t+': il meme è disegnato',px>3,String(px));
 // reel
 await k.eval(()=>document.querySelectorAll('.igTab button')[1].click());await p.waitForTimeout(400);
 const r1=await k.eval(()=>{const c=document.querySelector('.igRl canvas'),b=c.getBoundingClientRect(),g=c.getContext('2d'),a=g.getImageData(0,0,360,640).data;let s=new Set();for(let i=0;i<a.length;i+=4*400)s.add(a[i]>>4);return{w:b.width,h:b.height,col:s.size,ft:document.querySelector('.igFt small').textContent}});
 k.check(t+': reel disegnato e in 9:16',r1.col>3&&Math.abs(r1.w/r1.h-.5625)<.02,JSON.stringify(r1));
 u=await ui();k.check(t+': reel pulsanti 44px',!u.small.length&&!u.hx,JSON.stringify(u));await k.shot('ig_'+t+'_reel.png');
 const r2=await k.eval(()=>{document.querySelectorAll('.igSide button')[2].click();return new Promise(r=>setTimeout(()=>r(document.querySelector('.igFt small').textContent),50))});
 k.check(t+': il reel cambia (▲ torna all’ultimo)',r2!==r1.ft,r1.ft+' -> '+r2);
 await k.eval(()=>document.querySelectorAll('.igSide button')[1].click());await p.waitForTimeout(100);
 k.check(t+': commenti si aprono e si chiudono',await k.eval(()=>{const a=!!document.querySelector('.igSheet');document.querySelector('.igX').click();return a&&!document.querySelector('.igSheet')}));
 // profilo
 await k.eval(()=>document.querySelectorAll('.igTab button')[2].click());await p.waitForTimeout(100);
 await k.eval(()=>document.querySelector('.igRow').click());await p.waitForTimeout(300);
 d=await k.eval(()=>({gr:document.querySelectorAll('.igTh').length,seg:document.querySelector('.igC>.phB')?.textContent}));
 k.check(t+': profilo con griglia e Segui',/^Segui/.test(d.seg)&&d.gr>=1,JSON.stringify(d));
 u=await ui();k.check(t+': profilo pulsanti 44px',!u.small.length&&!u.hx,JSON.stringify(u));await k.shot('ig_'+t+'_prof.png');
 const s0=d.seg;await k.eval(()=>document.querySelector('.igC>.phB').click());
 k.check(t+': Segui cambia stato',await k.eval(s0=>document.querySelector('.igC>.phB').textContent!==s0,s0));
 // indietro di sistema: profilo -> app -> telefono
 await k.eval(()=>{ND.G.paused=0;ND.phoneClose&&ND.phoneClose()});
}
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));
await k.close()})();

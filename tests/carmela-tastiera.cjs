/* Prova della tastiera sul telefono di gioco (Carmela): visualViewport finto che si riduce come con la tastiera di iOS.
 * Controlla intestazione visibile, campo appoggiato al bordo basso dell'area visibile (<8 px), ultimo messaggio visibile,
 * ritorno allo stato normale, font >=16px. In 390x844 e 844x390. uso: node tests/carmela-tastiera.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844,init:()=>{const v=new EventTarget();Object.assign(v,{width:innerWidth,height:innerHeight,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{value:v,configurable:true});
 window.__kb=(h,top)=>{v.width=innerWidth;v.height=h;v.offsetTop=top||0;v.dispatchEvent(new Event('resize'));v.dispatchEvent(new Event('scroll'))}}});const p=k.page;
await k.start('story');await k.sim(1);const dir=process.env.ND_SHOTS||'';
for(const[w,h,t,kh]of[[390,844,'v',336],[844,390,'o',170]]){await p.setViewportSize({width:w,height:h});
 await k.eval(()=>{ND.G.paused=0;ND.phoneOpen('wa')});await p.waitForTimeout(250);await k.eval(()=>document.querySelector('.waRow').click());await p.waitForTimeout(200);
 for(let i=0;i<4;i++){await k.eval(()=>ND.waReply?0:0);await p.fill('.waIn input','Ciao '+i);await p.click('.waSend');await p.waitForTimeout(100)}
 const m0=await k.eval(()=>{const r=document.querySelector('.ph').getBoundingClientRect(),i=document.querySelector('.waIn').getBoundingClientRect();return{t:r.top,b:r.bottom,ib:i.bottom}});
 await k.shot('carmela-tastiera-'+t+'-prima.png',dir||undefined);
 const top=t==='v'?60:0; // iOS scorre il documento: offsetTop >0
 await k.eval(([h,tp])=>__kb(h,tp),[h-kh,top]);await p.waitForTimeout(300);
 const a=await k.eval(([h,tp])=>{const vv=visualViewport,top=vv.offsetTop,bot=top+vv.height,q=s=>document.querySelector(s).getBoundingClientRect(),hd=q('.waHd2'),i=q('.waIn'),b=q('.waB'),ms=document.querySelectorAll('.waM'),l=ms[ms.length-1].getBoundingClientRect(),inp=document.querySelector('.waIn input'),ph=q('.ph');
  return{top,bot,hdTop:hd.top,hdBot:hd.bottom,inBot:i.bottom,gap:bot-i.bottom,lastTop:l.top,lastBot:l.bottom,bT:b.top,bB:b.bottom,fs:parseFloat(getComputedStyle(inp).fontSize),phT:ph.top,phB:ph.bottom,sy:scrollY,hx:document.querySelector('#phS').scrollWidth>document.querySelector('#phS').clientWidth+1,bt:[...document.querySelectorAll('.waAct button')].map(x=>Math.round(x.getBoundingClientRect().height))}},[h,top]);
 const J=JSON.stringify(a);
 k.check(t+': intestazione dentro l\'area visibile',a.hdTop>=a.top-0.5&&a.hdBot<=a.bot,J);
 k.check(t+': campo appoggiato al bordo (<8px di vuoto)',a.gap>=-0.5&&a.gap<8,J);
 k.check(t+': ultimo messaggio visibile',a.lastBot<=a.bB+1&&a.lastTop>=a.bT-1&&a.lastBot<=a.bot,J);
 k.check(t+': font del campo >=16px e niente scorrimento orizzontale',a.fs>=16&&!a.hx,J);
 // arriva una risposta: resta in fondo
 await p.fill('.waIn input','Stasera Maj Nott?');await p.keyboard.press('Enter');await p.waitForTimeout(2800);
 const r=await k.eval(()=>{const b=document.querySelector('.waB'),ms=document.querySelectorAll('.waM'),l=ms[ms.length-1].getBoundingClientRect(),bb=b.getBoundingClientRect();return{sc:b.scrollTop+b.clientHeight>=b.scrollHeight-2,vis:l.bottom<=bb.bottom+1&&l.top>=bb.top-1}});
 k.check(t+': dopo la risposta scorre in fondo',r.sc&&r.vis,JSON.stringify(r));
 await k.shot('carmela-tastiera-'+t+'-dopo.png',dir||undefined);
 await k.eval(()=>__kb(innerHeight,0));await p.waitForTimeout(300);
 const c=await k.eval(()=>{const r=document.querySelector('.ph').getBoundingClientRect(),i=document.querySelector('.waIn').getBoundingClientRect(),ph=document.getElementById('phone');return{t:r.top,b:r.bottom,ib:i.bottom,kb:ph.classList.contains('kb'),st:ph.getAttribute('style')||''}});
 k.check(t+': chiusa la tastiera torna com\'era',!c.kb&&Math.abs(c.t-m0.t)<2&&Math.abs(c.b-m0.b)<2&&Math.abs(c.ib-m0.ib)<2&&!/height|top|left/.test(c.st.replace(/--vvh[^;]*;?/,'')),JSON.stringify([c,m0]));
 await k.eval(()=>ND.phoneClose());
}
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));
await k.close()})();

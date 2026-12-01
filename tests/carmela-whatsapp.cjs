/* Prova dell'app WhatsApp del telefono (Carmela): lista chat, chat, tastiera, risposta con "sta scrivendo", pulsanti di waActs,
 * in 390x844 e 844x390. Usa i dati di Ciro se ci sono, altrimenti il WhatsApp finto. uso: node tests/carmela-whatsapp.cjs [src|index] */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844});const p=k.page;
await k.start('story');await k.sim(1);
const ui=()=>k.eval(()=>{const r=[],o=document.getElementById('phS');for(const b of o.querySelectorAll('button')){const q=b.getBoundingClientRect();if(!q.width)continue;const sc=b.closest('.waC,.waB');if(sc){const c=sc.getBoundingClientRect();if(q.bottom<c.top||q.top>c.bottom)continue}if(q.height<43.5||q.width<43.5)r.push((b.className||b.textContent).slice(0,16)+' '+Math.round(q.width)+'x'+Math.round(q.height))}
 const i=o.querySelector('input');return{small:r.slice(0,5),hx:o.scrollWidth>o.clientWidth+1||[...o.querySelectorAll('.waC,.waB')].some(c=>c.scrollWidth>c.clientWidth+1),fs:i?parseFloat(getComputedStyle(i).fontSize):null,ih:i?Math.round(i.getBoundingClientRect().height):null}});
for(const[w,h,t]of[[390,844,'v'],[844,390,'o']]){await p.setViewportSize({width:w,height:h});
 await k.eval(()=>{ND.G.paused=0;ND.phoneOpen('wa')});await p.waitForTimeout(250);
 const L=await k.eval(()=>({n:document.querySelectorAll('.waRow').length,t:document.querySelector('.waRow')?.textContent.slice(0,40)}));
 k.check(t+': lista chat con righe',L.n>=1,JSON.stringify(L));let u=await ui();k.check(t+': lista senza pulsanti piccoli né scorrimento orizzontale',!u.small.length&&!u.hx,JSON.stringify(u));await k.shot('wa_'+t+'_lista.png');
 await k.eval(()=>document.querySelector('.waRow').click());await p.waitForTimeout(200);
 u=await ui();k.check(t+': campo di testo con carattere >=16px e alto >=44px',u.fs>=16&&u.ih>=44,JSON.stringify(u));k.check(t+': chat senza pulsanti piccoli né scorrimento orizzontale',!u.small.length&&!u.hx,JSON.stringify(u));
 const n0=await k.eval(()=>document.querySelectorAll('.waM').length);
 await p.click('.waIn input');await p.keyboard.type('Ciao, e se vedimm’ ’o parco m?');
 const v=await k.eval(()=>({val:document.querySelector('.waIn input').value,open:document.getElementById('phone').classList.contains('on'),paused:ND.G.paused}));
 k.check(t+': scrivere (anche M, W, A, S, D) non muove il gioco',v.val.endsWith('parco m?')&&v.open,JSON.stringify(v));
 await p.click('.waSend');await p.waitForTimeout(150);
 const s=await k.eval(()=>({n:document.querySelectorAll('.waM:not(.wty)').length,me:document.querySelectorAll('.waM.me').length,ty:!!document.querySelector('.wty'),sub:document.querySelector('.waHd2 small').textContent,val:document.querySelector('.waIn input').value,foc:document.activeElement.tagName}));
 k.check(t+': il messaggio parte, la casella si svuota e compare "sta scrivendo"',s.n===n0+1&&s.val===''&&s.ty&&/scrivendo/.test(s.sub),JSON.stringify(s));await k.shot('wa_'+t+'_chat.png');
 await p.waitForTimeout(2600);
 const r=await k.eval(()=>({n:document.querySelectorAll('.waM:not(.wty)').length,ty:!!document.querySelector('.wty'),rd:document.querySelectorAll('.waM.me u.rd').length,sc:document.querySelector('.waB').scrollTop+document.querySelector('.waB').clientHeight>=document.querySelector('.waB').scrollHeight-2}));
 k.check(t+': arriva la risposta, spunte azzurre, scorre in fondo',r.n===n0+2&&!r.ty&&r.rd>=1&&r.sc,JSON.stringify(r));
 // invio con Invio da tastiera, testo lungo e HTML: niente codice, tagliato a 200
 await p.fill('.waIn input','<b>x</b>'+'a'.repeat(300));await p.keyboard.press('Enter');
 const q=await k.eval(()=>{const m=[...document.querySelectorAll('.waM.me span')].pop();return{len:m.textContent.length,html:!!m.querySelector('b')}});
 k.check(t+': testo lungo tagliato a 200 e senza HTML',q.len===200&&!q.html,JSON.stringify(q));
 await p.waitForTimeout(2500);
 // indietro: torna alla lista, il badge sull'app e il pallino sul telefono si aggiornano
 await k.eval(()=>document.querySelector('.waHd2 button').click());
 k.check(t+': indietro riporta alla lista',await k.eval(()=>!!document.querySelector('.waRow')&&!document.querySelector('.waIn')));
 await k.eval(()=>ND.phoneClose());
}
// pulsanti di waActs con un'api di prova
await p.setViewportSize({width:390,height:844});
const ac=await k.eval(()=>{let hit=0;const ms=[{f:0,t:'Salve',h:10}];ND.waUse({list:()=>[{id:'x',n:'Prova',av:'🧪',sub:'s',last:'Salve',ts:10,unread:2}],msgs:()=>ms,reply:(i,t)=>{ms.push({f:1,t,h:11});return 'ok'},acts:()=>[{t:'🚚 Organizza',fn:()=>{hit++;ms.push({f:0,t:'fatto',h:12})}}],read:()=>0,unread:()=>2,typing:null});
 ND.G.paused=0;ND.phoneOpen('wa');const bad=document.querySelector('.waRow em')?.textContent;document.querySelector('.waRow').click();const b=document.querySelector('.waAct button');b&&b.click();const r={bad,hit,btn:!!b,n:document.querySelectorAll('.waM').length,lab:b&&b.textContent};ND.waUse(null);ND.phoneClose();return r});
k.check('waActs: il pulsante compare, funziona e la chat si ridisegna; badge non letti',ac.btn&&ac.hit===1&&ac.n===2&&ac.bad==='2',JSON.stringify(ac));
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));
await k.close()})();

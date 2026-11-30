/* Ciro, 30/11: prove dei bug di Giuann e Marettiell (regola C8).
 * Michele non parla in pausa; salvataggio con memoria piena (avviso, e salvataggio senza riserva se basta);
 * pausa quando il gioco va in background; tasto indietro (chiude finestre, mette e toglie la pausa); una sola grafia di "Abbasc’ a sces" e "nu juorno".
 * Uso: node tests/ciro-bug.cjs [index]   (ND_FILE=percorso per provare una copia) */
'use strict';
const kit=require('./kit.cjs'),fs=require('fs'),path=require('path');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,log:true});
 await k.start('story');await k.sim(3);
 // --- scritte (sul file provato) ---
 const file=arg==='index'?path.join(kit.ROOT,'index.html'):arg==='src'?path.join(kit.ROOT,'src/napoli-drive.html'):path.resolve(arg);
 const src=fs.readFileSync(file,'utf8');
 k.check('una sola grafia: niente "Abbasc’ a Sces"',!src.includes('Abbasc’ a Sces'));
 k.check('"nu juorno" senza apostrofo',!src.includes('’nu juorno'));
 // --- Michele in pausa ---
 const m0=await k.eval(()=>{const G=ND.G;G.inv.Amnesia=8;const v=ND.addVeh('panda',ND.P.ch.x+2,ND.P.ch.z,0,'free');ND.enterVeh(v);ND.micCapture();ND.micSmoke();const b=document.getElementById('bubble').textContent;ND.phoneOpen();return{b,st:ND.MIC.st,paused:G.paused}});
 k.check('bombolone acceso con Michele a bordo',m0.st==='captured'&&/^Tu/.test(m0.b),JSON.stringify(m0));
 await k.page.waitForTimeout(2600);
 const m1=await k.eval(()=>({b:document.getElementById('bubble').textContent,n:ND.MIC.c.name||'Michele'}));
 k.check('in pausa Michele non parla e non escono consigli (dopo 2,6 s veri)',m1.b===m0.b,m1.b.slice(0,60));
 await k.eval(()=>ND.phoneClose());await k.sim(2.2);
 const m2=await k.eval(()=>document.getElementById('bubble').textContent);
 k.check('tolta la pausa Michele parla',/^(Michele Orabona|L’uomo più a lota):/.test(m2),m2.slice(0,60));
 // --- salvataggio con memoria piena ---
 const s=await k.eval(()=>{const S=Storage.prototype,orig=S.setItem,r={};
  S.setItem=function(){const e=new Error('quota');e.name='QuotaExceededError';throw e};r.full=ND.save(1);r.news=document.getElementById('news').textContent;r.newsOn=getComputedStyle(document.getElementById('news')).opacity;
  S.setItem=function(k2,v){if(k2==='napoliDrive2b'){const e=new Error('quota');e.name='QuotaExceededError';throw e}return orig.call(this,k2,v)};ND.G.money=1234.5;r.half=ND.save(1);r.main=JSON.parse(localStorage.getItem('napoliDrive2')).money;
  S.setItem=orig;r.ok=ND.save(1);return r});
 k.check('memoria piena: salvataggio fallito restituisce 0',s.full===0,JSON.stringify(s));
 k.check('memoria piena: compare l’avviso',/Salvataggio non riuscito/.test(s.news)&&/memoria/i.test(s.news));
 k.check('riserva impossibile: la principale si salva lo stesso (2)',s.half===2&&s.main===1234.5);
 k.check('memoria libera: salvataggio normale (1)',s.ok===1);
 // --- pausa quando il gioco va in background ---
 await k.eval(()=>{ND.exitVeh(true)});await k.sim(.5);
 const p=await k.eval(()=>{const r={};r.before=ND.G.paused;Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));r.hidden=ND.G.paused;
  delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));r.back=ND.G.paused;r.menu=document.getElementById('pause').classList.contains('on');document.getElementById('pResume').click();r.resume=ND.G.paused;return r});
 k.check('in background il gioco va in pausa',p.before===0&&p.hidden===1,JSON.stringify(p));
 k.check('al ritorno resta in pausa con il menu',p.back===1&&p.menu);
 k.check('Riprendi toglie la pausa',p.resume===0);
 // --- tasto indietro ---
 const on=id=>k.eval(id=>document.getElementById(id).classList.contains('on'),id);
 await k.eval(()=>history.back());await k.page.waitForTimeout(400);
 k.check('indietro: pausa',await on('pause')&&await k.eval(()=>ND.G.paused)===1);
 await k.eval(()=>history.back());await k.page.waitForTimeout(400);
 k.check('indietro di nuovo: si riprende',!(await on('pause'))&&await k.eval(()=>ND.G.paused)===0);
 await k.eval(()=>{ND.phoneOpen();document.querySelector('#phS .app').click()});
 await k.eval(()=>history.back());await k.page.waitForTimeout(400);
 k.check('indietro nel telefono: torna alla schermata principale',await on('phone')&&await k.eval(()=>!document.querySelector('.phHead')));
 await k.eval(()=>history.back());await k.page.waitForTimeout(400);
 k.check('indietro: chiude il telefono e toglie la pausa',!(await on('phone'))&&await k.eval(()=>ND.G.paused)===0);
 await k.eval(()=>ND.bigMapOpen());await k.eval(()=>history.back());await k.page.waitForTimeout(400);
 k.check('indietro: chiude la mappa grande',!(await on('bigmap'))&&await k.eval(()=>ND.G.paused)===0);
 await k.sim(1);
 await k.close()})();

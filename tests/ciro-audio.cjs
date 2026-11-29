/* Audio di Ciro: (1) dopo un'uscita dall'app (contesto audio sospeso + visibilitychange/pageshow) l'audio riparte;
 * (2) id delle frasi registrate; (3) testo delle voci pulito (niente sillabe in maiuscolo, sigle per esteso).
 * Uso: node tests/ciro-audio.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:0,audio:1,log:false});
 await k.start('story');await k.page.mouse.click(400,200);
 const st=async()=>k.eval(()=>ND.AU.ctx&&ND.AU.ctx.state);
 await k.page.waitForFunction(()=>ND.AU.ctx&&ND.AU.ctx.state==='running',null,{timeout:5000}).catch(()=>{});
 const s0=await st();await k.eval(()=>ND.AU.ctx.suspend());const s1=await st();
 await k.eval(()=>{document.dispatchEvent(new Event('visibilitychange'))});await k.page.waitForTimeout(400);const s2=await st();
 k.check('il contesto audio parte',s0==='running',s0);k.check('sospeso dopo suspend()',s1==='suspended',s1);
 k.check('dopo il rientro (visibilitychange) l\'audio riparte',s2==='running',s2);
 await k.eval(()=>ND.AU.ctx.suspend());await k.eval(()=>dispatchEvent(new Event('pageshow')));await k.page.waitForTimeout(400);k.check('riparte anche con pageshow',(await st())==='running');
 const id=await k.eval(()=>ND.vrecId('Uè, bell’ ’e mamma! Comme staje?'));k.check('id delle frasi registrate',/^v[0-9a-z]+$/.test(id),id);
 {const md=require('fs').readFileSync(require('path').join(__dirname,'../rapporti/battute-da-registrare.md'),'utf8').split('\n').filter(l=>/^- `v/.test(l)).slice(0,40).map(l=>{const m=l.match(/^- `(v[0-9a-z]+)` — (.*)$/);return[m[1],m[2]]});
  const bad=await k.eval(L=>L.filter(([id,t])=>ND.vrecId(t)!==id).length,md);k.check('elenco delle battute da registrare allineato con il gioco',md.length>20&&bad===0,md.length+' controllate, '+bad+' diverse')}
 const c=await k.eval(()=>[ND.voxClean('SO’ ’O CCHIÙ A LOTA ’E NAPULE E MO’ V’’O DIMOSTRO!'),ND.voxClean('Fra’, ’ncopp’ ’o motorino — CR7 x2, 100 pz')]);
 k.check('voci: niente sillabe in maiuscolo né apostrofi',!/[A-Z]{3}|'/.test(c[0]),c[0]);k.check('voci: sigle e numeri per esteso',/incopp/.test(c[1])&&/Cristiano Ronaldo per 2, 100 pezzi/.test(c[1]),c[1]);
 const ok=await k.close();console.log(ok?'AUDIO OK':'AUDIO FALLITO')})().catch(e=>{console.error('AUDIO FALLITO:',e);process.exit(1)});

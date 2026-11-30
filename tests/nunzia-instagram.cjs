/* Prova dei contenuti Instagram (Nunzia, 30/11). Contratto: docs/interfaccia/telefono-app.md (Carmela).
 * Uso: node tests/nunzia-instagram.cjs [index]   (foto in ND_SHOTS se c'è)
 * Controlla: profili IGU, post IGM, reel IGR (campi del contratto, almeno 10 + 10), disegno di tutti senza errori,
 * immagini non vuote e tutte diverse, reel che si muovono e ripartono uguali dopo "dur", cache dei reel limitata,
 * foto profilo, tempo per fotogramma dei reel con il processore rallentato 4 volte (misura, vedi registro).
 * NB: getImageData qui serve solo alla prova (forza il disegno e legge i pixel); il gioco non lo usa. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':(process.env.ND_FILE||'src'),w:1024,h:768});
 await k.start('story');
 const d=await k.eval(()=>{const{IGU,IGM,IGR}=ND,ok=v=>typeof v==='number'&&isFinite(v)&&v>=0,id=/^[a-z0-9._]+$/;
  const r={nu:Object.keys(IGU||{}).length,nm:(IGM||[]).length,nr:(IGR||[]).length,bad:[]};
  for(const u in IGU){const p=IGU[u];if(!id.test(u)||!p.n||typeof p.bio!=='string'||!ok(p.fol)||!ok(p.seg)||(p.av&&typeof p.av!=='function'))r.bad.push('profilo '+u)}
  const ids=new Set();for(const L of[IGM,IGR])for(const it of L){if(ids.has(it.id))r.bad.push('id doppio '+it.id);ids.add(it.id);
   if(!IGU[it.u])r.bad.push(it.id+': autore senza profilo');if(!it.cap||/undefined|NaN/.test(it.cap))r.bad.push(it.id+': didascalia');if(!ok(it.lk)||!ok(it.cm)||!ok(it.h))r.bad.push(it.id+': numeri');if(typeof it.draw!=='function')r.bad.push(it.id+': draw');
   for(const c of it.com||[])if(!IGU[c[0]]||!c[1])r.bad.push(it.id+': commento di '+c[0])}
  for(const it of IGR){if(!it.au)r.bad.push(it.id+': audio');if(!(it.dur>=3&&it.dur<=8))r.bad.push(it.id+': durata '+it.dur)}
  return r});
 k.check('profili, almeno 10 post e 10 reel',d.nm>=10&&d.nr>=10&&d.nu>=10,'profili '+d.nu+', post '+d.nm+', reel '+d.nr);
 k.check('campi del contratto di Carmela',!d.bad.length,d.bad.slice(0,5).join('; ')||'tutti a posto');
 // disegno di tutti i post (540) e di due fotogrammi per reel (360x640): pixel letti solo qui per la prova
 const p=await k.eval(()=>{const{IGM,IGR,IGU}=ND,smp=(c,w,h)=>{const a=c.getImageData(0,0,w,h).data,v=[];for(let i=0;i<a.length;i+=4*97)v.push((a[i]*.3+a[i+1]*.59+a[i+2]*.11)|0);return v},
   sd=v=>{const m=v.reduce((a,b)=>a+b,0)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/v.length)},df=(a,b)=>a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0)/a.length,
   mk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e.getContext('2d')},r={flat:[],same:0,still:[],loop:[],av:0,avBad:[]},H=[];
  for(const it of IGM){const c=mk(540,540);it.draw(c,540);const v=smp(c,540,540);if(sd(v)<12)r.flat.push(it.id);H.push(v)}
  for(const it of IGR){const c=mk(360,640);it.draw(c,360,640,.5);const a=smp(c,360,640);it.draw(c,360,640,it.dur*.6);const b=smp(c,360,640);it.draw(c,360,640,.5+it.dur);const e=smp(c,360,640);
   if(sd(a)<12)r.flat.push(it.id);if(df(a,b)<2)r.still.push(it.id);if(df(a,e)>.5)r.loop.push(it.id);H.push(a)}
  for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++)if(df(H[i],H[j])<3)r.same++;
  for(const u in IGU)if(IGU[u].av){const c=mk(96,96);IGU[u].av(c,96);r.av++;if(sd(smp(c,96,96))<5)r.avBad.push(u)}
  r.cache=ND.igFree();return r});
 k.check('immagini non vuote (contrasto)',!p.flat.length,p.flat.join(', ')||'20 su 20');
 k.check('nessuna immagine uguale a un\'altra',p.same===0,p.same+' coppie uguali');
 k.check('i reel si muovono',!p.still.length,p.still.join(', ')||'10 su 10');
 k.check('i reel ripartono uguali dopo la durata',!p.loop.length,p.loop.join(', ')||'10 su 10');
 k.check('foto profilo disegnate',p.av>=10&&!p.avBad.length,p.av+' foto'+(p.avBad.length?', vuote: '+p.avBad.join(', '):''));
 k.check('cache dei reel limitata (al massimo 2 sfondi)',p.cache<=2,p.cache+' in cache');
 // tempi: processore rallentato 4 volte (telefono medio, stima). Fotogramma = draw + lettura di 1 pixel (forza il disegno).
 const cdp=await k.page.context().newCDPSession(k.page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const t=await k.eval(()=>{const{IGR,IGM}=ND,mk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e.getContext('2d')},med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]},r={reel:{},post:{},prep:{}};
  for(const it of IGR){const c=mk(360,640);let t0=performance.now();it.prep(360,640);c.getImageData(0,0,1,1);r.prep[it.id]=+(performance.now()-t0).toFixed(1);const L=[];
   for(let f=0;f<40;f++){t0=performance.now();it.draw(c,360,640,f/30);c.getImageData(0,0,1,1);L.push(performance.now()-t0)}r.reel[it.id]=[+med(L.slice(5)).toFixed(2),+Math.max(...L.slice(5)).toFixed(2)]}
  for(const it of IGM){const c=mk(540,540),t0=performance.now();it.draw(c,540);c.getImageData(0,0,1,1);r.post[it.id]=+(performance.now()-t0).toFixed(1)}ND.igFree();return r});
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 const meds=Object.values(t.reel).map(v=>v[0]),worst=Math.max(...meds);
 k.log('reel, ms per fotogramma con CPU x4 (mediana, massimo): '+JSON.stringify(t.reel));
 k.log('reel, preparazione dello sfondo (ms, CPU x4): '+JSON.stringify(t.prep));
 k.log('post, ms per disegno a 540 (CPU x4): '+JSON.stringify(t.post));
 k.check('tempi misurati per tutti i reel',meds.length===10&&meds.every(v=>v>0),'mediana peggiore '+worst.toFixed(1)+' ms (browser senza scheda grafica, CPU x4)');
 // foto: 4 post e 4 reel sopra il gioco
 if(process.env.ND_SHOTS){await k.eval(()=>{const b=document.createElement('div');b.id='igProva';b.style.cssText='position:fixed;inset:0;z-index:99999;background:#111;display:flex;flex-wrap:wrap;gap:4px;padding:4px;align-content:flex-start';
   const add=(w,h,f)=>{const e=document.createElement('canvas');e.width=w;e.height=h;b.appendChild(e);f(e.getContext('2d'))};
   ND.IGM.slice(0,4).forEach(it=>add(250,250,g=>it.draw(g,250)));ND.IGR.slice(0,5).forEach(it=>add(200,356,g=>it.draw(g,200,356,it.dur*.6)));document.body.appendChild(b)});
  await k.shot('nunzia-instagram-'+(process.argv[2]==='index'?'index':'src')+'.png');await k.eval(()=>document.getElementById('igProva').remove())}
 await k.close();
})();

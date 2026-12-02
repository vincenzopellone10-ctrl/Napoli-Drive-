/* Prova dei 12 profili, 50 meme e 35 reel nuovi di Instagram (Nunzia) e della loro uscita graduale.
 * Uso: node tests/nunzia-instagram-nuovi.cjs [index]   (foto in ND_SHOTS se c'è)
 * Controlla: nessuno uscito all'avvio, 50+35 validi e tutti diversi, uscita a poco a poco durante la partita, salvataggio, memoria limitata. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':(process.env.ND_FILE||'src'),w:1024,h:768});
 await k.start('story');
 const a=await k.eval(()=>({m:ND.IGM.filter(i=>/^mx/.test(i.id)).length,r:ND.IGR.filter(i=>/^rx/.test(i.id)).length,nm:ND.IGM.length,nr:ND.IGR.length,x:ND.IGX.length,xm:ND.IGX.filter(i=>i.k==='post').length,xr:ND.IGX.filter(i=>i.k==='reel').length}));
 k.check('all\'avvio i primi 20 e nessun nuovo',a.m===0&&a.r===0&&a.nm+a.nr>=20,JSON.stringify(a));
 k.check('database: 50 meme e 35 reel',a.xm===50&&a.xr===35,a.xm+' meme, '+a.xr+' reel');
 const v=await k.eval(()=>{const smp=(c,w,h)=>{const a=c.getImageData(0,0,w,h).data,v=[];for(let i=0;i<a.length;i+=4*89)v.push((a[i]*.3+a[i+1]*.59+a[i+2]*.11)|0);return v},sd=v=>{const m=v.reduce((a,b)=>a+b,0)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/v.length)},df=(a,b)=>a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0)/a.length,
  mk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e.getContext('2d')},r={flat:[],still:[],loop:[],same:0,bad:[],caps:0,err:[]},H=[],cp=new Set(),ids=new Set();
  // sblocca tutti per provarli con le funzioni vere (poi igLoad riporta allo stato iniziale)
  for(const it of ND.IGX){try{ND.igLoad([]);}catch(e){}break}
  const all=ND.IGX.map(i=>i.id);ND.igLoad(all);
  const L=[...ND.IGM.filter(i=>/^mx/.test(i.id)),...ND.IGR.filter(i=>/^rx/.test(i.id))];
  for(const it of L){if(ids.has(it.id))r.bad.push('id doppio '+it.id);ids.add(it.id);cp.add(it.cap);if(!ND.IGU[it.u])r.bad.push(it.id+': autore');if(!it.cap||/undefined|NaN/.test(it.cap))r.bad.push(it.id+': testo');for(const c of it.com)if(!ND.IGU[c[0]]||!c[1])r.bad.push(it.id+': commento '+c[0]);
   try{if(it.dur){const c=mk(360,640);it.draw(c,360,640,.5);const A=smp(c,360,640);it.draw(c,360,640,it.dur*.6);const B=smp(c,360,640);it.draw(c,360,640,.5+it.dur);const E=smp(c,360,640);if(sd(A)<12)r.flat.push(it.id);if(df(A,B)<2)r.still.push(it.id);if(df(A,E)>.5)r.loop.push(it.id);H.push(A)}
   else{const c=mk(540,540);it.draw(c,540);const A=smp(c,540,540);if(sd(A)<12)r.flat.push(it.id);H.push(A)}}catch(e){r.err.push(it.id+': '+e.message)}}
  for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++)if(df(H[i],H[j])<3)r.same++;
  r.caps=cp.size;r.n=L.length;r.cache=ND.igFree();let av=0,avBad=[];for(const u of['nonna.assunta','gigi.o.pizzaiuolo','curva.b.napoli','peppino.o.vigile','mariarosaria.vomero','prof.decapua','gommista.toto','zi.vicienzo.pesca','rider.rapido.na','gaetano.o.tecnico','pastiera.mania','pulcinella.2punto0']){const p=ND.IGU[u];if(!p||!p.av){avBad.push(u);continue}const c=mk(96,96);p.av(c,96);av++;if(sd(smp(c,96,96))<5)avBad.push(u)}
  r.av=av;r.avBad=avBad;ND.igLoad([]);return r});
 k.check('85 contenuti validi (autori, commenti, testi)',v.n===85&&!v.bad.length&&!v.err.length,v.n+' '+v.bad.slice(0,4).join('; ')+v.err.slice(0,3).join('; '));
 k.check('tutte le immagini non vuote e diverse',!v.flat.length&&v.same===0,'vuote '+v.flat.join(',')+', coppie uguali '+v.same);
 k.check('didascalie tutte diverse',v.caps===85,v.caps+' su 85');
 k.check('reel in movimento e ciclici',!v.still.length&&!v.loop.length,'fermi '+v.still.join(',')+' non ciclici '+v.loop.join(','));
 k.check('12 foto profilo disegnate',v.av===12&&!v.avBad.length,v.av+' '+v.avBad.join(','));
 k.check('cache dei reel limitata (<=2)',v.cache<=2,v.cache+'');
 // uscita graduale
 await k.eval(()=>{ND.igLoad([]);ND.G.paused=0});
 const c0=await k.eval(()=>ND.IGM.length+ND.IGR.length);const hist=[];
 // passi grandi (2 s) dentro la vera simulazione: ND.sim(dt) arriva a igTick(dt) come nel gioco
 for(let i=0;i<8;i++){await k.eval(()=>{for(let j=0;j<75;j++){ND.G.paused=0;ND.sim(2)}});hist.push(await k.eval(()=>ND.IGM.length+ND.IGR.length))}
 k.check('escono a poco a poco (non tutti, non subito)',hist[0]-c0<=2&&hist[7]>c0&&hist[7]-c0<30&&hist.every((x,i)=>!i||x>=hist[i-1]),c0+' -> '+hist.join(','));
 const s=await k.eval(()=>{const o=ND.igSave(),n=ND.IGM.length+ND.IGR.length,j=JSON.stringify(ND.serialize()).includes('"ig":[');ND.igLoad([]);const z=ND.IGM.length+ND.IGR.length;ND.igLoad(o);return{o:o.length,n,z,again:ND.IGM.length+ND.IGR.length,j,mem:ND.igSave().length}});
 k.check('salvataggio: serialize include ig e il ricaricamento ripristina',s.j&&s.o>0&&s.z===s.n-s.o&&s.again===s.n,JSON.stringify(s));
 const d=await k.eval(()=>{ND.igLoad(ND.IGX.map(i=>i.id));ND.igLoad(ND.IGX.map(i=>i.id));const n=ND.igSave().length;ND.igLoad(['mx01','mx01','zz','mx02']);return{n,o:ND.igSave().length}});
 k.check('memoria limitata e dati sporchi ignorati',d.n===85&&d.o===2,JSON.stringify(d));
 if(process.env.ND_SHOTS){await k.eval(()=>{ND.igLoad(ND.IGX.map(i=>i.id));const b=document.createElement('div');b.id='igProva';b.style.cssText='position:fixed;inset:0;z-index:99999;background:#111;display:flex;flex-wrap:wrap;gap:4px;padding:4px;overflow:hidden';
   const add=(w,h,f)=>{const e=document.createElement('canvas');e.width=w;e.height=h;b.appendChild(e);f(e.getContext('2d'))};
   const P=ND.IGM.filter(i=>/^mx/.test(i.id)),R=ND.IGR.filter(i=>/^rx/.test(i.id));
   [0,7,13,19,25,31,37,44].forEach(j=>add(200,200,g=>P[j].draw(g,200)));[0,5,9,13,18,22,26,30].forEach(j=>add(130,231,g=>R[j].draw(g,130,231,R[j].dur*.45)));
   ['nonna.assunta','gigi.o.pizzaiuolo','mariarosaria.vomero','pulcinella.2punto0','pastiera.mania','zi.vicienzo.pesca'].forEach(u=>add(100,100,g=>ND.IGU[u].av(g,100)));document.body.appendChild(b)});
  await k.shot('nunzia-instagram-nuovi.png');await k.eval(()=>document.getElementById('igProva').remove())}
 k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));
 await k.close();
})();

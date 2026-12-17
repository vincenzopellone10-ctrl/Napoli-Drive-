/* Totonno 17/12: facciate con finestre profonde (Alta) e muri vissuti (Media e Alta), prototipo 1 del "mondo top di gamma".
 * Per ogni qualità (0,1,2), seme 4242, Toledo:
 *  - un solo programma 'facv' condiviso da facciate e botteghe (programmi totali sotto 44/49/56, cioè non più di prima);
 *  - nel programma di Alta c'è la parallasse (USE_NORMALMAP + fRv), in Bassa/Media no (Lambert); fQ segue la qualità;
 *  - foto ravvicinata della facciata a mezzogiorno e di notte: pixel neri (NaN) non più della copia senza facVar +0,5%, stats finite;
 *  - draw call della stessa inquadratura identiche con l'effetto spento (fSh/fQ non cambiano i disegni) e sotto le soglie di prestazioni.cjs.
 * Città identica: impronta (geometrie dei pezzi di città, alberi, nodi) uguale a quella di una copia del gioco SENZA facVar
 * (prova che il materiale non consuma la sequenza srnd). La copia sta in .claude/ e si cancella alla fine.
 * Uso: node tests/totonno-facciate.cjs   (ND_FILE=index o percorso per un altro file). SwiftShader: gli fps non contano. */
'use strict';
const kit=require('./kit.cjs'),fs=require('fs'),path=require('path');
const FILE=process.env.ND_FILE||'src',SRC=FILE==='index'?path.join(kit.ROOT,'index.html'):FILE==='src'?path.join(kit.ROOT,'src/napoli-drive.html'):path.resolve(FILE);
async function impronta(k){return k.eval(()=>{let h=2166136261>>>0;const add=v=>{h=Math.imul(h^(Math.round(v*100)|0),16777619)>>>0};
 for(const m of ND.MAT.chunks){const p=m.geometry.attributes.position.array;add(p.length);for(let i=0;i<p.length;i+=11)add(p[i])}
 for(const t of ND.TREES)add(t.x+t.z*3);for(const n of ND.NODES)add(n.x-n.z*7);return h.toString(16)+'/'+ND.MAT.chunks.length})}
async function misura(k,q){await k.start('story');await k.sim(1);await k.go('toledo');const imp=await impronta(k);
  const r=await k.eval(q=>{const G=ND.G,ren=ND.ren,T=ND.T,fm=ND.MAT.win[0],sm=ND.MAT.win[1];G.paused=true;
   const hour=h=>{G.gh=Math.floor(G.gh/24)*24+Math.floor(h);G.tod=h;ND.applyLight(h)};hour(12);
   // telecamera ferma davanti alla facciata, di sbieco verso l'alto (come tools/foto-mondo.cjs dettaglio)
   const c=ND.cam,ps=c.position.set.bind(c.position),la=c.lookAt.bind(c);let F=null;c.position.set=(x,y,z)=>F?ps(F.p[0],F.p[1],F.p[2]):ps(x,y,z);c.lookAt=(x,y,z)=>F?la(F.t[0],F.t[1],F.t[2]):la(x,y,z);
   const n=ND.nearNode(-2,-332);let b=null,bd=1e9;for(const id of n.nb){const m=ND.NODES.find(o=>o.id===id),d=Math.hypot(m.x-n.x,m.z-n.z);if(d<bd&&d>8){bd=d;b=m}}
   const a=Math.atan2(b.x-n.x,b.z-n.z)+.7,gy=ND.groundY(n.x,n.z);F={p:[n.x,gy+1.7,n.z],t:[n.x+Math.sin(a)*30,gy+12.7,n.z+Math.cos(a)*30]};
   for(const v of ND.VEH.slice())if(v!==ND.P.veh&&Math.hypot(v.x-n.x,v.z-n.z)<90)ND.delVeh(v);
   for(let i=0;i<13;i++)ND.drawFrame(1/60);
   const progs=ren.info.programs.filter(p=>/facv/.test(p.cacheKey)),gl=ren.getContext();
   const src=progs.map(p=>gl.getShaderSource(gl.getAttachedShaders(p.program).find(s=>gl.getShaderParameter(s,gl.SHADER_TYPE)===gl.FRAGMENT_SHADER))||'');
   const W=ren.domElement.width,H=ren.domElement.height,px=new Uint8Array(W*H*4);
   const shot=()=>{const s=ND.drawFrame(1/60);const g=ren.getContext();g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,px);let blk=0,n=0;
    for(let y=Math.floor(H*.35);y<H*.95;y+=3)for(let x=Math.floor(W*.25);x<W*.65;x+=3){const i=(y*W+x)*4;n++;if(px[i]<3&&px[i+1]<3&&px[i+2]<3)blk++}return{s,blk:blk/n}};
   const day=shot();hour(22);for(let i=0;i<2;i++)ND.drawFrame(1/60);const night=shot();hour(12);
   // effetto spento (fQ=0, fSh=0): stesse draw call
   const cA=[];for(let i=0;i<4;i++)cA.push(ND.drawFrame(1/60).calls);
   const save=[];for(const m of[fm,sm]){const u=ren.properties.get(m).uniforms;if(u&&u.fSh){save.push([u,u.fSh.value]);u.fSh.value=0}}const fqv=(ren.properties.get(fm).uniforms||{}).fQ;const fq0=fqv?fqv.value:null;if(fqv)fqv.value=0;
   const cB=[];for(let i=0;i<4;i++)cB.push(ND.drawFrame(1/60).calls);for(const[u,v]of save)u.fSh.value=v;if(fqv)fqv.value=fq0;
   const prog=ren.info.programs.length;
   return{n:progs.length,keys:progs.map(p=>p.cacheKey.length),par:src.some(s=>/#define STANDARD/.test(s)&&/#define USE_NORMALMAP/.test(s)&&/dFdx\(-vViewPosition\)/.test(s)),fs:src.some(s=>/fSh/.test(s)),fQ:fq0,prog,
    day:{blk:day.blk,calls:day.s.calls,tris:day.s.tris},night:{blk:night.blk,calls:night.s.calls},cA:Math.max(...cA),cB:Math.max(...cB),fin:[day.s.calls,day.s.tris,night.s.calls,night.s.tris].every(Number.isFinite)}},q);
  r.imp=imp;return r}
(async()=>{const h=fs.readFileSync(SRC,'utf8'),hn=h.replace(/facVar\(fm\);facVar\(sm2,1\);/,'');if(hn===h){console.log('FAIL chiamata facVar non trovata');process.exitCode=1;return}
 const tmp=path.join(kit.ROOT,'.claude','tmp-totonno-facciate-senza.html');fs.mkdirSync(path.dirname(tmp),{recursive:true});fs.writeFileSync(tmp,hn);let fail=0;
 try{for(const q of[0,1,2]){
  // copia senza facVar (stessa qualità, stesso seme): città e pixel neri di riferimento
  const kb=await kit.open({q,seed:4242,file:tmp,log:false});const b=await misura(kb,q);await kb.close();
  const k=await kit.open({q,seed:4242,file:FILE});const r=await misura(k,q);
  k.check('città identica a quella senza facVar (q'+q+')',r.imp===b.imp,r.imp+' / '+b.imp);
  k.check('un solo programma facv per facciate e botteghe (q'+q+')',r.n===1,'facv '+r.n);
  k.check('fQ segue la qualità (q'+q+')',r.fQ===q,r.fQ);
  k.check('codice delle botteghe nel programma (q'+q+')',r.fs);
  k.check(q===2?'parallasse attiva su Alta':'niente parallasse su q'+q+' (Lambert)',q===2?r.par:!r.par);
  k.check('stesse draw call della copia senza facVar (q'+q+')',r.cA===b.cA,r.cA+' / '+b.cA);
  k.check('programmi non oltre quelli di prima (q'+q+')',r.prog<=[44,49,56][q],'programmi '+r.prog);
  k.check('niente nero in più (NaN) sulla facciata, giorno (q'+q+')',r.day.blk<=b.day.blk+.005,(r.day.blk*100).toFixed(2)+'% (senza: '+(b.day.blk*100).toFixed(2)+'%)');
  k.check('niente nero in più (NaN) sulla facciata, notte (q'+q+')',r.night.blk<=b.night.blk+.005,(r.night.blk*100).toFixed(2)+'% (senza: '+(b.night.blk*100).toFixed(2)+'%)');
  k.check('misure finite (q'+q+')',r.fin);
  k.check('stesse draw call con l\'effetto spento (q'+q+')',r.cA===r.cB,r.cA+' / '+r.cB);
  k.check('draw call sotto la soglia di prestazioni.cjs (q'+q+')',r.cA<=[195,265,375][q],'call '+r.cA+', tri '+r.day.tris);
  if(process.env.ND_SHOTS)await k.shot(path.join(process.env.ND_SHOTS,'totonno-facciate-q'+q+'.png'));
  if(!await k.close())fail++}}finally{fs.unlinkSync(tmp)}
 if(fail)process.exitCode=1})();

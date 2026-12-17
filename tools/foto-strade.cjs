/* Salvatore 17/12 (mandato "Strade, mappa, guida e Ciruzz", Fase A): foto delle strade e ricerca di superfici nere, ripetibili.
 * Stessa ora (12:00, sole), niente pioggia, qualita' Alta, seme fisso, telecamera libera, niente HUD (solo la tela del gioco).
 * Per ogni punto: una foto dall'alto (60 m, picchiata) e una a altezza auto (1,4 m, lungo la strada). Su ogni foto conta i pixel quasi neri
 * (canale piu' alto < 30/255: le ombre blu di Alta restano fuori) nella parte che sta sotto l'orizzonte e li proietta sul piano di terra: stampa dove stanno nel mondo (x,z).
 *
 * Uso:
 *   node tools/foto-strade.cjs foto [prefisso] [q]   -> rapporti/foto/<prefisso>-<punto>.png (a sinistra dall'alto, a destra a altezza auto; default "strade-prima", q 2 = Alta)
 *                                                       ND_SOLO=toledo,aversa limita i punti; il riepilogo dei pixel neri va in rapporti/misure/<prefisso>-neri.json
 *   node tools/foto-strade.cjs scan [q]              -> scansione dall'alto a mattonelle di tutta la rete (stampa i gruppi di pixel neri con x,z)
 *   node tools/foto-strade.cjs misure                -> istogramma larghezze e dimensioni della mappa (nessuna foto)
 * Variabili: ND_ORA (ora, default 12), ND_PIOGGIA (0-1, default 0), ND_FILE=index per provare il gioco compresso; ND_SEED per un altro seme; ND_OUT per cambiare la cartella delle foto.
 * NOTA: browser senza scheda grafica (SwiftShader): le foto sono fedeli, i tempi NO (regola C5).
 */
'use strict';
const kit=require('../tests/kit.cjs'),path=require('path'),fs=require('fs');
const MODE=process.argv[2]||'foto',ROOT=kit.ROOT,OUT=process.env.ND_OUT||path.join(ROOT,'rapporti/foto');
// punti fissi: [nome, x, z] = punto sul grafo (ND.nearNode); la telecamera guarda lungo il tratto di strada piu' vicino
const PTS=[
 ['toledo',-2,-332],['garibaldi',1018,-629],['plebiscito',-59,62],['quartieri',-128,-269],
 ['tangenziale',-1220,-1310],['aversa',-213,-2526],['campagna',-400,-2490],
 ['incrocio-fuori',-2004,208],['piazza-bagnoli',-3290,-100],['corso-umberto',560,-420],
 ['raccordo-qs-toledo',-21,-490],['raccordo-corso-porto',1010,-297]
];
async function setup(k){
 await k.start('story');await k.sim(1);await k.go({x:-59,z:62});
 await k.eval(([h,pi])=>{const G=ND.G;G.paused=true;ND.rain(0);G.gh=Math.floor(G.gh/24)*24+Math.floor(+h);G.tod=+h;ND.applyLight(+h);if(+pi)ND.rain(+pi);
  const c=ND.cam,ps=c.position.set.bind(c.position),la=c.lookAt.bind(c);let fov=c.fov;
  c.position.set=function(x,y,z){const f=window.__fc;return f?ps(f.p[0],f.p[1],f.p[2]):ps(x,y,z)};
  c.lookAt=function(x,y,z){const f=window.__fc;return f?la(f.t[0],f.t[1],f.t[2]):la(x,y,z)};
  Object.defineProperty(c,'fov',{get(){return window.__fc?window.__fc.fov:fov},set(v){fov=v},configurable:true});
  {const st=document.createElement('style');st.textContent='body *{visibility:hidden!important}#c{visibility:visible!important}';document.head.appendChild(st)}
  window.__peds=(x,z,r)=>{for(const c of ND.CH)if(c!==ND.P.ch&&!c.ride&&Math.hypot(c.x-x,c.z-z)<r){c.x+=900;c.z+=900}};
  window.__clear=(x,z,r)=>{for(const v of ND.VEH.slice())if(v!==ND.P.veh&&Math.hypot(v.x-x,v.z-z)<r)ND.delVeh(v)}},[process.env.ND_ORA||12,process.env.ND_PIOGGIA||0])}
// scatta con telecamera cam={p,t,fov}; ritorna {png, neri:{frac,n,tot,gruppi:[{x,z,n}]}}
async function shoot(k,cam,opt){opt=opt||{};
 await k.eval(f=>{window.__fc=f;ND.cam.fov=f.fov;ND.cam.updateProjectionMatrix();ND.cam.updateMatrixWorld(true)},cam);await k.render(3);
 const png=await k.page.locator('#c').screenshot();
 const r=await k.eval(async([b64,y0f])=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const W=img.width,H=img.height,g=document.createElement('canvas');g.width=W;g.height=H;const x=g.getContext('2d');x.drawImage(img,0,0);
  const d=x.getImageData(0,0,W,H).data,y0=Math.floor(H*y0f),c=ND.cam,hit={};let n=0,tot=0;const pts=[];
  for(let y=y0;y<H;y+=3)for(let xx=0;xx<W;xx+=3){tot++;const i=(y*W+xx)*4,l=Math.max(d[i],d[i+1],d[i+2]);if(l<30){n++;
   // proiezione del pixel sul piano y=0.15 (terra)
   const nx=(xx+.5)/W*2-1,ny=-((y+.5)/H*2-1),v=new ND.T.Vector3(nx,ny,.5).unproject(c),o=c.position,dx=v.x-o.x,dy=v.y-o.y,dz=v.z-o.z;if(dy<-1e-4){const t=(.15-o.y)/dy;if(t>0&&t<400){const X=o.x+dx*t,Z=o.z+dz*t;if(!ND.solidAt(X,Z))pts.push([X,Z])}}}}
  // gruppi su una griglia di 12 m
  for(const p of pts){const k=Math.round(p[0]/12)+','+Math.round(p[1]/12);const h=hit[k]||(hit[k]={x:0,z:0,n:0});h.x+=p[0];h.z+=p[1];h.n++}
  const gr=Object.values(hit).map(h=>({x:Math.round(h.x/h.n),z:Math.round(h.z/h.n),n:h.n})).sort((a,b)=>b.n-a.n).slice(0,6);
  return{frac:+(pts.length/tot).toFixed(4),n:pts.length,tot,gruppi:gr}},[png.toString('base64'),opt.y0||0]);
 await k.eval(()=>{window.__fc=null;ND.cam.updateProjectionMatrix()});return{png,neri:r}}

// direzione della strada vicino a (x,z): angolo del tratto del grafo piu' vicino
async function dirAt(k,x,z){return k.eval(([x,z])=>{const n=ND.nearNode(x,z);let best=null,bd=1e9;for(const id of n.nb){const m=ND.NODES.find(q=>q.id===id);const d=Math.hypot(m.x-n.x,m.z-n.z);if(d<bd&&d>8){bd=d;best=m}}
  const a=best?Math.atan2(best.x-n.x,best.z-n.z):0;return{x:n.x,z:n.z,a,w:n.w,src:n.src}},[x,z])}

async function foto(k,pre){fs.mkdirSync(OUT,{recursive:true});const res=[],solo=(process.env.ND_SOLO||'').split(',').filter(Boolean);
 for(const[nm,px,pz]of PTS){if(solo.length&&!solo.includes(nm))continue;const d=await dirAt(k,px,pz);await k.go({x:d.x,z:d.z});await k.eval(([x,z])=>{ND.G.paused=true;__clear(x,z,120);__peds(x,z,120)},[d.x,d.z]);
  const fx=Math.sin(d.a),fz=Math.cos(d.a),gy=await k.eval(([x,z])=>ND.groundY(x,z),[d.x,d.z]),png=[];
  const vis=[['alto',{p:[d.x-fx*38,gy+60,d.z-fz*38],t:[d.x+fx*20,gy,d.z+fz*20],fov:55},0],['auto',{p:[d.x-fx*8,gy+1.5,d.z-fz*8],t:[d.x+fx*60,gy+1.2,d.z+fz*60],fov:60},.5]];
  for(const[tag,cam,y0]of vis){const s=await shoot(k,cam,{y0});png.push(s.png);
   res.push({punto:nm,vista:tag,x:d.x,z:d.z,larg:+d.w.toFixed(1),neri:s.neri.frac,gruppi:s.neri.gruppi.slice(0,3)});k.log(nm+' '+tag+' neri '+(s.neri.frac*100).toFixed(2)+'%  '+JSON.stringify(s.neri.gruppi.slice(0,2)))}
  // una sola immagine per punto: dall'alto a sinistra, a altezza auto a destra
  const b64=await k.eval(async b=>{const im=[];for(const p of b){const i=new Image();i.src='data:image/png;base64,'+p;await i.decode();im.push(i)}const c=document.createElement('canvas');c.width=im[0].width+im[1].width+6;c.height=im[0].height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im[0],0,0);x.drawImage(im[1],im[0].width+6,0);return c.toDataURL('image/png').split(',')[1]},png.map(b=>b.toString('base64')));
  fs.writeFileSync(path.join(OUT,pre+'-'+nm+'.png'),Buffer.from(b64,'base64'))}
 const jd=process.env.ND_OUT?OUT:path.join(ROOT,'rapporti/misure');fs.mkdirSync(jd,{recursive:true});fs.writeFileSync(path.join(jd,pre+'-neri.json'),JSON.stringify(res,null,1));return res}

// scansione a mattonelle: telecamera a 230 m di altezza in verticale, fov 40 (circa 170 m di lato); solo dove c'e' una strada del grafo
async function scan(k){const nodes=await k.eval(()=>ND.GRAPHN.map(n=>[n.x,n.z]));const S=150,seen=new Set(),tiles=[];
 for(const[x,z]of nodes){const kx=Math.round(x/S),kz=Math.round(z/S),kk=kx+','+kz;if(!seen.has(kk)){seen.add(kk);tiles.push([kx*S,kz*S])}}
 k.log('mattonelle: '+tiles.length);const all=[];let i=0;
 await k.eval(()=>{ND.cam.aspect=1});
 for(const[x,z]of tiles){i++;const s=await shoot(k,{p:[x,230,z+.01],t:[x,0,z],fov:36},{y0:0});if(s.neri.n>40)all.push({x,z,frac:s.neri.frac,gruppi:s.neri.gruppi.slice(0,3)});if(i%20===0)k.log('scan '+i+'/'+tiles.length)}
 all.sort((a,b)=>b.frac-a.frac);fs.writeFileSync(path.join(process.env.ND_OUT||path.join(ROOT,'rapporti/misure'),'strade-scan-neri.json'),JSON.stringify(all,null,1));k.log('mattonelle con neri: '+all.length);for(const a of all.slice(0,25))console.log(JSON.stringify(a))}

async function misure(k){const r=await k.eval(()=>{const ws={},H=(a,b)=>Math.round(a/b)*b;const E=[];const seen={};for(const n of ND.GRAPHN)for(const id of n.nb){if(id<n.id)continue;const m=ND.NODES.find(q=>q.id===id);E.push([n,m])}
  return{nodes:ND.GRAPHN.length,edges:E.length,all:ND.NODES.length,WB:ND.WB,BM:ND.BM}});console.log(JSON.stringify(r))}

module.exports={setup,shoot,dirAt,PTS};
if(require.main===module)(async()=>{const q=MODE==='scan'?+(process.argv[3]||1):+(process.argv[MODE==='foto'?4:3]||2);
 const k=await kit.open({q,w:844,h:480,seed:+(process.env.ND_SEED||1),log:true});
 try{await setup(k);
  if(MODE==='foto')await foto(k,process.argv[3]||'strade-prima');else if(MODE==='scan')await scan(k);else await misure(k)}
 finally{await k.close()}})();

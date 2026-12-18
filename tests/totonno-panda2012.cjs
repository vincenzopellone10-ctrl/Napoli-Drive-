/* Prova del modello 3D della Fiat Panda 2012 (Totonno, decisione 0005 passi 3-4). Una finestra; la pagina si ricarica per il confronto senza modello.
 *  1. modello caricato: livelli 0, 1, 2 e ruote R0/R1 dal file modelli.js, con indici, nessun modello scartato (ND.NDME);
 *  2. misure: lunghezza e larghezza di VT (+-3%), altezza da Panda (1,50-1,62 m), niente sotto terra, centro;
 *  3. livelli: triangoli entro i tetti di _comune.py (auto) e in tutto <= 9150; L0 vicino, L1 a media distanza, L2 lontano, il giocatore sempre L0;
 *  4. danni e vernice: iRM e iDm per istanza sul livello 0; su Alta il vetro trasparente usa gli STESSI attributi (danni e crepe) e le stesse istanze; su Media niente vetro a parte;
 *  5. ruote: 4 vicine, girano, sterzano solo le anteriori, raggio di VT;
 *  6. nessuna compenetrazione: nessun vertice della scocca (L0 e L1) dentro il volume della gomma e del canale del cerchio, anche con lo sterzo a +-0,5 rad;
 *  7. budget nella scena col traffico (Toledo, 8 Panda entro 30 m): chiamate delle mesh nuove del modello (misurate spegnendole nella STESSA scena),
 *     programmi e texture CON e SENZA il modello (la seconda pagina ha un traffico appena diverso: i timer veri del gioco, vedi kit.cjs).
 * Uso: node tests/totonno-panda2012.cjs [qualità 2|1, default 2]   (ND_FILE=index per il file compresso)
 * NOTA: SwiftShader, niente scheda grafica: le chiamate e i triangoli sono veri, i tempi NO. */
'use strict';
const kit=require('./kit.cjs');
const TETTI={L0:6000,L1:1600,L2:250,R0:1000,R1:300},TOT=9150,XW=1.66/2-.13;
(async()=>{const q=+(process.argv[2]||2);
 const k=await kit.open({q,seed:4242,log:true});
 await k.page.addInitScript(()=>{if(new URLSearchParams(location.search).get('ndm')!=='senza')return;let v;Object.defineProperty(window,'NDMOD',{configurable:true,set(x){v=x},get(){const o=Object.assign({},v||{});delete o.panda;return o}})});
 const base=k.page.url().split('?')[0];
 const carica=async m=>{if(m){await k.page.goto(base+'?ndm='+m);await k.page.waitForFunction(()=>window.ND&&window.ND.G,null,{timeout:90000});await k.page.evaluate(()=>{window.__splOn=1;const s=document.getElementById('spl');if(s)s.remove()});await k.seed(4242)}
  await k.start('story');await k.sim(3);await k.go('toledo');await k.sim(20);await k.render(2)};
 // scena di misura: traffico vero di Toledo + 8 Panda ferme entro 30 m dalla telecamera
 const scena=()=>k.eval(()=>{ND.G.paused=true;const c=ND.cam.position;for(let i=0;i<8;i++){const a=i*.8,d=7+i*3,v=ND.addVeh('panda',c.x+Math.sin(a)*d,c.z+Math.cos(a)*d,a,'parked');if(v)v.y=ND.groundY(v.x,v.z)}
  const med=()=>{const s={calls:0,tris:0};for(let i=0;i<6;i++){const f=ND.drawFrame(1/60);s.calls+=f.calls;s.tris+=f.tris}return{calls:s.calls/6,tris:s.tris/6}};
  for(let i=0;i<4;i++)ND.drawFrame(1/60);const s=med(),st=ND.stats();const VR=ND.VR(),R=VR.panda,o={calls:+s.calls.toFixed(1),tris:Math.round(s.tris),geo:st.geometries,prog:st.programs,texMB:st.texMB,l0:R.l0?R.l0.count:0,l1:R.body.count,l2:R.far?R.far.count:0};
  // costo delle mesh che esistono solo col modello (livello 0, vetro, ruote R0 e R1, livello 2): si spengono tutte insieme e si rimisura
  const nuove=['l0','g0','w0','w1','far'].map(p=>R[p]).filter(Boolean);if(nuove.length){for(const m of nuove)m.geometry.setDrawRange(0,0);const z=med();for(const m of nuove)m.geometry.setDrawRange(0,Infinity);o.costoCalls=+(s.calls-z.calls).toFixed(1);o.costoTris=Math.round(s.tris-z.tris)}
  ND.G.paused=false;return o});
 await carica(null);
 // ---- 1-2-3: modello e misure
 const m=await k.eval(()=>{const R=ND.VR().panda,V=ND.VT.panda,o={ndme:ND.NDME.slice()},tri=g=>g?(g.index?g.index.count:g.attributes.position.count)/3:0,bb=g=>{g.computeBoundingBox();const b=g.boundingBox;return{L:b.max.z-b.min.z,W:b.max.x-b.min.x,H:b.max.y,y0:b.min.y,cx:(b.max.x+b.min.x)/2,cz:(b.max.z+b.min.z)/2}};
  o.has={l0:!!R.l0,w0:!!R.w0,w1:!!R.w1,far:!!R.far,idx:!!(R.l0&&R.l0.geometry.index&&R.body.geometry.index&&R.far.geometry.index)};
  const g0=R.g0?R.g0.geometry:null;o.tri={L0:tri(R.l0&&R.l0.geometry)+tri(g0),L1:tri(R.body.geometry),L2:tri(R.far&&R.far.geometry),R0:tri(R.w0&&R.w0.geometry),R1:tri(R.w1&&R.w1.geometry)};
  o.bb={L0:bb(R.l0.geometry),L1:bb(R.body.geometry),L2:bb(R.far.geometry)};o.VL=V.L;o.VW=V.W;o.lp=V.lp;
  // memoria della geometria del modello (byte degli attributi e degli indici, istanze escluse)
  let by=0;const seen=new Set();for(const M of[R.l0,R.body,R.far,R.w0,R.w1,R.g0]){if(!M)continue;const g=M.geometry;for(const a of Object.values(g.attributes).concat(g.index?[g.index]:[])){if(seen.has(a)||a.isInstancedBufferAttribute)continue;seen.add(a);by+=a.array.byteLength}}o.kb=Math.round(by/1024);return o});
 k.check('modello caricato, nessun modello scartato',!m.ndme.length,m.ndme.join('; '));
 k.check('livelli 0, 1, 2, ruote R0 e R1, con indici',m.has.l0&&m.has.w0&&m.has.w1&&m.has.far&&m.has.idx,JSON.stringify(m.has));
 for(const p of['L0','L1','L2']){const b=m.bb[p];k.check('misure '+p+': lunghezza e larghezza di VT (+-3%), terra, centro',Math.abs(b.L-m.VL)<=m.VL*.03&&Math.abs(b.W-m.VW)<=m.VW*.03&&b.y0>-.01&&Math.abs(b.cx)<.05&&Math.abs(b.cz)<.16,b.L.toFixed(3)+' x '+b.W.toFixed(3)+' x '+b.H.toFixed(3)+' m')}
 k.check('altezza da Panda 2012 (1,50-1,62 m)',m.bb.L0.H>1.5&&m.bb.L0.H<1.62,m.bb.L0.H.toFixed(3));
 let tot=0;for(const p in TETTI){tot+=m.tri[p];k.check('triangoli '+p+' entro il tetto '+TETTI[p],m.tri[p]>0&&m.tri[p]<=TETTI[p],m.tri[p])}
 k.check('triangoli in tutto <= '+TOT+' (budget di Rafele)',tot<=TOT,tot);
 k.check('luci dal modello (fari e fanali)',m.lp&&m.lp.f&&m.lp.r&&m.lp.f[0]>1.7&&m.lp.r[0]<-1.7,JSON.stringify(m.lp));
 k.log('memoria della geometria del modello: '+m.kb+' KB');
 // ---- 3-4-5: livelli, danni, vernice, vetro, ruote (una Panda davanti alla telecamera)
 const r=await k.eval(([q])=>{const VR=ND.VR(),R=VR.panda,T=ND.T,cam=ND.cam.position,o={};ND.G.paused=true;
  const v=ND.addVeh('panda',cam.x+4,cam.z+4,.3,'parked');if(!v)return o;v.fin=2;v.dk=.7;v.dz=[.6,0,0,.4];v.spin=0;v.st=0;
  const qui=(m,x,z)=>{if(!m||!m.visible)return -1;const e=new T.Matrix4(),p=new T.Vector3();for(let i=0;i<m.count;i++){m.getMatrixAt(i,e);p.setFromMatrixPosition(e);if(Math.abs(p.x-x)<.01&&Math.abs(p.z-z)<.01)return i}return -1};
  const dove=d=>{v.x=cam.x+d*.7071;v.z=cam.z+d*.7071;v.y=ND.groundY(v.x,v.z);v.lm=null;ND.drawFrame(1/60);return{l0:qui(R.l0,v.x,v.z),l1:qui(R.body,v.x,v.z),l2:qui(R.far,v.x,v.z)}};
  o.vicino=dove(6);const i=o.vicino.l0;
  if(i>=0){const a=R.l0.geometry.attributes;o.iRM=Array.from(a.iRM.array.slice(i*3,i*3+3)).map(x=>+x.toFixed(3));o.iDm=Array.from(a.iDm.array.slice(i*4,i*4+4)).map(x=>+x.toFixed(3));
   o.vetro=R.g0?{stessiDanni:R.g0.geometry.attributes.iDm===a.iDm&&R.g0.geometry.attributes.iRM===a.iRM,stesseIstanze:R.g0.instanceMatrix===R.l0.instanceMatrix,count:R.g0.count,vis:R.g0.visible,trasp:R.g0.material.transparent,ombra:R.g0.castShadow}:null;
   const ruote=()=>{const e=new T.Matrix4(),p=new T.Vector3(),out=[];for(let j=0;j<R.w0.count;j++){R.w0.getMatrixAt(j,e);p.setFromMatrixPosition(e);if(Math.hypot(p.x-v.x,p.z-v.z)<2.5)out.push(Array.from(e.elements))}return out};
   const w0=ruote();o.nr=w0.length;v.spin=1.1;ND.drawFrame(1/60);const w1=ruote();v.st=.4;ND.drawFrame(1/60);const w2=ruote();
   const dif=(a,b)=>a.some((m,j)=>m.some((x,h)=>Math.abs(x-b[j][h])>1e-4));o.gira=w0.length===w1.length&&dif(w0,w1);let cs=0;for(let j=0;j<w1.length;j++)if(w1[j].some((x,h)=>Math.abs(x-w2[j][h])>1e-4))cs++;o.sterza=cs;
   o.raggio=w1.length?Math.hypot(w1[0][4],w1[0][5],w1[0][6])*R.w0.rr:0}
  o.medio=dove(q>=2?60:45);o.lontano=dove(200);
  v.x=cam.x+40;v.z=cam.z;ND.G.paused=false;ND.enterVeh(v);ND.drawFrame(1/60);ND.drawFrame(1/60);o.guida=qui(R.l0,v.x,v.z)>=0;ND.exitVeh();ND.delVeh(v);return o},[q]);
 k.check('a 6 m livello 0',r.vicino&&r.vicino.l0>=0&&r.vicino.l1<0,JSON.stringify(r.vicino));
 k.check('a media distanza livello 1',r.medio&&r.medio.l1>=0&&r.medio.l0<0,JSON.stringify(r.medio));
 k.check('a 200 m livello 2 del modello',r.lontano&&r.lontano.l2>=0,JSON.stringify(r.lontano));
 k.check('la Panda del giocatore è sempre al livello 0',r.guida);
 k.check('vernice e sporco per istanza sul livello 0 (perlata, sporco 0,7)',r.iRM&&r.iRM[1]===1&&Math.abs(r.iRM[2]-.7)<1e-3,JSON.stringify(r.iRM));
 k.check('danni per istanza sul livello 0 (iDm)',r.iDm&&Math.abs(r.iDm[0]-.6)<1e-3&&Math.abs(r.iDm[3]-.4)<1e-3,JSON.stringify(r.iDm));
 if(q>=2)k.check('Alta: vetro trasparente a parte, stessi danni e istanze del livello 0, senza ombra',r.vetro&&r.vetro.stessiDanni&&r.vetro.stesseIstanze&&r.vetro.vis&&r.vetro.trasp&&!r.vetro.ombra,JSON.stringify(r.vetro));
 else k.check('Media: niente vetro a parte (vetro scuro nella scocca, 0 chiamate in più)',!r.vetro,JSON.stringify(r.vetro));
 k.check('4 ruote del modello vicino alla Panda',r.nr===4,r.nr);k.check('le ruote girano',r.gira);k.check('sterzano solo le 2 anteriori',r.sterza===2,r.sterza);
 k.check('raggio della ruota = raggio di VT (0,33)',Math.abs(r.raggio-.33)<.005,r.raggio&&r.raggio.toFixed(3));
 // ---- 6: compenetrazione delle ruote (geometria, nello spazio dell'auto): volume della gomma e del canale del cerchio, ruote dritte e sterzate
 const c=await k.eval(([XW])=>{const R=ND.VR().panda,V=ND.VT.panda,out={};const rw=V.wh[0][1],hw=.185/2+.004;
  for(const[nm,M]of[['L0',R.l0],['L1',R.body]]){const p=M.geometry.attributes.position.array;let n=0,es=null;
   for(const[wz]of V.wh)for(const s of[1,-1])for(const st of wz>0?[-.5,-.25,0,.25,.5]:[0]){const cs=Math.cos(st),sn=Math.sin(st);
    for(let i=0;i<p.length;i+=3){const dx=p[i]-s*XW,dy=p[i+1]-rw,dz=p[i+2]-wz;if(Math.abs(dz)>.5||Math.abs(dx)>.5)continue;const lx=dx*cs-dz*sn,lz=dx*sn+dz*cs,rad=Math.hypot(dy,lz);
     if(Math.abs(lx)<hw&&rad>.158&&rad<rw-.002){n++;if(!es)es=[p[i],p[i+1],p[i+2],st].map(x=>+x.toFixed(3))}}}
   out[nm]={n,es}}return out},[XW]);
 for(const nm of['L0','L1'])k.check('nessun vertice della scocca '+nm+' dentro la gomma (anche sterzata)',c[nm].n===0,c[nm].n+(c[nm].es?' es. '+c[nm].es:''));
 // ---- 7: budget nella scena col traffico, con e senza il modello
 const A=await scena();k.log('con il modello (q '+q+'): '+JSON.stringify(A));
 await carica('senza');const B=await scena();k.log('senza il modello (q '+q+'): '+JSON.stringify(B));
 k.check('senza il modello la Panda torna procedurale',B.l0===0&&B.l2===0);
 const dc=A.calls-B.calls,dt=A.tris-B.tris;k.log('con/senza (traffico appena diverso): chiamate '+(dc>=0?'+':'')+dc.toFixed(1)+', triangoli '+(dt>=0?'+':'')+dt+', geometrie '+(A.geo-B.geo)+', programmi '+(A.prog-B.prog)+', texture '+(A.texMB-B.texMB).toFixed(1)+' MB');
 k.check('chiamate delle mesh nuove del modello nella scena col traffico <= 8 (tetto di Rafele per un tipo con modello)',A.costoCalls!=null&&A.costoCalls<=8,A.costoCalls+' chiamate, '+A.costoTris+' triangoli (ombre comprese)');
 k.check('nessun programma nuovo (stessa vernice VMAT, vetro con la stessa chiave)',A.prog-B.prog<=0,A.prog+' / '+B.prog);
 k.check('nessuna texture nuova',Math.abs(A.texMB-B.texMB)<.05,A.texMB+' / '+B.texMB);
 await k.close()})();

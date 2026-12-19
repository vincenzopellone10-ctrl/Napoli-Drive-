// Modelli 3D (decisione 0005, Rafele). Node senza dipendenze. Nato da tools/proto-modelli/pack.mjs.
// Uso: npm run modelli                 rigenera assets/veicoli/<tipo>.ndm e l'elenco assets/veicoli/modelli.js da assets-src/veicoli/*.py e *.glb (serve Blender bpy: tools/modelli-installa.sh)
//      npm run modelli -- --verifica   controlla soltanto, SENZA Blender (lo lancia npm run check): impronte, formato, classi, misure, tabella di VT, file in più o mancanti
//      npm run modelli -- --tabella    riscrive VT_MISURE in assets-src/veicoli/_comune.py dalle misure di VT nel sorgente del gioco
//      npm run modelli -- --prova      rigenera tests/dati/ndm2-prova.json dal pezzo con le ossa assets-src/personaggi/_prova.py (solo per tests/rafele-ndm2.cjs)
//                                      (tests/dati/ndm-prova.json è NDM1 CONGELATO: serve a provare che il gioco legge ancora NDM1, non si rigenera più)
// Un sorgente per tipo di VT: assets-src/veicoli/<tipo>.py (script Blender con _comune.py) oppure <tipo>.glb (fatto a mano, stesse regole). I file che iniziano con "_" non vanno nel gioco.
//
// FILE NEL GIOCO (passo NDM2): i modelli NON stanno più dentro index.html.
//   assets/veicoli/modelli.js  = solo l'elenco, dentro index.html al build: window.NDMOD={tipo:{h:impronta,f:'tipo.ndm'}}
//   assets/veicoli/<tipo>.ndm  = il modello, caricato dal gioco in modo asincrono (fetch, stesso commit su githack, cartella del pacchetto sugli store);
//                                finché non arriva (o se manca) il gioco usa la scocca procedurale (vehGeo).
//   Nelle prove si può ancora mettere un modello DENTRO l'elenco (pezzi in base64, NDM1 o NDM2): {tipo:{L0:'…',L1:'…'}} vince sul file.
// PACCHETTO .ndm = gzip di: 0 'NDMP' · 4 u32 lunghezza del JSON · 8 JSON {v:2,h,lp,pz:{L0:[inizio,lunghezza],…}} · zeri fino a multiplo di 4 · pezzi NDM2 uno dopo l'altro.
//
// FORMATO NDM2 (un pezzo: L0, L1, L2 = scocca o corpo per livello; R0, R1 = una ruota), little endian:
//   0 'NDM2' · 4 u32 vertici · 8 u32 indici · 12 u32 parti (1 normali, 2 classi, 4 UV, 8 ossa) · 16 16 lettere di classe VCL (spazi in coda)
//   32 6 f32 riquadro min xyz, max xyz · 56 4 f32 riquadro UV min u,v, max u,v (zeri senza UV) · 72 dati:
//   posizioni: 3·vertici u16 quantizzati nel riquadro, prima tutte le x, poi le y, poi le z            [flusso]
//   indici: u16 (u32 se più di 65535 vertici)                                                          [flusso]
//   normali (1): i8, prima tutte le x, poi y, poi z (valore/127) · classi (2): u8, posizione nelle 16 lettere
//   UV (4): 2·vertici u16 quantizzati nel riquadro UV, prima le u poi le v                            [flusso]
//   ossa (8): 4·vertici u8 indici delle ossa (prima tutti i primi, poi i secondi…), 4·vertici u8 pesi (somma 255, stesso ordine),
//             poi lo scheletro: u16 ossa · u16 lunghezza dei nomi · nomi latin1 separati da \n · per osso: i16 padre (-1 = radice, il padre viene sempre prima)
//             e 10 f32 della posa di riposo locale: posizione xyz, rotazione quaternione xyzw, scala xyz. La posa di riposo È la posa del legame (bind):
//             le matrici inverse si ricavano da lì (il convertitore lo controlla sul GLB).
//   [flusso] = differenza col valore precedente (a zigzag, modulo 2^bit), poi i byte divisi per piani (prima tutti i byte bassi): il gzip del pacchetto lo stringe molto di più.
//   Le posizioni e le normali hanno la STESSA quantizzazione di NDM1: un modello NDM1 riconvertito è identico al vertice.
// FORMATO NDM1 (solo lettura, per i modelli dentro l'elenco): 0 'NDM1' · 4 u32 vertici · 8 u32 indici · 12 16 lettere · 28 6 f32 riquadro · 52 posizioni u16 x3 · indici u16 · normali i8 x3 · classe u8.
// Coordinate del gioco: x lato (+ sinistra), y su (terra 0), z avanti.
import {readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {tmpdir} from 'node:os';
import {join,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const SRC=join(ROOT,'assets-src/veicoli'),DIR=join(ROOT,'assets/veicoli'),OUT=join(DIR,'modelli.js'),COMUNE=join(SRC,'_comune.py');
const PROVA=join(ROOT,'tests/dati/ndm-prova.json'),PROVA2=join(ROOT,'tests/dati/ndm2-prova.json'),PROVA2SRC=join(ROOT,'assets-src/personaggi/_prova.py');
const PY=process.env.ND_BPY||join(ROOT,'.venv-modelli/bin/python');
const PEZZI=['L0','L1','L2','R0','R1'],TOLL=.03,H1=52,H2=72;
const gioco=readFileSync(join(ROOT,'src/napoli-drive.html'),'utf8');

// ---- dal sorgente del gioco: lettere di VCL e misure di VT
function classiVCL(){const m=/const VCL=\{([^\n]*?)\}(?:\/\*|;)/.exec(gioco);if(!m)throw new Error('const VCL non trovata nel gioco');return new Set([...m[1].matchAll(/(?:^|\])\s*,?\s*([A-Za-z]):\[/g)].map(x=>x[1]))}
function misureVT(){const a=gioco.indexOf('const VT={'),b=gioco.indexOf('\nconst ',a+1);if(a<0||b<0)throw new Error('const VT non trovata nel gioco');const out={};
 for(const l of gioco.slice(a,b).split('\n')){const m=/^\s*(\w+):\{n:.*?,L:([\d.]+),W:([\d.]+)/.exec(l);if(!m)continue;const w=/wh:(\[\[[^\]]*\](?:,\[[^\]]*\])*\])/.exec(l);if(!w)throw new Error('VT.'+m[1]+': wh non trovato');
  out[m[1]]={L:+m[2],W:+m[3],wh:JSON.parse(w[1].replace(/(^|[,\[])(-?)\./g,'$1$20.')).map(x=>[x[0],x[1]]),two:/two:1/.test(l)}}return out}
const pyNum=x=>{const s=String(x);return s.startsWith('0.')?s.slice(1):s.startsWith('-0.')?'-'+s.slice(2):s};
function tabellaPy(){return 'VT_MISURE = {\n'+Object.entries(misureVT()).map(([k,v])=>"    '"+k+"': ("+pyNum(v.L)+', '+pyNum(v.W)+', ('+v.wh.map(w=>'('+w.map(pyNum).join(', ')+')').join(', ')+'), '+(v.two?'True':'False')+'),').join('\n')+'\n}\n'}
const BLOCCO=/(# @@VT-INIZIO\n)[\s\S]*?(# @@VT-FINE)/;

// ---- piccole matrici 4x4 (colonne, come glTF) per controllare che la posa di riposo sia quella del legame
const mTRS=(t=[0,0,0],r=[0,0,0,1],s=[1,1,1])=>{const[x,y,z,w]=r,[a,b,c]=s;return[(1-2*(y*y+z*z))*a,2*(x*y+z*w)*a,2*(x*z-y*w)*a,0,2*(x*y-z*w)*b,(1-2*(x*x+z*z))*b,2*(y*z+x*w)*b,0,2*(x*z+y*w)*c,2*(y*z-x*w)*c,(1-2*(x*x+y*y))*c,0,t[0],t[1],t[2],1]};
const mMul=(A,B)=>{const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=A[k*4+r]*B[c*4+k];return o};
const nodoFermo=nd=>!nd.matrix&&!(nd.rotation&&nd.rotation.some((x,i)=>Math.abs(x-(i===3?1:0))>1e-6))&&!(nd.translation&&nd.translation.some(x=>Math.abs(x)>1e-6))&&!(nd.scale&&nd.scale.some(x=>Math.abs(x-1)>1e-6));

// ---- GLB -> pezzi (array di numeri). classi=true per i veicoli (materiali = lettere di VCL); false per i corpi con le ossa (materiale libero, nessuna classe)
function glbPezzi(file,nome,classi=true){
 const b=readFileSync(file),dv=new DataView(b.buffer,b.byteOffset,b.length);
 if(dv.getUint32(0,true)!==0x46546C67)throw new Error(nome+': non è un GLB');
 const jl=dv.getUint32(12,true),J=JSON.parse(b.subarray(20,20+jl).toString()),bin=b.subarray(20+jl+8);
 const acc=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType];
  if(!T||!n)throw new Error(nome+': accessor non gestito');if(v.byteStride&&v.byteStride!==n*T.BYTES_PER_ELEMENT)throw new Error(nome+': dati interlacciati non gestiti');
  const o=bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),x=new T(bin.buffer.slice(o,o+a.count*n*T.BYTES_PER_ELEMENT));
  return a.normalized&&T!==Float32Array?Float32Array.from(x,q=>q/(T===Uint8Array?255:65535)):x};
 const VCLK=classi?classiVCL():null,out={},lp={},giunti=new Set((J.skins||[]).flatMap(s=>s.joints));
 const padre=new Map();J.nodes.forEach((nd,i)=>(nd.children||[]).forEach(c=>padre.set(c,i)));
 for(const [i,nd] of J.nodes.entries()){
  if(nd.mesh==null){const lm=/^L([FR])(\d?)$/.exec(nd.name||'');if(lm){const t=nd.translation||[0,0,0],s=nd.scale||[1,1,1],q=nd.rotation||[0,0,0,1],r3=x=>Math.round(x*1000)/1000,x=Math.abs(t[0]),rot=r3(2*Math.atan2(q[2],q[3])),e=[r3(t[2]),r3(t[1]),x<.005?0:r3(x),r3(2*Math.abs(s[0])),r3(2*Math.abs(s[1]))],k=lm[1]==='F'?'f':'r';
   /*Totonno (supercar): LF/LR ruotati attorno a z (sesto numero, radianti) e tratti in più LF1..LF9 / LR1..LR9 = firma luminosa a più tratti (lp.fx, lp.rx: [z,y,x,larghezza,altezza,rotazione])*/if(lm[2]){e.push(rot);e.o=+lm[2];(lp[k+'x']||(lp[k+'x']=[])).push(e)}else{if(rot)e.push(rot);lp[k]=e}}
   else if(giunti.has(i))continue;
   else if(nd.children&&nd.children.length){if(!nd.children.every(c=>giunti.has(c)||J.nodes[c].mesh!=null&&J.nodes[c].skin!=null))throw new Error(nome+': nodo "'+nd.name+'" con figli: niente gerarchie (solo lo scheletro)');if(!nodoFermo(nd))throw new Error(nome+': lo scheletro "'+nd.name+'" ha trasformazioni non applicate')}
   continue}
  if(!PEZZI.includes(nd.name))throw new Error(nome+': oggetto "'+nd.name+'" (ammessi '+PEZZI.join(', ')+', LF, LR)');
  if(!nodoFermo(nd))throw new Error(nome+': '+nd.name+' ha trasformazioni non applicate');
  const m={P:[],N:[],C:[],I:[],cls:'',UV:null,J:null,W:null,ossa:null};let ossaMap=null;
  if(nd.skin!=null){const S=J.skins[nd.skin],ord=[],dentro=new Set(S.joints);
   while(ord.length<S.joints.length){const pr=ord.length;for(const j of S.joints)if(!ord.includes(j)&&(!dentro.has(padre.get(j))||ord.includes(padre.get(j))))ord.push(j);if(ord.length===pr)throw new Error(nome+': scheletro con un giro')}
   if(ord.length>255)throw new Error(nome+': più di 255 ossa');
   ossaMap=S.joints.map(j=>ord.indexOf(j));
   m.ossa=ord.map(j=>{const n=J.nodes[j];return{n:n.name||'osso'+j,p:dentro.has(padre.get(j))?ord.indexOf(padre.get(j)):-1,t:n.translation||[0,0,0],r:n.rotation||[0,0,0,1],s:n.scale||[1,1,1]}});
   if(S.inverseBindMatrices!=null){const ib=acc(S.inverseBindMatrices),W=[];m.ossa.forEach((o,k)=>{W[k]=o.p<0?mTRS(o.t,o.r,o.s):mMul(W[o.p],mTRS(o.t,o.r,o.s))});
    S.joints.forEach((j,k)=>{const M=mMul(W[ossaMap[k]],Array.from(ib.slice(k*16,k*16+16)));if(M.some((x,h)=>Math.abs(x-(h%5===0?1:0))>1e-3))throw new Error(nome+': osso "'+m.ossa[ossaMap[k]].n+'": la posa di riposo non è quella del legame (esporta in posa di riposo)')})}
   m.J=[];m.W=[]}
  for(const pr of J.meshes[nd.mesh].primitives){const mn=pr.material!=null&&J.materials[pr.material].name;if(!mn)throw new Error(nome+': '+nd.name+' ha facce senza materiale');
   let ci=0;if(classi){const cl=mn[0];if(!VCLK.has(cl))throw new Error(nome+': materiale "'+mn+'": la lettera "'+cl+'" non è una classe di VCL');ci=m.cls.indexOf(cl);if(ci<0){ci=m.cls.length;m.cls+=cl}
    if(m.cls.length>16)throw new Error(nome+': '+nd.name+' ha più di 16 classi')}
   if(pr.mode!=null&&pr.mode!==4)throw new Error(nome+': solo triangoli');
   const A=pr.attributes,p=acc(A.POSITION),n=acc(A.NORMAL),ix=acc(pr.indices),base=m.P.length/3,nv=p.length/3;
   for(const x of p)m.P.push(x);for(const x of n)m.N.push(x);if(classi)for(let i=0;i<nv;i++)m.C.push(ci);for(const i of ix)m.I.push(i+base);
   if(A.TEXCOORD_0!=null){if(base&&!m.UV)throw new Error(nome+': '+nd.name+': UV solo su una parte');m.UV=m.UV||[];for(const x of acc(A.TEXCOORD_0))m.UV.push(x)}else if(m.UV)throw new Error(nome+': '+nd.name+': UV solo su una parte');
   if(m.J){if(A.JOINTS_0==null||A.WEIGHTS_0==null)throw new Error(nome+': '+nd.name+': pesi delle ossa mancanti');if(A.JOINTS_1!=null)throw new Error(nome+': più di 4 ossa per vertice');
    const jj=acc(A.JOINTS_0),ww=acc(A.WEIGHTS_0);for(let i=0;i<jj.length;i++){m.J.push(ossaMap[jj[i]]);m.W.push(ww[i])}}}
  if(!classi&&!m.J&&!m.UV)throw new Error(nome+': '+nd.name+': un pezzo senza classi deve avere UV o ossa');
  out[nd.name]=ndm2Scrivi(m,nome+'.'+nd.name)}
 if(!out.L0&&!out.L1)throw new Error(nome+': manca la scocca (L0 o L1)');
 for(const k of['fx','rx'])if(lp[k])lp[k]=lp[k].sort((a,b)=>a.o-b.o).map(e=>e.slice());
 if(lp.f||lp.r||lp.fx||lp.rx){if(!lp.f||!lp.r)throw new Error(nome+': servono tutti e due i punti LF e LR');out.lp=lp}
 return out}

// ---- scrittura NDM2
function flusso(v,b){const n=v.length,M=2**(8*b),o=Buffer.alloc(n*b);let pr=0;
 for(let i=0;i<n;i++){let d=(v[i]-pr)%M;if(d<0)d+=M;if(d>=M/2)d-=M;pr=v[i];let z=d>=0?2*d:-2*d-1;for(let j=0;j<b;j++){o[j*n+i]=z%256;z=Math.floor(z/256)}}return o}
function quant(A,k,mn,mx){const n=A.length/k,o=new Array(A.length);for(let c=0;c<k;c++)for(let i=0;i<n;i++)o[c*n+i]=Math.round((A[i*k+c]-mn[c])/((mx[c]-mn[c])||1)*65535);return o}
function riquadro(A,k,nome){const mn=new Array(k).fill(1e9),mx=new Array(k).fill(-1e9);for(let i=0;i<A.length;i++){const c=i%k;if(!Number.isFinite(A[i]))throw new Error(nome+': numero non valido');mn[c]=Math.min(mn[c],A[i]);mx[c]=Math.max(mx[c],A[i])}return[mn,mx]}
function ndm2Scrivi(m,nome){const nv=m.P.length/3,ni=m.I.length,ib=nv>65535?4:2;if(!nv||ni%3)throw new Error(nome+': pezzo vuoto o non a triangoli');
 const [mn,mx]=riquadro(m.P,3,nome),fl=1|(m.cls?2:0)|(m.UV?4:0)|(m.J?8:0),parti=[];
 const h=Buffer.alloc(H2);h.write('NDM2',0);h.writeUInt32LE(nv,4);h.writeUInt32LE(ni,8);h.writeUInt32LE(fl,12);h.write((m.cls||'').padEnd(16,' '),16,'latin1');
 for(let k=0;k<3;k++){h.writeFloatLE(mn[k],32+k*4);h.writeFloatLE(mx[k],44+k*4)}
 let uq=null;if(m.UV){const [a,b]=riquadro(m.UV,2,nome);h.writeFloatLE(a[0],56);h.writeFloatLE(a[1],60);h.writeFloatLE(b[0],64);h.writeFloatLE(b[1],68);uq=quant(m.UV,2,a,b)}
 parti.push(h,flusso(quant(m.P,3,mn,mx),2),flusso(m.I,ib));
 const nr=Buffer.alloc(nv*3);for(let c=0;c<3;c++)for(let i=0;i<nv;i++)nr.writeInt8(Math.max(-127,Math.min(127,Math.round(m.N[i*3+c]*127))),c*nv+i);parti.push(nr);
 if(m.cls)parti.push(Buffer.from(m.C));
 if(uq)parti.push(flusso(uq,2));
 if(m.J){const ji=Buffer.alloc(nv*4),wi=Buffer.alloc(nv*4);
  for(let i=0;i<nv;i++){const w=m.W.slice(i*4,i*4+4),s=w.reduce((a,x)=>a+x,0);if(!(s>0))throw new Error(nome+': vertice '+i+' senza pesi');const q=w.map(x=>Math.round(x/s*255));let big=0;for(let c=1;c<4;c++)if(q[c]>q[big])big=c;q[big]+=255-q.reduce((a,x)=>a+x,0);
   for(let c=0;c<4;c++){const j=q[c]?m.J[i*4+c]:0;if(j>=m.ossa.length)throw new Error(nome+': osso '+j+' inesistente');ji[c*nv+i]=j;wi[c*nv+i]=q[c]}}
  const nomi=Buffer.from(m.ossa.map(o=>o.n).join('\n'),'latin1'),sk=Buffer.alloc(4+nomi.length+m.ossa.length*42);sk.writeUInt16LE(m.ossa.length,0);sk.writeUInt16LE(nomi.length,2);nomi.copy(sk,4);
  m.ossa.forEach((o,k)=>{let p=4+nomi.length+k*42;if(o.p>=k)throw new Error(nome+': il padre di un osso deve venire prima');sk.writeInt16LE(o.p,p);p+=2;for(const x of[...o.t,...o.r,...o.s]){sk.writeFloatLE(x,p);p+=4}});
  parti.push(ji,wi,sk)}
 return Buffer.concat(parti)}

// ---- lettura (la stessa del gioco, ndmGeo): restituisce le misure e i dati decodificati, o lancia l'errore
function senzaFlusso(u,o,n,b){const M=2**(8*b),a=new Array(n);let p=0;for(let i=0;i<n;i++){let z=0;for(let j=b;j--;)z=z*256+u[o+j*n+i];p=((p+(z%2?-(z+1)/2:z/2))%M+M)%M;a[i]=p}return a}
function ndmLeggi(src,nome,VCLK){const u=typeof src==='string'?Buffer.from(src,'base64'):src,tg=u.length>=4?u.toString('latin1',0,4):'';
 if(tg==='NDM1'){if(u.length<H1)throw new Error(nome+': blocco NDM1 corto');const nv=u.readUInt32LE(4),ni=u.readUInt32LE(8),cls=u.toString('latin1',12,28).trimEnd(),mn=[0,1,2].map(k=>u.readFloatLE(28+k*4)),mx=[0,1,2].map(k=>u.readFloatLE(40+k*4));
  if(!nv||nv>65535||ni%3||u.length!==H1+nv*10+ni*2)throw new Error(nome+': misure del blocco sbagliate');
  for(const c of cls)if(VCLK&&!VCLK.has(c))throw new Error(nome+': classe "'+c+'" non in VCL');
  const I=[],P=[],N=[],C=[];for(let i=0;i<ni;i++)if((I[i]=u.readUInt16LE(H1+nv*6+i*2))>=nv)throw new Error(nome+': indice fuori dai vertici');
  for(let i=0;i<nv;i++){for(let k=0;k<3;k++){P.push(u.readUInt16LE(H1+i*6+k*2));N.push(u.readInt8(H1+nv*6+ni*2+i*3+k))}if((C[i]=u[H1+nv*6+ni*2+nv*3+i])>=cls.length)throw new Error(nome+': classe fuori elenco')}
  if(mn.concat(mx).some(x=>!Number.isFinite(x)))throw new Error(nome+': riquadro non valido');
  return{v:1,nv,tri:ni/3,cls,mn,mx,P,N,C,I}}
 if(tg!=='NDM2'||u.length<H2)throw new Error(nome+': intestazione NDM1/NDM2 mancante');
 const nv=u.readUInt32LE(4),ni=u.readUInt32LE(8),fl=u.readUInt32LE(12),cls=u.toString('latin1',16,32).trimEnd(),mn=[0,1,2].map(k=>u.readFloatLE(32+k*4)),mx=[0,1,2].map(k=>u.readFloatLE(44+k*4)),ib=nv>65535?4:2;
 if(!nv||ni%3||fl&~15||!(fl&1))throw new Error(nome+': intestazione NDM2 sbagliata');
 if(mn.concat(mx).some(x=>!Number.isFinite(x)))throw new Error(nome+': riquadro non valido');
 let o=H2;const need=n=>{if(o+n>u.length)throw new Error(nome+': blocco NDM2 corto')};
 need(nv*6);const Q=senzaFlusso(u,o,nv*3,2);o+=nv*6;need(ni*ib);const I=senzaFlusso(u,o,ni,ib);o+=ni*ib;
 for(const i of I)if(i>=nv)throw new Error(nome+': indice fuori dai vertici');
 const P=[],N=[];for(let i=0;i<nv;i++)for(let k=0;k<3;k++)P.push(Q[k*nv+i]);need(nv*3);for(let i=0;i<nv;i++)for(let k=0;k<3;k++)N.push(u.readInt8(o+k*nv+i));o+=nv*3;
 let C=null,UV=null,ossa=null;
 if(fl&2){if(!cls)throw new Error(nome+': classi senza lettere');for(const c of cls)if(VCLK&&!VCLK.has(c))throw new Error(nome+': classe "'+c+'" non in VCL');need(nv);C=Array.from(u.subarray(o,o+nv));o+=nv;if(C.some(c=>c>=cls.length))throw new Error(nome+': classe fuori elenco')}
 if(fl&4){need(nv*4);UV=senzaFlusso(u,o,nv*2,2);o+=nv*4}
 if(fl&8){need(nv*8);const ji=u.subarray(o,o+nv*4),wi=u.subarray(o+nv*4,o+nv*8);o+=nv*8;need(4);const nb=u.readUInt16LE(o),nl=u.readUInt16LE(o+2);need(4+nl+nb*42);const nomi=u.toString('latin1',o+4,o+4+nl).split('\n');o+=4+nl;
  if(!nb||nomi.length!==nb)throw new Error(nome+': nomi delle ossa sbagliati');ossa=[];for(let k=0;k<nb;k++,o+=42){const p=u.readInt16LE(o),f=[];for(let j=0;j<10;j++)f.push(u.readFloatLE(o+2+j*4));if(p>=k||p<-1||f.some(x=>!Number.isFinite(x)))throw new Error(nome+': osso '+k+' sbagliato');ossa.push({n:nomi[k],p,t:f.slice(0,3),r:f.slice(3,7),s:f.slice(7)})}
  for(let i=0;i<nv;i++){let s=0;for(let c=0;c<4;c++){s+=wi[c*nv+i];if(ji[c*nv+i]>=nb)throw new Error(nome+': osso inesistente')}if(s!==255)throw new Error(nome+': pesi che non fanno 255')}}
 if(o!==u.length)throw new Error(nome+': lunghezza del blocco sbagliata');
 return{v:2,nv,tri:ni/3,cls,mn,mx,P,N,C,I,UV,ossa}}
function misureOk(tipo,M,VT,VCLK){const V=VT[tipo],err=[],info=[];if(!V)return['"'+tipo+'" non è un tipo di VT'];
 for(const p of PEZZI){if(!M[p])continue;let r;try{r=ndmLeggi(M[p],tipo+'.'+p,VCLK)}catch(e){err.push(e.message);continue}info.push(p+' '+r.tri+' tri');
  if(!r.C)err.push(tipo+'.'+p+': un veicolo deve avere le classi VCL');
  if(p[0]==='L'){const lun=r.mx[2]-r.mn[2],lar=r.mx[0]-r.mn[0];if(Math.abs(lun-V.L)>V.L*TOLL)err.push(tipo+'.'+p+' lunghezza '+lun.toFixed(3)+' invece di '+V.L);
   if(!V.two&&Math.abs(lar-V.W)>V.W*TOLL)err.push(tipo+'.'+p+' larghezza '+lar.toFixed(3)+' invece di '+V.W);if(r.mn[1]<-.01)err.push(tipo+'.'+p+' sotto terra');if(Math.abs(r.mx[0]+r.mn[0])/2>.05)err.push(tipo+'.'+p+' fuori centro')}}
 if(!M.L0&&!M.L1)err.push(tipo+': manca la scocca (L0 o L1)');
 if(M.lp){for(const s of['f','r']){const a=M.lp[s];if(!Array.isArray(a)||a.length!==5&&a.length!==6||a.some(x=>!Number.isFinite(x)))err.push(tipo+'.lp.'+s+' non valido')}
  for(const s of['fx','rx'])if(M.lp[s]&&(!Array.isArray(M.lp[s])||M.lp[s].length>9||M.lp[s].some(a=>!Array.isArray(a)||a.length!==6||a.some(x=>!Number.isFinite(x)))))err.push(tipo+'.lp.'+s+' non valido')}
 if(!err.length)console.log('  '+tipo+': '+info.join(', ')+(M.lp?', luci':''));return err}

// ---- pacchetto .ndm (gzip)
function pacchetto(M){const pz={},bl=[];let o=0;for(const p of PEZZI)if(M[p]){pz[p]=[o,M[p].length];bl.push(M[p]);o+=M[p].length;const r=o%4;if(r){bl.push(Buffer.alloc(4-r));o+=4-r}}
 const js=Buffer.from(JSON.stringify({v:2,h:M.h,lp:M.lp,pz})),hd=Buffer.alloc(8);hd.write('NDMP',0);hd.writeUInt32LE(js.length,4);const pad=Buffer.alloc((4-(8+js.length)%4)%4);
 return gzipSync(Buffer.concat([hd,js,pad,...bl]),{level:9})}
function leggiPacchetto(buf,nome){let b;try{b=gunzipSync(buf)}catch(e){throw new Error(nome+': non è un gzip')}
 if(b.toString('latin1',0,4)!=='NDMP')throw new Error(nome+': intestazione NDMP mancante');const jl=b.readUInt32LE(4),J=JSON.parse(b.toString('utf8',8,8+jl)),o0=8+jl+3&~3,M={h:J.h,lp:J.lp};
 if(J.v!==2)throw new Error(nome+': versione del pacchetto '+J.v);for(const p in J.pz){if(!PEZZI.includes(p))throw new Error(nome+': pezzo sconosciuto '+p);const[a,n]=J.pz[p];if(o0+a+n>b.length)throw new Error(nome+': pezzo '+p+' fuori dal file');M[p]=b.subarray(o0+a,o0+a+n)}
 return{M,crudo:b.length}}

// ---- sorgenti, Blender, impronte
const impronta=f=>createHash('sha1').update(readFileSync(COMUNE)).update(readFileSync(f)).digest('hex').slice(0,16);
const sorgenti=()=>existsSync(SRC)?readdirSync(SRC).filter(f=>/^[a-z0-9]+\.(py|glb)$/.test(f)).sort():[];
function blender(py,glb){if(!existsSync(PY))throw new Error('Blender (bpy) non installato: bash tools/modelli-installa.sh');
 const r=spawnSync(PY,[py,'--',glb],{encoding:'utf8',cwd:ROOT});if(r.status!==0||!existsSync(glb))throw new Error(basename(py)+' fallito:\n'+((r.stdout||'')+(r.stderr||'')).trim().split('\n').filter(l=>!/MeshOptimizer|INFO:/.test(l)).slice(-12).join('\n'))}
function converti(file,tmp,classi=true){const f=basename(file),tipo=f.replace(/\.(py|glb)$/,'');let glb=file;if(f.endsWith('.py')){glb=join(tmp,tipo+'.glb');blender(file,glb)}return glbPezzi(glb,f,classi)}
function scriviModelli(M){mkdirSync(DIR,{recursive:true});for(const f of readdirSync(DIR))if(f.endsWith('.ndm')&&!M[f.slice(0,-4)])rmSync(join(DIR,f));
 const righe=Object.keys(M).sort().map(k=>{writeFileSync(join(DIR,k+'.ndm'),pacchetto(M[k]));return k+":{h:'"+M[k].h+"',f:'"+k+".ndm'},"});
 writeFileSync(OUT,'// Generato da tools/modelli.mjs (npm run modelli): NON modificare a mano. Elenco dei modelli dei veicoli (decisione 0005, NDM2): il modello vero è in assets/veicoli/<tipo>.ndm,\n// caricato dal gioco in modo asincrono. Un tipo che manca qui, o il cui file non arriva, usa la scocca procedurale del gioco (vehGeo).\nwindow.NDMOD={\n'+righe.join('\n')+(righe.length?'\n':'')+'};\n')}
function leggiModelli(){if(!existsSync(OUT))throw new Error('manca '+OUT);const w={};new Function('window',readFileSync(OUT,'utf8'))(w);if(!w.NDMOD||typeof w.NDMOD!=='object')throw new Error('modelli.js non definisce window.NDMOD');return w.NDMOD}

const arg=process.argv.slice(2);
try{
 if(arg.includes('--tabella')){const c=readFileSync(COMUNE,'utf8');if(!BLOCCO.test(c))throw new Error('blocco @@VT-INIZIO/FINE non trovato in _comune.py');writeFileSync(COMUNE,c.replace(BLOCCO,(a,x,y)=>x+tabellaPy()+y));console.log('VT_MISURE aggiornata in',COMUNE)}
 else if(arg.includes('--verifica')){const err=[],VCLK=classiVCL(),VT=misureVT();
  const c=readFileSync(COMUNE,'utf8'),bl=BLOCCO.exec(c);if(!bl||c.slice(bl.index+bl[1].length,bl.index+bl[0].length-bl[2].length)!==tabellaPy())err.push('VT_MISURE in _comune.py non è uguale a VT del gioco: node tools/modelli.mjs --tabella');
  const E=leggiModelli(),fs=sorgenti(),tipi=fs.map(f=>f.replace(/\.(py|glb)$/,''));let kb=0;
  for(const t in E){const e=E[t];if(!tipi.includes(t))err.push(t+': in modelli.js ma senza sorgente in assets-src/veicoli');
   if(e.L0||e.L1){err.push(t+': modello dentro modelli.js (solo per le prove): nel gioco i modelli stanno nei file .ndm');continue}
   if(e.f!==t+'.ndm'){err.push(t+': nome del file "'+e.f+'" invece di "'+t+'.ndm"');continue}
   const fn=join(DIR,e.f);if(!existsSync(fn)){err.push(t+': manca '+e.f);continue}
   let P;try{const buf=readFileSync(fn);kb+=buf.length;P=leggiPacchetto(buf,e.f).M}catch(x){err.push(x.message);continue}
   if(P.h!==e.h)err.push(t+': impronta in '+e.f+' diversa da quella in modelli.js (npm run modelli)');
   const f=fs.find(x=>x.replace(/\.(py|glb)$/,'')===t);if(f&&e.h!==impronta(join(SRC,f)))err.push(t+': modello vecchio, il sorgente è cambiato (npm run modelli)');
   err.push(...misureOk(t,P,VT,VCLK))}
  for(const t of tipi)if(!E[t])err.push(t+': sorgente senza modello in modelli.js (npm run modelli)');
  for(const f of existsSync(DIR)?readdirSync(DIR):[])if(f.endsWith('.ndm')&&!(E[f.slice(0,-4)]&&E[f.slice(0,-4)].f===f))err.push(f+': file in più, non è nell\'elenco modelli.js');
  if(existsSync(PROVA)){const p=JSON.parse(readFileSync(PROVA,'utf8'));for(const t in p)err.push(...misureOk(t,p[t],VT,VCLK))}
  if(existsSync(PROVA2)){const p=JSON.parse(readFileSync(PROVA2,'utf8'));try{const r=ndmLeggi(p.ossa.L0,'prova con le ossa',null);if(!r.ossa||!r.UV)err.push('ndm2-prova.json: mancano ossa o UV');else console.log('  prova con le ossa: '+r.tri+' tri, '+r.ossa.length+' ossa, UV')}catch(x){err.push(x.message)}}
  if(err.length){console.log('MODELLI: '+err.length+' errori\n  '+err.join('\n  '));process.exitCode=1}else console.log('modelli ok: '+Object.keys(E).length+' modelli in file .ndm ('+(kb/1024).toFixed(1)+' KB)'+(existsSync(PROVA)?', prova NDM1 ok':'')+(existsSync(PROVA2)?', prova NDM2 ok':''))}
 else{const tmp=mkdtempSync(join(tmpdir(),'nd-modelli-'));
  try{const VCLK=classiVCL(),VT=misureVT();
   if(arg.includes('--prova')){const p={ossa:converti(PROVA2SRC,tmp,false)};const r=ndmLeggi(p.ossa.L0,'prova con le ossa',null);if(!r.ossa||!r.UV)throw new Error('la prova deve avere ossa e UV');
    for(const k in p.ossa)if(Buffer.isBuffer(p.ossa[k]))p.ossa[k]=p.ossa[k].toString('base64');mkdirSync(dirname(PROVA2),{recursive:true});writeFileSync(PROVA2,JSON.stringify(p)+'\n');console.log('scritto',PROVA2,r.tri,'tri,',r.ossa.length,'ossa')}
   else{const M={};for(const f of sorgenti()){const t=f.replace(/\.(py|glb)$/,'');M[t]=Object.assign({h:impronta(join(SRC,f))},converti(join(SRC,f),tmp));const e=misureOk(t,M[t],VT,VCLK);if(e.length)throw new Error(e.join('\n'))}
    scriviModelli(M);for(const t in M)console.log('scritto',t+'.ndm',(readFileSync(join(DIR,t+'.ndm')).length/1024).toFixed(1)+' KB');console.log('scritto',OUT,(readFileSync(OUT).length/1024).toFixed(1)+' KB,',Object.keys(M).length,'modelli')}
  }finally{rmSync(tmp,{recursive:true,force:true})}}
}catch(e){console.error('modelli: '+e.message);process.exitCode=1}

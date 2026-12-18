// Modelli 3D dei veicoli (decisione 0005, Rafele). Node senza dipendenze. Nato da tools/proto-modelli/pack.mjs.
// Uso: npm run modelli                 rigenera assets/veicoli/modelli.js da assets-src/veicoli/*.py e *.glb (serve Blender bpy: tools/modelli-installa.sh)
//      npm run modelli -- --verifica   controlla soltanto, SENZA Blender (lo lancia npm run check): impronte, formato, classi, misure, tabella di VT
//      npm run modelli -- --tabella    riscrive VT_MISURE in assets-src/veicoli/_comune.py dalle misure di VT nel sorgente del gioco
//      npm run modelli -- --prova      rigenera tests/dati/ndm-prova.json dalla scocca di prova _prova.py (solo per tests/rafele-modelli.cjs)
// Un sorgente per tipo di VT: assets-src/veicoli/<tipo>.py (script Blender con _comune.py) oppure <tipo>.glb (fatto a mano, stesse regole).
// I file che iniziano con "_" non vanno nel gioco.
//
// FORMATO NDM1 (un pezzo: L0, L1, L2 = scocca per livello; R0, R1 = una ruota), little endian, poi base64:
//   0 'NDM1' · 4 u32 vertici (<= 65535) · 8 u32 indici · 12 16 lettere di classe VCL (spazi in coda) · 28 6 f32 riquadro min xyz, max xyz
//   52 posizioni u16 x3 (quantizzate nel riquadro) · indici u16 · normali i8 x3 · classe u8 (posizione nelle 16 lettere)
//   lunghezza = 52 + 10*vertici + 2*indici. Coordinate del gioco: x lato (+ sinistra), y su (terra 0), z avanti.
// modelli.js: window.NDMOD={tipo:{h:impronta,L0:'…',L1:'…',R0:'…',R1:'…',lp:{f:[z,y,x,larghezza,altezza],r:[…]}}}.
import {readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const SRC=join(ROOT,'assets-src/veicoli'),OUT=join(ROOT,'assets/veicoli/modelli.js'),PROVA=join(ROOT,'tests/dati/ndm-prova.json'),COMUNE=join(SRC,'_comune.py');
const PY=process.env.ND_BPY||join(ROOT,'.venv-modelli/bin/python');
const PEZZI=['L0','L1','L2','R0','R1'],TOLL=.03,HEAD=52;
const gioco=readFileSync(join(ROOT,'src/napoli-drive.html'),'utf8');

// ---- dal sorgente del gioco: lettere di VCL e misure di VT
function classiVCL(){const m=/const VCL=\{([^\n]*?)\}(?:\/\*|;)/.exec(gioco);if(!m)throw new Error('const VCL non trovata nel gioco');return new Set([...m[1].matchAll(/(?:^|\])\s*,?\s*([A-Za-z]):\[/g)].map(x=>x[1]))}
function misureVT(){const a=gioco.indexOf('const VT={'),b=gioco.indexOf('\nconst ',a+1);if(a<0||b<0)throw new Error('const VT non trovata nel gioco');const out={};
 for(const l of gioco.slice(a,b).split('\n')){const m=/^\s*(\w+):\{n:.*?,L:([\d.]+),W:([\d.]+)/.exec(l);if(!m)continue;const w=/wh:(\[\[[^\]]*\](?:,\[[^\]]*\])*\])/.exec(l);if(!w)throw new Error('VT.'+m[1]+': wh non trovato');
  out[m[1]]={L:+m[2],W:+m[3],wh:JSON.parse(w[1].replace(/(^|[,\[])(-?)\./g,'$1$20.')).map(x=>[x[0],x[1]]),two:/two:1/.test(l)}}return out}
const pyNum=x=>{const s=String(x);return s.startsWith('0.')?s.slice(1):s.startsWith('-0.')?'-'+s.slice(2):s};
function tabellaPy(){return 'VT_MISURE = {\n'+Object.entries(misureVT()).map(([k,v])=>"    '"+k+"': ("+pyNum(v.L)+', '+pyNum(v.W)+', ('+v.wh.map(w=>'('+w.map(pyNum).join(', ')+')').join(', ')+'), '+(v.two?'True':'False')+'),').join('\n')+'\n}\n'}
const BLOCCO=/(# @@VT-INIZIO\n)[\s\S]*?(# @@VT-FINE)/;

// ---- GLB -> pezzi NDM1
function glbPezzi(file,nome){
 const b=readFileSync(file),dv=new DataView(b.buffer,b.byteOffset,b.length);
 if(dv.getUint32(0,true)!==0x46546C67)throw new Error(nome+': non è un GLB');
 const jl=dv.getUint32(12,true),J=JSON.parse(b.subarray(20,20+jl).toString()),bin=b.subarray(20+jl+8);
 const acc=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType];
  if(!T||!n)throw new Error(nome+': accessor non gestito');if(v.byteStride&&v.byteStride!==n*T.BYTES_PER_ELEMENT)throw new Error(nome+': dati interlacciati non gestiti');
  const o=bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0);return new T(bin.buffer.slice(o,o+a.count*n*T.BYTES_PER_ELEMENT))};
 const VCLK=classiVCL(),out={},lp={};
 for(const nd of J.nodes){
  if(nd.mesh==null){if(nd.name==='LF'||nd.name==='LR'){const t=nd.translation||[0,0,0],s=nd.scale||[1,1,1],r3=x=>Math.round(x*1000)/1000,x=Math.abs(t[0]);lp[nd.name==='LF'?'f':'r']=[r3(t[2]),r3(t[1]),x<.005?0:r3(x),r3(2*Math.abs(s[0])),r3(2*Math.abs(s[1]))]}
   else if(nd.children&&nd.children.length)throw new Error(nome+': nodo "'+nd.name+'" con figli: niente gerarchie');continue}
  if(!PEZZI.includes(nd.name))throw new Error(nome+': oggetto "'+nd.name+'" (ammessi '+PEZZI.join(', ')+', LF, LR)');
  if(nd.matrix||nd.rotation&&nd.rotation.some((x,i)=>Math.abs(x-(i===3?1:0))>1e-6)||nd.translation&&nd.translation.some(x=>Math.abs(x)>1e-6)||nd.scale&&nd.scale.some(x=>Math.abs(x-1)>1e-6))throw new Error(nome+': '+nd.name+' ha trasformazioni non applicate');
  const P=[],N=[],C=[],I=[];let cls='';
  for(const pr of J.meshes[nd.mesh].primitives){const mn=pr.material!=null&&J.materials[pr.material].name;if(!mn)throw new Error(nome+': '+nd.name+' ha facce senza materiale');const cl=mn[0];
   if(!VCLK.has(cl))throw new Error(nome+': materiale "'+mn+'": la lettera "'+cl+'" non è una classe di VCL');let ci=cls.indexOf(cl);if(ci<0){ci=cls.length;cls+=cl}
   if(cls.length>16)throw new Error(nome+': '+nd.name+' ha più di 16 classi');
   if(pr.mode!=null&&pr.mode!==4)throw new Error(nome+': solo triangoli');
   const p=acc(pr.attributes.POSITION),n=acc(pr.attributes.NORMAL),ix=acc(pr.indices),base=P.length/3;
   for(const x of p)P.push(x);for(const x of n)N.push(x);for(let i=0;i<p.length/3;i++)C.push(ci);for(const i of ix)I.push(i+base)}
  out[nd.name]=ndmScrivi(P,N,C,I,cls,nome+'.'+nd.name)}
 if(!out.L0&&!out.L1)throw new Error(nome+': manca la scocca (L0 o L1)');
 if(lp.f||lp.r){if(!lp.f||!lp.r)throw new Error(nome+': servono tutti e due i punti LF e LR');out.lp=lp}
 return out}
function ndmScrivi(P,N,C,I,cls,nome){const nv=P.length/3,ni=I.length;if(nv>65535)throw new Error(nome+': '+nv+' vertici, massimo 65535');
 const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){const k=i%3;if(!Number.isFinite(P[i]))throw new Error(nome+': coordinata non valida');mn[k]=Math.min(mn[k],P[i]);mx[k]=Math.max(mx[k],P[i])}
 const buf=Buffer.alloc(HEAD+nv*10+ni*2);let o=0;buf.write('NDM1',0);o=4;buf.writeUInt32LE(nv,o);o+=4;buf.writeUInt32LE(ni,o);o+=4;buf.write(cls.padEnd(16,' '),o,'latin1');o+=16;
 for(let k=0;k<3;k++){buf.writeFloatLE(mn[k],o);o+=4}for(let k=0;k<3;k++){buf.writeFloatLE(mx[k],o);o+=4}
 for(let i=0;i<P.length;i++){const k=i%3;buf.writeUInt16LE(Math.round((P[i]-mn[k])/((mx[k]-mn[k])||1)*65535),o);o+=2}
 for(const i of I){buf.writeUInt16LE(i,o);o+=2}
 for(const v of N)buf.writeInt8(Math.max(-127,Math.min(127,Math.round(v*127))),o++);
 for(const c of C)buf.writeUInt8(c,o++);
 return buf.toString('base64')}
// lettura per i controlli (la stessa del gioco, ndmGeo): restituisce misure o lancia l'errore
function ndmLeggi(b64,nome,VCLK){const u=Buffer.from(b64,'base64');if(u.length<HEAD||u.toString('latin1',0,4)!=='NDM1')throw new Error(nome+': intestazione NDM1 mancante');
 const nv=u.readUInt32LE(4),ni=u.readUInt32LE(8),cls=u.toString('latin1',12,28).trimEnd(),mn=[0,1,2].map(k=>u.readFloatLE(28+k*4)),mx=[0,1,2].map(k=>u.readFloatLE(40+k*4));
 if(!nv||nv>65535||ni%3||u.length!==HEAD+nv*10+ni*2)throw new Error(nome+': misure del blocco sbagliate');
 for(const c of cls)if(!VCLK.has(c))throw new Error(nome+': classe "'+c+'" non in VCL');
 for(let i=0;i<ni;i++)if(u.readUInt16LE(HEAD+nv*6+i*2)>=nv)throw new Error(nome+': indice fuori dai vertici');
 for(let i=0;i<nv;i++)if(u[HEAD+nv*6+ni*2+nv*3+i]>=cls.length)throw new Error(nome+': classe fuori elenco');
 if(mn.concat(mx).some(x=>!Number.isFinite(x)))throw new Error(nome+': riquadro non valido');
 return{nv,tri:ni/3,cls,mn,mx}}
function misureOk(tipo,M,VT,VCLK){const V=VT[tipo],err=[],info=[];if(!V)return['"'+tipo+'" non è un tipo di VT'];
 for(const p of PEZZI){if(!M[p])continue;let r;try{r=ndmLeggi(M[p],tipo+'.'+p,VCLK)}catch(e){err.push(e.message);continue}info.push(p+' '+r.tri+' tri');
  if(p[0]==='L'){const lun=r.mx[2]-r.mn[2],lar=r.mx[0]-r.mn[0];if(Math.abs(lun-V.L)>V.L*TOLL)err.push(tipo+'.'+p+' lunghezza '+lun.toFixed(3)+' invece di '+V.L);
   if(!V.two&&Math.abs(lar-V.W)>V.W*TOLL)err.push(tipo+'.'+p+' larghezza '+lar.toFixed(3)+' invece di '+V.W);if(r.mn[1]<-.01)err.push(tipo+'.'+p+' sotto terra');if(Math.abs(r.mx[0]+r.mn[0])/2>.05)err.push(tipo+'.'+p+' fuori centro')}}
 if(M.lp)for(const s of['f','r']){const a=M.lp[s];if(!Array.isArray(a)||a.length!==5||a.some(x=>!Number.isFinite(x)))err.push(tipo+'.lp.'+s+' non valido')}
 if(!err.length)console.log('  '+tipo+': '+info.join(', ')+(M.lp?', luci':''));return err}

// ---- sorgenti, Blender, impronte
const impronta=f=>createHash('sha1').update(readFileSync(COMUNE)).update(readFileSync(f)).digest('hex').slice(0,16);
const sorgenti=()=>existsSync(SRC)?readdirSync(SRC).filter(f=>/^[a-z0-9]+\.(py|glb)$/.test(f)).sort():[];
function blender(py,glb){if(!existsSync(PY))throw new Error('Blender (bpy) non installato: bash tools/modelli-installa.sh');
 const r=spawnSync(PY,[py,'--',glb],{encoding:'utf8',cwd:ROOT});if(r.status!==0||!existsSync(glb))throw new Error(basename(py)+' fallito:\n'+((r.stdout||'')+(r.stderr||'')).trim().split('\n').filter(l=>!/MeshOptimizer|INFO:/.test(l)).slice(-12).join('\n'))}
function converti(f,tmp){const file=join(SRC,f),tipo=f.replace(/\.(py|glb)$/,'');let glb=file;if(f.endsWith('.py')){glb=join(tmp,tipo+'.glb');blender(file,glb)}return Object.assign({h:impronta(file)},glbPezzi(glb,f))}
function scriviModelli(M){const righe=Object.keys(M).sort().map(k=>k+':'+JSON.stringify(M[k]).replace(/"(\w+)":/g,'$1:').replace(/"/g,"'")+',');
 mkdirSync(dirname(OUT),{recursive:true});
 writeFileSync(OUT,'// Generato da tools/modelli.mjs (npm run modelli): NON modificare a mano. Modelli dei veicoli in formato NDM1 (decisione 0005).\n// Un tipo che manca qui usa la scocca procedurale del gioco (vehGeo).\nwindow.NDMOD={\n'+righe.join('\n')+(righe.length?'\n':'')+'};\n')}
function leggiModelli(){if(!existsSync(OUT))throw new Error('manca '+OUT);const w={};new Function('window',readFileSync(OUT,'utf8'))(w);if(!w.NDMOD||typeof w.NDMOD!=='object')throw new Error('modelli.js non definisce window.NDMOD');return w.NDMOD}

const arg=process.argv.slice(2);
try{
 if(arg.includes('--tabella')){const c=readFileSync(COMUNE,'utf8');if(!BLOCCO.test(c))throw new Error('blocco @@VT-INIZIO/FINE non trovato in _comune.py');writeFileSync(COMUNE,c.replace(BLOCCO,(a,x,y)=>x+tabellaPy()+y));console.log('VT_MISURE aggiornata in',COMUNE)}
 else if(arg.includes('--verifica')){const err=[],VCLK=classiVCL(),VT=misureVT();
  const c=readFileSync(COMUNE,'utf8'),bl=BLOCCO.exec(c);if(!bl||c.slice(bl.index+bl[1].length,bl.index+bl[0].length-bl[2].length)!==tabellaPy())err.push('VT_MISURE in _comune.py non è uguale a VT del gioco: node tools/modelli.mjs --tabella');
  const M=leggiModelli(),fs=sorgenti(),tipi=fs.map(f=>f.replace(/\.(py|glb)$/,''));
  for(const f of fs){const t=f.replace(/\.(py|glb)$/,'');if(!M[t])err.push(t+': sorgente senza modello in modelli.js (npm run modelli)');else if(M[t].h!==impronta(join(SRC,f)))err.push(t+': modello vecchio, il sorgente è cambiato (npm run modelli)')}
  for(const t in M){if(!tipi.includes(t))err.push(t+': in modelli.js ma senza sorgente in assets-src/veicoli');err.push(...misureOk(t,M[t],VT,VCLK))}
  if(existsSync(PROVA)){const p=JSON.parse(readFileSync(PROVA,'utf8'));for(const t in p)err.push(...misureOk(t,p[t],VT,VCLK))}
  if(err.length){console.log('MODELLI: '+err.length+' errori\n  '+err.join('\n  '));process.exitCode=1}else console.log('modelli ok: '+Object.keys(M).length+' modelli nel gioco'+(existsSync(PROVA)?', prova ok':''))}
 else{const tmp=mkdtempSync(join(tmpdir(),'nd-modelli-'));
  try{const VCLK=classiVCL(),VT=misureVT();
   if(arg.includes('--prova')){const p={panda:converti('_prova.py',tmp)};const e=misureOk('panda',p.panda,VT,VCLK);if(e.length)throw new Error(e.join('\n'));mkdirSync(dirname(PROVA),{recursive:true});writeFileSync(PROVA,JSON.stringify(p)+'\n');console.log('scritto',PROVA)}
   else{const M={};for(const f of sorgenti()){const t=f.replace(/\.(py|glb)$/,'');M[t]=converti(f,tmp);const e=misureOk(t,M[t],VT,VCLK);if(e.length)throw new Error(e.join('\n'))}scriviModelli(M);console.log('scritto',OUT,(readFileSync(OUT).length/1024).toFixed(1)+' KB,',Object.keys(M).length,'modelli')}
  }finally{rmSync(tmp,{recursive:true,force:true})}}
}catch(e){console.error('modelli: '+e.message);process.exitCode=1}

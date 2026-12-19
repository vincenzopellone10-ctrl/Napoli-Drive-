/* Prova del passo NDM2 (Rafele, decisione 0005): formato NDM2 e modelli FUORI da index.html. Una sola finestra, la pagina si ricarica per ogni modo:
 *  1. lettura: il pezzo di prova con 3 ossa e UV (tests/dati/ndm2-prova.json, da assets-src/personaggi/_prova.py) diventa una SkinnedMesh di Three r128
 *     che si piega con le ossa; NDM1 (tests/dati/ndm-prova.json, congelato) si legge ancora;
 *  2. "file": la Panda arriva da assets/veicoli/panda.ndm (come su githack e nel pacchetto) -> livello 0, nessun errore;
 *  3. "dentro": gli stessi pezzi messi dentro window.NDMOD -> impronta IDENTICA a "file" (la strada del file non cambia niente);
 *  4. "tardi": il file arriva dopo l'inizio della partita -> prima Panda procedurale, poi il modello; impronta finale, veicoli e Math.random IDENTICI a "file";
 *  5. "manca": il file non c'è (404) -> Panda procedurale, motivo in ND.NDME, nessun errore; impronta IDENTICA a "senza" (Panda tolta dall'elenco).
 * Uso: node tests/rafele-ndm2.cjs [qualità 1|2, default 1]   (ND_FILE=index per il file compresso) */
const kit=require('./kit.cjs'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const ROOT=kit.ROOT,P2=JSON.parse(fs.readFileSync(path.join(__dirname,'dati/ndm2-prova.json'),'utf8')),P1=JSON.parse(fs.readFileSync(path.join(__dirname,'dati/ndm-prova.json'),'utf8'));
// pezzi della Panda dal file .ndm, in base64 (per il modo "dentro")
const dentro=(()=>{const b=zlib.gunzipSync(fs.readFileSync(path.join(ROOT,'assets/veicoli/panda.ndm'))),jl=b.readUInt32LE(4),J=JSON.parse(b.toString('utf8',8,8+jl)),o0=8+jl+3&~3,M={lp:J.lp};
 for(const p in J.pz){const[a,n]=J.pz[p];M[p]=b.subarray(o0+a,o0+a+n).toString('base64')}return M})();
(async()=>{const q=+(process.argv[2]||1);
 const k=await kit.open({q,seed:4242});
 await k.page.addInitScript(D=>{const m=new URLSearchParams(location.search).get('ndm');if(m!=='dentro'&&m!=='senza')return;let v;
  Object.defineProperty(window,'NDMOD',{configurable:true,set(x){v=x},get(){const o=Object.assign({},v||{});if(m==='senza')delete o.panda;else o.panda=D;return o}})},dentro);
 // il file del modello: normale, trattenuto (tardi) o mancante (404)
 let tieni=null,modoF='';await k.page.route(/panda\.ndm$/,r=>{if(modoF==='manca')return r.fulfill({status:404,body:''});if(modoF==='tardi'){tieni=r;return}return r.continue()});
 const base=k.page.url().split('?')[0];
 const carica=async(m,attendi=true)=>{modoF=m;tieni=null;/*ogni modo parte dallo stesso salvataggio: solo le impostazioni del kit (la partita prima scrive in localStorage)*/await k.page.evaluate(()=>{const s=localStorage.getItem('nd_set');localStorage.clear();if(s)localStorage.setItem('nd_set',s)});await k.page.goto(base+'?ndm='+m);await k.page.waitForFunction(a=>window.ND&&window.ND.G&&(!a||!ND.ndmWait()),attendi,{timeout:90000});
  await k.page.evaluate(()=>{window.__splOn=1;const s=document.getElementById('spl');if(s)s.remove()});await k.seed(4242)};
 const inizio=async()=>{await k.start('story');await k.sim(4)},fine=async()=>{await k.go('toledo');await k.sim(2);await k.render(2)};
 // impronta: chiamate e triangoli di 6 fotogrammi, oggetti e vertici della scena, veicoli (tipo e posizione), mesh dei veicoli, prossimo Math.random della partita
 const impronta=()=>k.eval(()=>{for(let i=0;i<4;i++)ND.drawFrame(1/60);const s={calls:0,tris:0};for(let i=0;i<6;i++){const f=ND.drawFrame(1/60);s.calls+=f.calls;s.tris+=f.tris}let og=0,vt=0;ND.scene.traverse(o=>{og++;if(o.geometry&&o.geometry.attributes.position)vt+=o.geometry.attributes.position.count});
  const VR=ND.VR(),vm=[];for(const t in VR){const R=VR[t];if(R&&R.body)vm.push(t+':'+Object.keys(R).filter(p=>R[p]&&R[p].isInstancedMesh).sort().join('+'))}
  return{calls:s.calls,tri:s.tris,oggetti:og,vertici:vt,veicoli:ND.VEH.map(v=>v.t+'@'+v.x.toFixed(3)+','+v.z.toFixed(3)).join(' '),mesh:vm.join(' '),rnd:Math.random()}});
 const panda=()=>k.eval(()=>{const R=ND.VR().panda;return{l0:!!R.l0,w0:!!R.w0,far:!!R.far,idx:!!R.body.geometry.index,tri1:R.body.geometry.index?R.body.geometry.index.count/3:0,ndme:ND.NDME.slice(),attesa:ND.ndmWait(),lp:JSON.stringify(ND.VT.panda.lp)}});
 const uguali=(n,a,b)=>{for(const c of['calls','tri','oggetti','vertici','veicoli','mesh','rnd'])k.check(n+': '+c,a[c]===b[c],c==='veicoli'||c==='mesh'?(a[c]===b[c]?'uguali':'diversi'):a[c]+' / '+b[c])};

 // ---- 1. lettura NDM2 con le ossa, e NDM1
 const s=await k.eval(([B2,B1])=>{const T=ND.T,o={};const g=ND.ndmGeo(B2.ossa.L0);const A=g.attributes;o.at=Object.keys(A).sort().join(',');o.idx=!!g.index;o.tri=g.index.count/3;const os=g.userData.ossa||[];o.ossa=os.map(b=>b.n+'<'+b.p).join(' ');
  let pesi=1;for(let i=0;i<A.skinWeight.count;i++){const w=A.skinWeight.array.slice(i*4,i*4+4).reduce((a,x)=>a+x,0);if(Math.abs(w-1)>1e-5)pesi=0}o.pesi=pesi;
  let uv=1;for(const x of A.uv.array)if(!(x>=-1e-4&&x<=1+1e-4))uv=0;o.uv=uv;
  // scheletro di Three dalle pose di riposo, legame nella posa di riposo, poi si piega la "gamba" di 90 gradi
  const bones=os.map(b=>{const x=new T.Bone();x.name=b.n;x.position.fromArray(b.t);x.quaternion.fromArray(b.r);x.scale.fromArray(b.s);return x});os.forEach((b,i)=>{if(b.p>=0)bones[b.p].add(bones[i])});
  const m=new T.SkinnedMesh(g,new T.MeshLambertMaterial({skinning:true,color:0xff8800}));bones.forEach((b,i)=>{if(os[i].p<0)m.add(b)});m.updateMatrixWorld(true);m.bind(new T.Skeleton(bones));
  const P=A.position,cima=[],fondo=[];for(let i=0;i<P.count;i++){if(P.getY(i)>.99)cima.push(i);if(P.getY(i)<.01)fondo.push(i)}
  const dove=i=>{const v=new T.Vector3().fromBufferAttribute(P,i);m.boneTransform(i,v);return v};const c0=dove(cima[0]),f0=dove(fondo[0]);
  bones[1].rotation.x=Math.PI/2;m.updateMatrixWorld(true);m.skeleton.update();const c1=dove(cima[0]),f1=dove(fondo[0]);
  o.fermo=c0.distanceTo(new T.Vector3().fromBufferAttribute(P,cima[0]))<1e-4&&f0.distanceTo(f1)<1e-4;o.piega=[c1.x,c1.y,c1.z].map(x=>+x.toFixed(3));
  // disegno vero con lo scheletro (programma con lo skinning), poi via
  m.position.copy(ND.cam.position);m.position.y-=1;ND.scene.add(m);const f=ND.drawFrame(1/60);o.disegno=f.calls>0;ND.scene.remove(m);g.dispose();
  const g1=ND.ndmGeo(B1.panda.L0);o.ndm1=!!g1.index&&!!g1.attributes.vm&&!!g1.attributes.color;g1.dispose();
  let rotto='';try{const b=atob(B2.ossa.L0);ND.ndmGeo(btoa(b.slice(0,b.length-3)))}catch(e){rotto=e.message}o.rotto=rotto;return o},[P2,P1]);
 k.check('NDM2: pezzo con le ossa letto (posizioni, normali, UV, ossa, indici)',s.idx&&s.at==='normal,position,skinIndex,skinWeight,uv',s.at+', '+s.tri+' tri');
 k.check('NDM2: scheletro con nomi e padri',s.ossa==='radice<-1 gamba<0 piede<1',s.ossa);
 k.check('NDM2: pesi che fanno 1 e UV dentro 0..1',s.pesi&&s.uv);
 k.check('NDM2: nella posa di riposo i vertici restano dove sono',s.fermo);
 k.check('NDM2: piegando la gamba la cima si sposta e il fondo no (cima a y 0,2 + 0,5 lungo la gamba piegata)',Math.abs(s.piega[1]-.2)<.02&&Math.abs(Math.abs(s.piega[2])-.8)<.02,JSON.stringify(s.piega));
 k.check('NDM2: la SkinnedMesh si disegna',s.disegno);
 k.check('NDM1 si legge ancora',s.ndm1);
 k.check('NDM2 rotto = errore chiaro',/NDM2/.test(s.rotto),s.rotto);

 // ---- 2. dal file (pagina ricaricata: la parte 1 ha usato Math.random)
 await carica('file');await inizio();await fine();const A=await impronta(),pa=await panda();
 k.check('file: Panda col modello (livello 0, ruote, livello 2, scocca con indici)',pa.l0&&pa.w0&&pa.far&&pa.idx,'triangoli L1 '+pa.tri1);
 k.check('file: nessun modello scartato, nessun file in attesa',!pa.ndme.length&&pa.attesa===0,pa.ndme.join('; '));
 k.log('impronta',JSON.stringify(Object.assign({},A,{veicoli:A.veicoli.split(' ').length+' veicoli',mesh:undefined})));
 await k.shot('rafele-ndm2-file.png');

 // ---- 3. gli stessi pezzi dentro l'elenco
 await carica('dentro');await inizio();await fine();const D=await impronta(),pd=await panda();
 k.check('dentro: modello dall\'elenco, nessun file',pd.l0&&!pd.ndme.length);uguali('dentro = file',D,A);k.check('dentro = file: luci',pd.lp===pa.lp);

 // ---- 4. il file arriva tardi
 await carica('tardi',false);await inizio();
 const t0=await panda();k.check('tardi: prima che arrivi, Panda procedurale e un file in attesa',!t0.l0&&!t0.idx&&t0.attesa===1&&!t0.ndme.length,JSON.stringify(t0));
 k.check('tardi: il file era davvero trattenuto',!!tieni);
 if(tieni){await tieni.continue();tieni=null}await k.page.waitForFunction(()=>!ND.ndmWait(),null,{timeout:30000});
 const t1=await panda();k.check('tardi: arrivato, la Panda prende il modello a partita iniziata',t1.l0&&t1.w0&&t1.idx&&!t1.ndme.length&&t1.lp===pa.lp);
 await fine();const L=await impronta();uguali('tardi = file',L,A);
 k.check('tardi: nessun errore',!(await k.collect()).length);

 // ---- 5. il file non c'è
 await carica('senza');await inizio();await fine();const S=await impronta();
 await carica('manca');await inizio();await fine();const M=await impronta(),pm=await panda();
 k.check('manca: Panda procedurale',!pm.l0&&!pm.idx);
 k.check('manca: il motivo è in ND.NDME',pm.ndme.length===1&&/panda.*404/.test(pm.ndme[0]),pm.ndme.join('; '));
 uguali('manca = senza modello',M,S);
 k.check('manca: veicoli e Math.random uguali a quelli col modello',M.veicoli===A.veicoli&&M.rnd===A.rnd);
 await k.close()})();

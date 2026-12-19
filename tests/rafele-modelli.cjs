/* Prova dei modelli 3D dei veicoli in formato NDM1 (Rafele, decisione 0005 passo 1). Una sola finestra, la pagina si ricarica per ogni modo:
 *  1. "vuoto" (window.NDMOD = {}: nessun modello; dal 18/12 c'è la Panda 2012 di Totonno, dal 19/12 in assets/veicoli/panda.ndm: la prova del file è tests/rafele-ndm2.cjs) e "nessuno" (window.NDMOD assente): città, veicoli, chiamate e triangoli UGUALI;
 *  2. "prova": la scocca di prova (tests/dati/ndm-prova.json, da assets-src/veicoli/_prova.py) al posto della Panda, SOLO in questa prova:
 *     livello 0 vicino, livello 1 a media distanza, livello 2 lontano; ruote del modello che girano e sterzano; luci del modello; danni e vernice;
 *  3. "rotto": modello guasto -> resta la Panda procedurale, nessun errore, motivo in ND.NDME;
 *  4. build in una copia con il modello di prova dentro: misura quanto cresce index.html.
 * Uso: node tests/rafele-modelli.cjs [qualità 1|2, default 1]   (ND_FILE=index per il file compresso; il punto 4 solo con src)
 *      ND_IMPRONTA=1 node tests/rafele-modelli.cjs  -> stampa solo l'impronta del modo "vuoto" (per confrontarla con un'altra versione del gioco). */
const kit=require('./kit.cjs'),fs=require('fs'),path=require('path'),os=require('os'),{spawnSync}=require('child_process');
const ROOT=kit.ROOT,PROVA=JSON.parse(fs.readFileSync(path.join(__dirname,'dati/ndm-prova.json'),'utf8'));
(async()=>{const q=+(process.argv[2]||1);
 const k=await kit.open({q,seed:4242,log:!process.env.ND_IMPRONTA});
 // modo scelto dall'indirizzo (?ndm=…) prima che parta il gioco: nessuno = NDMOD assente, prova = + scocca di prova, rotto = + modello guasto
 await k.page.addInitScript(P=>{const m=new URLSearchParams(location.search).get('ndm');if(!m)return;let v;
  const rotto={panda:{L0:'Tk RNMQ==',L1:P.panda.L1.slice(0,400),R0:P.panda.R0}};
  Object.defineProperty(window,'NDMOD',{configurable:true,set(x){v=x},get(){return m==='nessuno'?undefined:m==='vuoto'?{}:Object.assign({},v||{},m==='prova'?P:rotto)}})},PROVA);
 const base=k.page.url().split('?')[0],modo=async m=>{await k.page.goto(base+'?ndm='+m);await k.page.waitForFunction(()=>window.ND&&window.ND.G,null,{timeout:90000});
  await k.page.evaluate(()=>{window.__splOn=1;const s=document.getElementById('spl');if(s)s.remove()});if(k.seedN!=null)await k.seed(k.seedN);await k.start('story');await k.sim(4);await k.go('toledo');await k.sim(2);await k.render(2)};
 // impronta: chiamate e triangoli di 6 fotogrammi, oggetti e vertici della scena, veicoli (tipo e posizione), mesh dei veicoli
 const impronta=()=>k.eval(()=>{for(let i=0;i<4;i++)ND.drawFrame(1/60);const s={calls:0,tris:0};for(let i=0;i<6;i++){const f=ND.drawFrame(1/60);s.calls+=f.calls;s.tris+=f.tris}/*6 fotogrammi di fila: le ombre si aggiornano a turni (frameN%2, %3)*/let og=0,vt=0;ND.scene.traverse(o=>{og++;if(o.geometry&&o.geometry.attributes.position)vt+=o.geometry.attributes.position.count});
  const VR=ND.VR(),vm=[];for(const t in VR){const R=VR[t];if(R&&R.body)vm.push(t+':'+Object.keys(R).filter(p=>R[p]&&R[p].isInstancedMesh).sort().join('+'))}
  return{calls:s.calls,tri:s.tris,oggetti:og,vertici:vt,veicoli:ND.VEH.map(v=>v.t+'@'+v.x.toFixed(2)+','+v.z.toFixed(2)).join(' '),mesh:vm.join(' ')}});
 await modo('vuoto');const A=await impronta();
 if(process.env.ND_IMPRONTA){console.log(JSON.stringify(A));await k.browser.close();return}
 k.check('vuoto: NDMOD presente e senza modelli',await k.eval(()=>!!window.NDMOD&&!Object.keys(window.NDMOD).length));
 k.check('vuoto: nessuna mesh di modello (l0, w0, w1, far)',!/\b(l0|w0|w1|far)\b/.test(A.mesh),A.mesh.slice(0,80));
 await modo('nessuno');const B=await impronta();
 for(const c of['calls','tri','oggetti','vertici','veicoli','mesh'])k.check('senza modelli identico al gioco con modelli.js vuoto: '+c,A[c]===B[c],c==='veicoli'||c==='mesh'?(A[c]===B[c]?'uguali':'diversi'):A[c]+' / '+B[c]);
 k.log('impronta',JSON.stringify(Object.assign({},A,{veicoli:A.veicoli.split(' ').length+' veicoli',mesh:undefined})));

 // ---- con la scocca di prova
 await modo('prova');
 const r=await k.eval(([q])=>{const VR=ND.VR(),R=VR.panda,V=ND.VT.panda,T=ND.T,cam=ND.cam.position,o={};
  const at=g=>Object.keys(g.attributes).sort().join(',');o.l0=!!R.l0;o.idx0=R.l0&&!!R.l0.geometry.index;o.idx1=!!R.body.geometry.index;o.at0=R.l0&&at(R.l0.geometry);o.at1=at(R.body.geometry);
  o.mat=R.l0&&R.l0.material===R.body.material&&R.body.material===VR.sedan.body.material;o.w=!!(R.w0&&R.w1);o.far=!!R.far;o.lp=JSON.stringify(V.lp);o.ndme=ND.NDME.slice();
  o.tri0=R.l0&&R.l0.geometry.index.count/3;o.tri1=R.body.geometry.index&&R.body.geometry.index.count/3;
  // una Panda di prova davanti alla telecamera, poi sempre più lontana
  const v=ND.addVeh('panda',cam.x+4,cam.z+4,.3,'parked');if(!v)return o;v.fin=1;v.dz=[.8,0,.3,0];v.spin=0;v.st=0;
  const qui=(m,x,z)=>{if(!m||!m.visible)return -1;const e=new T.Matrix4(),p=new T.Vector3();for(let i=0;i<m.count;i++){m.getMatrixAt(i,e);p.setFromMatrixPosition(e);if(Math.abs(p.x-x)<.01&&Math.abs(p.z-z)<.01)return i}return -1};
  const ruote=m=>{if(!m||!m.visible)return[];const e=new T.Matrix4(),p=new T.Vector3(),a=[];for(let i=0;i<m.count;i++){m.getMatrixAt(i,e);p.setFromMatrixPosition(e);if(Math.hypot(p.x-v.x,p.z-v.z)<2.5)a.push(Array.from(e.elements))}return a};
  const dove=d=>{v.x=cam.x+d*.7071;v.z=cam.z+d*.7071;v.y=ND.groundY(v.x,v.z);v.lm=null;ND.drawFrame(1/60);return{l0:qui(R.l0,v.x,v.z),l1:qui(R.body,v.x,v.z),l2:qui(R.far,v.x,v.z),lod:ND.VR().lod.some(m=>qui(m,v.x,v.z)>=0)}};
  o.vicino=dove(6);
  if(o.vicino.l0>=0){const i=o.vicino.l0,a=R.l0.geometry.attributes;o.iRM=Array.from(a.iRM.array.slice(i*3,i*3+3));o.iDm=Array.from(a.iDm.array.slice(i*4,i*4+4));
   const c=new T.Color();R.l0.getColorAt(i,c);o.col=Math.abs(c.r-v.col.r)+Math.abs(c.g-v.col.g)+Math.abs(c.b-v.col.b)<1e-4;
   const w0=ruote(R.w0);o.nr=w0.length;v.spin=1.2;ND.drawFrame(1/60);const w1=ruote(R.w0);v.st=.4;ND.drawFrame(1/60);const w2=ruote(R.w0);
   const diff=(a,b)=>a.length===b.length&&a.some((m,j)=>m.some((x,h)=>Math.abs(x-b[j][h])>1e-4));o.gira=diff(w0,w1);
   // sterzo: cambiano solo le anteriori (2 su 4), la posizione delle ruote resta quella
   let cs=0,pos=1;for(let j=0;j<w1.length;j++){if(w1[j].some((x,h)=>Math.abs(x-w2[j][h])>1e-4))cs++;if(Math.abs(w1[j][12]-w2[j][12])+Math.abs(w1[j][14]-w2[j][14])>1e-3)pos=0}o.sterza=cs;o.ruotefisse=pos;
   o.raggio=w1.length?Math.hypot(w1[0][4],w1[0][5],w1[0][6])*R.w0.rr:0}
  o.medio=dove(q>=2?60:45);o.lontano=dove(200);
  // il giocatore guida la Panda: livello 0 anche col posto pieno
  v.x=cam.x+40;v.z=cam.z;ND.enterVeh(v);ND.drawFrame(1/60);ND.drawFrame(1/60);o.guida=qui(R.l0,v.x,v.z)>=0;ND.exitVeh();
  o.n0max=[0,4,8][q];o.n0=R.l0?R.l0.count:-1;return o},[q]);
 k.check('prova: livello 0 creato, con indici',r.l0&&r.idx0,'triangoli '+r.tri0);
 k.check('prova: livello 1 del modello al posto della scocca procedurale',r.idx1,'triangoli '+r.tri1);
 k.check('prova: stessi attributi dei veicoli di oggi (color, vm, iRM, iDm, iDs)',r.at0===r.at1&&/color/.test(r.at0)&&/iDm/.test(r.at0)&&/iDs/.test(r.at0)&&/iRM/.test(r.at0)&&/vm/.test(r.at0),r.at0);
 k.check('prova: stesso materiale VMAT delle altre auto',r.mat);
 k.check('prova: ruote e livello 2 del modello presenti',r.w&&r.far);
 k.check('prova: punti delle luci presi dal modello',r.lp===JSON.stringify(PROVA.panda.lp),r.lp);
 k.check('prova: nessun modello scartato',!r.ndme.length,r.ndme.join('; '));
 k.check('prova: a 6 m livello 0',r.vicino&&r.vicino.l0>=0&&r.vicino.l1<0,JSON.stringify(r.vicino));
 k.check('prova: a media distanza livello 1',r.medio&&r.medio.l1>=0&&r.medio.l0<0,JSON.stringify(r.medio));
 k.check('prova: a 200 m livello 2 del modello (non la sagoma comune)',r.lontano&&r.lontano.l2>=0&&!r.lontano.lod,JSON.stringify(r.lontano));
 k.check('prova: vernice e sporco per istanza (iRM: opaca=1)',r.iRM&&r.iRM[0]===1&&r.iRM[2]>0,JSON.stringify(r.iRM));
 k.check('prova: danni per istanza (iDm)',r.iDm&&Math.abs(r.iDm[0]-.8)<1e-6&&Math.abs(r.iDm[2]-.3)<1e-6,JSON.stringify(r.iDm));
 k.check('prova: colore del veicolo',r.col);
 k.check('prova: 4 ruote del modello vicino alla Panda',r.nr===4,r.nr);
 k.check('prova: le ruote girano',r.gira);
 k.check('prova: sterzano solo le 2 anteriori, senza spostarsi',r.sterza===2&&r.ruotefisse,'cambiate '+r.sterza);
 k.check('prova: raggio della ruota = raggio di VT (0,33)',Math.abs(r.raggio-.33)<.005,r.raggio&&r.raggio.toFixed(3));
 k.check('prova: la Panda del giocatore è sempre al livello 0',r.guida);
 k.check('prova: livello 0 entro il tetto della qualità',r.n0<=r.n0max,r.n0+' su '+r.n0max);
 const P=await impronta();k.log('con il modello di prova: chiamate',P.calls,'(vuoto',A.calls+'), triangoli',P.tri,'(vuoto',A.tri+')');
 await k.sim(3);await k.render(3);await k.shot('rafele-modelli-prova.png');

 // ---- modello rotto: riserva procedurale
 await modo('rotto');
 const z=await k.eval(()=>{const R=ND.VR().panda;return{l0:!!R.l0,w0:!!R.w0,idx:!!R.body.geometry.index,ndme:ND.NDME.slice(),n:ND.VEH.filter(v=>v.t==='panda').length}});
 k.check('rotto: resta la Panda procedurale (niente livello 0, scocca senza indici)',!z.l0&&!z.w0&&!z.idx);
 k.check('rotto: il motivo è scritto in ND.NDME',z.ndme.length===1&&/panda/.test(z.ndme[0]),z.ndme.join('; '));
 await k.sim(2);await k.render(2);

 // ---- build con il modello di prova dentro (copia leggera, come npm run check): quanto pesa
 if((process.env.ND_FILE||'src')==='src'){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nd-modelli-'));
  try{fs.cpSync(path.join(ROOT,'src'),path.join(tmp,'src'),{recursive:true});for(const f of['build.mjs','package.json'])fs.cpSync(path.join(ROOT,f),path.join(tmp,f));fs.symlinkSync(path.join(ROOT,'node_modules'),path.join(tmp,'node_modules'));
   fs.mkdirSync(path.join(tmp,'assets/veicoli'),{recursive:true});const b=n=>spawnSync(process.execPath,['build.mjs'],{cwd:tmp,encoding:'utf8'}),sz=()=>fs.statSync(path.join(tmp,'index.html')).size;
   fs.cpSync(path.join(ROOT,'assets/veicoli'),path.join(tmp,'assets/veicoli'),{recursive:true});/*NDM2: l'elenco e i file .ndm*/let x=b();k.check('build con modelli.js di oggi',x.status===0,(x.stderr||'').trim().split('\n').pop());const s0=sz();
   fs.writeFileSync(path.join(tmp,'assets/veicoli/modelli.js'),'window.NDMOD='+JSON.stringify(PROVA)+';\n');x=b();k.check('build con il modello di prova',x.status===0,(x.stderr||'').trim().split('\n').pop());const s1=sz();
   const h=fs.readFileSync(path.join(tmp,'index.html'),'utf8');k.check('index.html: modello dentro il file, nessun <script src> verso modelli.js',h.includes(PROVA.panda.L0.slice(0,40))&&!/<script[^>]*src="[^"]*modelli\.js/.test(h)/*NDM2: il gioco nomina modelli.js per trovare la cartella dei file, conta solo che non ci sia un <script src>*/);
   k.log('index.html: oggi',(s0/1024).toFixed(0),'KB; con il modello di prova (L0',PROVA.panda.L0.length>>10,'KB, L1, L2, R0, R1 in base64)',(s1/1024).toFixed(0),'KB: +'+((s1-s0)/1024).toFixed(0),'KB')}
  finally{fs.rmSync(tmp,{recursive:true,force:true})}}
 await k.close()})();

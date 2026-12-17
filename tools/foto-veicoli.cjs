/* Totonno 17/12 (mandato "Salto grafico: veicoli riconoscibili", Fase 1): foto e misure dei veicoli, ripetibili.
 * Serve per il PRIMA e per il DOPO: stessa piazza, stessa ora (12:00, sole), niente pioggia, stessa telecamera (fov 35, angoli e distanze fissi
 * calcolati dalle misure del veicolo), stesso seme. Le foto prendono solo la tela del gioco (niente HUD).
 *
 * Uso:
 *   node tools/foto-veicoli.cjs misure [q]        -> tabella: triangoli vicino/lontano, memoria, chiamate in più per tipo, frequenza nel traffico in 3 zone (q default 2)
 *   node tools/foto-veicoli.cjs foto [prefisso]   -> rapporti/foto/<prefisso>-*.png (default prefisso "veicoli-prima"), qualità Alta
 *   node tools/foto-veicoli.cjs foto dopo panda   -> solo i tipi indicati (es. dopo il prototipo: veicoli-dopo-panda.png); parti speciali: file, traffico, distanze
 * Variabili: ND_FILE=index per provare il gioco compresso; ND_SEED per un altro seme.
 * NOTA: browser senza scheda grafica (SwiftShader): le foto sono fedeli, i tempi NO (regola C5). Le prove fps si fanno sull'iPhone.
 */
'use strict';
const kit=require('../tests/kit.cjs'),path=require('path'),fs=require('fs');
const MODE=process.argv[2]||'foto',ROOT=kit.ROOT,OUT=path.join(ROOT,'rapporti/foto');
// tipi con una scheda 2x2 (frontale, laterale, 3/4 anteriore, 3/4 posteriore). Gli altri compaiono nelle file di confronto.
const SHEET=['panda','c500','sedan','taxi','pol','suv','sport','merc','van','amb','ape','bus','moto','scoot','tmax'];
const CARS=['c500','panda','sedan','merc','sport','suv','van','ape'],TWO=['bici','mono','moto','scoot','tmax','msport','enduro'];
// angoli della telecamera rispetto al muso (gradi, 0 = davanti) e quota
const VIEWS=[['frontale',0],['laterale',90],['tre quarti anteriore',38],['tre quarti posteriore',148]];
const STUDIO={x:-59,z:62};// Plebiscito (kit.POINTS.plebiscito): piazza grande e piana

async function setup(k){
 await k.start('story');await k.sim(1);await k.go({x:STUDIO.x+40,z:STUDIO.z+40});
 await k.eval(()=>{const G=ND.G;G.paused=true;ND.rain(0);G.gh=Math.floor(G.gh/24)*24+12;G.tod=12;ND.applyLight(12);
  // telecamera libera per le foto: camUpdate scrive posizione, mira e fov; qui si sostituiscono finché __fc è acceso
  const c=ND.cam,ps=c.position.set.bind(c.position),la=c.lookAt.bind(c);let fov=c.fov;
  c.position.set=function(x,y,z){const f=window.__fc;return f?ps(f.p[0],f.p[1],f.p[2]):ps(x,y,z)};
  c.lookAt=function(x,y,z){const f=window.__fc;return f?la(f.t[0],f.t[1],f.t[2]):la(x,y,z)};
  Object.defineProperty(c,'fov',{get(){return window.__fc?window.__fc.fov:fov},set(v){fov=v},configurable:true});
  {const st=document.createElement('style');st.textContent='body *{visibility:hidden!important}#c{visibility:visible!important}';document.head.appendChild(st)}/*foto senza HUD*/
  window.__clear=(x,z,r)=>{for(const v of ND.VEH.slice())if(v!==ND.P.veh&&Math.hypot(v.x-x,v.z-z)<r)ND.delVeh(v)};
  // passanti fuori dall'inquadratura (solo per le foto: il gioco è in pausa)
  window.__peds=(x,z,r)=>{for(const c of ND.CH)if(c!==ND.P.ch&&!c.ride&&Math.hypot(c.x-x,c.z-z)<r){c.x+=400;c.z+=400}};
  window.__put=(t,x,z,h,col)=>{const V=ND.VT[t],v=ND.addVeh(t,x,z,h,'free',col!=null?col:V.cols[0]);if(v){v.parked=1;v.y=ND.groundY(x,z)}return v}})}

async function shoot(k,cam,file){await k.eval(f=>{window.__fc=f;ND.cam.updateProjectionMatrix()},cam);await k.render(3);
 const b=await k.page.locator('#c').screenshot();await k.eval(()=>{window.__fc=null;ND.cam.updateProjectionMatrix()});if(file)fs.writeFileSync(file,b);return b}

// pagina di composizione: immagini in griglia con didascalie, poi una foto unica
async function sheet(k,title,imgs,cols,file){const pg=await k.browser.newPage({viewport:{width:1600,height:100},deviceScaleFactor:1});
 const html='<body style="margin:0;background:#111;color:#eee;font:16px sans-serif"><div style="padding:6px 10px;font-weight:bold">'+title+'</div><div style="display:grid;grid-template-columns:repeat('+cols+',1fr);gap:4px;padding:4px">'
  +imgs.map(([cap,b])=>'<div><img style="width:100%;display:block" src="data:image/png;base64,'+b.toString('base64')+'"><div style="padding:2px 4px;font-size:14px">'+cap+'</div></div>').join('')+'</div></body>';
 await pg.setContent(html);await pg.waitForTimeout(100);await pg.screenshot({path:file,fullPage:true});await pg.close();k.log('foto: '+path.relative(ROOT,file))}

function camFor(V,deg,h,X,Z,two){const L=V.L,Wd=V.W,H=two?1.2:(V.prof?Math.max(...V.prof.map(p=>p[1])):1.5);
 const a=h+deg*Math.PI/180,side=Math.abs(Math.sin(deg*Math.PI/180)),span=Math.max(H*1.25,(side*L+(1-side)*Wd)*0.62+0.25),d=span/Math.tan(17.5*Math.PI/180)+L*.15;
 const ty=H*.45;return{p:[X+Math.sin(a)*d,ty+Math.max(.9,H*.55)+d*.06,Z+Math.cos(a)*d],t:[X,ty,Z],fov:35}}

async function foto(k,pre,only){fs.mkdirSync(OUT,{recursive:true});const X=STUDIO.x,Z=STUDIO.z,H0=2.1;// muso verso nord-ovest: il sole di mezzogiorno illumina frontale e fiancata
 const all=!(only&&only.length),want=x=>all||only.includes(x),list=all?SHEET:only.filter(t=>SHEET.includes(t));/*parti speciali: file, traffico, distanze*/
 for(const t of list){await k.eval(([X,Z])=>{__clear(X,Z,90);__peds(X,Z,40)},[X,Z]);const V=await k.eval(([t,X,Z,h])=>{const v=__put(t,X,Z,h);const V=ND.VT[t];return v?{L:V.L,W:V.W,prof:V.prof||null,two:!!V.two,n:V.n}:null},[t,X,Z,H0]);
  if(!V){k.check('veicolo '+t,0);continue}const imgs=[];for(const[cap,deg]of VIEWS)imgs.push([cap,await shoot(k,camFor(V,deg,H0,X,Z,V.two))]);
  await sheet(k,t+' · '+V.n+' · Alta, 12:00, Plebiscito',imgs,2,path.join(OUT,pre+'-'+t+'.png'))}
 // file di confronto: ogni veicolo di fianco e di tre quarti alla STESSA distanza e scala (riconoscibilità per forma e proporzioni)
 if(want('file'))for(const[nm,L,d,ty]of[['fila-auto',CARS,8.5,.85],['fila-due-ruote',TWO,4.6,.7]]){const imgs=[];
  for(const t of L){await k.eval(([X,Z])=>{__clear(X,Z,90);__peds(X,Z,40)},[X,Z]);const n=await k.eval(([t,X,Z,h])=>{const v=__put(t,X,Z,h);return v?v.V.n:null},[t,X,Z,H0]);if(!n)continue;
   for(const[cap,deg]of[['di fianco',90],['tre quarti',38]]){const a=H0+deg*Math.PI/180;imgs.push([t+' · '+n+' · '+cap,await shoot(k,{p:[X+Math.sin(a)*d,ty+.55,Z+Math.cos(a)*d],t:[X,ty,Z],fov:35})])}}
  await sheet(k,nm+' · stessa distanza ('+d+' m) e stessa scala · Alta, 12:00',imgs,4,path.join(OUT,pre+'-'+nm+'.png'))}
 // traffico vero (seme fisso): telecamera a 7 m d'altezza dietro il giocatore, dopo 40 s di simulazione
 if(want('traffico'))for(const[nm,pt]of[['traffico-toledo','toledo'],['traffico-garibaldi','garibaldi']]){await k.eval(()=>{ND.G.paused=false});await k.go(pt);await k.sim(40);
  const c=await k.eval(()=>{ND.G.paused=true;const P=ND.P,G=ND.G;G.tod=12;ND.applyLight(12);let best=null,bd=1e9;for(const v of ND.VEH){if(v.state!=='traffic')continue;const d=Math.hypot(v.x-P.x,v.z-P.z);if(d<bd){bd=d;best=v}}
   const v=best||P.ch,fx=Math.sin(v.h||0),fz=Math.cos(v.h||0);return{p:[v.x-fx*14+fz*4,6.5,v.z-fz*14-fx*4],t:[v.x+fx*25,1,v.z+fz*25],fov:50}});
  const b=await shoot(k,c);await sheet(k,nm+' · Alta, 12:00, dopo 40 s di traffico (seme fisso)',[['vicino al giocatore',b]],1,path.join(OUT,pre+'-'+nm+'.png'))}
 // distanza: gli stessi veicoli a 15, 45 e 100 m verso il mare (piazza aperta). VNEAR si misura in |dx|+|dz|: a 100 m in diagonale = 136 > 110 (Alta) -> sagoma condivisa
 if(!want('distanze'))return;await k.eval(()=>{ND.G.paused=true});
 const U=[Math.sin(H0+Math.PI/2+Math.PI),Math.cos(H0+Math.PI/2+Math.PI)],Pp=[U[1],-U[0]];
 await k.eval(([X,Z,U,Pp])=>{__clear(X,Z,300);__peds(X,Z,140);const h=Math.atan2(-U[0],-U[1])+.6;['panda','sedan','van','moto'].forEach((t,i)=>{for(const d of[12,40,85]){const o=(i-1.5)*(3.6+d*.12);__put(t,X+U[0]*d+Pp[0]*o,Z+U[1]*d+Pp[1]*o,h)}})},[X,Z,U,Pp]);
 const fb=await shoot(k,{p:[X-U[0]*4,4,Z-U[1]*4],t:[X+U[0]*50,.5,Z+U[1]*50],fov:40});
 await sheet(k,'distanza · panda, berlina, furgone, motorino a 12, 40 e 85 m (Alta: VNEAR 110 m in |dx|+|dz|: la fila a 85 m in diagonale = 116, gia\' sagoma condivisa)',[['fov 40, altezza 4 m',fb]],1,path.join(OUT,pre+'-distanze.png'))}

async function misure(k,q){
 const r=await k.eval(()=>{const VR=ND.VR(),VT=ND.VT,o={types:{},lod:[],wheels:0,wheels2:0,lamp:0};const tri=g=>g?(g.index?g.index.count:g.attributes.position.count)/3:0;
  for(const t in VT){const R=VR[t];if(!R)continue;const g=R.body.geometry,V=VT[t];g.computeBoundingBox();const b=g.boundingBox;
   o.types[t]={n:V.n,cat:V.two?'2r':V.lodF===1?'grande':'auto',tri:tri(g),vert:g.attributes.position.count,kb:Math.round(g.attributes.position.count*13*4/1024),cap:R.n,lod:V.lodF,dim:[+(b.max.z-b.min.z).toFixed(2),+(b.max.x-b.min.x).toFixed(2),+b.max.y.toFixed(2)],wh:V.wh.length*(V.two||V.wh.some(w=>w[2])?1:2)-(V.wh.some(w=>w[2])?0:0),w2:!!V.w2,bar:!!R.bar,prof:V.prof?JSON.stringify(V.prof).length:0}}
  o.lod=VR.lod.map(m=>tri(m.geometry));o.wheels=tri(VR.wheels.geometry);o.wheels2=tri(VR.wheels2.geometry);o.lamp=[tri(VR.lf.geometry),tri(VR.lr.geometry)];
  o.mat=VR.panda.body.material.type;o.progs=ND.ren.info.programs.length;return o});
 // parcheggiati in tutta la mappa (PARKED, dopo il taglio a 340) e frequenza nel traffico: 3 zone, 120 s ciascuna, conteggio ogni 5 s dei veicoli entro 150 m
 const park=await k.eval(()=>{const o={};for(const v of ND.VEH)if(v.state==='parked')o[v.t]=(o[v.t]||0)+1;return o});await k.eval(()=>{ND.G.paused=false});
 const zones={};for(const z of['toledo','garibaldi','aversa']){await k.go(z);await k.sim(20);const tr={},pk={},near={},vt=[0,0,0,0];let samp=0;/*vt: veicoli disegnati vicini, lontani (sagoma), triangoli dei veicoli nel passaggio principale (vicini, lontani)*/
  for(let s=0;s<120;s+=5){await k.sim(5);samp++;if(s%20===0){await k.render(1);const c=await k.eval(()=>{const VR=ND.VR(),tri=g=>g.attributes.position.count/3;let n=0,t=0,f=0,tf=0;for(const k in ND.VT){const R=VR[k];n+=R.nn;t+=R.nn*tri(R.body.geometry)}t+=VR.wheels.count*tri(VR.wheels.geometry)+VR.wheels2.count*tri(VR.wheels2.geometry);VR.lod.forEach(m=>{f+=m.count;tf+=m.count*tri(m.geometry)});return[n,f,t,tf]});for(let i=0;i<4;i++)vt[i]+=c[i]/6}const a=await k.eval(()=>{const P=ND.P,o=[];for(const v of ND.VEH){const d=Math.hypot(v.x-P.x,v.z-P.z);if(d<150)o.push([v.t,v.state,d<30?1:0])}return o});
   for(const[t,st,n]of a){const m=st==='traffic'?tr:st==='parked'?pk:null;if(m)m[t]=(m[t]||0)+1;if(n)near[t]=(near[t]||0)+1}}
  for(const m of[tr,pk,near])for(const t in m)m[t]=+(m[t]/samp).toFixed(2);zones[z]={traffico:tr,parcheggiati:pk,entro30m:near,disegnati:{vicini:+vt[0].toFixed(1),lontani:+vt[1].toFixed(1),triVicini:Math.round(vt[2]),triLontani:Math.round(vt[3])}}}
 // chiamate in più per un veicolo vicino del tipo (ombre comprese), rispetto alla piazza vuota: media di 4 fotogrammi (la cascata lontana delle ombre si aggiorna a fotogrammi alterni) e mesh dei veicoli visibili
 await k.go({x:STUDIO.x,z:STUDIO.z});
 const dc=await k.eval(([X,Z])=>{ND.G.paused=true;const VR=ND.VR(),o={};const clr=()=>{for(const v of ND.VEH.slice())if(v!==ND.P.veh&&Math.abs(v.x-X)+Math.abs(v.z-Z)<400)ND.delVeh(v)};
  const vis=()=>{let n=0;for(const k in VR){const R=VR[k];for(const m of Array.isArray(R)?R:R&&R.isMesh?[R]:R?[R.body,R.bar]:[])if(m&&m.visible)n++}return n};
  const avg=()=>{let c=0,t=0;for(let i=0;i<4;i++){const s=ND.drawFrame(0);c+=s.calls;t+=s.tris}return[c/4,t/4,vis()]};
  clr();avg();const b=avg();o.base=b;
  for(const t in ND.VT){clr();const v=ND.addVeh(t,X+8,Z+8,.5,'free');if(!v)continue;v.parked=1;avg();const s=avg();o[t]=[s[0]-b[0],Math.round(s[1]-b[1]),s[2]-b[2]];ND.delVeh(v)}ND.G.paused=false;return o},[STUDIO.x,STUDIO.z]);
 return{q,inv:r,park,dc,zones}}

(async()=>{const q=MODE==='misure'?(process.argv[3]==null?2:+process.argv[3]):2;
 const k=await kit.open({q,seed:4242,w:800,h:500,log:true});await setup(k);
 if(MODE==='misure'){const m=await misure(k,q);console.log(JSON.stringify(m,null,1))}
 else await foto(k,process.argv[3]||'veicoli-prima',process.argv.slice(4));
 k.check('nessun errore',(await k.collect()).length===0,k.errors().join(' | '));await k.close()})();

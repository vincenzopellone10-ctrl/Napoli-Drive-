/* Totonno 18/12 (decisione 0005, Panda 2012): foto del modello di un tipo di veicolo, ripetibili (seme fisso, Plebiscito, Alta).
 * Uso: node tools/foto-panda.cjs [prefisso] [tipo] [parti]   -> rapporti/foto/<prefisso>-<parte>.png
 *   parti (separate da virgola, default tutte): viste (frontale, posteriore, laterale, dall'alto, 3/4 ant., 3/4 post.), notte, pioggia, distanze, abitacolo, dettagli
 * Variabili: ND_FILE=index|src|<percorso del gioco>; ND_FOTO=<cartella> (default rapporti/foto); ND_Q=2|1.
 * NOTA: browser senza scheda grafica (SwiftShader): le foto sono fedeli, i tempi NO.
 */
'use strict';
const kit=require('../tests/kit.cjs'),path=require('path'),fs=require('fs');
const PRE=process.argv[2]||'panda2012-dopo',TIPO=process.argv[3]||'panda',PARTI=(process.argv[4]||'viste,notte,pioggia,distanze,abitacolo,dettagli').split(',');
const OUT=process.env.ND_FOTO||path.join(kit.ROOT,'rapporti/foto'),X=-59,Z=62,H0=2.1;
async function shoot(k,cam){await k.eval(f=>{window.__fc=f;ND.cam.updateProjectionMatrix()},cam);await k.render(3);const b=await k.page.locator('#c').screenshot();await k.eval(()=>{window.__fc=null});return b}
async function sheet(k,title,imgs,cols,file){const pg=await k.browser.newPage({viewport:{width:1600,height:100},deviceScaleFactor:1});
 await pg.setContent('<body style="margin:0;background:#111;color:#eee;font:16px sans-serif"><div style="padding:6px 10px;font-weight:bold">'+title+'</div><div style="display:grid;grid-template-columns:repeat('+cols+',1fr);gap:4px;padding:4px">'+imgs.map(([c,b])=>'<div><img style="width:100%;display:block" src="data:image/png;base64,'+b.toString('base64')+'"><div style="padding:2px 4px;font-size:14px">'+c+'</div></div>').join('')+'</div></body>');
 await pg.waitForTimeout(100);await pg.screenshot({path:file,fullPage:true});await pg.close();k.log('foto: '+file)}
// telecamera attorno al veicolo: deg 0 = davanti; alto = quota in più
function cam(V,deg,d,alt,ty,fov){const a=H0+deg*Math.PI/180;return{p:[X+Math.sin(a)*d,ty+alt,Z+Math.cos(a)*d],t:[X,ty,Z],fov:fov||35}}
(async()=>{const q=+(process.env.ND_Q||2),f=process.env.ND_FILE||'src';
 const k=await kit.open({q,seed:4242,w:800,h:500,log:true,file:f});
 await k.start('story');await k.sim(1);await k.go({x:X+40,z:Z+40});
 await k.eval(()=>{const G=ND.G;G.paused=true;ND.rain(0);G.gh=Math.floor(G.gh/24)*24+12;G.tod=12;ND.applyLight(12);
  const c=ND.cam,ps=c.position.set.bind(c.position),la=c.lookAt.bind(c);let fov=c.fov;
  c.position.set=function(x,y,z){const f=window.__fc;return f?ps(f.p[0],f.p[1],f.p[2]):ps(x,y,z)};c.lookAt=function(x,y,z){const f=window.__fc;return f?la(f.t[0],f.t[1],f.t[2]):la(x,y,z)};
  Object.defineProperty(c,'fov',{get(){return window.__fc?window.__fc.fov:fov},set(v){fov=v},configurable:true});
  {const st=document.createElement('style');st.textContent='body *{visibility:hidden!important}#c{visibility:visible!important}';document.head.appendChild(st)}
  window.__clear=(x,z,r)=>{for(const v of ND.VEH.slice())if(v!==ND.P.veh&&Math.hypot(v.x-x,v.z-z)<r)ND.delVeh(v)};
  window.__peds=(x,z,r)=>{for(const c of ND.CH)if(c!==ND.P.ch&&!c.ride&&Math.hypot(c.x-x,c.z-z)<r){c.x+=400;c.z+=400}};
  window.__put=(t,x,z,h,col,on)=>{const V=ND.VT[t],v=ND.addVeh(t,x,z,h,'free',col!=null?col:V.cols[0]);if(v){v.parked=on?0:1;v.moved=on?1:0;v.y=ND.groundY(x,z);v.dk=.12}return v}});
 const put=async(col,on)=>k.eval(([t,X,Z,h,col,on])=>{__clear(X,Z,90);__peds(X,Z,40);const v=__put(t,X,Z,h,col,on);return v?{n:v.V.n,L:v.V.L}:null},[TIPO,X,Z,H0,col,on]);
 const ora=async(h,pioggia)=>k.eval(([h,p])=>{const G=ND.G;G.gh=Math.floor(G.gh/24)*24+h;G.tod=h;ND.applyLight(h);ND.rain(p?1:0);if(p&&ND.MTO){for(let i=0;i<240;i++)ND.sim(1/60)}},[h,pioggia]);
 fs.mkdirSync(OUT,{recursive:true});const ty=.75;
 if(PARTI.includes('viste')){const V=await put(0xc0392b);const imgs=[];
  for(const[c,deg,d,alt]of[['frontale',0,7.5,.35],['posteriore',180,7.5,.35],['laterale',90,8.5,.2],['dall\'alto',35,6.5,5.5],['tre quarti anteriore',38,7.2,.6],['tre quarti posteriore',148,7.2,.6]])imgs.push([c,await shoot(k,cam(V,deg,d,alt,ty))]);
  await sheet(k,TIPO+' · '+V.n+' · Alta, 12:00, Plebiscito (rosso, pulita)',imgs,3,path.join(OUT,PRE+'-viste.png'))}
 if(PARTI.includes('dettagli')){await put(0xf0ece2);const imgs=[];/*telecamera e mira relative all'auto: (lato, su, avanti) in metri*/
  const rel=async(p,t,fov)=>k.eval(([p,t,fov])=>{const v=ND.VEH[ND.VEH.length-1],s=Math.sin(v.h),c=Math.cos(v.h),L=a=>[v.x+a[0]*c+a[2]*s,v.y+a[1],v.z-a[0]*s+a[2]*c];return{p:L(p),t:L(t),fov}},[p,t,fov]);
  for(const[c,p,t]of[['muso (fari a goccia, griglia, fendinebbia)',[1.2,.9,4.2],[0,.6,1.7]],['coda (fanali verticali, portellone)',[-1.3,1.3,-4.4],[0,.9,-1.8]],['ruota anteriore e passaruota',[2.4,.55,1.9],[.7,.35,1.18]],['abitacolo dal finestrino',[2.3,1.45,-.3],[0,.95,.1]]])imgs.push([c,await shoot(k,await rel(p,t,40))]);
  await sheet(k,TIPO+' · dettagli da vicino · Alta, 12:00 (bianca)',imgs,2,path.join(OUT,PRE+'-dettagli.png'))}
 if(PARTI.includes('notte')){await ora(22);const V=await put(0x2c3e50,1);const imgs=[];
  for(const[c,deg]of[['notte, tre quarti anteriore',30],['notte, tre quarti posteriore',150]])imgs.push([c,await shoot(k,cam(V,deg,7,.6,ty))]);
  await sheet(k,TIPO+' · notte (22:00), luci accese · Alta',imgs,2,path.join(OUT,PRE+'-notte.png'));await ora(12)}
 if(PARTI.includes('pioggia')){await ora(15,1);const V=await put(0x7f8c8d,1);const imgs=[];
  for(const[c,deg]of[['pioggia, tre quarti anteriore',38],['pioggia, laterale',95]])imgs.push([c,await shoot(k,cam(V,deg,7,.6,ty))]);
  await sheet(k,TIPO+' · pioggia (15:00) · Alta',imgs,2,path.join(OUT,PRE+'-pioggia.png'));await ora(12,0)}
 if(PARTI.includes('abitacolo')){await k.eval(([t,X,Z,h])=>{__clear(X,Z,90);__peds(X,Z,40);const v=__put(t,X,Z,h,0xf1c40f);ND.G.paused=false;ND.enterVeh(v);ND.G.paused=true;window.__pv=v},[TIPO,X,Z,H0]);await k.render(2);
  const imgs=[];const cab=await k.eval(()=>{const v=window.__pv,s=Math.sin(v.h),c=Math.cos(v.h),L=(x,y,z)=>[v.x+x*c+z*s,v.y+y,v.z-x*s+z*c];return[{p:L(.36,1.2,-.18),t:L(.3,.95,3),fov:62},{p:L(-.1,1.25,-.75),t:L(.25,1.0,1),fov:70}]});
  imgs.push(['dal posto di guida',await shoot(k,cab[0])]);imgs.push(['dal sedile dietro',await shoot(k,cab[1])]);
  await sheet(k,TIPO+' · abitacolo (telecamera dentro l\'auto) · Alta, 12:00',imgs,2,path.join(OUT,PRE+'-abitacolo.png'));await k.eval(()=>{ND.G.paused=false;ND.exitVeh();ND.G.paused=true})}
 if(PARTI.includes('distanze')){const U=[Math.sin(H0+Math.PI*1.5),Math.cos(H0+Math.PI*1.5)],Pp=[U[1],-U[0]];
  await k.eval(([t,X,Z,U,Pp])=>{__clear(X,Z,300);__peds(X,Z,140);const h=Math.atan2(-U[0],-U[1])+.6,cols=[0xc0392b,0xf0ece2,0x2c3e50,0x2e86de,0xf1c40f,0x27ae60];[10,22,34,50,75,120].forEach((d,i)=>{for(const o of[-1.6,1.6])__put(t,X+U[0]*d+Pp[0]*o*(1.5+d*.12),Z+U[1]*d+Pp[1]*o*(1.5+d*.12),h,cols[i])})},[TIPO,X,Z,U,Pp]);
  const lv=await k.eval(()=>{ND.drawFrame(0);const R=ND.VR()[ND.VEH[ND.VEH.length-1].t];return'livello 0: '+(R.l0?R.l0.count:0)+', livello 1: '+R.body.count+', livello 2: '+(R.far?R.far.count:0)});
  const b=await shoot(k,{p:[X-U[0]*4,2.2,Z-U[1]*4],t:[X+U[0]*40,.6,Z+U[1]*40],fov:40});
  await sheet(k,TIPO+' · traffico fermo a 10, 22, 34, 50, 75 e 120 m · '+lv+' · Alta',[['fov 40, altezza 2,2 m',b]],1,path.join(OUT,PRE+'-distanze.png'))}
 k.check('nessun errore',(await k.collect()).length===0,k.errors().join(' | '));await k.close()})();

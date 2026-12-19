/* Volante per veicolo (Carmela 17/12): stile giusto per ogni tipo, manubrio con corsa corta, cambio stile al cambio veicolo, area di tocco, nessun errore.
 * Foto con ND_SHOTS=cartella (carmela-volante-stile-*.png). Uso: node tests/carmela-volante-stili.cjs [index] */
'use strict';
const kit=require('./kit.cjs'),path=require('path');
const arg=process.argv[2]==='index'?'index':process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0,seed:1234,device:'iPhone 13',sw:'def'});const p=k.page;await k.start('story');await k.sim(1);
 const cdp=await p.context().newCDPSession(p);
 const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({x:q.x,y:q.y,id:q.id,radiusX:10,radiusY:10,force:1}))});
 const frames=n=>k.eval(n=>{for(let i=0;i<n;i++)ND.sim(1/60)},n);
 const spot=await k.eval(()=>{const c=ND.P.ch;for(let r=0;r<80;r+=3)for(let a=0;a<6.28;a+=.5){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;let ok=1;for(let q=0;q<6.28;q+=.8)if(ND.solidAt(x+Math.sin(q)*6,z+Math.cos(q)*6)){ok=0;break}if(ok)return[x,z]}return null});
 const car=t=>k.eval(([t,X,Z])=>{ND.setStars(0);for(const C2 of ND.COPS.splice(0))ND.delVeh(C2.v);{const o=ND.P.veh;if(o){ND.exitVeh(true);ND.delVeh(o)}}const v=ND.addVeh(t,X,Z,0,'free');ND.fuelSet&&ND.fuelSet(v,1);ND.enterVeh(v);v.vx=v.vz=0;v.w=0;ND.IN.jx=ND.IN.jy=ND.IN.thr=0;ND.sim(1/60);ND.sim(1/60);return 1},[t,spot[0],spot[1]]);
 // 1. stile per tipo: firma diversa del disegno
 const sig={};const kind={panda:'c',c500:'c',sedan:'c',taxi:'c',van:'c',ape:'c',sport:'x',merc:'x',suv:'x',bus:'b',scoot:'m',moto:'m',msport:'m',tmax:'m',enduro:'m',bici:'k',mono:'k'};
 for(const t of Object.keys(kind)){await car(t);const o=await k.eval(()=>({id:ND.P.veh&&ND.P.veh.t,html:document.getElementById('swDisc').innerHTML,sx:document.getElementById('btns').classList.contains('sx'),sm:document.getElementById('btns').classList.contains('sm'),two:ND.SW.two}));sig[t]=o;}
 const grp=g=>Object.keys(kind).filter(t=>kind[t]===g);
 const same=(a,b)=>sig[a]&&sig[b]&&sig[a].html===sig[b].html;
 k.check('auto comuni: stesso volante a 3 razze (panda=500=giulia=taxi=furgone=ape), pedali normali',['c500','sedan','taxi','van','ape'].every(t=>same('panda',t))&&!sig.panda.sx&&!sig.panda.sm&&sig.panda.two===0&&/r="64"/.test(sig.panda.html));
 k.check('esclusive (sport, merc, suv): volante sportivo diverso dal comune, con fondo piatto e carbonio, colori diversi tra loro, pedali forati',['sport','merc','suv'].every(t=>sig[t].sx&&!same(t,'panda')&&(t==='sport'||/M34.6 122A62/.test(sig[t].html))&&/wK/.test(sig[t].html))&&!same('sport','merc')&&!same('merc','suv'));
 k.check('bus: volante grande diverso, non sportivo',!same('bus','panda')&&!same('bus','sport')&&/ANM/.test(sig.bus.html)&&!sig.bus.sx);
 k.check('moto e scooter: manubrio (non volante) con manopole e specchietti, pedali a icone, due ruote',['scoot','moto','msport','tmax','enduro'].every(t=>sig[t].sm&&sig[t].two===1&&/<ellipse/.test(sig[t].html)&&!/r="64"/.test(sig[t].html)));
 k.check('bici e monopattino: manubrio semplice (senza specchietti)',['bici','mono'].every(t=>sig[t].sm&&sig[t].two===1&&!/<ellipse/.test(sig[t].html)&&sig[t].html!==sig.scoot.html));
 k.check('peso: ogni disegno sotto 9 KB',Object.values(sig).every(o=>o.html.length<9000),Math.max(...Object.values(sig).map(o=>o.html.length))+' B');
 // 2. cambio stile al cambio veicolo (senza tornare al joystick) e nessun ridisegno per fotogramma
 await car('panda');const h1=await k.eval(()=>document.getElementById('swDisc').innerHTML);await car('scoot');const h2=await k.eval(()=>document.getElementById('swDisc').innerHTML);await car('sport');const h3=await k.eval(()=>document.getElementById('swDisc').innerHTML);
 k.check('cambio veicolo = cambio disegno (panda -> scooter -> sport)',h1!==h2&&h2!==h3&&h1!==h3);
 const keep=await k.eval(()=>{const s=document.getElementById('swDisc').firstChild;ND.sim(1/60);for(let i=0;i<30;i++)ND.sim(1/60);return s===document.getElementById('swDisc').firstChild});k.check('a veicolo fermo il disegno non viene rifatto (solo transform)',keep);
 // 3. corsa: auto sterzo pieno a 270 gradi, due ruote a 75 (disco 1:1 con il dito, fine corsa a 87)
 const stroke=async t=>{await car(t);await k.render(2);const R=await k.eval(()=>{const r=document.getElementById('steerWheel').getBoundingClientRect();return{cx:r.left+r.width/2,cy:r.top+r.height/2}});let a=-90;const pt=(a)=>({x:R.cx+Math.cos(a*Math.PI/180)*60,y:R.cy+Math.sin(a*Math.PI/180)*60});await T('touchStart',[{...pt(a),id:1}]);const g=async deg=>{const to=a+deg;while(Math.abs(to-a)>1e-6){a+=Math.sign(to-a)*Math.min(3,Math.abs(to-a));await T('touchMove',[{...pt(a),id:1}]);await frames(1)}await frames(6);return k.eval(()=>({sw:ND.IN.sw,a:ND.SW.a,shk:document.getElementById('steerWheel').classList.contains('shk')}))};const m75=await g(75);const m200=await g(125);await T('touchEnd',[]);const t0=await k.eval(()=>({}));let back=0;for(let i=0;i<40&&!back;i++){await frames(1);if(Math.abs(await k.eval(()=>ND.IN.sw))<.02)back=i+1}return{m75,m200,back}};
 const sc=await stroke('scoot'),pa=await stroke('panda');
 k.check('scooter: a circa 75 gradi sterzo quasi pieno (>=.9), il disco si ferma a fine corsa (<=87), segnale di fine corsa acceso',sc.m75.sw>.9&&Math.abs(sc.m200.a)<=88&&sc.m200.shk,JSON.stringify(sc.m75)+' '+JSON.stringify(sc.m200));
 k.check('auto: a 75 gradi sterzo ancora morbido (<.45), nessun fine corsa',pa.m75.sw<.45&&!pa.m75.shk,JSON.stringify(pa.m75));
 k.check('ritorno al centro entro 0.5 s (scooter '+sc.back+' fotogrammi, panda '+pa.back+')',sc.back>0&&sc.back<=30&&pa.back>0&&pa.back<=30);
 // 4. area di tocco e posizione (stessa di oggi: 190 verticale) in verticale e orizzontale; foto
 const shots=process.env.ND_SHOTS;
 for(const[w,h,sl,sr,st,sb,tag]of[[390,844,0,0,47,34,'v'],[844,390,47,47,0,21,'o']]){await p.setViewportSize({width:w,height:h});await k.eval(([sl,sr,st,sb])=>{const s=document.documentElement.style;s.setProperty('--sl',sl+'px');s.setProperty('--sr',sr+'px');s.setProperty('--st',st+'px');s.setProperty('--sb',sb+'px');window.dispatchEvent(new Event('resize'))},[sl,sr,st,sb]);
  for(const[t,nm]of[['panda','comune'],['merc','esclusiva'],['scoot','scooter'],['bus','bus']]){await car(t);await frames(2);await k.render(2);const o=await k.eval(([sl])=>{const r=document.getElementById('steerWheel').getBoundingClientRect(),d=document.getElementById('swDisc').getBoundingClientRect();return{w:r.width,h:r.height,l:d.left-sl,dw:d.width}},[sl]);
   k.check(tag+' '+t+': area di tocco >= 164 px, disco >= 124, lontano dal bordo iOS',o.w>=163&&o.h>=163&&o.dw>=123&&o.l>=20,JSON.stringify(o))}
 }
 if(shots)for(const[w,h,sl,sr,st,sb,tag]of[[390,844,0,0,47,34,'verticale'],[844,390,47,47,0,21,'orizzontale']]){await p.setViewportSize({width:w,height:h});await k.eval(([sl,sr,st,sb])=>{const s=document.documentElement.style;s.setProperty('--sl',sl+'px');s.setProperty('--sr',sr+'px');s.setProperty('--st',st+'px');s.setProperty('--sb',sb+'px');window.dispatchEvent(new Event('resize'))},[sl,sr,st,sb]);
  for(const[t,nm,ang]of[['panda','comune',-25],['merc','esclusiva',20],['scoot','scooter',-40]]){await car(t);await k.eval(a=>{ND.SW.a=ND.SW.tg=a;ND.SW.pr=null;ND.sim(1/60)},ang);await k.render(2);await p.screenshot({path:path.join(shots,'carmela-volante-stile-'+nm+'-'+tag+'.png'),scale:'css'})}}
 k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));await k.close()})();

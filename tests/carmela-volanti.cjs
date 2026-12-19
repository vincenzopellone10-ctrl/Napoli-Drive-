/* Volanti unici delle quattro supercar (Carmela 19/12): ognuna ha il suo disegno (corona, razze, materiali, manettino, luci dei giri), la Panda e le auto comuni
 * tengono il volante normale, la rotazione e lo sterzo sono quelli di prima, verticale e orizzontale. Foto con ND_SHOTS=cartella (volante-*.png). Uso: node tests/carmela-volanti.cjs [index] */
'use strict';
const kit=require('./kit.cjs'),path=require('path');
const arg=process.argv[2]==='index'?'index':process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0,seed:1234,device:'iPhone 13',sw:'def'});const p=k.page;await k.start('story');await k.sim(1);
 const cdp=await p.context().newCDPSession(p);
 const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({x:q.x,y:q.y,id:q.id,radiusX:10,radiusY:10,force:1}))});
 const frames=n=>k.eval(n=>{for(let i=0;i<n;i++)ND.sim(1/60)},n);
 const spot=await k.eval(()=>{const c=ND.P.ch;for(let r=0;r<80;r+=3)for(let a=0;a<6.28;a+=.5){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;let ok=1;for(let q=0;q<6.28;q+=.8)if(ND.solidAt(x+Math.sin(q)*6,z+Math.cos(q)*6)){ok=0;break}if(ok)return[x,z]}return null});
 const car=t=>k.eval(([t,X,Z])=>{ND.setStars(0);for(const C2 of ND.COPS.splice(0))ND.delVeh(C2.v);{const o=ND.P.veh;if(o){ND.exitVeh(true);ND.delVeh(o)}}const v=ND.addVeh(t,X,Z,0,'free');ND.fuelSet&&ND.fuelSet(v,1);ND.enterVeh(v);v.vx=v.vz=0;v.w=0;ND.IN.jx=ND.IN.jy=ND.IN.thr=0;ND.sim(1/60);ND.sim(1/60);return 1},[t,spot[0],spot[1]]);
 const SUP=['sport','ferrari','p911','urus'];
 const sig={};for(const t of['panda','sedan','merc','suv',...SUP]){await car(t);sig[t]=await k.eval(()=>({html:document.getElementById('swDisc').innerHTML,len:document.getElementById('swDisc').innerHTML.length,sx:document.getElementById('btns').classList.contains('sx'),leds:document.querySelectorAll('#swDisc #wLd circle').length,txt:[...document.querySelectorAll('#swDisc text')].map(e=>e.textContent).join()}))}
 k.check('ogni supercar ha un volante diverso dagli altri e da quello comune',SUP.every(t=>sig[t].html!==sig.panda.html)&&new Set(SUP.map(t=>sig[t].html)).size===4);
 k.check('auto comuni (Panda, Giulia): volante normale invariato',sig.panda.html===sig.sedan.html&&/r="64"/.test(sig.panda.html)&&!sig.panda.sx);
 k.check('Mercedes e SUV: restano col loro volante sportivo di prima',sig.merc.html!==sig.sport.html&&/M34.6 122A62/.test(sig.merc.html)&&/M34.6 122A62/.test(sig.suv.html));
 k.check('nome del modello al centro (da NOMI) e luci dei giri',sig.sport.txt==='HURACÁN'&&sig.ferrari.txt==='F8'&&sig.p911.txt==='911'&&sig.urus.txt==='URUS'&&sig.sport.leds===9&&sig.ferrari.leds===11&&sig.p911.leds===7&&sig.urus.leds===7,JSON.stringify(SUP.map(t=>[sig[t].txt,sig[t].leds])));
 k.check('peso: ogni volante sotto 9 KB, con carbonio e alcantara disegnati',SUP.every(t=>sig[t].len<9000&&/wK/.test(sig[t].html)&&/wA/.test(sig[t].html)),Math.max(...SUP.map(t=>sig[t].len))+' B');
 await car('ferrari');
 const L=await k.eval(()=>{const v=ND.P.veh,cs=()=>[...document.querySelectorAll('#swDisc #wLd circle')],on=()=>cs().filter(c=>c.getAttribute('fill')!=='#23252c').length;v.vx=v.vz=0;ND.swLed();const a=on();v.vx=0;v.vz=v.V.max*.97;ND.swLed();return{a,b:on(),cols:new Set(cs().map(c=>c.getAttribute('fill'))).size}});
 k.check('luci dei giri: spente da fermo, accese (verde, giallo, rosso) a velocità alta',L.a===0&&L.b>=8&&L.cols>=3,JSON.stringify(L));
const ref={};
 for(const[w,h,tag]of[[390,844,'v'],[844,390,'o']]){await p.setViewportSize({width:w,height:h});
  for(const t of['panda',...SUP]){await car(t);await k.render(2);
   const r=await k.eval(()=>{const e=document.getElementById('steerWheel').getBoundingClientRect(),d=document.getElementById('swDisc').getBoundingClientRect();return{x:e.left+e.width/2,y:e.top+e.height/2,w:e.width,dw:d.width,inside:e.left>=0&&e.right<=innerWidth&&e.top>=0&&e.bottom<=innerHeight}});
   await T('touchStart',[{x:r.x,y:r.y-r.w*.35,id:1}]);for(let i=1;i<=6;i++){const a=i*.3;await T('touchMove',[{x:r.x+Math.sin(a)*r.w*.35,y:r.y-Math.cos(a)*r.w*.35,id:1}])}await frames(6);
   const s=await k.eval(()=>({a:ND.SW.a,sw:ND.IN.sw,tr:document.getElementById('swDisc').style.transform}));
   if(t==='ferrari'&&tag==='o')await k.shot('volante-in-gioco.png');
   await T('touchEnd',[]);await frames(40);const e=await k.eval(()=>({a:ND.SW.a,sw:ND.IN.sw}));
   k.check(tag+' '+t+': il dito ruota il disco, lo sterzo segue, al rilascio torna al centro; volante dentro lo schermo',(t==='panda'?(ref[tag]=s.a,1):Math.abs(s.a-ref[tag])<25)&&s.a>60&&s.sw>.1&&/rotate/.test(s.tr)&&Math.abs(e.a)<3&&r.inside&&r.dw>=100,JSON.stringify({s,e,r}))}}
 await p.setViewportSize({width:844,height:390});
 await k.eval(()=>{const col={panda:'#d9a441',sport:'#ffd21f',ferrari:'#e8000b',p911:'#00a0dc',urus:'#ff8a00'};let d=document.createElement('div');d.id='volantiTest';d.style.cssText='position:fixed;inset:0;z-index:9999;background:radial-gradient(#3a3f4d,#12141a);display:flex;gap:4px;align-items:center;justify-content:center;flex-wrap:wrap';for(const t of Object.keys(col)){const c=document.createElement('div');c.style.cssText='width:160px;text-align:center;color:#fff;font:700 13px system-ui';c.innerHTML='<svg viewBox="0 0 150 150" width="156" height="156">'+ND.swSvg(t==='panda'?'c':'x',t,col[t])+'</svg><div>'+t+'</div>';d.appendChild(c)}document.body.appendChild(d)});
 await k.shot('volante-tutti.png');
 await k.eval(()=>{document.getElementById('volantiTest').remove()});
 for(const t of SUP){await k.eval(t=>{document.getElementById('volantiTest')?.remove();const col={sport:'#ffd21f',ferrari:'#e8000b',p911:'#00a0dc',urus:'#ff8a00'};const d=document.createElement('div');d.id='volantiTest';d.style.cssText='position:fixed;inset:0;z-index:9999;background:radial-gradient(#3a3f4d,#12141a);display:flex;align-items:center;justify-content:center';d.innerHTML='<svg viewBox="0 0 150 150" width="380" height="380">'+ND.swSvg('x',t,col[t])+'</svg>';document.body.appendChild(d)},t);await k.shot('volante-'+t+'.png')}
 await k.eval(()=>document.getElementById('volantiTest')?.remove());
 k.check('nessun errore',!k.errors().length&&!(await k.uiErrors()).length,JSON.stringify(k.errors()).slice(0,200));
 await k.close()})();

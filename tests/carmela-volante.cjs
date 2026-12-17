/* Volante touch, fase B1 (Carmela). Tocchi veri con CDP Input.dispatchTouchEvent (pointer events da touch, multitouch).
 * Copre: spento = come prima, acceso da Impostazioni (salvato), sterzo graduale e proporzionale, ritorno al centro, volante + gas insieme,
 * Freno/Retro (frena, da fermo retromarcia), touchcancel e ripresa senza scatti, scooter e moto, gas a secco, controller collegato, scendere dal mezzo,
 * layout in 390x844 e 844x390 con zone sicure finte (riquadri senza sovrapposizioni, dentro lo schermo, volante lontano dal bordo sinistro iOS).
 * Foto solo con ND_SHOTS=cartella (carmela-volante-*.png). Default: volante acceso (swv). Uso: node tests/carmela-volante.cjs [index] */
'use strict';
const kit=require('./kit.cjs'),path=require('path');
const arg=process.argv[2]==='index'?'index':process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0,seed:1234,device:'iPhone 13',sw:'def'});const p=k.page;await k.start('story');await k.sim(1);
 const cdp=await p.context().newCDPSession(p);
 const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({x:q.x,y:q.y,id:q.id,radiusX:10,radiusY:10,force:1}))});
 const frames=n=>k.eval(n=>{for(let i=0;i<n;i++)ND.sim(1/60)},n);
 const R=id=>k.eval(id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2}},id);
 const vis=id=>k.eval(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&r.width>0},id);
 const S=()=>k.eval(()=>({sw:ND.IN.sw||0,thr:ND.IN.thr,brk:ND.IN.brk,jx:ND.IN.jx,jy:ND.IN.jy,id:ND.SW?.id,a:ND.SW?.a,on:ND.SW?.on}));
 const V=()=>k.eval(()=>{const v=ND.P.veh;return v?{h:v.h,w:v.w,sp:Math.hypot(v.vx,v.vz),vf:v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h),x:v.x,z:v.z,fu:v.fu}:null});
 // punto libero vicino a casa
 const spot=await k.eval(()=>{const c=ND.P.ch;for(let r=0;r<80;r+=3)for(let a=0;a<6.28;a+=.5){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;let ok=1;for(let q=0;q<6.28;q+=.8)if(ND.solidAt(x+Math.sin(q)*6,z+Math.cos(q)*6)){ok=0;break}if(ok)return[x,z]}return null});
 const car=t=>k.eval(([t,X,Z])=>{ND.setStars(0);for(const C2 of ND.COPS.splice(0))ND.delVeh(C2.v);/*Ciro G2: ogni mezzo parte senza polizia (una volante rimasta dalle prove precedenti, 3 stelle, speronava lo scooter in retromarcia e lo sbalzava: prova fragile)*/{const o=ND.P.veh;if(o){ND.exitVeh(true);ND.delVeh(o)}}const v=ND.addVeh(t,X,Z,0,'free');ND.fuelSet&&ND.fuelSet(v,1);ND.enterVeh(v);v.vx=v.vz=0;v.w=0;ND.IN.jx=ND.IN.jy=ND.IN.thr=0;ND.sim(1/60);return 1},[t,spot[0],spot[1]]);
 const setSw=async on=>{await k.eval(()=>document.getElementById('pSet').onclick());await k.eval(on=>document.querySelector('#sSw [data-sw="'+on+'"]').click(),on);await k.eval(()=>document.getElementById('sBack').onclick());await k.eval(()=>ND.sim(1/60))};
 // scenario "come prima": volante spento, joystick e pedale (numeri registrati col file prima del volante)
 const scen=()=>k.eval(([X,Z])=>{const o={};for(const t of['panda','scoot']){{const o=ND.P.veh;if(o){ND.exitVeh(true);ND.delVeh(o)}}const v=ND.addVeh(t,X,Z,0,'free');ND.fuelSet&&ND.fuelSet(v,1);ND.enterVeh(v);v.vx=v.vz=0;v.w=0;const I=ND.IN;I.jy=.6;I.jx=.4;for(let i=0;i<120;i++)ND.sim(1/60);I.jx=-.3;for(let i=0;i<120;i++)ND.sim(1/60);I.jx=0;I.jy=-1;for(let i=0;i<90;i++)ND.sim(1/60);I.jy=0;for(let i=0;i<30;i++)ND.sim(1/60);o[t]=[v.x,v.z,v.h,v.w].map(n=>+n.toFixed(4))}return o},spot);

 // 1. spento di default
 await car('panda');await k.render(2);
 let s=await S();
 k.check('di default SET.sw=1 (swv=1): in auto volante, gas e Freno/Retro subito visibili, joystick nascosto',(await k.eval(()=>ND.SET.sw))===1&&(await k.eval(()=>ND.SET.swv))===1&&(await vis('steerWheel'))&&(await vis('bBrk'))&&s.on===1&&(await vis('bGas'))&&!(await vis('joyZone')));
 await setSw(0);await k.render(2);s=await S();
 k.check('scelto Joystick: volante e Freno/Retro nascosti, joystick presente, salvato sw=0',(await k.eval(()=>ND.SET.sw))===0&&!(await vis('steerWheel'))&&!(await vis('bBrk'))&&s.on===0&&(await vis('joyZone')));
 // migrazione una tantum: vecchio salvataggio sw:0 senza swv -> 1; con swv:1 la scelta resta 0
 for(const[sv,att]of[[{sw:0},1],[{sw:0,swv:1},0],[{},1]]){const k2=await kit.open({file:arg,q:0,seed:1234,device:'iPhone 13',sw:'def',init:new Function("localStorage.setItem('nd_set',JSON.stringify(Object.assign({q:0,audio:0,voci:0,radio:-1},"+JSON.stringify(sv)+")))")});
  const o=await k2.eval(()=>({sw:ND.SET.sw,swv:ND.SET.swv,st:JSON.parse(localStorage.getItem('nd_set'))}));k.check('migrazione '+JSON.stringify(sv)+': sw='+att+', swv=1, salvato',o.sw===att&&o.swv===1&&o.st.swv===1&&o.st.sw===att,JSON.stringify(o));await k2.close()}
 let before=await scen();k.log('scenario volante spento: '+JSON.stringify(before));
 {/*Ciro G2 17/12: numeri registrati di nuovo con la guida G2 (prima la panda si fermava contro il muro a 16,8 m/s, ora ci scivola sopra e riparte)*/const e={panda:[-144.535,-239.6293,0.5713,0],scoot:[-148.8215,-254.3581,-1.267,0]},cl=o=>Object.keys(e).every(t=>Math.hypot(o[t][0]-e[t][0],o[t][1]-e[t][1])<8&&Math.abs(o[t][2]-e[t][2])<.5);k.check('volante spento: guida di prima (joystick + pedale, panda e scooter) entro 8 m e 0.5 rad dai numeri registrati col file senza volante, seme 1234',cl(before),JSON.stringify(before)+' (con il file senza volante e con questo: identici al quarto decimale nella maggior parte dei giri; i timer a tempo reale del gioco a volte spostano un poco il caso)')}
 await car('panda');
 // 2. acceso da Impostazioni
 await k.eval(()=>document.getElementById('pSet').onclick());const bsz=await k.eval(()=>[...document.querySelectorAll('#sSw button')].map(b=>Math.round(b.getBoundingClientRect().height)));await k.eval(()=>document.getElementById('sBack').onclick());
 await setSw(1);
 const sv=await k.eval(()=>({s:ND.SET.sw,st:JSON.parse(localStorage.getItem('nd_set')).sw,sel:document.querySelector('#sSw .sel').dataset.sw}));
 k.check('Impostazioni: Volante scelto, evidenziato e salvato',sv.s===1&&sv.st===1&&sv.sel==='1',JSON.stringify(sv));

 k.check('riga Comandi di guida: bottoni alti almeno 44 px',bsz.length===2&&bsz.every(h=>h>=44),bsz.join(' '));
 await k.render(2);
 k.check('in auto: volante, gas e Freno/Retro visibili, joystick nascosto',(await vis('steerWheel'))&&(await vis('bGas'))&&(await vis('bBrk'))&&!(await vis('joyZone')));
 const W=await R('steerWheel');const D=await R('swDisc');
 const pt=(a,r)=>({x:W.cx+Math.cos(a*Math.PI/180)*r,y:W.cy+Math.sin(a*Math.PI/180)*r});
 // 3. sterzo graduale e proporzionale (dito a 60 px dal centro, ruota 2 gradi a fotogramma, in senso orario = destra)
 let h0=(await V()).h;const seq=[];let a=-90;let q=pt(a,60);await T('touchStart',[{...q,id:1}]);
 const rot=async(to,step=2)=>{while(Math.abs(to-a)>1e-6){a+=Math.sign(to-a)*Math.min(step,Math.abs(to-a));q=pt(a,60);await T('touchMove',[{...q,id:1}]);await frames(1);seq.push((await S()).sw)}};
 await rot(-60);await frames(10);const s30=(await S()).sw;
 await rot(-30);await frames(10);const s60=(await S()).sw;
 await rot(30);await frames(10);const s120=(await S()).sw;
 let mj=0;for(let i=1;i<seq.length;i++)mj=Math.max(mj,Math.abs(seq[i]-seq[i-1]));
 k.check('sterzo graduale: massimo salto di IN.sw per fotogramma < 0.12',mj<.12,mj.toFixed(3));
 const fc=g=>{const x=Math.min(1,g/270);return x*(.45+.55*x)};
 k.check('curva progressiva (sterzo pieno a 270): 30 gradi = '+fc(30).toFixed(3)+', 60 = '+fc(60).toFixed(3)+', 120 = '+fc(120).toFixed(3)+' (±0.04), piccoli gesti precisi, senza scatto alla presa',Math.abs(s30-fc(30))<.04&&Math.abs(s60-fc(60))<.04&&Math.abs(s120-fc(120))<.04&&s30<s60&&s60<s120&&Math.abs(seq[0])<.05,[seq[0],s30,s60,s120].map(n=>n.toFixed(3)).join(' '));
 s=await S();k.check('il volante non tocca gas, freno e joystick',s.thr===0&&s.brk===0&&s.jx===0&&s.jy===0&&s.id!==null,JSON.stringify(s));
 const d1=(await V());k.check('con gas 0 la macchina resta ferma mentre si ruota il volante',d1.sp<.05,d1.sp.toFixed(3));
 await rot(90);await frames(8);s=await S();k.check('oltre 120 gradi il disco gira ancora (180 gradi: SW.a=180, IN.sw='+fc(180).toFixed(3)+')',Math.abs(s.a-180)<3&&Math.abs(s.sw-fc(180))<.04,JSON.stringify(s));
 await rot(90+400,6);await frames(20);s=await S();const tf=await k.eval(()=>document.getElementById('swDisc').style.transform);k.check('fine corsa: dopo 610 gradi di dito il disco si ferma a 450 (2.5 giri), sterzo pieno IN.sw=1',Math.abs(s.a-450)<1&&s.sw>.999&&/450/.test(tf),JSON.stringify(s)+' '+tf);
 await rot(90+400-200,6);await frames(20);s=await S();k.check('invertendo dal fine corsa il disco risponde subito (210 gradi dopo 200 di dito indietro, a mani alternate)',s.a<300&&s.a>150,JSON.stringify(s));
 // ritorno indietro con il dito: si ruota di nuovo subito verso il centro
 await rot(-90+90-60);await frames(8);s=await S();k.check('invertendo il dito il volante risponde subito (sw sceso sotto 0.6)',s.sw<.6,s.sw.toFixed(3));
 // 4. ritorno al centro
 await T('touchEnd',[]);const r0=(await S()).sw;let tt=0;const tr=[];for(let i=0;i<30;i++){await frames(1);const z=(await S()).sw;tr.push(z);if(Math.abs(z)<.02&&!tt)tt=(i+1)/60}
 let mj2=0;for(let i=1;i<tr.length;i++)mj2=Math.max(mj2,Math.abs(tr[i]-tr[i-1]));
 k.check('rilascio: IN.sw sotto 0.02 entro 0.4 s, senza strappi',tt>0&&tt<=.4&&mj2<.12,'t='+tt.toFixed(2)+'s salto max '+mj2.toFixed(3)+' da '+r0.toFixed(2));
 k.check('dopo il rilascio SW.id nullo e disco dritto',(await S()).id===null&&(await S()).a===0);
 // 4b. ritorno da fine corsa: circa 0.3 s da 450 gradi
 await car('panda');a=-90;q=pt(a,60);await T('touchStart',[{...q,id:1}]);await rot(-90+500,6);await frames(15);const fe=(await S()).a;await T('touchEnd',[]);let t450=0;for(let i=0;i<40;i++){await frames(1);if(Math.abs((await S()).sw)<.02){t450=(i+1)/60;break}}
 k.check('rilascio da 450 gradi: IN.sw<0.02 entro 0.4 s',Math.abs(fe-450)<1&&t450>0&&t450<=.4,'a='+fe.toFixed(0)+' t='+t450.toFixed(2));
 // 4c. sensibilita volante: 3 livelli, default Media 270
 await k.eval(()=>document.getElementById('pSet').onclick());const sd0=await k.eval(()=>({d:ND.SET.swd,sel:document.querySelector('#sSd .sel').dataset.sd,h:[...document.querySelectorAll('#sSd button')].map(b=>Math.round(b.getBoundingClientRect().height))}));
 k.check('Sensibilita: default Media (270), evidenziata, 3 bottoni alti >=44 px',sd0.d===270&&sd0.sel==='270'&&sd0.h.length===3&&sd0.h.every(x=>x>=44),JSON.stringify(sd0));
 const at90=async d=>{await k.eval(d=>document.querySelector('#sSd [data-sd="'+d+'"]').click(),d);await k.eval(()=>document.getElementById('sBack').onclick());await car('panda');a=-90;q=pt(a,60);await T('touchStart',[{...q,id:1}]);await rot(0,6);await frames(15);const o=(await S()).sw;await rot(180,6);await frames(15);const o2=(await S()).sw;await T('touchEnd',[]);await frames(40);await k.eval(()=>document.getElementById('pSet').onclick());return[o,o2]};
 const fz=(g,F)=>{const x=Math.min(1,g/F);return x*(.45+.55*x)};
 for(const F of[360,180,270]){const[o,o2]=await at90(F);const st=await k.eval(()=>JSON.parse(localStorage.getItem('nd_set')).swd);k.check('Sensibilita '+F+': 90 gradi = '+fz(90,F).toFixed(3)+', 270 = '+fz(270,F).toFixed(3)+' (salvata)',Math.abs(o-fz(90,F))<.04&&Math.abs(o2-fz(270,F))<.04&&st===F,o.toFixed(3)+' '+o2.toFixed(3)+' st='+st)}
 await k.eval(()=>document.getElementById('sBack').onclick());await k.eval(()=>ND.sim(1/60));
 // 5. multitouch volante + gas: due dita insieme, poi la macchina accelera e gira
 await car('panda');await k.render(1);const G0=await R('bGas');const g=({x:G0.cx,y:G0.cy,id:2});
 a=-90;q=pt(a,60);await T('touchStart',[{...q,id:1}]);await T('touchStart',[{...q,id:1},g]);
 for(let i=0;i<30;i++){a+=6;q=pt(a,60);await T('touchMove',[{...q,id:1},g]);await frames(1)}
 await frames(60);s=await S();let vv=await V();
 k.check('multitouch: gas premuto (IN.thr=1) e sterzo insieme (IN.sw>.3)',s.thr===1&&s.sw>.3&&s.id!==null,JSON.stringify(s));
 k.check('multitouch: la macchina accelera e gira a destra',vv.sp>2&&Math.sin(vv.h)>-.99&&Math.abs(vv.w)>.05,'v='+vv.sp.toFixed(1)+' w='+vv.w.toFixed(2));
 // togliere il dito dal gas non rilascia il volante, e viceversa
 await T('touchEnd',[g]);await frames(2);s=await S();k.check('alzato il gas: IN.thr=0 e il volante resta preso',s.thr===0&&s.id!==null,JSON.stringify(s));
 await T('touchEnd',[]);await frames(30);
 // 6. Freno/Retro: frena e da fermo fa retromarcia
 await car('panda');await k.eval(()=>{const v=ND.P.veh;v.vx=Math.sin(v.h)*14;v.vz=Math.cos(v.h)*14});await frames(2);
 const Bk=await R('bBrk');const b={x:Bk.cx,y:Bk.cy,id:3};const sp0=(await V()).sp;await T('touchStart',[b]);await frames(30);s=await S();const sp1=(await V()).sp;
 k.check('Freno/Retro premuto: IN.brk=1 e la velocita\' cala forte in mezzo secondo',s.brk===1&&sp1<sp0*.5,sp0.toFixed(1)+' -> '+sp1.toFixed(1));
 await frames(150);vv=await V();k.check('tenuto ancora da fermo: retromarcia (velocita\' in avanti negativa)',vv.vf<-2,'vf='+vv.vf.toFixed(2));
 await T('touchEnd',[]);await frames(2);k.check('rilasciato: IN.brk=0',(await S()).brk===0);
 // 7. touchcancel durante il gesto, poi ripresa senza scatto
 await car('panda');a=-90;q=pt(a,60);await T('touchStart',[{...q,id:1}]);for(let i=0;i<30;i++){a+=6;q=pt(a,60);await T('touchMove',[{...q,id:1}]);await frames(1)}
 const sc=(await S()).sw;await T('touchCancel',[]);await frames(1);s=await S();
 k.check('touchcancel: SW.id nullo, il volante torna al centro',sc>.3&&s.id===null,'prima '+sc.toFixed(2));
 await frames(24);k.check('dopo 0.4 s dal cancel IN.sw sotto 0.02',Math.abs((await S()).sw)<.02,(await S()).sw);
 // ripresa a meta' ritorno: nessun salto
 a=-90;q=pt(a,60);await T('touchStart',[{...q,id:1}]);for(let i=0;i<30;i++){a+=6;q=pt(a,60);await T('touchMove',[{...q,id:1}]);await frames(1)}
 await T('touchEnd',[]);await frames(5);const mid=(await S()).sw;a=130;q=pt(a,60);await T('touchStart',[{...q,id:1}]);await frames(1);const rs=(await S()).sw;
 k.check('ripresa del contatto a meta\' ritorno: nessun salto (angolo di partenza = quello nuovo)',mid>.05&&Math.abs(rs-mid)<.12,mid.toFixed(3)+' -> '+rs.toFixed(3));
 await T('touchEnd',[]);await frames(40);
 // pedale e volante insieme e perdita pagina (pagehide)
 await T('touchStart',[b]);await frames(2);await k.eval(()=>dispatchEvent(new Event('pagehide')));await frames(2);k.check('pagehide: IN.brk=0 e volante lasciato',(await S()).brk===0&&(await S()).id===null);await T('touchEnd',[]);
 // 8. scooter e moto: volante e pedali al posto del joystick, gas dal pedale (prima non c'era)
 for(const t of['scoot','moto']){await car(t);await k.render(1);
  k.check(t+': volante, gas e Freno/Retro visibili, joystick nascosto',(await vis('steerWheel'))&&(await vis('bGas'))&&(await vis('bBrk'))&&!(await vis('joyZone')));
  const G1=await R('bGas');await T('touchStart',[{x:G1.cx,y:G1.cy,id:2}]);await frames(50);vv=await V();k.check(t+': il pedale gas accelera il mezzo a due ruote',vv.sp>3,vv.sp.toFixed(1));
  const W1=await R('steerWheel');a=-90;const c1={x:W1.cx+Math.cos(a*Math.PI/180)*60,y:W1.cy+Math.sin(a*Math.PI/180)*60};await T('touchStart',[{x:G1.cx,y:G1.cy,id:2},{...c1,id:1}]);
  for(let i=0;i<20;i++){a+=6;const c=pt(a,60);await T('touchMove',[{x:G1.cx,y:G1.cy,id:2},{...c,id:1}]);await frames(1)}
  await frames(20);const hh=(await V()).h;await frames(60);const h2=(await V()).h;s=await S();
  k.check(t+': volante + gas: sterza (IN.sw>.2 e il muso gira)',s.sw>.2&&Math.abs(Math.atan2(Math.sin(h2-hh),Math.cos(h2-hh)))>.15,'sw='+s.sw.toFixed(2)+' dh='+(h2-hh).toFixed(2));
  await T('touchEnd',[]);await frames(30);
  await car(t);await k.eval(()=>{const v=ND.P.veh;v.vx=Math.sin(v.h)*8;v.vz=Math.cos(v.h)*8});await frames(1);const Bk2=await R('bBrk');await T('touchStart',[{x:Bk2.cx,y:Bk2.cy,id:3}]);await frames(240);vv=await V();k.check(t+': Freno/Retro ferma e fa retromarcia',vv.vf<-1,'vf='+vv.vf.toFixed(2));await T('touchEnd',[]);await frames(20)}
 // 9. gas a secco: il pedale funziona (si abbassa), il mezzo non accelera, sterza, frena
 await car('panda');await k.eval(()=>{const v=ND.P.veh;ND.fuelSet(v,1e-6);v.vx=Math.sin(v.h)*12;v.vz=Math.cos(v.h)*12;v.fuN=0});await frames(1);await k.render(1);
 await T('touchStart',[{x:G0.cx,y:G0.cy,id:2}]);await frames(2);s=await S();const nt=await k.eval(()=>document.getElementById('notify').textContent);
 const sp2=(await V()).sp;await frames(60);const sp3=(await V()).sp;
 k.check('a secco: il pedale resta premuto (IN.thr=1) ma la macchina non accelera, il comando non sembra rotto (avviso a schermo)',s.thr===1&&sp3<=sp2+.01&&/secco|benzina|carburante|serbatoio/i.test(nt),'sp '+sp2.toFixed(1)+' -> '+sp3.toFixed(1)+' notify="'+nt+'"');
 a=-90;q=pt(a,60);const gdr={x:G0.cx,y:G0.cy,id:2};await T('touchStart',[{...q,id:1},gdr]);const hs=(await V()).h;for(let i=0;i<30;i++){a+=6;q=pt(a,60);await T('touchMove',[{...q,id:1},gdr]);await frames(1)}await frames(40);
 const hd=(await V()).h;k.check('a secco: il volante sterza ancora',Math.abs(Math.atan2(Math.sin(hd-hs),Math.cos(hd-hs)))>.1,(hd-hs).toFixed(2));
 await T('touchEnd',[]);await frames(30);
 await T('touchStart',[b]);await frames(120);vv=await V();k.check('a secco: il Freno ferma il mezzo (mai uno strappo di retromarcia)',vv.sp<1.5,vv.sp.toFixed(2));await T('touchEnd',[]);
 // 10. controller collegato: il volante sparisce e tutto torna come prima; scollegato torna; scendere lo toglie
 await car('panda');await k.render(1);await k.eval(()=>document.body.classList.add('gp'));await frames(2);await k.render(1);
 k.check('con un controller il volante e il Freno/Retro spariscono, torna il joystick',!(await vis('steerWheel'))&&!(await vis('bBrk'))&&(await vis('joyZone'))&&(await S()).on===0&&(await S()).sw===0);
 await k.eval(()=>document.body.classList.remove('gp'));await frames(2);k.check('scollegato il controller il volante ritorna',(await vis('steerWheel'))&&(await S()).on===1);
 await k.eval(()=>ND.exitVeh(true));await frames(2);k.check('a piedi: volante e pedali nascosti, joystick presente, IN.sw=0',!(await vis('steerWheel'))&&!(await vis('bBrk'))&&(await vis('joyZone'))&&(await S()).sw===0);
 // 11. layout con zone sicure finte
 const lay=async(w,h,sl,sr,st,sb,tag)=>{await p.setViewportSize({width:w,height:h});await k.eval(([sl,sr,st,sb])=>{const s=document.documentElement.style;s.setProperty('--sl',sl+'px');s.setProperty('--sr',sr+'px');s.setProperty('--st',st+'px');s.setProperty('--sb',sb+'px')},[sl,sr,st,sb]);await p.waitForTimeout(300);
  for(const t of['panda','moto']){await car(t);await k.eval(()=>{const v=ND.P.veh;ND.fuelSet(v,.1);ND.sim(1/60)});await k.render(2);await k.eval(()=>{document.getElementById('bNos').style.display='flex'});await p.waitForTimeout(100);
   const o=await k.eval(([sl,sr,st,sb])=>{const W=innerWidth,H=innerHeight,ids=['swDisc','bGas','bBrk','bFire','bCar','bAux','bHorn','bNos','speedo','radarBox','bPause','bPhone'],Rr={},bad=[];
    for(const id of ids){const e=document.getElementById(id);if(!e)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const r=e.getBoundingClientRect();if(!r.width)continue;Rr[id]=r;
     if(r.left<sl-1||r.top<-1||r.right>W-sr+1||r.bottom>H-sb+1)bad.push(id+' fuori dalla zona sicura ('+Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.right)+','+Math.round(r.bottom)+')');
     if(/^b(Gas|Brk|Fire|Car|Aux|Horn|Nos)$/.test(id)&&(r.width<43.5||r.height<43.5))bad.push(id+' piccolo '+Math.round(r.width)+'x'+Math.round(r.height))}
    const ks=Object.keys(Rr);for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=Rr[ks[i]],b=Rr[ks[j]];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.push(ks[i]+'/'+ks[j])}
    const d=Rr.swDisc;if(!d)bad.push('volante assente');else if(d.left<sl+20)bad.push('volante troppo vicino al bordo sinistro iOS '+Math.round(d.left));
    for(const id of['bGas','bBrk','bFire','bCar','bAux','bHorn','bNos']){const e=document.getElementById(id),r=Rr[id];if(!r)continue;const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!(t&&(t===e||e.contains(t))))bad.push(id+' coperto da '+(t&&(t.id||t.className)))}
    const sd=document.getElementById('steerWheel').getBoundingClientRect();return{bad,wheel:[Math.round(d.width),Math.round(sd.width)]}},[sl,sr,st,sb]);
   k.check(tag+' '+t+': tutto dentro la zona sicura, senza sovrapposizioni, bottoni >=44 px, volante a >=20 px dal bordo',!o.bad.length,o.bad.join('; ')+' (disco '+o.wheel[0]+', area '+o.wheel[1]+')');
   if(t==='panda'&&process.env.ND_SHOTS){await p.screenshot({path:path.join(process.env.ND_SHOTS,'carmela-volante-'+w+'x'+h+'.png'),scale:'css'})}}};
 await lay(390,844,0,0,47,34,'verticale 390x844');
 await lay(844,390,47,47,0,21,'orizzontale 844x390');
 await lay(932,430,59,59,0,21,'orizzontale 932x430');
 await lay(667,375,44,44,0,21,'orizzontale 667x375 (iPhone piccolo)');
 await lay(375,667,0,0,20,0,'verticale 375x667 (iPhone piccolo)');
 k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,200));await k.close()})();

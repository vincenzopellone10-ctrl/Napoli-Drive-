/* DualSense sui veicoli e frecce (Ciro, fase B2, 06/12). Gamepad finto (navigator.getGamepads) "Wireless Controller (054c)".
 * Controlla: R2 analogico (a metà = circa metà gas) su auto e scooter; L2 frena e poi fa la retromarcia; R1 spara dal veicolo; □ freno a mano;
 * a piedi R2 spara e L2 mira come prima; frecce con la croce, con la tastiera (Z/C e , .) e col tasto touch (844x390 e 390x844, non coperto);
 * lampeggio 1,5 Hz con tic-tac; luminanza dei fanali che alterna (pixel veri, di giorno); niente spegnimento dopo un cambio di corsia,
 * spegnimento dopo una curva di 90°; controller staccato con R2, L2 e frecce attivi: tutto a zero, il touch funziona. Uso: node tests/ciro-dualsense-frecce.cjs [src|index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:1,w:844,h:390,seed:2024,init:()=>{window.__pad={id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>window.__pad.connected?[window.__pad]:[null,null,null,null]}});const p=k.page;
const press=async(i,v=1)=>{await k.eval(([i,v])=>{__pad.buttons[i]={pressed:v>.5,value:v}},[i,v]);await p.waitForTimeout(90)};
const tap=async i=>{await press(i,1);await press(i,0)};
const axes=async a=>{await k.eval(a=>{__pad.axes=a},a);await p.waitForTimeout(90)};
const E=(f,a)=>k.eval(f,a);
await E(()=>dispatchEvent(new Event('gamepadconnected')));await p.waitForTimeout(150);
await k.start('story');await k.sim(1);await k.go('plebiscito');await E(()=>{ND.G.gh=Math.floor(ND.G.gh/24)*24+12;ND.G.tod=12;ND.applyLight(12)});await p.waitForTimeout(120);
// ---- a piedi: invariato ----
await press(7);const f1=await E(()=>[ND.IN.fire,ND.IN.gpt]);await press(7,0);await press(6);const a1=await E(()=>[ND.IN.aim,ND.IN.aux,ND.IN.gpb]);await press(6,0);
k.check('a piedi: R2 spara ancora, L2 mira (niente gas né freno)',f1[0]===1&&f1[1]===0&&a1[0]===1&&a1[1]===0&&a1[2]===0,JSON.stringify([f1,a1]));
// ---- auto ----
const fwd='(v=>v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h))';
const spawn=t=>E(L=>{const P=ND.P;let v=null;for(const t of L)if(!v)v=ND.addVeh(t,P.ch.x,P.ch.z,P.ch.h||0,'free');if(!v)return false;ND.enterVeh(v);v.vx=v.vz=0;window.__v=v;return !!ND.P.veh},t);/* il primo tipo con un posto libero nel suo gruppo */
k.check('si sale in auto',await spawn(['panda','c500','sedan','taxi']));await k.sim(.2);
const run=async(v,sec)=>{await E(()=>{__v.vx=__v.vz=0});await press(7,v);await k.sim(sec);const s=await E(new Function('return '+fwd+'(__v)'));await press(7,0);return s};
await press(7,.5);const half=await E(()=>[ND.IN.gpt,ND.thrIn(__v)]);await press(7,0);
const s5=await run(.5,.8),s10=await run(1,.8);
k.check('R2 a metà = circa metà gas (grilletto analogico)',Math.abs(half[0]-.5)<.05&&Math.abs(half[1]-.5)<.05,'IN.gpt '+half[0].toFixed(3)+', thrIn '+half[1].toFixed(3));
k.check('R2 a metà accelera meno di R2 pieno',s5>.3&&s5<s10*.85,'dopo 0,8 s: '+s5.toFixed(2)+' m/s contro '+s10.toFixed(2));
// L2: frena poi retromarcia
await press(7,1);await k.sim(1.2);await press(7,0);const sv=await E(new Function('return '+fwd+'(__v)'));
await press(6,1);await k.sim(.5);const sb=await E(new Function('return ['+fwd+'(__v),__v.brk]'));await k.sim(3.5);const sr=await E(new Function('return '+fwd+'(__v)'));await press(6,0);
k.check('L2 frena (stop accesi) e da fermo fa la retromarcia',sb[0]<sv-1&&sb[1]>0&&sr<-.5,'avanti '+sv.toFixed(2)+' -> '+sb[0].toFixed(2)+' (stop '+sb[1]+') -> '+sr.toFixed(2));
await press(6,.4);const l2h=await E(()=>ND.IN.gpb);await press(6,0);k.check('L2 analogico',l2h>.3&&l2h<.4,l2h.toFixed(3));
// R1 spara, R2 no; □ freno a mano; L2 non e' piu' freno a mano
await press(7,1);const r2f=await E(()=>ND.IN.fire);await press(7,0);await press(5);const r1=await E(()=>ND.IN.fire);await press(5,0);const r1o=await E(()=>ND.IN.fire);
k.check('sul veicolo R1 spara e R2 non spara',r2f===0&&r1===1&&r1o===0,[r2f,r1,r1o].join());
await press(2);const hb=await E(()=>[ND.IN.aux,ND.IN.fire]);await press(2,0);await press(6);const l2=await E(()=>[ND.IN.aux,ND.IN.aim]);await press(6,0);const hb0=await E(()=>ND.IN.aux);
k.check('□ = freno a mano (L2 non lo è più, né mira)',hb[0]===1&&hb[1]===0&&l2[0]===0&&l2[1]===0&&hb0===0,JSON.stringify([hb,l2,hb0]));
// ---- frecce con la croce ----
const B=()=>E(()=>ND.BLK.s),rs=await E(()=>ND.RADIO.st);
await tap(14);const d1=await B();await tap(14);const d2=await B();await tap(15);const d3=await B();await tap(14);const d4=await B();await tap(14);const d5=await B();
k.check('croce: ◀ accende, ◀ spegne, ▶ accende, ◀ passa a sinistra, ◀ spegne',d1===-1&&d2===0&&d3===1&&d4===-1&&d5===0,[d1,d2,d3,d4,d5].join());
k.check('la croce non cambia più la radio; R3 sì',await E(()=>ND.RADIO.st)===rs&&(await tap(11),await E(()=>ND.RADIO.st))!==rs);
// ---- tastiera ----
const key=async c=>{await p.keyboard.press(c);await p.waitForTimeout(30);return B()};
const kz=[await key('KeyZ'),await key('KeyC'),await key('KeyC'),await key('Comma'),await key('Period'),await key('Period')];
k.check('tastiera: Z sinistra, C destra (ritocco spegne), virgola e punto',kz.join()==='-1,1,0,-1,1,0',kz.join());
// ---- lampeggio, tic-tac e luci vere ----
await E(()=>{ND.blkSet(1);__v.vx=__v.vz=0});const blink=await E(()=>{const t0=ND.BLK.tk,o=[];let ch=0,last=ND.BLK.on;for(let i=0;i<120;i++){ND.sim(1/60);if(ND.BLK.on!==last){ch++;last=ND.BLK.on}}return{tk:ND.BLK.tk-t0,ch}});
k.check('lampeggio a 1,5 Hz con tic-tac (3 cambi al secondo)',blink.ch>=5&&blink.ch<=7&&blink.tk===blink.ch,JSON.stringify(blink));
const lum=await E(()=>{const v=__v,cam=ND.cam,T=THREE;ND.CAM.init=0;for(let i=0;i<20;i++)ND.render(1/60);
 const lp=v.V.lp.r,sx=-ND.BLK.s,wd=lp[3]>lp[4]*1.2,w=new T.Vector3(wd?sx*(lp[2]+lp[3]*.3):sx*lp[2],wd?lp[1]:lp[1]-lp[4]*.25,lp[0]).applyAxisAngle(new T.Vector3(0,1,0),v.h).add(new T.Vector3(v.x,v.y,v.z)).project(cam);
 const cv=ND.ren.domElement,W=cv.width,H=cv.height,px=(w.x*.5+.5)*W,py=(-w.y*.5+.5)*H,c2=document.createElement('canvas');c2.width=W;c2.height=H;const g=c2.getContext('2d');
 const meas=on=>{ND.BLK.on=on;ND.render(1/60);g.drawImage(cv,0,0);const r=Math.max(4,Math.round(W/80)),d=g.getImageData(Math.round(px-r),Math.round(py-r),2*r,2*r).data;let s=0,mx=0,org=0;for(let i=0;i<d.length;i+=4){const l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];s+=l;mx=Math.max(mx,l);if(d[i]>170&&d[i+1]>90&&d[i+2]<140)org++}return{L:+(s/(d.length/4)).toFixed(1),mx:Math.round(mx),org,n:[ND.VR().lf.count,ND.VR().lr.count]}};
 const a=meas(1),b=meas(0),c=meas(1);return{a,b,c,px:Math.round(px),py:Math.round(py),vis:w.z<1&&px>0&&px<W&&py>0&&py<H}});
k.check('fanale posteriore destro: luminanza che alterna (acceso, spento, acceso) e arancio di giorno',lum.vis&&lum.a.L>lum.b.L*1.05&&lum.c.L>lum.b.L*1.05&&lum.a.mx>lum.b.mx*1.2&&lum.a.org>=lum.b.org+4&&lum.a.n[0]===lum.b.n[0]+1&&lum.a.n[1]===lum.b.n[1]+1,JSON.stringify(lum));
if(process.env.ND_SHOTS){await E(()=>{ND.BLK.on=1;ND.render(1/60)});await k.shot('ciro-frecce-accese.png')}
// ---- spegnimento automatico ----
await E(()=>{ND.blkSet(0);__v.vx=__v.vz=0});await tap(15);await press(7,.55);await axes([.8,0,0,0]);await k.sim(.45);await axes([0,0,0,0]);await k.sim(.6);
const lane=await E(()=>[ND.BLK.s,ND.BLK.acc]);
k.check('cambio di corsia (curva piccola): la freccia resta accesa',lane[0]===1&&lane[1]<1,JSON.stringify(lane));
await tap(15);await tap(14);const h0=await E(()=>__v.h);await axes([-1,0,0,0]);let turned=0,during=0;for(let i=0;i<12&&turned<1.6;i++){await k.sim(.25);const r=await E(h0=>[Math.abs(((__v.h-h0+Math.PI*3)%(Math.PI*2))-Math.PI),ND.BLK.s],h0);turned=r[0];during=r[1]}
await axes([0,0,0,0]);await k.sim(.3);const after=await B();await press(7,0);
k.check('curva a sinistra di '+Math.round(turned*57.3)+'°: accesa durante, spenta quando lo sterzo torna al centro',turned>1.2&&during===-1&&after===0,[turned.toFixed(2),during,after].join());
// ---- touch (844x390 e 390x844) ----
for(const [w,h] of [[844,390],[390,844]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(200);await E(()=>{ND.blkSet(0)});
 const lay=await E(()=>{const r=e=>e.getBoundingClientRect(),b=document.getElementById('blk'),R=r(b),vis=e=>{const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;const q=r(e);return q.width>0&&q.height>0};
  const hit=[...document.querySelectorAll('#ctl button,#ctl #joyBase,#steerWheel,#radarBox,#topR,#speedo,#bGas,#bBrk')].filter(e=>!b.contains(e)&&vis(e)).filter(e=>{const q=r(e);return!(q.right<=R.left||q.left>=R.right||q.bottom<=R.top||q.top>=R.bottom)}).map(e=>e.id);
  return{vis:vis(b),in:R.left>=0&&R.top>=0&&R.right<=innerWidth&&R.bottom<=innerHeight,hit,R:[R.left,R.top,R.width,R.height].map(Math.round)}});
 await p.click('#bBlL');const t1=await B();await p.click('#bBlL');const t2=await B();await p.click('#bBlR');const t3=await B();await p.click('#bBlR');const t4=await B();
 k.check('touch '+w+'x'+h+': tasto frecce visibile, dentro lo schermo, non copre niente; ◀ ▶ accendono e spengono',lay.vis&&lay.in&&!lay.hit.length&&[t1,t2,t3,t4].join()==='-1,0,1,0',JSON.stringify(lay)+' '+[t1,t2,t3,t4].join())}
await p.setViewportSize({width:844,height:390});await p.waitForTimeout(150);
// ---- scooter: R2 accelera anche sulle due ruote ----
await E(()=>{ND.exitVeh()});await k.sim(.2);k.check('si sale sullo scooter',await spawn(['scoot','moto','msport']));await k.sim(.2);const ss=await run(1,.8);k.check('R2 accelera anche lo scooter',ss>.5,ss.toFixed(2)+' m/s');
// ---- controller staccato con R2, L2 e frecce attivi ----
await tap(15);await press(7,1);await press(6,.7);await k.eval(()=>{__pad.connected=false});await p.waitForTimeout(150);
const off=await E(()=>({gpt:ND.IN.gpt,gpb:ND.IN.gpb,fire:ND.IN.fire,aux:ND.IN.aux,blk:ND.BLK.s,gp:document.body.classList.contains('gp')}));
await E(()=>{__v.vx=__v.vz=0});await k.sim(1);const drift=await E(new Function('return '+fwd+'(__v)'));
k.check('controller staccato: gas, freno, fuoco e frecce a zero, lo scooter non va da solo',!off.gpt&&!off.gpb&&!off.fire&&!off.aux&&!off.blk&&!off.gp&&Math.abs(drift)<.3,JSON.stringify(off)+' v '+drift.toFixed(2));
await p.click('#bBlR');const tb=await B();await p.click('#bBlR');k.check('dopo lo stacco il tasto touch delle frecce funziona',tb===1&&await B()===0);
// ricollegato: torna a comandare (nessun tasto rimasto premuto nel pad)
await k.eval(()=>{for(const b of __pad.buttons){b.pressed=false;b.value=0}__pad.connected=true;dispatchEvent(new Event('gamepadconnected'))});await p.waitForTimeout(200);await press(7,.5);const re=await E(()=>ND.IN.gpt);await press(7,0);
k.check('ricollegato: R2 torna a dare gas, poi zero al rilascio',Math.abs(re-.5)<.05&&await E(()=>ND.IN.gpt)===0,re.toFixed(3));
// scendendo dal veicolo le frecce si spengono e R2 torna a sparare
await tap(15);await tap(3);await k.sim(.2);const fo=await E(()=>[!!ND.P.veh,ND.BLK.s,ND.IN.gpt]);k.check('scendendo: frecce spente, nessun gas rimasto',fo.join()==='false,0,0',fo.join());
await k.collect();k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,300));await k.close()})();

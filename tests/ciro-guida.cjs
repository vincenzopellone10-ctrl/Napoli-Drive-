/* Ciro, 17/12 (G2, "la guida è troppo complicata, curve divertenti per inseguimenti epici"). Seme fisso 4242, qualità 0.
 * Misura con ND.vstep sul veicolo del giocatore (auto media = Alfa Giulia 'sedan', moto = 'moto', bus = 'bus'), con il mezzo
 * rimesso nello stesso punto libero a ogni passo (niente muri) salvo la prova del muro:
 *  1) curva a 90 gradi a 14 m/s col gas che tiene la velocità: tempo e velocità di uscita; 2) raggio minimo a 5 m/s;
 *  3) gas pieno e sterzo pieno per 4 s da 20 m/s (asciutto e bagnato): niente testacoda (deriva < 0,15 rad);
 *  4) derapata col freno a mano: entra (deriva > 0,3 rad), si tiene col gas, esce pulita (deriva < 0,06, rotazione < 0,15 rad/s), segni e fumo;
 *  5) curva a 90 gradi da 22 m/s: frenata e sterzo contro derapata: la derapata esce più veloce;
 *  6) muro radente a 15 gradi a 18 m/s: scivola lungo il muro e non si ferma; 7) freno forte (stop da 20 m/s < 10 m) e retromarcia
 *     da fermo solo dopo un attimo; 8) telecamera durante una derapata: nessun salto tra fotogrammi.
 * Uso: node tests/ciro-guida.cjs [src|index|percorso.html]. Se il file non ha la guida G2 (prima), stampa i numeri e i controlli falliscono. */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0,seed:4242});await k.start('story');
 const r=await k.eval(()=>{const P=ND.P,D=1/60,o={};
  let X=null,Z=null;const c=P.ch;for(let rr=0;rr<160&&X==null;rr+=4)for(let a=0;a<6.28&&X==null;a+=.4){const x=c.x+Math.sin(a)*rr,z=c.z+Math.cos(a)*rr;let ok=ND.onLand(x,z)&&!ND.solidAt(x,z);for(let d=3;d<=14&&ok;d+=3.6)for(let q=0;q<6.28;q+=.5)if(ND.solidAt(x+Math.sin(q)*d,z+Math.cos(q)*d))ok=0;if(ok){X=x;Z=z}}
  if(X==null)return{err:'nessun punto libero'};o.at=[Math.round(X),Math.round(Z)];ND.MTO.wet=0;ND.CAM.shake=0;
  const vh=v=>Math.atan2(v.vx,v.vz),fw=v=>v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h),beta=v=>{const f=fw(v),l=-v.vx*Math.cos(v.h)+v.vz*Math.sin(v.h);return f>1?Math.atan2(-l,f):0},sp=v=>Math.hypot(v.vx,v.vz),dA=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  const mk=(t,s)=>{if(P.veh){const u=P.veh;ND.exitVeh(true);ND.delVeh(u)}const v=ND.addVeh(t,X,Z,0,'free');ND.enterVeh(v);v.h=0;v.vx=0;v.vz=s;v.w=0;v.hp=v.V.hp;return v};
  const st=(v,thr,s,hb,fix=1)=>{ND.vstep(v,D,thr,s,hb);if(fix){v.x=X;v.z=Z}};
  const T={sedan:'auto',moto:'moto',bus:'bus'};o.curva={};o.raggio={};o.gas={};
  for(const t in T){
   // 1) curva a 90 gradi a 14 m/s
   let v=mk(t,14);const h0=vh(v);let n=0;while(Math.abs(dA(vh(v),h0))<Math.PI/2&&n<600){st(v,fw(v)<14?1:0,1,0);n++}o.curva[t]={s:+(n*D).toFixed(2),v:+sp(v).toFixed(1)};
   // 2) raggio minimo a 5 m/s (a regime)
   v=mk(t,5);for(let i=0;i<120;i++){st(v,fw(v)<5?.6:0,1,0)}o.raggio[t]=+(sp(v)/Math.abs(v.w)).toFixed(2);
   // 3) gas pieno + sterzo pieno 4 s da 20 m/s, asciutto e bagnato
   o.gas[t]={};for(const wet of[0,1]){ND.MTO.wet=wet;v=mk(t,20);let mb=0,turn=0,ph=v.h,back=0;for(let i=0;i<240;i++){st(v,1,1,0);mb=Math.max(mb,Math.abs(beta(v)));const d=dA(v.h,ph);if(d>.002)back++;turn+=Math.abs(d);ph=v.h}o.gas[t][wet?'bagnato':'asciutto']={beta:+mb.toFixed(3),giri:+(turn/6.283).toFixed(2),contro:back}}ND.MTO.wet=0}
  // 4) derapata con il freno a mano (auto e moto)
  o.drift={};for(const t of['sedan','moto','bus']){const v=mk(t,22),n0=ND.tireN();let mb=0,inD=0,h0=v.h,ph=v.h,turn=0;
   for(let i=0;i<27;i++){st(v,0,1,1);mb=Math.max(mb,Math.abs(beta(v)));if(v.dft)inD=1;turn+=dA(v.h,ph);ph=v.h}
   let hold=0;for(let i=0;i<60;i++){st(v,1,.6,0);mb=Math.max(mb,Math.abs(beta(v)));if(v.dft)hold++;turn+=dA(v.h,ph);ph=v.h}
   for(let i=0;i<90;i++){st(v,1,0,0);turn+=dA(v.h,ph);ph=v.h}
   o.drift[t]={beta:+mb.toFixed(2),dentro:inD,tenuta:+(hold*D).toFixed(2),fine:+Math.abs(beta(v)).toFixed(3),w:+Math.abs(v.w).toFixed(3),dft:v.dft||0,giro:+Math.abs(turn).toFixed(2),fumo:ND.tireN()-n0,v:+sp(v).toFixed(1)}}
  // 5) curva a 90 gradi da 22 m/s: frenata + sterzo contro derapata; si misura la velocità 0,5 s dopo aver girato di 90 gradi
  {let v=mk('sedan',22);const h0=vh(v);let n=0;while(fw(v)>13&&n<300){st(v,-1,0,0);n++}while(Math.abs(dA(vh(v),h0))<Math.PI/2&&n<900){st(v,1,1,0);n++}for(let i=0;i<30;i++){st(v,1,0,0);n++}o.frenata={s:+(n*D).toFixed(2),v:+sp(v).toFixed(1)};
   v=mk('sedan',22);n=0;while(Math.abs(dA(vh(v),h0))<Math.PI/7&&n<60){st(v,0,1,1);n++}while(Math.abs(dA(vh(v),h0))<Math.PI/2&&n<900){st(v,1,.8,0);n++}for(let i=0;i<30;i++){st(v,1,0,0);n++}o.derapata={s:+(n*D).toFixed(2),v:+sp(v).toFixed(1),beta:+Math.abs(beta(v)).toFixed(3)}}
  // 6) muro radente: un muro lungo e libero davanti (lampioni e alberi della striscia spenti per la prova e poi riaccesi)
  {const OB=ND.OB;let W=null;for(let i=0;i<OB.length&&!W;i++){const b=OB[i];if(b.h<2.5||b.hx<30||b.kind==='lake'||b.kind==='rail')continue;for(const sg of[1,-1]){let ok=1;
     for(let lx=-b.hx+6;lx<=b.hx-6&&ok;lx+=2)for(const lz of[1.5,3.5,6,9]){const L2=sg*(b.hz+lz),x=b.cx+lx*b.c-L2*b.s,z=b.cz+lx*b.s+L2*b.c;if(!ND.onLand(x,z)||ND.solidAt(x,z)){ok=0;break}
      for(const q of OB){if(q===b||q.kind==='lake'||x<q.x0-.5||x>q.x1+.5||z<q.z0-.5||z>q.z1+.5)continue;const dx=x-q.cx,dz=z-q.cz;if(Math.abs(dx*q.c+dz*q.s)<q.hx+2.5&&Math.abs(-dx*q.s+dz*q.c)<q.hz+2.5){ok=0;break}}if(!ok)break}
     if(ok){W={b,sg};break}}}
   if(!W)o.muro={err:'nessun muro libero'};else{const b=W.b,sg=W.sg,off=[];for(const s of ND.OC){if(!s.alive)continue;const dx=s.x-b.cx,dz=s.z-b.cz,lx=dx*b.c+dz*b.s,lz=(-dx*b.s+dz*b.c)*sg;if(Math.abs(lx)<b.hx+5&&lz>b.hz-1&&lz<b.hz+14){s.alive=0;off.push(s)}}
    const run=(ang,s0)=>{const v=mk('sedan',0),lx0=-b.hx+8,lz0=sg*(b.hz+v.V.r+3),wx=b.cx+lx0*b.c-lz0*b.s,wz=b.cz+lx0*b.s+lz0*b.c,dl=[Math.cos(ang),-sg*Math.sin(ang)],dx=dl[0]*b.c-dl[1]*b.s,dz=dl[0]*b.s+dl[1]*b.c;
     v.x=wx;v.z=wz;v.px=wx;v.pz=wz;v.h=Math.atan2(dx,dz);v.vx=dx*s0;v.vz=dz*s0;const hp0=v.hp;let tocco=0,mn=1e9;
     for(let i=0;i<90;i++){st(v,.6,0,0,0);const ddx=v.x-b.cx,ddz=v.z-b.cz,lz=(-ddx*b.s+ddz*b.c)*sg-b.hz;mn=Math.min(mn,lz);/*Ciro Fase C: il giocatore ora ha la sagoma a cerchi (raggio W/2+.12 lungo l'asse): di fronte il muso tocca a L/2 dal centro, non a V.r. Soglia di contatto = la piu' larga tra il cerchio vecchio e la sagoma nuova all'angolo attuale (di lato resta V.r: nessun allentamento della prova radente)*/const rr=v.V.W/2+.12,aa=Math.max(0,v.V.L/2-rr-.05),cs=Math.abs(Math.sin(v.h)*(-b.s*sg)+Math.cos(v.h)*(b.c*sg));if(lz<Math.max(v.V.r,aa*cs+rr)+.15)tocco=1}
     const ddx=v.x-b.cx,ddz=v.z-b.cz,lx=ddx*b.c+ddz*b.s,fl=[Math.sin(v.h),Math.cos(v.h)],al=Math.abs(Math.atan2(-(-fl[0]*b.s+fl[1]*b.c)*sg,fl[0]*b.c+fl[1]*b.s));
     return{tocco,v:+sp(v).toFixed(1),avanti:+(lx-lx0).toFixed(1),allineato:+al.toFixed(3),danno:+(hp0-v.hp).toFixed(1)}};
    o.muro={radente:run(.26,18),frontale:run(1.45,18),lungo:+(2*b.hx).toFixed(0)};for(const s of off)s.alive=1}}
  // 7) freno e retromarcia
  {let v=mk('sedan',20);let d=0,n=0;const a1=[];let p=fw(v);while(fw(v)>.05&&n<600){st(v,-1,0,0);d+=fw(v)*D;n++;if(n<=10){a1.push((p-fw(v))/D);p=fw(v)}}o.freno={m:+d.toFixed(2),dec1:+a1[0].toFixed(1),dec10:+a1[9].toFixed(1)};
   v=mk('sedan',0);for(let i=0;i<9;i++)st(v,-1,0,0);const f1=fw(v);for(let i=0;i<63;i++)st(v,-1,0,0);o.retro={a015:+f1.toFixed(2),a12:+fw(v).toFixed(2)}}
  // 8) telecamera in derapata: posizione della telecamera rispetto all'auto, campo visivo e direzione di vista, fotogramma per fotogramma
  {const C=ND.CAM,cam=ND.cam,v=mk('sedan',22);C.init=0;C.shake=0;C.dragT=0;for(let i=0;i<30;i++){st(v,1,0,0);ND.camUpdate(D)}
   let pr=null,pf=cam.fov,pd=null,mR=0,mR2=0,mF=0,mD=0,pv=null;const e=cam.matrixWorld.elements;
   const ctl=i=>i<27?[0,1,1]:i<90?[1,.6,0]:i<150?[1,0,0]:i<200?[1,-1,0]:[1,0,0];
   for(let i=0;i<260;i++){const c2=ctl(i);st(v,c2[0],c2[1],c2[2]);C.shake=0;ND.camUpdate(D);cam.updateMatrixWorld();const rp=[cam.position.x-v.x,cam.position.y-v.y,cam.position.z-v.z],dv=[-e[8],-e[9],-e[10]];
    if(pr){const dd=[rp[0]-pr[0],rp[1]-pr[1],rp[2]-pr[2]];if(pv){mR2=Math.max(mR2,Math.hypot(dd[0]-pv[0],dd[1]-pv[1],dd[2]-pv[2]))}pv=dd;mR=Math.max(mR,Math.hypot(...dd));mF=Math.max(mF,Math.abs(cam.fov-pf));mD=Math.max(mD,Math.acos(Math.min(1,dv[0]*pd[0]+dv[1]*pd[1]+dv[2]*pd[2])))}pr=rp;pf=cam.fov;pd=dv}
   o.cam={passo:+mR.toFixed(3),scatto:+mR2.toFixed(3),fov:+mF.toFixed(3),vista:+mD.toFixed(4),fovFin:+cam.fov.toFixed(1)}}
  if(P.veh){const u=P.veh;ND.exitVeh(true);ND.delVeh(u)}return o});
 if(r.err){k.check('punto di prova',0,r.err);await k.close();return}
 k.log('punto di prova '+r.at);k.log('curva 90° a 14 m/s (s, m/s in uscita): '+JSON.stringify(r.curva));k.log('raggio minimo a 5 m/s (m): '+JSON.stringify(r.raggio));
 k.log('gas pieno + sterzo pieno 4 s: '+JSON.stringify(r.gas));k.log('derapata: '+JSON.stringify(r.drift));k.log('90° da 22 m/s: frenata '+JSON.stringify(r.frenata)+', derapata '+JSON.stringify(r.derapata));
 k.log('muro: '+JSON.stringify(r.muro));k.log('freno: '+JSON.stringify(r.freno)+', retromarcia: '+JSON.stringify(r.retro));k.log('telecamera: '+JSON.stringify(r.cam));
 const C=r.curva,R=r.raggio;
 k.check('curva 90° a 14 m/s: auto entro 2,2 s, moto entro 2,2 s, bus più lento dell\'auto ma entro 4 s',C.sedan.s<=2.2&&C.moto.s<=2.2&&C.bus.s>C.sedan.s&&C.bus.s<=4,JSON.stringify(C));
 k.check('curva 90° senza fermarsi (uscita >= 12 m/s per tutti)',Object.values(C).every(c=>c.v>=12),JSON.stringify(C));
 k.check('raggio minimo: auto 2-8 m, moto <= auto, bus più largo dell\'auto',R.sedan>=2&&R.sedan<=8&&R.moto<=R.sedan&&R.bus>R.sedan,JSON.stringify(R));
 for(const t in r.gas)for(const w in r.gas[t]){const g=r.gas[t][w];k.check(t+' '+w+': gas pieno in curva senza testacoda (deriva < 0,15 rad, rotazione sempre nello stesso verso)',g.beta<.15&&g.contro===0,JSON.stringify(g))}
 for(const t of['sedan','moto']){const d=r.drift[t];k.check(t+': derapata col freno a mano entra (deriva > '+(t==='moto'?.15:.3)+' rad) e si tiene col gas (>= 0,3 s)',d.dentro&&d.beta>(t==='moto'?.15:.3)&&d.tenuta>=.3,JSON.stringify(d));
  k.check(t+': esce pulita (deriva < 0,06 rad, rotazione < 0,15 rad/s, niente giro su se stessa)',d.fine<.06&&d.w<.15&&!d.dft&&d.giro<3.2,JSON.stringify(d))}
 k.check('auto: derapata con segni e fumo (tireFx >= 8 volte)',r.drift.sedan.fumo>=8,r.drift.sedan.fumo);
 k.check('bus: derapata più contenuta dell\'auto',r.drift.bus.beta<r.drift.sedan.beta,r.drift.bus.beta+' < '+r.drift.sedan.beta);
 k.check('90° da 22 m/s: uscita dalla derapata più veloce della curva frenata',r.derapata.v>r.frenata.v&&r.derapata.beta<.1,r.derapata.v+' > '+r.frenata.v);
 if(r.muro.err)k.check('muro radente',0,r.muro.err);else{const m=r.muro;
  k.check('muro radente a 15°: tocca, scivola lungo il muro e non si ferma (>= 75% della velocità, >= 15 m avanti, allineato < 0,1 rad)',m.radente.tocco&&m.radente.v>=13.5&&m.radente.avanti>=15&&m.radente.allineato<.1,JSON.stringify(m.radente));
  k.check('muro frontale: invece si ferma (prova di controllo)',m.frontale.tocco&&m.frontale.v<m.radente.v*.6,JSON.stringify(m.frontale))}
 k.check('freno forte: da 20 m/s si ferma in meno di 10 m',r.freno.m<10,r.freno.m);
 k.check('freno progressivo: il primo fotogramma frena meno del decimo',r.freno.dec1<r.freno.dec10&&r.freno.dec10>20,r.freno.dec1+' -> '+r.freno.dec10+' m/s²');
 k.check('retromarcia da fermo dopo un attimo: ferma a 0,15 s, indietro a 1,2 s',r.retro.a015>-.3&&r.retro.a12<-1.5,JSON.stringify(r.retro));
 k.check('telecamera senza salti in derapata (scatto < 0,05 m, passo < 0,3 m, FOV < 0,4°, vista < 0,03 rad per fotogramma)',r.cam.scatto<.05&&r.cam.passo<.3&&r.cam.fov<.4&&r.cam.vista<.03,JSON.stringify(r.cam));
 k.check('nessun errore',k.errors().length===0,k.errors().join('|'));
 const ok=await k.close();console.log(ok?'GUIDA OK':'GUIDA FALLITA')})().catch(e=>{console.error('GUIDA FALLITA:',e);process.exit(1)});

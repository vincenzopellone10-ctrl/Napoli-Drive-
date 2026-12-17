/* Ciro, 17/12 (Fase C della guida: "miglioriamo notevolmente la stabilità e la fluidità della guida"). Seme fisso 4242, qualità 0.
 * Misure prima/dopo con ND.vstep sul mezzo del giocatore (posizione rimessa ferma dove non serve il mondo) e controlli della Fase C:
 *  1) spazio di frenata a freno pieno da 50 e 100 km/h per mezzo (asciutto); frenata e sterzo insieme (ABS morbido);
 *  2) retromarcia massima (8 s di freno/retro tenuto);
 *  3) cordolo: salendo sul marciapiede una scossa (CAM.shake) e un rallentamento piccolo (5-10%), scendendo niente rallentamento;
 *  4) uscita da incastro: muso contro un muro (dritto e di traverso), muso verso il mare: retromarcia + sterzo pieno deve
 *     liberare l'auto (1,5 m dal punto di partenza) entro 2 s; coda contro il muro: gas + sterzo entro 2 s;
 *  5) urto frontale contro un muro a 10 e 18 m/s: velocità di rimbalzo all'indietro;
 *  6) sopra i 90 km/h (28 m/s): cambio di corsia col joystick e col volante, sterzo tenuto e lasciato: oscillazioni del muso
 *     (cambi di verso della rotazione dopo il rilascio), sovra-oscillazione, tempo per tornare dritto, deriva massima;
 *  7) telecamera: salto massimo per fotogramma a 30 e 60 fps (accelerazione, curva, frenata) e quanta strada guarda avanti.
 * Uso: node tests/ciro-guida-c.cjs [src|index|percorso.html]. ND_MISURA=1 stampa solo i numeri (per il file di prima). */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src',SOLO=process.env.ND_MISURA==='1';
(async()=>{const k=await kit.open({file:arg,q:0,seed:4242});await k.start('story');
 const r=await k.eval(()=>{const P=ND.P,D=1/60,o={};ND.MTO.wet=0;ND.CAM.shake=0;
  let X=null,Z=null;const c=P.ch;for(let rr=0;rr<160&&X==null;rr+=4)for(let a=0;a<6.28&&X==null;a+=.4){const x=c.x+Math.sin(a)*rr,z=c.z+Math.cos(a)*rr;let ok=ND.onLand(x,z)&&!ND.solidAt(x,z);for(let d=3;d<=14&&ok;d+=3.6)for(let q=0;q<6.28;q+=.5)if(ND.solidAt(x+Math.sin(q)*d,z+Math.cos(q)*d))ok=0;if(ok){X=x;Z=z}}
  if(X==null)return{err:'nessun punto libero'};
  const fw=v=>v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h),sp=v=>Math.hypot(v.vx,v.vz),beta=v=>{const f=fw(v),l=-v.vx*Math.cos(v.h)+v.vz*Math.sin(v.h);return f>1?Math.atan2(-l,f):0},dA=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  const mk=(t,s,x=X,z=Z,h=0)=>{if(P.veh){const u=P.veh;ND.exitVeh(true);ND.delVeh(u)}const v=ND.addVeh(t,x,z,h,'free');ND.enterVeh(v);v.x=x;v.z=z;v.px=x;v.pz=z;v.h=h;v.vx=Math.sin(h)*s;v.vz=Math.cos(h)*s;v.w=0;v.hp=v.V.hp;v.fu=v.fc;P.x=x;P.z=z;return v};
  const st=(v,thr,s,hb,fix=1)=>{ND.vstep(v,D,thr,s,hb);if(fix){v.x=X;v.z=Z}P.x=v.x;P.z=v.z};
  // 1) frenata
  o.freno={};for(const t of['panda','c500','sedan','merc','sport','suv','van','bus','scoot','moto','tmax']){o.freno[t]={};for(const s0 of[13.9,27.8]){const v=mk(t,s0);let d=0,n=0;while(fw(v)>.05&&n<1200){st(v,-1,0,0);d+=fw(v)*D;n++}o.freno[t][Math.round(s0*3.6)]=+d.toFixed(1)}}
  {const v=mk('sedan',27.8);let d=0,n=0,h0=v.h;while(fw(v)>.05&&n<1200){st(v,-1,.8,0);d+=fw(v)*D;n++}o.frenoSterzo={m:+d.toFixed(1),girata_gradi:Math.round(Math.abs(dA(v.h,h0))*57.3)}}
  // 2) retromarcia
  o.retro={};for(const t of['panda','sedan','sport']){const v=mk(t,0);let m=0;for(let i=0;i<480;i++){st(v,-1,0,0);m=Math.min(m,fw(v))}o.retro[t]=Math.round(-m*3.6)}
  // preset e guida vecchia: retromarcia per preset; STEER.g2=0 rimette freno a 26 e retromarcia a 32 km/h
  o.preset={};const gd0=ND.SET.gd;for(const g of['facile','normale','manuale']){ND.SET.gd=g;const v=mk('sedan',0);let m=0;for(let i=0;i<480;i++){st(v,-1,0,0);m=Math.min(m,fw(v))}const w=mk('sedan',13.9);let n=0;while(fw(w)>1&&n<1200){st(w,0,0,0);n++}o.preset[g]={retro_kmh:Math.round(-m*3.6),folle_da50_s:+(n*D).toFixed(1)}}ND.SET.gd=gd0;o.gd=gd0;
  {const g0=ND.STEER.g2;ND.STEER.g2=0;const v=mk('sedan',27.8);let d=0,n=0;while(fw(v)>.05&&n<1200){st(v,-1,0,0);d+=fw(v)*D;n++}const w=mk('sedan',0);let m=0;for(let i=0;i<480;i++){st(w,-1,0,0);m=Math.min(m,fw(w))}ND.STEER.g2=g0;o.g2zero={freno100:+d.toFixed(1),retro_kmh:Math.round(-m*3.6)}}
  // 5) muro: finder come ciro-guida.cjs (muro lungo e libero davanti)
  const OB=ND.OB;let W=null;for(let i=0;i<OB.length&&!W;i++){const b=OB[i];if(b.h<2.5||b.hx<30||b.kind==='lake'||b.kind==='rail')continue;for(const sg of[1,-1]){let ok=1;
    for(let lx=-b.hx+6;lx<=b.hx-6&&ok;lx+=2)for(const lz of[1.5,3.5,6,9]){const L2=sg*(b.hz+lz),x=b.cx+lx*b.c-L2*b.s,z=b.cz+lx*b.s+L2*b.c;if(!ND.onLand(x,z)||ND.solidAt(x,z)){ok=0;break}
     for(const q of OB){if(q===b||q.kind==='lake'||x<q.x0-.5||x>q.x1+.5||z<q.z0-.5||z>q.z1+.5)continue;const dx=x-q.cx,dz=z-q.cz;if(Math.abs(dx*q.c+dz*q.s)<q.hx+2.5&&Math.abs(-dx*q.s+dz*q.c)<q.hz+2.5){ok=0;break}}if(!ok)break}
    if(ok){W={b,sg};break}}}
  if(!W)o.muro={err:'nessun muro libero'};else{const b=W.b,sg=W.sg,off=[];for(const s of ND.OC){if(!s.alive)continue;const dx=s.x-b.cx,dz=s.z-b.cz,lx=dx*b.c+dz*b.s,lz=(-dx*b.s+dz*b.c)*sg;if(Math.abs(lx)<b.hx+5&&lz>b.hz-1&&lz<b.hz+14){s.alive=0;off.push(s)}}
   for(const u of ND.VEH)if(u!==P.veh){const dx=u.x-b.cx,dz=u.z-b.cz;if(Math.abs(dx)<b.hx+b.hz+20&&Math.abs(dz)<b.hx+b.hz+20)u.x+=9000}
   // punto a distanza d dal muro (coordinate locali lx lungo il muro, lz fuori), direzione: angolo ang rispetto alla perpendicolare verso il muro
   const at=(lx,lz)=>{const L2=sg*(b.hz+lz);return[b.cx+lx*b.c-L2*b.s,b.cz+lx*b.s+L2*b.c]},nrm=[-sg*(-b.s),-sg*b.c],toWall=Math.atan2(-(-b.s*sg),-(b.c*sg)),wd=v=>{const dx=v.x-b.cx,dz=v.z-b.cz;return(-dx*b.s+dz*b.c)*sg-b.hz};
   // urto frontale: rimbalzo
   o.urto={};for(const s0 of[10,18]){const p=at(0,8),v=mk('sedan',s0,p[0],p[1],toWall);let mn=0,hit=0;for(let i=0;i<120;i++){st(v,0,0,0,0);if(wd(v)<v.V.L/2+.3)hit=1;if(hit)mn=Math.min(mn,fw(v))}o.urto[s0]={rimbalzo_ms:+(-mn).toFixed(2),distanza_dal_muro:+wd(v).toFixed(2)}}
   // incastro: spinge contro il muro 1 s, poi la manovra; tempo per allontanarsi di 1,5 m dal punto di partenza
   const free=(v,thr,s,T=4)=>{const x0=v.x,z0=v.z;for(let i=0;i<T*60;i++){st(v,thr,s,0,0);if(Math.hypot(v.x-x0,v.z-z0)>=1.5)return+((i+1)*D).toFixed(2)}return null};
   o.incastro={};for(const [nm,ang,back] of[['muso dritto',0,0],['muso di traverso 50°',.87,0],['coda contro il muro',0,1]]){for(const t of['panda','sedan']){const p=at(0,3.5),h=toWall+ang+(back?Math.PI:0),v=mk(t,0,p[0],p[1],h);
     for(let i=0;i<90;i++)st(v,back?-1:1,0,0,0);/*spinge contro il muro*/for(let i=0;i<20;i++)st(v,0,0,0,0);
     const tR=free(v,back?1:-1,1),v2=mk(t,0,p[0],p[1],h);for(let i=0;i<90;i++)st(v2,back?-1:1,0,0,0);for(let i=0;i<20;i++)st(v2,0,0,0,0);const tR2=free(v2,back?1:-1,-1);
     o.incastro[nm+' '+t]={s_sterzo_destra:tR,s_sterzo_sinistra:tR2}}}
   // incastro tra il muro davanti e un'auto ferma dietro (spazio 0,4 m)
   {const p=at(0,3.2),v=mk('panda',0,p[0],p[1],toWall);for(let i=0;i<60;i++)st(v,1,0,0,0);const L=v.V.L,q=[v.x-Math.sin(v.h)*(L+.4+2.3),v.z-Math.cos(v.h)*(L+.4+2.3)],u=ND.addVeh('sedan',q[0],q[1],v.h,'free');u.parked=1;
    const tR=free(v,-1,1);o.incastro['muro davanti e auto dietro panda']={s_sterzo_destra:tR};if(!u.gone)ND.delVeh(u)}
   for(const s of off)s.alive=1}
  // incastro sul bordo del mare (fuori terra = muro invisibile): muso verso l'acqua
  {let S=null;for(let a=0;a<6.28&&!S;a+=.05){for(let d=200;d<2600&&!S;d+=6){const x=X+Math.sin(a)*d,z=Z+Math.cos(a)*d;if(ND.onLand(x,z)&&!ND.onLand(x+Math.sin(a)*3.2,z+Math.cos(a)*3.2)&&!ND.solidAt(x,z)){let ok=1;for(let e=1;e<=10;e++){const xx=x-Math.sin(a)*e,zz=z-Math.cos(a)*e;if(!ND.onLand(xx,zz)||ND.solidAt(xx,zz))ok=0;for(const s of ND.OC)if(s.alive&&Math.hypot(s.x-xx,s.z-zz)<3)ok=0}if(ok)S=[x-Math.sin(a)*2,z-Math.cos(a)*2,a]}}}
   if(S){const v=mk('panda',0,S[0],S[1],S[2]);for(let i=0;i<90;i++)st(v,1,0,0,0);const x0=v.x,z0=v.z;let t=null;for(let i=0;i<240&&t==null;i++){st(v,-1,1,0,0);if(Math.hypot(v.x-x0,v.z-z0)>=1.5)t=+((i+1)*D).toFixed(2)}o.incastro['muso verso il mare panda']={s_sterzo_destra:t}}}
  // 3) cordolo: un bordo strada con marciapiede (dislivello > 8 cm a 1,5 m dal bordo), auto che lo attraversa a 30° e 8 / 14 m/s
  {let C=null;for(const e of ND.EDGES()){const L=Math.hypot(e[2]-e[0],e[3]-e[1]);if(L<40||e[4]<12)continue;const ux=(e[2]-e[0])/L,uz=(e[3]-e[1])/L,h=e[4]/2;
    for(const sd of[1,-1]){const mx=(e[0]+e[2])/2,mz=(e[1]+e[3])/2,nx=-uz*sd,nz=ux*sd,yi=ND.groundY(mx,mz);let edge=null;for(let s=h-3;s<h+4;s+=.1){if(ND.groundY(mx+nx*s,mz+nz*s)-yi>.08){edge=s;break}}if(edge==null)continue;
     let ok=1;for(let s=0;s<edge+3.5&&ok;s+=.5)for(let l=-10;l<=10;l+=2){const x=mx+nx*s+ux*l,z=mz+nz*s+uz*l;if(!ND.onLand(x,z)||ND.solidAt(x,z))ok=0;for(const q of ND.OC)if(q.alive&&Math.hypot(q.x-x,q.z-z)<2.5)ok=0;for(const q of ND.OB)if(q.kind!=='lake'&&x>q.x0-1&&x<q.x1+1&&z>q.z0-1&&z<q.z1+1)ok=0}
     if(ok){C={mx,mz,nx,nz,ux,uz,edge};break}}if(C)break}
   if(!C)o.cordolo={err:'nessun cordolo libero'};else{o.cordolo={};for(const s0 of[8,14]){const ang=.52,dx=C.nx*Math.sin(ang)+C.ux*Math.cos(ang),dz=C.nz*Math.sin(ang)+C.uz*Math.cos(ang),back=(C.edge-1.2)/Math.sin(ang),
     x=C.mx+C.nx*1.2-C.ux*Math.cos(ang)*back+C.nx*0-dx*0,z=C.mz+C.nz*1.2-C.uz*Math.cos(ang)*back;for(const u of ND.VEH)if(u!==P.veh&&Math.hypot(u.x-x,u.z-z)<40)u.x+=9000;
     const v=mk('sedan',s0,x,z,Math.atan2(dx,dz));ND.CAM.shake=0;let gy=ND.groundY(v.x,v.z),pre=null,post=null,sh=0,up=-1;
     for(let i=0;i<300;i++){const f0=fw(v);st(v,fw(v)<s0?.5:0,0,0,0);const g=ND.groundY(v.x,v.z);if(up<0&&g-gy>.08){up=i;pre=f0}if(up>=0&&i===up+2)post=fw(v);sh=Math.max(sh,ND.CAM.shake);gy=g;if(post!=null)break}
     o.cordolo[s0]={salito:up>=0?1:0,perdita:pre&&post?+((1-post/pre)*100).toFixed(1)+'%':null,perditaN:pre&&post?1-post/pre:0,scossa:+sh.toFixed(2)};
     // discesa: dal marciapiede alla strada
     const v2=mk('sedan',s0,C.mx+C.nx*(C.edge+1.4),C.mz+C.nz*(C.edge+1.4),Math.atan2(-C.nx*Math.sin(ang)+C.ux*Math.cos(ang),-C.nz*Math.sin(ang)+C.uz*Math.cos(ang)));gy=ND.groundY(v2.x,v2.z);let dn=-1,pre2=null,post2=null;
     for(let i=0;i<120;i++){const f0=fw(v2);st(v2,fw(v2)<s0?.5:0,0,0,0);const g=ND.groundY(v2.x,v2.z);if(dn<0&&gy-g>.08){dn=i;pre2=f0}if(dn>=0&&i===dn+2){post2=fw(v2);break}gy=g}
     o.cordolo[s0].discesa_perdita=pre2&&post2?+((1-post2/pre2)*100).toFixed(1)+'%':null;o.cordolo[s0].discesaN=pre2&&post2?1-post2/pre2:0}}}
  // 6) stabilità sopra i 90 km/h: profili di sterzo (joystick con zona morta e curva ^1,3 come playerDrive; volante con la sua curva)
  const joy=x=>Math.abs(x)<.06?0:Math.sign(x)*Math.pow(Math.min(1,(Math.abs(x)-.06)/.82),1.3),whl=x=>x*(.45+.55*Math.abs(x));
  const run=(t,s0,prof,n)=>{const v=mk(t,s0);let mb=0,pk=0,rel=null,fl=0,ps=0,ov=0,settle=null,h0=v.h,ps2=0,fl2=0;for(let i=0;i<n;i++){const [sv,on]=prof(i*D);st(v,fw(v)<s0?.8:0,sv,0);const w=v.w,b=beta(v);mb=Math.max(mb,Math.abs(b));
     if(on){pk=Math.max(pk,Math.abs(w));if(Math.abs(w)>.01)ps=Math.sign(w)}else{if(rel==null)rel=i;if(Math.abs(w)>.01){const sg=Math.sign(w);if(ps&&sg!==ps){fl++;}ps=sg}if(ps&&Math.sign(w)!==0)ov=Math.max(ov,0);if(settle==null&&Math.abs(w)<.02&&Math.abs(b)<.01)settle=(i-rel)*D;
      if(Math.abs(b)>.004){const s2=Math.sign(b);if(ps2&&s2!==ps2)fl2++;ps2=s2}}}
    return{deriva_max:+mb.toFixed(3),rot_max:+pk.toFixed(2),cambi_verso_dopo:fl,cambi_deriva_dopo:fl2,s_per_tornare_dritto:settle==null?null:+settle.toFixed(2),girata_gradi:Math.round(Math.abs(dA(v.h,h0))*57.3)}};
  // volante: il disco segue il dito a 30/s e torna al centro a 16/s (come swStep), sterzo pieno a 270 gradi
  const wheelProf=tg=>{let a=0;return tt=>{const g=tg(tt);a+=(g-a)*(1-Math.exp(-(g===0?16:30)*D));return[whl(Math.max(-1,Math.min(1,a/270))),g!==0||Math.abs(a)>8]}};
  o.stabilita={};for(const t of['panda','sedan','sport']){const s0=t==='panda'?28:30;o.stabilita[t]={
    joystick_cambio_corsia:run(t,s0,tt=>tt<.35?[joy(.7),1]:tt<.7?[joy(-.7),1]:[0,0],300),
    joystick_tenuto_e_lasciato:run(t,s0,tt=>tt<1.5?[joy(.5),1]:[0,0],330),
    joystick_pieno:run(t,s0,tt=>tt<1.2?[joy(1),1]:[0,0],300),
    volante_cambio_corsia:run(t,s0,wheelProf(tt=>tt<.4?90:tt<.8?-90:0),330),
    volante_tenuto_e_lasciato:run(t,s0,wheelProf(tt=>tt<1.5?70:0),360)}}
  // 7) telecamera a 30 e 60 fps: accelera, curva, frena
  o.cam={};{const C=ND.CAM,cam=ND.cam;for(const fps of[60,30]){const v=mk('sedan',0),n=fps===60?1:2,FD=1/fps;C.init=0;C.shake=0;C.dragT=0;C.yaw=v.h;C.dz=0;C.fov=62;let pr=null,pd=null,pv=null,mR=0,mR2=0,mD=0,mF=0,pf=null;const e=cam.matrixWorld.elements;const T=13;let g14=null,g28=null;
    const ground=()=>{const dx=-e[8],dy=-e[9],dz=-e[10];if(dy>=0)return 1e9;const tt=-(cam.position.y-v.y)/dy;return +Math.hypot(dx*tt,dz*tt).toFixed(1)};
    for(let f=0;f<T*fps;f++){const tt=f*FD,ctl=tt<6?[1,0]:tt<9?[fw(v)<28?1:0,.35]:tt<11?[-1,0]:[0,0];for(let j=0;j<n;j++)st(v,ctl[0],ctl[1],0);C.shake=0;ND.camUpdate(FD);cam.updateMatrixWorld();
     const rp=[cam.position.x-v.x,cam.position.y-v.y,cam.position.z-v.z],dv=[-e[8],-e[9],-e[10]];
     if(pr){const dd=[rp[0]-pr[0],rp[1]-pr[1],rp[2]-pr[2]];if(pv)mR2=Math.max(mR2,Math.hypot(dd[0]-pv[0],dd[1]-pv[1],dd[2]-pv[2]));pv=dd;mR=Math.max(mR,Math.hypot(...dd));mD=Math.max(mD,Math.acos(Math.min(1,dv[0]*pd[0]+dv[1]*pd[1]+dv[2]*pd[2])));mF=Math.max(mF,Math.abs(cam.fov-pf))}pr=rp;pd=dv;pf=cam.fov;
     if(g14==null&&fw(v)>=13.9&&tt<6)g14=ground();if(tt>8.9&&tt<9&&g28==null)g28=null;if(tt>=5.95&&tt<6&&g28==null)g28=[ground(),+(fw(v)*3.6).toFixed(0)]}
    o.cam[fps]={passo_m:+mR.toFixed(3),scatto_m:+mR2.toFixed(3),vista_rad:+mD.toFixed(4),fov_gradi:+mF.toFixed(3),centro_a_terra_50kmh:g14,centro_a_terra_fine_accelerazione:g28}}}
  if(P.veh){const u=P.veh;ND.exitVeh(true);ND.delVeh(u)}return o});
 if(r.err){k.check('punto di prova',0,r.err);await k.close();return}
 k.log('frenata (m da 50 e 100 km/h): '+JSON.stringify(r.freno));k.log('frenata + sterzo da 100 km/h (sedan): '+JSON.stringify(r.frenoSterzo));
 k.log('retromarcia massima (km/h): '+JSON.stringify(r.retro)+' · preset (di base '+r.gd+'): '+JSON.stringify(r.preset)+' · STEER.g2=0: '+JSON.stringify(r.g2zero));k.log('urto frontale: '+JSON.stringify(r.urto));k.log('incastro (s per liberarsi, null = non si libera in 4 s): '+JSON.stringify(r.incastro));
 k.log('cordolo: '+JSON.stringify(r.cordolo));for(const t in r.stabilita)k.log('stabilità '+t+': '+JSON.stringify(r.stabilita[t]));k.log('telecamera: '+JSON.stringify(r.cam));
 if(!SOLO){const F=r.freno;
  k.check('frenata diversa per mezzo: da 100 km/h la supercar si ferma prima della Panda, la Panda prima del furgone, il furgone prima del bus',F.sport[100]<F.panda[100]&&F.panda[100]<F.van[100]&&F.van[100]<F.bus[100],JSON.stringify(F));
  k.check('frenata "via di mezzo": da 100 km/h tra 15 e 32 m per auto e moto (prima 15,2 per tutti), bus sotto 34 m',Object.keys(F).every(t=>t==='bus'?F[t][100]<34:F[t][100]>=15&&F[t][100]<=32),JSON.stringify(F));
  k.check('ABS morbido: frenando e sterzando da 100 km/h l\'auto gira (>= 15 gradi) e si ferma entro 30 m',r.frenoSterzo.girata_gradi>=15&&r.frenoSterzo.m<30,JSON.stringify(r.frenoSterzo));
  k.check('retromarcia massima tra 15 e 21 km/h (prima 32)',Object.values(r.retro).every(x=>x>=15&&x<=21),JSON.stringify(r.retro));
  k.check('preset Facile di base; Normale e Manuale scegliibili (retromarcia 18 / 20 / 20 km/h, Manuale scorre di più a gas lasciato)',r.gd==='facile'&&r.preset.facile.retro_kmh===18&&r.preset.normale.retro_kmh===20&&r.preset.manuale.retro_kmh===20&&r.preset.manuale.folle_da50_s>r.preset.normale.folle_da50_s,JSON.stringify(r.preset));
  k.check('STEER.g2=0 rimette la guida vecchia (come il file di prima con g2=0: freno da 100 km/h 14,3 m senza freno progressivo, retromarcia 32 km/h)',Math.abs(r.g2zero.freno100-14.3)<.3&&r.g2zero.retro_kmh===32,JSON.stringify(r.g2zero));
  if(r.urto){k.check('urto frontale: rimbalzo all\'indietro sotto 1 m/s (prima ~2,9 m/s a 18 m/s)',r.urto[10].rimbalzo_ms<1&&r.urto[18].rimbalzo_ms<1,JSON.stringify(r.urto))}
  if(r.incastro){for(const nm in r.incastro){const q=r.incastro[nm];k.check('incastro, '+nm+': si libera entro 2 s',Object.values(q).every(t=>t!=null&&t<=2),JSON.stringify(q))}}
  if(r.cordolo&&!r.cordolo.err){for(const s of[8,14]){const q=r.cordolo[s];k.check('cordolo a '+s+' m/s: salendo scossa (>= 0,08) e rallentamento tra 3% e 12%; scendendo niente rallentamento in più',q.salito&&q.scossa>=.08&&q.perditaN>=.03&&q.perditaN<=.12&&q.discesaN<.03,JSON.stringify(q))}}else k.check('cordolo trovato',0,JSON.stringify(r.cordolo));
  for(const t in r.stabilita){const S=r.stabilita[t];for(const p in S){const q=S[p];k.check('sopra 90 km/h, '+t+', '+p+': niente oscillazione (al massimo 1 cambio di verso della rotazione e della deriva dopo il rilascio), dritto entro 1,2 s, deriva < 0,12 rad',q.cambi_verso_dopo<=1&&q.cambi_deriva_dopo<=1&&q.s_per_tornare_dritto!=null&&q.s_per_tornare_dritto<=1.2&&q.deriva_max<.12,JSON.stringify(q))}}
  for(const f of['60','30']){const q=r.cam[f];k.check('telecamera a '+f+' fps liscia (scatto < '+(f==='60'?'0,05':'0,1')+' m, vista < '+(f==='60'?'0,03':'0,06')+' rad, FOV < 0,5° per fotogramma)',q.scatto_m<(f==='60'?.05:.1)&&q.vista_rad<(f==='60'?.03:.06)&&q.fov_gradi<.5,JSON.stringify(q))}
  k.check('telecamera: a fine accelerazione guarda più avanti che a 50 km/h (>= +4 m)',r.cam[60].centro_a_terra_fine_accelerazione&&r.cam[60].centro_a_terra_fine_accelerazione[0]>=r.cam[60].centro_a_terra_50kmh+4,JSON.stringify(r.cam[60]))}
 // migrazione una tantum del preset (gdv): vecchie impostazioni senza gdv -> Facile; con gdv:1 la scelta resta
 if(!SOLO)for(const[sv,att]of[[{gd:'normale'},'facile'],[{gd:'manuale',gdv:1},'manuale'],[{},'facile']]){const k2=await kit.open({file:arg,q:0,seed:4242,log:false,init:new Function("localStorage.setItem('nd_set',JSON.stringify(Object.assign({q:0,audio:0,voci:0,radio:-1},"+JSON.stringify(sv)+")))")});
  const q=await k2.eval(()=>({gd:ND.SET.gd,gdv:ND.SET.gdv,st:JSON.parse(localStorage.getItem('nd_set'))}));k.check('preset, impostazioni '+JSON.stringify(sv)+': gd='+att+', gdv=1, salvato',q.gd===att&&q.gdv===1&&q.st.gdv===1&&q.st.gd===att,JSON.stringify(q));await k2.close()}
 k.check('nessun errore',k.errors().length===0,k.errors().join('|'));
 const ok=await k.close();console.log(ok?'GUIDA C OK':'GUIDA C FALLITA')})().catch(e=>{console.error('GUIDA C FALLITA:',e);process.exit(1)});

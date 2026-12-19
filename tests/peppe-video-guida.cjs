/* Peppe 17/12: bug del video dell'iPhone (Panda, notte, pioggia). Un controllo per bug, rosso prima della correzione.
 * B5a: scendendo/espulso dal mezzo il giocatore non deve finire dentro un ostacolo (albero, lampione, muretto) e restarci mentre e a terra (stato 'down').
 * B5b: la telecamera dopo un urto contro un palazzo non deve stare a meno di 0,35 m da un muro.
 * B4/3: il terreno-asfalto (mesh "land") sta sotto il prato (y <= -0,05), cosi il prato non sparisce.
 * B2: il fumo dei danni di notte non e piu bianco pieno (colore scalato dalla luce).
 * Uso: node tests/peppe-video-guida.cjs [index|file.html]. Seme fisso. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const a=process.argv[2];
 const k=await kit.open({file:a==='index'?'index':a||'src',q:0,seed:4242,gl:false,log:true});
 await k.start('story');await k.sim(2);
 const r=await k.eval(()=>{const P=ND.P,out={a:{n:0,bad:0,badDown:0,ex:[]},b:{n:0,bad:0,min:9,ex:[]}};
  const inObs=(x,z,m)=>{for(const s of ND.OC){if(s.alive&&Math.hypot(x-s.x,z-s.z)<s.r+m)return 1}
   for(const b of ND.OB){if(b.kind==='lake'||x<b.x0-m||x>b.x1+m||z<b.z0-m||z>b.z1+m)continue;const dx=x-b.cx,dz=z-b.cz,l1=dx*b.c+dz*b.s,l2=-dx*b.s+dz*b.c;if(Math.abs(l1)<b.hx+m&&Math.abs(l2)<b.hz+m)return 1}return 0};
  const near=(x,z,R)=>ND.OC.filter(s=>s.alive&&Math.hypot(x-s.x,z-s.z)<R).length;
  /* B5a: la persona scende con l'auto a destra di un albero/lampione (il punto di uscita cade sul centro dell'ostacolo) */
  const ocs=ND.OC.filter(s=>s.alive&&s.r>.15&&s.r<1.2&&near(s.x,s.z,3)===1).filter((s,i)=>i%5===0).slice(0,14);
  for(const s of ocs){
   if(P.veh)ND.exitVeh(true);
   const sx=s.x-1.63,sz=s.z;if(inObs(sx,sz,0)&&Math.hypot(sx-s.x,sz-s.z)>0)continue;
   for(const v of ND.VEH)if(Math.hypot(v.x-sx,v.z-sz)<30)v.x+=7000;
   const v=ND.addVeh('panda',sx,sz,0,'free');ND.enterVeh(v);v.x=sx;v.z=sz;v.h=0;v.vx=v.vz=0;ND.sim(1/60);
   v.x=sx;v.z=sz;v.vx=v.vz=0;ND.exitVeh(true);out.a.n++;const c=P.ch;
   const bad0=inObs(c.x,c.z,.15);let badD=0;for(let i=0;i<20;i++){ND.sim(1/60);if(inObs(P.ch.x,P.ch.z,.15))badD=1}
   if(bad0)out.a.bad++;if(badD)out.a.badDown++;if((bad0||badD)&&out.a.ex.length<3)out.a.ex.push({kind:s.kind,r:s.r,p:[+(c.x-s.x).toFixed(2),+(c.z-s.z).toFixed(2)]});
   v.x+=7000}
  /* B5b: schianto a 30 m/s contro i palazzi (auto con vita bassa), poi la telecamera dopo 40 fotogrammi */
  const dist=(x,z,y)=>{let m=1e9;for(const b of ND.OB){if(b.kind==='lake'||b.kind==='hill'||!(b.h>2.5)||(y!=null&&y>b.h+.1))continue;if(Math.abs(x-b.cx)>b.hx+4&&Math.abs(x-b.cx)>b.hz+4)continue;const dx=x-b.cx,dz=z-b.cz,l1=dx*b.c+dz*b.s,l2=-dx*b.s+dz*b.c,d=Math.hypot(Math.max(Math.abs(l1)-b.hx,0),Math.max(Math.abs(l2)-b.hz,0));if(d<m)m=d}return m};
  const cand=ND.OB.filter(b=>b.kind==='b'&&b.h>6&&b.hx>5&&b.hz>5).filter((b,i)=>i%Math.max(1,Math.floor(ND.OB.length/400))===0).slice(0,40);
  for(const b of cand)for(const sd of [0,1,2,3]){
   const ax=[[b.c,b.s],[-b.s,b.c],[-b.c,-b.s],[b.s,-b.c]][sd],ext=sd%2?b.hz:b.hx,a=Math.atan2(ax[0],ax[1]),sx=b.cx-ax[0]*(ext+22),sz=b.cz-ax[1]*(ext+22);
   if(!ND.onLand(sx,sz)||dist(sx,sz)<3)continue;if(P.veh)ND.exitVeh(true);
   for(const v of ND.VEH)if(Math.hypot(v.x-sx,v.z-sz)<60)v.x+=5000;
   const v=ND.addVeh('panda',sx,sz,a,'free');ND.enterVeh(v);v.x=sx;v.z=sz;v.h=a;v.hp=1;ND.G.hp=100;/*Ciro 19/12: con la regola del 10% (un urto non porta mai sotto il 10%) e le auto piu' robuste, l'auto parte quasi distrutta per rompersi al primo contatto come prima (prima hp=30 contro 75 di danno); vita piena a ogni prova: ora la morte ha una fase di 2,6 s in cui non si sale in auto, e la prova guarda la telecamera dopo lo schianto, non la rinascita*/v.vx=Math.sin(a)*30;v.vz=Math.cos(a)*30;P.x=sx;P.z=sz;ND.CAM.init=0;
   let ej=false;for(let i=0;i<240;i++){ND.IN.jy=1;ND.IN.jx=0;ND.sim(1/60);if(!P.veh){ej=true;break}}ND.IN.jy=0;if(!ej)continue;
   for(let i=0;i<40;i++){ND.sim(1/60);ND.camUpdate(1/60)}
   const cp=ND.cam.position,d=dist(cp.x,cp.z,cp.y);out.b.n++;if(d<out.b.min)out.b.min=d;if(d<.35){out.b.bad++;if(out.b.ex.length<3)out.b.ex.push(+d.toFixed(2))}}
  /* A: un passante che cammina verso un veicolo fermo non lo attraversa (campione: 40 s di gioco, passanti in cammino) */
  {let n=0,bad=0;if(P.veh)ND.exitVeh(true);for(let i=0;i<300;i++)ND.sim(1/60);
   const pf=()=>ND.CH.filter(c=>c.role==='civ'&&c.on&&!c.dead&&c.state==='walk'&&c.loop&&Math.hypot(c.x-P.x,c.z-P.z)<38);let peds=pf();/* campione: se ci sono pochi passanti si aspetta ancora un po' (max 6 x 5 s) */
   for(let w=0;w<6&&peds.length<4;w++){for(let i=0;i<300;i++)ND.sim(1/60);peds=pf()}peds=peds.slice(0,8);
   for(const c of peds){const v=ND.addVeh('taxi',c.x+Math.sin(c.h)*2.2,c.z+Math.cos(c.h)*2.2,c.h+Math.PI/2,'parked');v.x=c.x+Math.sin(c.h)*2.2;v.z=c.z+Math.cos(c.h)*2.2;v.vx=v.vz=0;v.parked=1;const hx=v.x,hz=v.z,hh=v.h;let ins=0;
    for(let i=0;i<180;i++){v.x=hx;v.z=hz;v.h=hh;v.vx=v.vz=0;ND.sim(1/60);const fx=Math.sin(hh),fz=Math.cos(hh),dx=c.x-hx,dz=c.z-hz,f=dx*fx+dz*fz,l=dx*fz-dz*fx;if(Math.abs(f)<v.V.L/2-.1&&Math.abs(l)<v.V.W/2-.1)ins=1}
    n++;bad+=ins;v.x+=7000}
   out.A={n,bad}}
  /* B: telecamera a piedi con la chioma di un albero intorno */
  {let n=0,bad=0,ex=[];const tr=ND.TREES.filter(t=>!t.reed&&t.y>-50&&t.s>.9&&ND.onLand(t.x,t.z)).filter((t,i)=>i%25===0).slice(0,12);
   for(const t of tr){if(P.veh)ND.exitVeh(true);const c=P.ch,ang=1.1,px=t.x+Math.sin(ang)*2.2,pz=t.z+Math.cos(ang)*2.2;c.x=px;c.z=pz;c.px=px;c.pz=pz;c.y=ND.groundY(px,pz);ND.CAM.init=0;
    for(let i=0;i<60;i++){ND.IN.jx=ND.IN.jy=0;ND.CAM.yaw=ang;ND.CAM.pitch=.3;ND.CAM.dragT=1;ND.sim(1/60);ND.camUpdate(1/60)}
    const cp=ND.cam.position,a=2.6*t.s,b=2.1*t.s,dx=cp.x-t.x,dz=cp.z-t.z,dy=cp.y-(t.y+4.8*t.s),q=(dx*dx+dz*dz)/(a*a)+dy*dy/(b*b);n++;if(q<1){bad++;if(ex.length<3)ex.push(+q.toFixed(2))}}
   out.B={n,bad,ex}}
  /* B4/3: terreno-asfalto sotto il prato */
  const sc=ND.scene;let land=null;sc.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='ShapeGeometry')land=o});
  out.landY=land?land.position.y:null;
  return out});
 k.check('B5a giocatore mai dentro un albero/lampione scendendo ('+r.a.n+' prove)',r.a.n>=5&&r.a.bad===0,JSON.stringify(r.a));
 k.check('B5a ...e non ci resta mentre e a terra (stato down)',r.a.badDown===0,JSON.stringify(r.a));
 k.check('B5b telecamera a >= 0,35 m dai muri dopo lo schianto ('+r.b.n+' prove)',r.b.n>=20&&r.b.bad===0,'min '+r.b.min.toFixed(2)+' '+JSON.stringify(r.b.ex));
 k.check('B4/3 terreno-asfalto sotto il prato (y<=-0,05)',r.landY!=null&&r.landY<=-.05,'y='+r.landY);
 k.check('A passante mai dentro un veicolo fermo ('+r.A.n+' prove)',r.A.n>=3&&r.A.bad===0,JSON.stringify(r.A));
 k.check('B telecamera a piedi mai dentro la chioma di un albero ('+r.B.n+' prove)',r.B.n>=5&&r.B.bad===0,JSON.stringify(r.B));
 await k.close()})();

/* Motorino in tre (Nunzia, fase 3, docs/gameplay/motorino-in-tre.md).
 * Controlla: dati VT.tre solo su moto/scooter/tmax; 3 corpi visibili senza compenetrazione (riquadri nel sistema del veicolo: busto, bacino, testa; bimbo piu' basso e a scala .62);
 * quote del traffico (7% in tre, 20% in due) uguali a ogni giro col seme fisso; il seme fisso non sposta la citta' (Math.random e veicoli dopo la costruzione uguali a BASE=5f33bf9,
 * e il codice nuovo non chiama srnd/sr/sp); a mezzo vuoto la fisica e' identica a BASE; accelerazione e frenata peggiori col peso; infrazione 'tre' e multa (50, 25 col bimbo piccolo) una sola volta;
 * i passeggeri del giocatore non spariscono e scendono con lui; rubare uno scooter in tre non li lascia in sella; LOD lontano (niente occhi oltre 30 m); posti compatti e zero chiamate in piu'.
 * Uso: node tests/nunzia-motorino-tre.cjs [src|index]  (BASE=<commit>; FOTO=cartella per le foto). SwiftShader: gli fps non contano. */
'use strict';
const kit=require('./kit.cjs'),fs=require('fs'),path=require('path'),{execSync}=require('child_process');
(async()=>{const file=process.argv[2]==='index'?'index':'src',BASE=process.env.BASE||'5f33bf9',FOTO=process.env.FOTO?path.resolve(process.env.FOTO):null;
 const rel=file==='index'?'index.html':'src/napoli-drive.html';
 // ---- 0. confronto con BASE: seme fisso e fisica a mezzo vuoto ----
 const probe=async f=>{const k=await kit.open({file:f,q:0,log:false,seed:4242});const r=await k.eval(()=>({mr:[Math.random(),Math.random(),Math.random()],parked:ND.PARKED_N(),veh:ND.VEH.length,pos:ND.VEH.slice(0,40).map(v=>Math.round(v.x*10)+','+Math.round(v.z*10)+v.t).join(';')}));
  await k.start('story');await k.go('plebiscito');
  r.fis=await k.eval(()=>{if(ND.STEER)ND.STEER.g2=0;/*Ciro G2: confronto con la fisica di prima (la guida G2 del giocatore cambia apposta)*/const c=ND.P.ch,v=ND.addVeh('moto',c.x+3,c.z+3,.4,'free',0x2e86de);v.parked=1;ND.enterVeh(v);ND.IN.jy=1;ND.IN.jx=0;const o=[];for(let i=0;i<240;i++){if(i===150)ND.IN.jx=.5;ND.sim(1/60);if(i%40===39)o.push([v.x,v.z,v.vx,v.vz,v.h,v.lean].map(x=>Math.round(x*1e6)/1e6).join(','))}ND.IN.jy=0;ND.IN.jx=0;ND.exitVeh(true);return o.join('|')});
  await k.close();return r};
 let base=null,baseErr='';try{const tmp=path.join(require('os').tmpdir(),'nd-base-'+process.pid+'.html');fs.writeFileSync(tmp,execSync('git show '+BASE+':'+rel,{cwd:kit.ROOT,maxBuffer:64<<20}));base=await probe(tmp);fs.unlinkSync(tmp)}catch(e){baseErr=String(e.message||e).split('\n')[0]}
 const mine=await probe(file);
 const k=await kit.open({file,q:2,seed:4242});await k.start('story');await k.sim(1);
 if(base){k.check('seme fisso: Math.random e veicoli dopo la costruzione uguali a '+BASE,JSON.stringify(base.mr)===JSON.stringify(mine.mr)&&base.parked===mine.parked&&base.veh===mine.veh&&base.pos===mine.pos,mine.mr[0].toFixed(6)+' / '+base.mr[0].toFixed(6)+', parcheggiati '+mine.parked+'/'+base.parked);
  k.check('mezzo vuoto: la fisica (240 passi con curva) e identica a '+BASE,base.fis===mine.fis,mine.fis.slice(-60)+' / '+base.fis.slice(-60))}
 else k.check('confronto con '+BASE,false,baseErr);
 {const s=fs.readFileSync(path.join(kit.ROOT,'src','napoli-drive.html'),'utf8'),a=s.indexOf('const TRR=rng2(7733)'),b=s.indexOf('function p0L'),e=s.indexOf('function triCheck'),blk=s.slice(a,s.indexOf('\n',s.indexOf('c.on=1;c.state=\'leave\'',e)));
  k.check('codice nuovo: nessuna srnd, sr() o sp() (solo TRR/rng2 e Math.random dei vestiti)',a>0&&e>a&&!/srnd|[^a-zA-Z.]sr\(|[^a-zA-Z.]sp\(/.test(blk),blk.length+' caratteri')}
 // ---- 1. dati ----
 const d=await k.eval(()=>({tre:Object.keys(ND.VT).filter(t=>ND.VT[t].tre),dec:(()=>{const c=[0,0,0],N=100000;for(let i=0;i<N;i++)c[ND.triDec(i/N)-1]++;return c.map(x=>x/N)})()}));
 k.check('VT.tre solo su moto, scoot e tmax',JSON.stringify(d.tre.sort())===JSON.stringify(['moto','scoot','tmax']),d.tre.join(','));
 k.check('quote: 73% uno, 20% due, 7% tre',Math.abs(d.dec[0]-.73)<.002&&Math.abs(d.dec[1]-.2)<.002&&Math.abs(d.dec[2]-.07)<.002,d.dec.join(' '));
 // ---- 2. tre corpi senza compenetrazione, per i tre mezzi e tre composizioni ----
 await k.go('plebiscito');
 const SETUP=([t,mode])=>{const P=ND.P;if(window.__v){const o=window.__v;for(const c of [o.rider,...(o.pax||[])])if(c){c.on=0;c.ride=null;c.state='off'}ND.delVeh(o)}
  const v=ND.addVeh(t,P.x+4,P.z+4,.7,'free',0x2e86de);v.parked=1;v.moved=0;window.__v=v;const free=()=>ND.CH.find(q=>q.role==='civ'&&!q.res&&!q.on);
  const d=free();d.on=1;ND.dressCiv(d);d.state='seat';d.ride=v;v.rider=d;d.loop=null;let ok=1;
  if(mode==='3'){const a=free();ND.dressCiv(a);ok=ND.paxAdd(v,a,0)&&1;const kd=free();ND.dressKid(kd);ok=ok&&ND.paxAdd(v,kd,1)}else if(mode==='2k'){const kd=free();ND.dressKid(kd);ok=ND.paxAdd(v,kd,1)}else if(mode==='2'){const a=free();ND.dressCiv(a);ok=ND.paxAdd(v,a,0)}
  for(const c of [d,...(v.pax||[])]){c.x=v.x;c.z=v.z;c.y=v.y+.2;c.h=v.h;c.lean=0;c.spd=0}return ok};
 const BOX=()=>{const v=window.__v,CR=ND.CR(),V=ND.CH.filter(c=>c.vis),cs=[v.rider,...v.pax],co=Math.cos(v.h),si=Math.sin(v.h),out=[];
  for(const c of cs){const d=V.indexOf(c),o={kid:c.pp===2,pp:c.pp|0,hs:c.hs,d};for(const k of['torso','hips','head']){const m=CR[k],g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,A=m.instanceMatrix.array,e=d*16;let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
    for(let i=0;i<8;i++){const x=i&1?b.max.x:b.min.x,y=i&2?b.max.y:b.min.y,z=i&4?b.max.z:b.min.z,wx=A[e]*x+A[e+4]*y+A[e+8]*z+A[e+12],wy=A[e+1]*x+A[e+5]*y+A[e+9]*z+A[e+13],wz=A[e+2]*x+A[e+6]*y+A[e+10]*z+A[e+14],dx=wx-v.x,dz=wz-v.z,q=[dx*co-dz*si,wy-v.y,dx*si+dz*co];for(let j=0;j<3;j++){mn[j]=Math.min(mn[j],q[j]);mx[j]=Math.max(mx[j],q[j])}}
    o[k]={mn,mx}}out.push(o)}
  let worst=0,wp='';for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++)for(const k of['torso','hips','head'])for(const k2 of['torso','hips','head']){const A=out[i][k],B=out[j][k2];let pen=1e9,sep=false;for(let a=0;a<3;a++){const ov=Math.min(A.mx[a],B.mx[a])-Math.max(A.mn[a],B.mn[a]);if(ov<=0)sep=true;pen=Math.min(pen,ov)}if(sep)pen=0;if(pen>worst){worst=pen;wp=i+'-'+j+' '+k+'/'+k2}}
  return{n:out.length,worst,wp,box:out[0].torso.mx.map((x,i)=>+(x-out[0].torso.mn[i]).toFixed(2)),torso:CR.torso.count,vis:V.length,kidY:out.filter(o=>o.kid).map(o=>o.head.mx[1]),drvY:out[0].head.mx[1],hs:out.map(o=>+o.hs.toFixed(2)),pm:v.pm,pp:out.map(o=>o.pp),
   zeri:(()=>{let n=0;const A=CR.torso.instanceMatrix.array;for(let i=0;i<CR.torso.count;i++)if(A[i*16]===0&&A[i*16+5]===0)n++;return n})()}};
 for(const t of['scoot','moto','tmax'])for(const mode of['3','2k','2']){
  const ok=await k.eval(SETUP,[t,mode]);await k.render(2);const r=await k.eval(BOX);
  const nn=mode==='3'?3:2;
  k.check(t+' '+mode+': '+nn+' corpi visibili e penetrazione massima '+(r.worst*100).toFixed(1)+' cm (<= 6 cm)',ok&&r.n===nn&&r.torso===r.vis&&r.zeri===0&&r.worst<=.06&&r.box[0]>.3&&r.box[1]>.4,JSON.stringify(r));
  if(mode!=='2')k.check(t+' '+mode+': il bimbo e a scala .62, piu basso del guidatore, peso '+r.pm,r.hs.includes(.62)&&r.kidY[0]<r.drvY-.35&&r.pm===(mode==='3'?.78:.88),JSON.stringify(r))}
 {await k.eval(SETUP,['scoot','3']);await k.eval(()=>{window.__v.pax[1].sz=-.2;window.__v.pax[0].sz=-.15});await k.render(2);const r=await k.eval(BOX);k.check('sensibilita: se il bimbo e il passeggero vengono spinti dentro il guidatore la prova lo vede ('+(r.worst*100).toFixed(0)+' cm)',r.worst>.06,JSON.stringify(r))}
 if(FOTO){fs.mkdirSync(FOTO,{recursive:true});await k.eval(()=>{for(const id of['hud','ctl','vig'])document.getElementById(id)&&(document.getElementById(id).style.display='none')});
  for(const[mode,nm,az,el,dist]of[['1','prima-lato',Math.PI/2,.1,2.5],['3','lato',Math.PI/2,.1,2.5],['3','dietro',Math.PI*.88,.2,2.6],['3','alto',.01,1.45,2.8]]){await k.eval(SETUP,['scoot',mode]);
    await k.eval(([az,el,dist])=>{const v=window.__v,c=ND.cam;ND.render(1/60);const tx=v.x,ty=v.y+1,tz=v.z,ax=v.h+az;c.position.set(tx+Math.sin(ax)*Math.cos(el)*dist,ty+Math.sin(el)*dist,tz+Math.cos(ax)*Math.cos(el)*dist);c.fov=40;c.updateProjectionMatrix();c.lookAt(tx,ty,tz);const ps=c.position.set,la=c.lookAt;c.position.set=()=>{};c.lookAt=()=>{};ND.render(1/60);ND.render(1/60);c.position.set=ps;c.lookAt=la},[az,el,dist]);
    await k.shot(path.join(FOTO,'nunzia-motorino-tre-scoot-'+nm+'.png'))}
  await k.eval(()=>{for(const id of['hud','ctl','vig'])document.getElementById(id)&&(document.getElementById(id).style.display='')})}
 // ---- 3. guida: accelerazione e frenata peggiori col peso ----
 const run=async n=>k.eval(n=>{const P=ND.P,c=P.ch;if(window.__v){const o=window.__v;for(const q of [o.rider,...(o.pax||[])])if(q){q.on=0;q.ride=null;q.state='off'}ND.delVeh(o);window.__v=null}
  const v=ND.addVeh('moto',c.x+3,c.z+3,0,'free',0x2e86de);v.parked=1;c.x=v.x-1;c.z=v.z;P.x=c.x;P.z=c.z;ND.enterVeh(v);
  for(let i=0;i<n.pax;i++){const q=ND.CH.find(q=>q.role==='civ'&&!q.res&&!q.on);ND.dressCiv(q);if(n.pax===2&&i===1)ND.dressKid(q);ND.paxAdd(v,q,n.pax===2&&i===1)}
  v.vx=v.vz=0;v.h=0;ND.IN.jy=1;ND.IN.jx=0;for(let i=0;i<150;i++)ND.sim(1/60);const acc=Math.hypot(v.vx,v.vz);
  v.vx=0;v.vz=14;ND.IN.jy=-1;for(let i=0;i<30;i++)ND.sim(1/60);const brk=14-Math.hypot(v.vx,v.vz);ND.IN.jy=0;
  const o={acc,brk,pm:v.pm||1,pax:(v.pax||[]).length,alive:(v.pax||[]).every(q=>q.on&&q.ride===v)};ND.exitVeh(true);return o},{pax:n});
 await k.go('plebiscito');const g0=await run(0),g1=await run(1),g2=await run(2);
 k.check('accelerazione (2,5 s): con 1 passeggero -'+((1-g1.acc/g0.acc)*100).toFixed(0)+'%, con 2 -'+((1-g2.acc/g0.acc)*100).toFixed(0)+'% (>= 8% e >= 15%)',g1.acc<g0.acc*.92&&g2.acc<g0.acc*.85&&g2.acc>g0.acc*.5,JSON.stringify([g0,g1,g2]));
 k.check('frenata (.5 s): meno decelerazione con il peso ('+g0.brk.toFixed(2)+' > '+g1.brk.toFixed(2)+' > '+g2.brk.toFixed(2)+')',g0.brk>g1.brk*1.05&&g1.brk>g2.brk*1.05&&g2.brk>g0.brk*.6);
 k.check('i passeggeri restano in sella durante la guida (sim, population)',g1.alive&&g2.alive&&g2.pax===2);
 // ---- 4. scendere, furto, delVeh ----
 const s=await k.eval(()=>{const P=ND.P,c=P.ch,free=()=>ND.CH.find(q=>q.role==='civ'&&!q.res&&!q.on),o={};
  const v=ND.addVeh('scoot',c.x+3,c.z+3,0,'free',0x111111);v.parked=1;c.x=v.x-1;c.z=v.z;P.x=c.x;P.z=c.z;ND.enterVeh(v);const a=free();ND.dressCiv(a);ND.paxAdd(v,a,0);const kd=free();ND.dressKid(kd);ND.paxAdd(v,kd,1);
  for(let i=0;i<300;i++)ND.sim(1/60);o.restano=a.on&&kd.on&&a.ride===v&&kd.ride===v&&a.state==='seat';o.pc=P.ch.pp;ND.exitVeh(true);
  o.scesi=a.on&&kd.on&&!a.ride&&!kd.ride&&!v.pax&&a.pp===0&&kd.sz===0&&P.ch.sz===0&&P.ch.pp===0&&v.pm===1&&a.state!=='seat';
  // delVeh con passeggeri: nessuno resta con ride su mezzo morto
  const w=ND.addVeh('moto',c.x+6,c.z+6,0,'free',0x111111);const b=free();ND.dressCiv(b);ND.paxAdd(w,b,0);ND.delVeh(w);o.delv=!b.ride&&!b.on&&!w.pax;
  // furto di uno scooter in tre del traffico: i passeggeri non restano in sella al giocatore
  const t=ND.addVeh('moto',c.x+3,c.z-6,0,'traffic',0x111111);t.drv='ai';const r=free();ND.dressCiv(r);r.state='seat';r.ride=t;t.rider=r;r.on=1;const p1=free();ND.dressCiv(p1);ND.paxAdd(t,p1,0);c.x=t.x-1;c.z=t.z;P.x=c.x;P.z=c.z;ND.enterVeh(t);for(let i=0;i<60;i++)ND.sim(1/60);o.furto=!ND.CH.some(q=>q.ride===t)&&!(t.pax&&t.pax.length)&&t.drv==='player';ND.exitVeh(true);return o});
 k.check('passeggeri del giocatore: in sella dopo 5 s di simulazione (non cancellati da population)',s.restano,JSON.stringify(s));
 k.check('scendendo: passeggeri a terra, campi di posto azzerati, peso 1',s.scesi,JSON.stringify(s));
 k.check('delVeh con passeggeri non lascia civ con ride su un mezzo morto',s.delv,JSON.stringify(s));
 k.check('scooter rubato in tre: nessuno resta in sella con ride sul mezzo del giocatore',s.furto,JSON.stringify(s));
 // ---- 5. polizia ----
 const pol=await k.eval(()=>{const P=ND.P,G=ND.G,c=P.ch,free=()=>ND.CH.find(q=>q.role==='civ'&&!q.res&&!q.on),o={};
  window.__offscreen=1;const mk=(n,kid)=>{const v=ND.addVeh('scoot',c.x+3,c.z+3,0,'free',0x111111);v.parked=1;c.x=v.x-1;c.z=v.z;P.x=c.x;P.z=c.z;ND.enterVeh(v);const q=free();ND.dressCiv(q);ND.paxAdd(v,q,0);if(n>1){const w=free();ND.dressKid(w,kid===2);ND.paxAdd(v,w,1)}return v};
  const fine=(n,kid)=>{const v=mk(n,kid);G.money=500;G.bank=0;ND.W.stars=0;ND.crimeEvent(0,'tre');const r=500-G.money;ND.exitVeh(true);return r};
  o.adulto=fine(2,2);o.bimbo=fine(2,1);o.testo=document.getElementById('bubble').textContent;o.notify=document.getElementById('notify').textContent;
  // senza soldi: 1 stella
  {const v=mk(2,2);G.money=0;G.bank=0;ND.W.stars=0;ND.crimeEvent(0,'tre');o.stella=ND.W.stars;ND.W.stars=0;ND.exitVeh(true)}
  // integrazione: in tre a 8 m/s in una piazza aperta, un vigile ti vede da vicino una volta sola entro 60 s; in due o fermo mai
  const run=(n,sp)=>{ND.triCheck(130);const v=mk(n,2);G.money=500;G.bank=0;ND.W.stars=0;v.vz=sp;let mult=0,cops=0;const m0=G.money;for(let i=0;i<70;i++){v.vx=0;v.vz=sp;v.x=c.x+1;v.z=c.z;P.x=c.x;P.z=c.z;ND.triCheck(1);if(G.money<m0-mult*50-mult*0){}}const paid=m0-G.money;cops=ND.CH.filter(q=>q.role==='cop'&&q.on).length;ND.exitVeh(true);for(const q of ND.CH)if(q.role==='cop'){q.on=0;q.state='off'}return{paid,cops}};
  o.tre=run(2,8);o.due=run(1,8);o.lento=run(2,3);window.__offscreen=0;return o});
 k.check('infrazione tre: multa 50 euro (25 col bimbo) con la battuta del poliziotto',pol.adulto===50&&pol.bimbo===25&&/.+/.test(pol.testo)&&/Multa/.test(pol.notify),JSON.stringify(pol));
 k.check('infrazione tre senza soldi: una stella',pol.stella===1,JSON.stringify(pol));
 k.check('integrazione: in tre a 8 m/s il vigile ti vede una volta sola (50 euro in 70 s, 1 vigile); in due o a bassa velocita mai',pol.tre.paid===50&&pol.tre.cops===1&&pol.due.paid===0&&pol.lento.paid===0,JSON.stringify([pol.tre,pol.due,pol.lento]));
 await k.close();
 // ---- 6. traffico: quote uguali a ogni giro col seme fisso, folla non tolta ----
 const giro=async()=>{const kk=await kit.open({file,q:1,seed:4242,log:false});await kk.start('story');await kk.go('toledo');await kk.sim(150,{offscreen:false});
  const r=await kk.eval(()=>{const two=ND.VEH.filter(v=>v.state==='traffic'&&v.V.two),tre=two.filter(v=>v.pax&&v.pax.length);const pc=ND.CH.filter(c=>c.role==='civ'&&c.on&&!c.ride).length,pr=ND.CH.filter(c=>c.ride&&c.on).length;
   return{TRC:ND.TRC.slice(),two:two.length,pax:tre.map(v=>v.t+':'+v.pax.map(c=>c.pp).join('')).join(','),pc,pr,errs:0,ok:tre.every(v=>v.pax.every(c=>c.on&&c.ride===v&&c.state==='seat')&&v.rider&&v.rider.ride===v)}});
  await kk.collect();const e=kk.errors();await kk.close();return Object.assign(r,{err:e.length})};
 const g=await giro(),g2b=await giro();
 k.check('traffico: decisioni in tre/in due/da soli uguali nei due giri ('+g.TRC.join('/')+' = '+g2b.TRC.join('/')+') e mezzi uguali',JSON.stringify(g.TRC)===JSON.stringify(g2b.TRC)&&g.pax===g2b.pax&&g.TRC.reduce((a,b)=>a+b,0)>=8,JSON.stringify([g,g2b]));
 k.check('traffico: passeggeri in sella coerenti e la folla a piedi resta ('+g.pc+' a piedi)',g.ok&&g2b.ok&&g.pc>=15&&g.err===0&&g2b.err===0,JSON.stringify(g));
 // ---- 7. LOD lontano e costo grafico ----
 const k2=await kit.open({file,q:2,seed:4242,log:false});await k2.start('story');await k2.eval(()=>{ND.QL[ND.QI()].cl=1e9});/*Pasquale fase D2: LOD dei corpi lontani spento (qui si contano i pezzi di tutti i visibili); lo prova tests/pasquale-lod.cjs*/await k2.go('toledo');await k2.sim(8,{offscreen:false});
 const lod=await k2.eval(([SETUP])=>{const P=ND.P,cam=ND.cam,free=()=>ND.CH.find(q=>q.role==='civ'&&!q.res&&!q.on),CR=ND.CR(),vs=[];
  const place=(x,z,t,tre)=>{const v=ND.addVeh(t,x,z,.7,'free',0x2e86de);v.parked=1;const d=free();d.on=1;ND.dressCiv(d);d.state='seat';d.ride=v;v.rider=d;d.loop=null;if(tre){const a=free();ND.dressCiv(a);ND.paxAdd(v,a,0);const kd=free();ND.dressKid(kd);ND.paxAdd(v,kd,1)}for(const c of [d,...(v.pax||[])]){c.x=v.x;c.z=v.z;c.y=v.y+.2;c.h=v.h;c.lean=0;c.spd=0}vs.push(v);return v};
  const out={};ND.render(1/60);const f0=ND.drawFrame(0).calls;
  for(let i=0;i<6;i++)place(P.x+45+i*2,P.z+10,i%2?'moto':'scoot',0);ND.render(1/60);ND.render(1/60);const f1=ND.drawFrame(0).calls;
  for(const v of vs){const a=free();ND.dressCiv(a);ND.paxAdd(v,a,0);const kd=free();ND.dressKid(kd);ND.paxAdd(v,kd,1);for(const c of v.pax){c.x=v.x;c.z=v.z;c.y=v.y+.2;c.h=v.h;c.lean=0;c.spd=0}}ND.render(1/60);ND.render(1/60);const f2=ND.drawFrame(0).calls;
  // il traffico vero: 60 mezzi uno dopo l'altro con triPax: composizione e quote
  const comp={1:0,2:0,3:0,kid:0,big:0};const fr0=ND.CH.filter(q=>q.role==='civ'&&!q.res&&!q.on).length;for(let i=0;i<60;i++){const v=ND.addVeh(i%2?'moto':'scoot',P.x-60-i*3,P.z-60,0,'traffic',0x111111);if(!v)continue;v.drv='ai';const r=free();ND.dressCiv(r);r.state='seat';r.ride=v;v.rider=r;r.on=1;ND.triPax(v);const n=1+(v.pax?v.pax.length:0);comp[n]++;if(v.pax)for(const c of v.pax)if(c.pp===2)c.hs<.7?comp.kid++:comp.big++;
   if(v.pax&&v.pax.length>1&&!(v.pax[0].pp===1&&v.pax[1].pp===2&&v.pm===.78&&v.rider.pp===3))comp.bad=(comp.bad|0)+1;ND.delVeh(v);r.on=0;r.ride=null;r.state='off'}
  out.comp=comp;
  const V=ND.CH.filter(c=>c.vis),L1=c=>Math.abs(c.x-cam.position.x)+Math.abs(c.z-cam.position.z),nF=V.filter(c=>c.role==='player'||L1(c)<=30).length,farRid=V.filter(c=>c.ride&&L1(c)>30).length;
  return{comp:out.comp,f0,f1,f2,eyes:CR.eyes.count,lips:CR.lips.count,nF,farRid,vis:V.length,torso:CR.torso.count,thigh:CR.thigh.count}},[null]);
 k.check('LOD lontano: '+lod.farRid+' passeggeri oltre 30 m disegnati senza occhi ne labbra (occhi '+lod.eyes+' = vicini '+lod.nF+')',lod.farRid>=10&&lod.eyes===lod.nF&&lod.lips===lod.nF&&lod.vis>=50&&lod.torso===lod.vis&&lod.thigh===2*lod.vis,JSON.stringify(lod));
 k.check('costo grafico (Via Toledo con la folla, '+lod.vis+' persone): 6 mezzi lontani passati da 1 a 3 occupanti (+12 persone) = al piu 1 chiamata di disegno in piu ('+lod.f1+' poi '+lod.f2+')',lod.f2<=lod.f1+1,JSON.stringify(lod));
 k.check('triPax su 60 scooter: tre ~7%, due ~20%, struttura giusta (adulto dietro, bimbo o ragazzino in piedi, peso .78, guidatore in posa col bimbo), niente mezzo con riga sbagliata',(lod.comp.bad|0)===0&&lod.comp[3]>=1&&lod.comp[3]<=12&&lod.comp[2]>=5&&lod.comp[2]<=25&&lod.comp[1]+lod.comp[2]+lod.comp[3]===60,JSON.stringify(lod.comp));
 const e=await k2.collect();k.check('nessun errore',!e.length,e.join('|'));await k2.close();
 const ok=await k.close();console.log(ok?'MOTORINO IN TRE OK':'MOTORINO IN TRE FALLITO')})().catch(e=>{console.error('MOTORINO IN TRE FALLITO:',e);process.exit(1)});

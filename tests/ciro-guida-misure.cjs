/* Ciro, 17/12 (mandato "Strade, mappa, guida e Ciruzz", Fase A). SOLO MISURA: non cambia il gioco e non ha soglie di guida.
 * Stampa i numeri che servono all'audit della guida (docs/gameplay/guida-ciruzz-fase-a.md). Seme fisso 4242, qualità 0.
 *  1) larghezze delle strade dal grafo (EDGES): distribuzione pesata sulla lunghezza, per classi (vicolo, urbana, ampia, due corsie per senso);
 *  2) raggio di sterzata a sterzo pieno per tipo e velocità (vstep sul mezzo del giocatore, posizione rimessa ferma);
 *     confronto col raggio che una svolta a 90 gradi "da corsia a corsia" richiede in un incrocio a spigolo vivo (destra w/4, sinistra 3w/4)
 *     e con l'inversione a U in un colpo solo (2R + larghezza del mezzo <= larghezza strada);
 *  3) partenza 0-50 e 0-100 km/h, arresto da 50 e 100 km/h asciutto e bagnato, rallentamento senza pedali, retromarcia;
 *  4) manovre lente: un colpetto di gas (0,2 s) quanti metri fa;
 *  5) pendenze e gradini del terreno lungo le strade (groundY ogni 1 m) e ritardo dell'altezza del mezzo (v.y) sulla rampa più ripida;
 *  6) cordolo: altezza del terreno sull'asfalto e 1,5 m fuori dal bordo; urto lento e medio contro un lampione;
 *  7) frenata d'emergenza del traffico: un'auto ferma messa davanti a un'auto del traffico (10 e 18 m): tamponamenti;
 *  8) telecamera: distanza a terra del centro dello schermo, ritardo di direzione in una curva a 90 gradi a 14 m/s, FOV.
 * Uso: node tests/ciro-guida-misure.cjs [src|index]. Fallisce solo se una misura non si può fare o ci sono errori. */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0,seed:4242});await k.start('story');
 // ---- 1) strade dal grafo
 const roads=await k.eval(()=>{const E=ND.EDGES(),cls=[['vicolo (<9 m)',0,9],['urbana stretta (9-13,5)',9,13.5],['urbana (13,5-21)',13.5,21],['ampia, 2 corsie per senso (>=21)',21,1e9]],o={archi:E.length,km:0,classi:{}},W=[];
  for(const e of E){const L=Math.hypot(e[2]-e[0],e[3]-e[1]);o.km+=L;W.push([e[4],L])}
  for(const c of cls){let n=0,L=0;for(const w of W)if(w[0]>=c[1]&&w[0]<c[2]){n++;L+=w[1]}o.classi[c[0]]={archi:n,km:+(L/1000).toFixed(1),quota:+(L/o.km*100).toFixed(1)+'%'}}
  W.sort((a,b)=>a[0]-b[0]);const q=p=>{let acc=0;for(const w of W){acc+=w[1];if(acc>=o.km*p)return +w[0].toFixed(1)}};o.p10=q(.1);o.mediana=q(.5);o.p90=q(.9);o.min=+W[0][0].toFixed(1);o.max=+W[W.length-1][0].toFixed(1);o.km=+(o.km/1000).toFixed(1);
  // incroci: angoli di svolta tra archi principali (nodi con 3+ archi)
  let n90=0,nAc=0,nI=0;for(const n of ND.GRAPHN){const nb=n.nb.map(i=>ND.NODES.find(m=>m.id===i)).filter(m=>m&&m.main);if(nb.length<3)continue;nI++;for(let i=0;i<nb.length;i++)for(let j=i+1;j<nb.length;j++){const a=Math.atan2(nb[i].x-n.x,nb[i].z-n.z),b=Math.atan2(nb[j].x-n.x,nb[j].z-n.z);let d=Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))*57.3;if(d>70&&d<110)n90++;else if(d<=70)nAc++}}
  o.incroci={nodi:nI,coppie_90:n90,coppie_acute:nAc};return o});
 k.log('strade (grafo): '+JSON.stringify(roads));
 // ---- 2-6) dinamica sul mezzo del giocatore in un punto libero (come ciro-guida.cjs)
 const r=await k.eval(()=>{const P=ND.P,D=1/60,o={};
  let X=null,Z=null;const c=P.ch;for(let rr=0;rr<160&&X==null;rr+=4)for(let a=0;a<6.28&&X==null;a+=.4){const x=c.x+Math.sin(a)*rr,z=c.z+Math.cos(a)*rr;let ok=ND.onLand(x,z)&&!ND.solidAt(x,z);for(let d=3;d<=14&&ok;d+=3.6)for(let q=0;q<6.28;q+=.5)if(ND.solidAt(x+Math.sin(q)*d,z+Math.cos(q)*d))ok=0;if(ok){X=x;Z=z}}
  if(X==null)return{err:'nessun punto libero'};ND.MTO.wet=0;ND.CAM.shake=0;
  const fw=v=>v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h),sp=v=>Math.hypot(v.vx,v.vz);
  const mk=(t,s)=>{if(P.veh){const u=P.veh;ND.exitVeh(true);ND.delVeh(u)}const v=ND.addVeh(t,X,Z,0,'free');ND.enterVeh(v);v.h=0;v.vx=0;v.vz=s;v.w=0;v.hp=v.V.hp;v.fu=v.fc;return v};
  const st=(v,thr,s,hb,fix=1)=>{ND.vstep(v,D,thr,s,hb);if(fix){v.x=X;v.z=Z}};
  // 2) raggio a sterzo pieno (gas che tiene la velocità, 2 s a regime)
  o.raggio={};for(const t of['panda','sedan','suv','van','bus','moto','scoot']){o.raggio[t]={W:ND.VT[t].W};for(const s of[3,5,8,12,16,22]){const v=mk(t,s);for(let i=0;i<120;i++)st(v,fw(v)<s?.7:0,1,0);o.raggio[t][s]=+(sp(v)/Math.max(1e-3,Math.abs(v.w))).toFixed(1)}}
  // ritardo dello sterzo: da dritto a sterzo pieno a 14 m/s, tempo al 90% della rotazione finale
  {const v=mk('sedan',14);let wf=0;const ws=[];for(let i=0;i<90;i++){st(v,fw(v)<14?.7:0,1,0);ws.push(Math.abs(v.w))}wf=ws[ws.length-1];o.sterzo90={s:+((ws.findIndex(w=>w>=.9*wf)+1)*D).toFixed(2)}}
  // 3) partenza, arresto, rallentamento, retromarcia
  o.partenza={};for(const t of['panda','c500','sedan','sport','suv','van','bus','moto','scoot','tmax']){const v=mk(t,0);let n=0,a50=null,a100=null;while(n<60*40&&a100==null){st(v,1,0,0);n++;if(a50==null&&fw(v)>=13.9)a50=n*D;if(fw(v)>=27.8)a100=n*D}o.partenza[t]={a50:a50&&+a50.toFixed(1),a100:a100&&+a100.toFixed(1),vmax_kmh:Math.round(ND.VT[t].max*3.6)}}
  o.arresto={};for(const wet of[0,1])for(const s0 of[13.9,27.8]){ND.MTO.wet=wet;for(const t of['sedan','moto','bus']){const v=mk(t,s0);let d=0,n=0;while(fw(v)>.05&&n<900){st(v,-1,0,0);d+=fw(v)*D;n++}o.arresto[t+(wet?' bagnato ':' asciutto ')+Math.round(s0*3.6)]=+d.toFixed(1)}}ND.MTO.wet=0;
  {const v=mk('sedan',13.9);let n=0;while(fw(v)>1&&n<1200){st(v,0,0,0);n++}o.folle_da50={s:+(n*D).toFixed(1)}}
  {const v=mk('sedan',10);let n=0,t0=null,vmin=0;while(n<60*8){st(v,-1,0,0);n++;if(t0==null&&fw(v)<-1)t0=n*D;vmin=Math.min(vmin,fw(v))}o.retromarcia={da36kmh_a_indietro_s:t0&&+t0.toFixed(2),max_kmh:Math.round(-vmin*3.6)}}
  // 4) colpetto di gas
  {const v=mk('sedan',0);let d=0;for(let i=0;i<12;i++){st(v,1,0,0);d+=fw(v)*D}let n=0;while(fw(v)>.05&&n<900){st(v,0,0,0);d+=fw(v)*D;n++}o.colpetto={m:+d.toFixed(2),s_per_fermarsi:+(n*D).toFixed(1)};
   const w=mk('sedan',0);for(let i=0;i<60;i++)st(w,.35,0,0);o.gas35_1s_kmh=+(fw(w)*3.6).toFixed(1)}
  // 5) pendenze e gradini lungo le strade
  {const big=[];let ms=0,msAt=null,nStep=0,mStep=0,stAt=null,nRamp=0;for(const e of ND.EDGES()){const L=Math.hypot(e[2]-e[0],e[3]-e[1]);if(L<2)continue;let py=null;let had=0;for(let s=0;s<=L;s+=1){const x=e[0]+(e[2]-e[0])*s/L,z=e[1]+(e[3]-e[1])*s/L,y=ND.groundY(x,z);if(py!=null){const d=Math.abs(y-py);if(d>.12){nStep++;if(d>.5)big.push([Math.round(x),Math.round(z),+d.toFixed(2)]);if(d>mStep){mStep=d;stAt=[Math.round(x),Math.round(z)]}}else if(d>ms){ms=d;msAt=[Math.round(x),Math.round(z)]}if(d>.01)had=1}py=y}if(had)nRamp++}
   o.terreno={pendenza_max:+(ms*100).toFixed(1)+'%',dove:msAt,archi_non_piani:nRamp,gradini_oltre_12cm:nStep,gradino_max_m:+mStep.toFixed(2),gradino_dove:stAt,gradini_oltre_50cm:big.length,esempi_oltre_50cm:big.slice(0,8)};
   // ritardo di v.y (inseguimento con dt*14) su una pendenza come la massima, a 20 e 30 m/s (calcolo con la stessa formula di vstep)
   o.terreno.ritardo_altezza_m={};for(const s of[20,30]){let y=0,g=0,mx=0;for(let i=0;i<120;i++){g+=ms*s*D;y+=(g-y)*Math.min(1,D*14);mx=Math.max(mx,g-y)}o.terreno.ritardo_altezza_m[s]=+mx.toFixed(2)}
   o.terreno.affondo_muso_sedan_m=+(ms*ND.VT.sedan.L/2).toFixed(2)}
  // 6) cordolo: altezza del terreno sull'asfalto e appena fuori
  {let n=0,diff=0,mx=0;for(const e of ND.EDGES()){if(n>=400)break;const L=Math.hypot(e[2]-e[0],e[3]-e[1]);if(L<20)continue;const ux=(e[2]-e[0])/L,uz=(e[3]-e[1])/L,mx0=(e[0]+e[2])/2,mz0=(e[1]+e[3])/2,h=e[4]/2;const yi=ND.groundY(mx0,mz0),xo=mx0-uz*(h+1.5),zo=mz0+ux*(h+1.5);if(ND.roadHit(xo,zo)&&Math.abs(ND.roadHit(xo,zo).d)<ND.roadHit(xo,zo).h)continue;const yo=ND.groundY(xo,zo);n++;if(Math.abs(yo-yi)>.03)diff++;mx=Math.max(mx,Math.abs(yo-yi))}o.cordolo={campioni:n,con_dislivello:diff,dislivello_max_m:+mx.toFixed(2)}}
  // urto contro un lampione libero, di fronte, a 4 e 8 m/s
  {const L=ND.OC.filter(s=>s.alive&&s.kind==='lamp');let lamp=null,dir=null;for(const s of L){for(let a=0;a<6.28&&!lamp;a+=.5){let ok=1;for(let d=2;d<=12&&ok;d+=1){const x=s.x+Math.sin(a)*d,z=s.z+Math.cos(a)*d;if(!ND.onLand(x,z)||ND.solidAt(x,z))ok=0;for(const q of ND.OC)if(q!==s&&q.alive&&Math.abs(q.x-x)<2.5&&Math.abs(q.z-z)<2.5)ok=0}if(ok){lamp=s;dir=a}}if(lamp)break}
   if(!lamp)o.lampione={err:'nessun lampione libero'};else{o.lampione={};for(const s0 of[4,8]){lamp.alive=1;const v=mk('sedan',0),x=lamp.x+Math.sin(dir)*8,z=lamp.z+Math.cos(dir)*8,h=dir+Math.PI;v.x=x;v.z=z;v.px=x;v.pz=z;v.h=h;v.vx=Math.sin(h)*s0;v.vz=Math.cos(h)*s0;const hp=v.hp;
    for(let i=0;i<90;i++)st(v,s0>5?.3:.15,0,0,0);o.lampione[s0]={v_dopo:+fw(v).toFixed(1),lampione_abbattuto:lamp.alive?0:1,danno:+(hp-v.hp).toFixed(1)}}lamp.alive=1}}
  if(P.veh){const u=P.veh;ND.exitVeh(true);ND.delVeh(u)}return o});
 if(r.err){k.check('punto di prova',0,r.err);await k.close();return}
 k.log('raggio a sterzo pieno (m) per velocità (m/s): '+JSON.stringify(r.raggio));k.log('sterzo: tempo al 90% della rotazione a 14 m/s: '+JSON.stringify(r.sterzo90));
 k.log('partenza (s): '+JSON.stringify(r.partenza));k.log('arresto (m): '+JSON.stringify(r.arresto));k.log('senza pedali da 50 km/h a 4 km/h: '+JSON.stringify(r.folle_da50)+' · retromarcia: '+JSON.stringify(r.retromarcia));
 k.log('colpetto di gas 0,2 s: '+JSON.stringify(r.colpetto)+' · gas al 35% per 1 s: '+r.gas35_1s_kmh+' km/h');k.log('terreno: '+JSON.stringify(r.terreno));k.log('cordolo: '+JSON.stringify(r.cordolo)+' · lampione: '+JSON.stringify(r.lampione));
 // svolta "da corsia a corsia" a spigolo vivo e inversione a U, per classe di strada (mediana delle classi: 7,5 / 12 / 15 / 24 m)
 {const out={};for(const w of[7.5,12,15,24]){const R=r.raggio.sedan,vs=[3,5,8,12,16,22],vmax=need=>{let b=0;for(const s of vs)if(R[s]<=need)b=s;return b};out[w+' m']={destra_raggio:+(w/4).toFixed(1),destra_vmax:vmax(w/4),sinistra_raggio:+(3*w/4).toFixed(1),sinistra_vmax:vmax(3*w/4),inversione_a_U_sedan:2*R[3]+1.84<=w?'si':'no ('+(2*R[3]+1.84).toFixed(1)+' m)',inversione_a_U_bus:2*r.raggio.bus[3]+2.5<=w?'si':'no ('+(2*r.raggio.bus[3]+2.5).toFixed(1)+' m)'}}
  k.log('svolta a 90° da corsia a corsia, sedan (m, m/s): '+JSON.stringify(out))}
 // ---- 7) frenata d'emergenza del traffico
 await k.go('toledo');await k.sim(25);
 const em=await k.eval(()=>{window.__offscreen=1;const R=[];const ok=v=>v.drv==='ai'&&v.state==='traffic'&&!v.dead&&!v.V.two&&Math.hypot(v.vx,v.vz)>7;
  for(const gap of[10,18]){let tried=0;const used=new Set();while(tried<8){const v=ND.VEH.find(q=>ok(q)&&!used.has(q));if(!v)break;used.add(v);tried++;const s0=Math.hypot(v.vx,v.vz),fx=Math.sin(v.h),fz=Math.cos(v.h);
    const ob=ND.addVeh('sedan',v.x+fx*gap,v.z+fz*gap,v.h,'free');if(!ob)break;ob.vx=ob.vz=0;let mind=1e9,hit=0;for(let i=0;i<240;i++){ND.sim(1/60);if(ob.gone||v.gone)break;const d=Math.hypot(ob.x-v.x,ob.z-v.z);mind=Math.min(mind,d);if(d<v.V.r+ob.V.r-.05)hit=1}
    R.push({gap,v0:+s0.toFixed(1),tipo:v.t,minimo:+mind.toFixed(1),tamponato:hit});if(!ob.gone)ND.delVeh(ob)}}window.__offscreen=0;return R});
 const tam=em.filter(e=>e.tamponato).length;k.log('frenata d\'emergenza del traffico: '+tam+'/'+em.length+' tamponamenti · '+JSON.stringify(em));
 // ---- 8) telecamera
 const cm=await k.eval(()=>{const P=ND.P,D=1/60,C=ND.CAM,cam=ND.cam,o={};const c=P.ch;let X=null,Z=null;
  for(let rr=0;rr<200&&X==null;rr+=4)for(let a=0;a<6.28&&X==null;a+=.4){const x=c.x+Math.sin(a)*rr,z=c.z+Math.cos(a)*rr;let ok=ND.onLand(x,z)&&!ND.solidAt(x,z);for(let d=3;d<=14&&ok;d+=3.6)for(let q=0;q<6.28;q+=.5)if(ND.solidAt(x+Math.sin(q)*d,z+Math.cos(q)*d))ok=0;if(ok){X=x;Z=z}}
  if(X==null)return{err:'nessun punto libero'};
  const v=ND.addVeh('sedan',X,Z,0,'free');ND.enterVeh(v);const fw=()=>v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h);
  const go=(s,stz,n)=>{for(let i=0;i<n;i++){ND.vstep(v,D,fw()<s?.7:-.2,stz,0);v.x=X;v.z=Z;P.x=v.x;P.z=v.z;C.shake=0;ND.camUpdate(D)}cam.updateMatrixWorld()};
  const ground=()=>{const e=cam.matrixWorld.elements,dx=-e[8],dy=-e[9],dz=-e[10];if(dy>=0)return 1e9;const t=-(cam.position.y-v.y)/dy;return +Math.hypot(dx*t,dz*t).toFixed(1)};
  C.init=0;v.vx=0;v.vz=0;go(0,0,120);o.fermo={centro_a_terra_m:ground(),fov:+cam.fov.toFixed(1),dist:+Math.hypot(cam.position.x-v.x,cam.position.z-v.z).toFixed(1),alt:+(cam.position.y-v.y).toFixed(1)};
  v.vz=14;go(14,0,240);o.a50={centro_a_terra_m:ground(),fov:+cam.fov.toFixed(1),dist:+Math.hypot(cam.position.x-v.x,cam.position.z-v.z).toFixed(1)};
  v.vz=28;v.vx=0;v.h=0;go(28,0,300);o.a100={centro_a_terra_m:ground(),fov:+cam.fov.toFixed(1),dist:+Math.hypot(cam.position.x-v.x,cam.position.z-v.z).toFixed(1)};
  v.h=0;v.vx=0;v.vz=14;go(14,0,180);let mx=0;const h0=v.h;for(let i=0;i<150&&Math.abs(Math.atan2(Math.sin(v.h-h0),Math.cos(v.h-h0)))<1.5708;i++){go(14,1,1);const e=cam.matrixWorld.elements,cy=Math.atan2(-e[8],-e[10]);mx=Math.max(mx,Math.abs(Math.atan2(Math.sin(cy-v.h),Math.cos(cy-v.h))))}
  o.curva90_ritardo_max_gradi=+(mx*57.3).toFixed(0);o.curva_girata_gradi=+(Math.abs(Math.atan2(Math.sin(v.h-h0),Math.cos(v.h-h0)))*57.3).toFixed(0);
  ND.exitVeh(true);ND.delVeh(v);return o});
 k.log('telecamera: '+JSON.stringify(cm));
 k.check('misure fatte',!!(r.raggio&&r.partenza&&em.length&&cm.a50),'');
 k.check('nessun errore',k.errors().length===0,k.errors().join('|'));
 const ok=await k.close();console.log(ok?'MISURE GUIDA OK':'MISURE GUIDA FALLITE')})().catch(e=>{console.error('MISURE GUIDA FALLITE:',e);process.exit(1)});

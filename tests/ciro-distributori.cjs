/* Carburante, fasi C3 e C4 (Ciro, 06/12): distributori, pompe, pagamento, casi limite.
 * Prova: 10 stazioni costruite nei posti di Salvatore, raggiungibili dal grafo stradale, corsie libere dalla strada alle pompe
 * (nessun ostacolo, varco nel guardrail della Tangenziale nord), niente pezzi sulla carreggiata; tasto "Fai benzina" solo da fermo
 * vicino a una pompa e solo con un serbatoio; erogazione progressiva (pieno in 3-5 s); costo = litri x prezzo al centesimo,
 * prima contanti poi banca; soldi insufficienti; stop alla ripartenza, al tocco, scendendo, col veicolo distrutto, con la polizia;
 * niente doppio pagamento; pausa e telefono congelano; salvataggio e ricarica durante l'erogazione; "distributore più vicino" in riserva;
 * radar e mappa grande senza errori; sorgente senza srnd né Math.random; seme fisso invariato rispetto a git HEAD (stessa sequenza di
 * Math.random dopo la costruzione del mondo e stessi veicoli parcheggiati, che boot() mescola con srnd).
 * Uso: node tests/ciro-distributori.cjs [index]   (BASE=<commit> per confrontare il seme con un altro commit; FOTO=cartella per le foto) */
'use strict';
const kit=require('./kit.cjs'),fs=require('fs'),path=require('path'),{execSync}=require('child_process');
(async()=>{const file=process.argv[2]==='index'?'index':'src';
 // ---- 0. seme fisso: stato di srnd e prossimi Math.random dopo il caricamento, contro git HEAD (stesso file) ----
 const probe=async f=>{const k=await kit.open({file:f,q:0,log:false,seed:4242});const r=await k.eval(()=>({mr:[Math.random(),Math.random(),Math.random()],parked:ND.PARKED_N(),veh:ND.VEH.length,pos:ND.VEH.slice(0,40).map(v=>Math.round(v.x*10)+','+Math.round(v.z*10)+v.t).join(';')}));await k.close();return r};
 let base=null,baseErr='';try{const rel=file==='index'?'index.html':'src/napoli-drive.html',tmp=path.join(require('os').tmpdir(),'nd-base-'+process.pid+'.html');fs.writeFileSync(tmp,execSync('git show '+(process.env.BASE||'HEAD')+':'+rel,{cwd:kit.ROOT,maxBuffer:64<<20}));base=await probe(tmp);fs.unlinkSync(tmp)}catch(e){baseErr=String(e.message||e).split('\n')[0]}
 const mine=await probe(file);
 const k=await kit.open({file,q:1,seed:777});await k.start('story');await k.sim(1);
 if(base)k.check('seme fisso: Math.random e veicoli parcheggiati (mescolati con srnd) dopo la costruzione uguali a '+(process.env.BASE||'HEAD'),JSON.stringify(base.mr)===JSON.stringify(mine.mr)&&base.parked===mine.parked&&base.veh===mine.veh&&base.pos===mine.pos,mine.mr[0].toFixed(6)+' / '+base.mr[0].toFixed(6)+', parcheggiati '+mine.parked+'/'+base.parked+', veicoli '+mine.veh+'/'+base.veh);
 else k.log('seme fisso: confronto saltato ('+baseErr+')');
 {const s=fs.readFileSync(path.join(kit.ROOT,'src','napoli-drive.html'),'utf8'),m=s.match(/function stazBuild\(\)[\s\S]*?\n(?=\/\/ pozze di luce)/),src=m?m[0]:'';
  k.check('stazioni: sorgente senza srnd, sr(), sp() né Math.random, dentro stzRnd',src.length>500&&/stzRnd\(/.test(src)&&!/srnd|[^a-zA-Z.]sr\(|[^a-zA-Z.]sp\(|Math\.random/.test(src),src.length+' caratteri')}
 // ---- 1. stazioni ----
 const st=await k.eval(()=>{const o={n:ND.STAZ.length,ok:0,bad:[],names:[]},S=ND.STAZ,home=ND.nearNode(ND.POI.home.x,ND.POI.home.z);
  const inOB=(x,z,m)=>ND.OB.some(b=>{if(x<b.x0-m||x>b.x1+m||z<b.z0-m||z>b.z1+m)return false;const dx=x-b.cx,dz=z-b.cz,l1=dx*b.c+dz*b.s,l2=-dx*b.s+dz*b.c;return Math.abs(l1)<b.hx+m&&Math.abs(l2)<b.hz+m});
  const inOC=(x,z,m)=>ND.OC.some(c=>c.alive&&Math.hypot(c.x-x,c.z-z)<c.r+m);
  // strada più vicina dai tratti di ND.ARTS (roadHit guarda solo i nodi entro 150 m: sulle statali lunghe non li trova)
  const seg=(x,z)=>{let b=null;for(const A of ND.ARTS){const P=A.pts;for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],dx=c[0]-a[0],dz=c[1]-a[1],L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(!b||d<b.d)b={d,hw:A.w/2,a,c}}}return b},onRoad=(x,z)=>{const b=seg(x,z);return b&&b.d<b.hw};
  for(const s of S){if(!s.F){o.bad.push(s.n+': non costruita');continue}const F=s.F,e=[];
   // corsie: dalla strada (lz -9) alla corsia (lz -2,6) a lx ±7,5 e lungo le due corsie (lz ±2,6): nessun ostacolo entro 0,9 m (mezza auto)
   const pts=[];for(const lx of[-7.5,7.5])for(let lz=-9;lz<=-2.6;lz+=.5)pts.push([lx,lz]);for(const lz of[-2.6,2.6])for(let lx=-7.5;lx<=7.5;lx+=.5)pts.push([lx,lz]);
   for(const[lx,lz]of pts){const p=F.w(lx,lz);if(inOB(p[0],p[1],.9)||inOC(p[0],p[1],.9)){e.push('ostacolo a '+lx+','+lz);break}}
   // nessun pezzo della stazione sulla carreggiata: isole, minimarket e totem fuori da ogni strada
   for(const[lx,lz]of[[-6,0],[6,0],[-1,0],[1,0],[-8.8,5.4],[-2.6,5.4],[8.8,-7.2],[9.02,-8.1]]){const p=F.w(lx,lz);if(onRoad(p[0],p[1])){e.push('pezzo sulla carreggiata a '+lx+','+lz);break}}
   // il bordo verso la strada tocca la carreggiata (ingresso diretto)
   {const p=F.w(0,-8.8);if(!onRoad(p[0],p[1]))e.push('ingresso non sulla strada')}
   {const b=seg(s.cx,s.cz),n=[b.a,b.c].map(q=>ND.nearNode(q[0],q[1])).find(n=>n&&Math.hypot(n.x-b.a[0],n.z-b.a[1])*Math.hypot(n.x-b.c[0],n.z-b.c[1])<1e-3+Math.hypot(n.x-b.a[0],n.z-b.a[1])+Math.hypot(n.x-b.c[0],n.z-b.c[1])&&Math.min(Math.hypot(n.x-b.a[0],n.z-b.a[1]),Math.hypot(n.x-b.c[0],n.z-b.c[1]))<3);if(!n)e.push('nessun nodo sulla sua strada');else{const pa=ND.astar(home,n);if(!pa||!pa.length)e.push('non raggiungibile da casa')}}
   if(ND.solidAt(s.cx,s.cz-0))e.push('centro solido');
   o.names.push(ND.NOMI?ND.NOMI[s.b]+' '+s.n:s.n);if(e.length)o.bad.push(s.n+': '+e.join(', '));else o.ok++}
  // guardrail della Tangenziale nord: varco davanti alla stazione, guardrail di nuovo a 30 m
  const t=S.find(s=>s.rail);if(t&&t.F){const hitR=(lx)=>{const p=t.F.w(lx,-7.7);return ND.OB.some(b=>{if(b.kind!=='rail')return false;const dx=p[0]-b.cx,dz=p[1]-b.cz,l1=dx*b.c+dz*b.s,l2=-dx*b.s+dz*b.c;return Math.abs(l1)<b.hx+.3&&Math.abs(l2)<b.hz+.3})};o.rail={gap:[-9,-4,0,4,9].every(x=>!hitR(x)),back:hitR(-30)&&hitR(30)}}
  o.zone=S.filter(s=>s.F&&ND.ZSPEC.some(z=>z.F===s.F)).length;return o});
 k.check('10 stazioni costruite e verificate (raggiungibili, corsie libere, niente sulla carreggiata)',st.n===10&&st.ok===10,st.ok+'/'+st.n+' '+st.bad.join(' | '));
 k.check('Tangenziale nord: varco nel guardrail davanti alla stazione, guardrail di nuovo oltre',st.rail&&st.rail.gap&&st.rail.back,JSON.stringify(st.rail));
 k.check('stazioni col nome della zona (marchio · località)',st.zone===10,st.zone);
 // ---- 2. tasto, erogazione, pagamento ----
 const r=await k.eval(()=>{const o={},S=ND.STAZ[2],F=S.F,P=ND.P,G=ND.G,pr=ND.FUEL.prezzoLitro,btn=()=>{ND.ctxUpdate();const b=document.getElementById('bCtx');return b.style.display==='none'?'':b.textContent};
  const put=(t,lx,lz)=>{if(P.veh)ND.exitVeh(true);const p=F.w(lx,lz),v=ND.addVeh(t,p[0],p[1],F.a+Math.PI/2,'free');v.vx=v.vz=0;ND.enterVeh(v);v.x=p[0];v.z=p[1];v.vx=v.vz=0;ND.IN.thr=0;ND.IN.jx=0;ND.IN.jy=0;ND.IN.brk=0;return v};
  const run=s=>{for(let i=0;i<Math.round(s*60);i++)ND.sim(1/60)};
  const v=put('panda',-3.5,-2.6);ND.fuelSet(v,.1);G.money=1000;G.bank=0;ND.setStars(0);
  o.btn=btn();v.vx=3;o.btnMove=btn();v.vx=v.vz=0;
  // erogazione progressiva
  const L0=v.fu,m0=G.money;ND.pumpStart();o.on=ND.PUMP.on;run(.5);o.click=ND.PUMP.L;run(1);o.mid={L:ND.PUMP.L,c:ND.PUMP.c,paid:Math.round((m0-G.money)*100),fu:v.fu-L0,lab:btn()};
  let t=1.5;while(ND.PUMP.on&&t<10){run(1/60*6);t+=.1}o.t=t;o.full=v.fu/v.fc;o.last=Object.assign({},ND.PUMP.last);o.paid=Math.round((m0-G.money)*100);o.L=v.fu-L0;o.notify=document.getElementById('notify').textContent;
  o.exp=Math.round(o.last.L*pr*100);
  // niente doppio pagamento: altri tocchi e secondi dopo la fine
  const m1=G.money;ND.pumpStop();run(1);o.again=btn();ND.pumpStart();run(.2);o.fullNote=document.getElementById('notify').textContent;o.after=Math.round((m1-G.money)*100);o.onAfter=ND.PUMP.on;
  // tocco di nuovo = ferma
  ND.fuelSet(v,.5);const m2=G.money;ND.pumpStart();run(1.2);ND.pumpStart();o.tap={on:ND.PUMP.on,why:ND.PUMP.last.why,L:ND.PUMP.last.L,c:ND.PUMP.last.c,paid:Math.round((m2-G.money)*100)};
  // soldi insufficienti: zero = niente; 10 euro = si ferma a 10 euro
  ND.fuelSet(v,.05);G.money=0;G.bank=0;ND.pumpStart();o.broke={on:ND.PUMP.on,note:document.getElementById('notify').textContent};
  G.money=10;ND.pumpStart();run(6);o.ten={why:ND.PUMP.last.why,c:ND.PUMP.last.c,L:ND.PUMP.last.L,money:G.money,exp:Math.round(ND.PUMP.last.L*pr*100)};
  // prima contanti poi banca
  ND.fuelSet(v,.1);G.money=5;G.bank=100;ND.pumpStart();run(6);o.bank={money:G.money,bank:G.bank,c:ND.PUMP.last.c,why:ND.PUMP.last.why};
  // ripartenza: si ferma, litri e soldi allineati
  ND.fuelSet(v,.1);G.money=1000;G.bank=0;const m3=G.money,f3=v.fu;ND.pumpStart();run(1.3);v.vx=Math.sin(v.h)*3;v.vz=Math.cos(v.h)*3;ND.sim(1/60);o.go={on:ND.PUMP.on,why:ND.PUMP.last.why,paid:Math.round((m3-G.money)*100),c:ND.PUMP.last.c,L:ND.PUMP.last.L,dfu:v.fu-f3};v.vx=v.vz=0;
  // pausa e telefono: si congela
  ND.fuelSet(v,.1);ND.pumpStart();run(1.2);const Lp=ND.PUMP.L;ND.pauseGame(true);o.pz={paused:G.paused};for(let i=0;i<120;i++)ND.sim(1/60);o.pz.d=ND.PUMP.L-Lp;ND.pauseGame(false);run(.3);o.pz.res=ND.PUMP.L>Lp;
  ND.phoneOpen();const Lq=ND.PUMP.L;for(let i=0;i<60;i++)ND.sim(1/60);o.pz.ph=ND.PUMP.L-Lq;ND.phoneClose();run(.2);o.pz.on=ND.PUMP.on;ND.pumpStop();
  // polizia: si ferma; con le stelle non si comincia
  ND.fuelSet(v,.1);ND.pumpStart();run(1.2);ND.setStars(1);ND.sim(1/60);o.cop={on:ND.PUMP.on,why:ND.PUMP.last.why};ND.pumpStart();o.cop.start=ND.PUMP.on;ND.setStars(0);
  // scendere: si ferma con lo scontrino
  ND.fuelSet(v,.1);ND.pumpStart();run(1.2);ND.exitVeh(true);ND.sim(1/60);o.exit={on:ND.PUMP.on,why:ND.PUMP.last.why,L:ND.PUMP.last.L};
  // veicolo distrutto
  ND.enterVeh(v);v.vx=v.vz=0;ND.fuelSet(v,.1);ND.pumpStart();run(1.2);v.dead=1;ND.sim(1/60);o.dead={on:ND.PUMP.on,why:ND.PUMP.last.why};v.dead=0;
  // cambio veicolo: l'altra auto non riceve benzina
  ND.exitVeh(true);const w=put('c500',3.5,2.6);ND.fuelSet(w,.2);ND.fuelSet(v,.3);const fv=v.fu;ND.pumpStart();run(1.2);ND.exitVeh(true);ND.enterVeh(v);run(.5);o.swap={vSame:v.fu===fv,on:ND.PUMP.on,w:w.fu/w.fc};
  // bici e monopattino: niente tasto, niente rifornimento
  const b=put('bici',-3.5,-2.6);o.bici={btn:btn(),fc:b.fc};ND.pumpStart();o.bici.on=ND.PUMP.on;
  // lontano dalla pompa: niente tasto
  const far=put('panda',0,-20);o.far=btn();
  // salvataggio durante l'erogazione
  const sv=put('sedan',2.6,-2.6);ND.fuelSet(sv,.1);G.money=500;G.bank=50;const ms=G.money+G.bank;ND.pumpStart();run(1.5);const d=ND.serialize();o.save={on:ND.PUMP.on,money:d.money+d.bank,spent:Math.round((ms-(d.money+d.bank))*100),L:ND.PUMP.L,vfu:d.vfu,fu0:sv.fc*.1,c:ND.PUMP.c,veh:d.veh};
  ND.startGame(JSON.parse(JSON.stringify(d)),'story');o.load={on:ND.PUMP.on,money:G.money+G.bank,fu:P.veh?P.veh.fu:null,t:P.veh?P.veh.t:null};for(let i=0;i<120;i++)ND.sim(1/60);o.load.after=G.money+G.bank;o.load.fu2=P.veh?P.veh.fu:null;
  // riserva: distributore più vicino sul navigatore
  if(P.veh)ND.exitVeh(true);G.wpt=null;G.ord=null;G.pick=null;G.mis=null;G.prem=null;const hv=put('panda',0,-60);ND.exitVeh(true);ND.P.ch.x=hv.x;ND.P.ch.z=hv.z;ND.enterVeh(hv);G.wpt=null;const tg0=ND.gpsTarget();ND.fuelWarn(1);o.hint={tg0:!!tg0,note:document.getElementById('notify').textContent,wpt:G.wpt&&G.wpt.n};
  // radar e mappa grande
  try{ND.radarDraw();ND.bigMapOpen();document.getElementById('bmX').click();o.maps=!G.paused}catch(e){o.maps='errore '+e.message}
  return o});
 const pr=await k.eval(()=>ND.FUEL.prezzoLitro);
 k.check('tasto "Fai benzina" da fermo vicino alla pompa',/Fai benzina/.test(r.btn),r.btn);
 k.check('nessun tasto in movimento',!/Fai benzina/.test(r.btnMove),r.btnMove);
 k.check('nessun tasto lontano dalla pompa',!/Fai benzina/.test(r.far),r.far);
 k.check('erogazione progressiva: scatto della pistola, poi i litri salgono',r.on===1&&r.click===0&&r.mid.L>3&&r.mid.L<31.5*.9,'dopo 0,5 s '+r.click+' L, dopo 1,5 s '+r.mid.L.toFixed(2)+' L');
 k.check('durante: litri nel serbatoio = litri erogati, pagato = litri x prezzo al centesimo',Math.abs(r.mid.fu-r.mid.L)<1e-9&&r.mid.paid===r.mid.c&&r.mid.c===Math.round(r.mid.L*pr*100),r.mid.L.toFixed(3)+' L, '+r.mid.c+' cent, pagati '+r.mid.paid);
 k.check('durante: il tasto mostra litri e costo',/Ferma.*L.*€/.test(r.mid.lab),r.mid.lab);
 k.check('pieno in 3-5 s (panda dal 10%)',r.full===1&&r.t>=3&&r.t<=5.2&&r.last.why==='pieno',r.t.toFixed(1)+' s, '+r.full);
 k.check('costo = litri x prezzo al centesimo, pagato una volta sola',r.last.c===r.exp&&r.paid===r.last.c&&Math.abs(r.L-r.last.L)<1e-9,r.last.L.toFixed(3)+' L · '+r.last.c+' cent (atteso '+r.exp+'), pagati '+r.paid);
 k.check('scontrino a schermo con litri e euro',/Scontrino: \d+,\d L · €\d+,\d\d/.test(r.notify),r.notify);
 k.check('niente doppio pagamento: altri tocchi e tempo dopo il pieno non costano',r.after===0&&r.onAfter===0&&/già pieno/.test(r.fullNote),r.after+' cent, '+r.fullNote);
 k.check('toccare di nuovo ferma il rifornimento',r.tap.on===0&&r.tap.why==='tap'&&r.tap.L>0&&r.tap.paid===r.tap.c,JSON.stringify(r.tap));
 k.check('senza soldi: messaggio chiaro, nessun rifornimento',r.broke.on===0&&/soldi/i.test(r.broke.note),r.broke.note);
 k.check('con 10 euro: si ferma ai soldi finiti, mai sotto zero, costo al centesimo',r.ten.why==='soldi'&&r.ten.c<=1000&&r.ten.c>=995&&r.ten.money>=0&&r.ten.c===r.ten.exp,JSON.stringify(r.ten));
 k.check('prima i contanti, poi la banca',r.bank.money===0&&Math.abs(r.bank.bank-(105-r.bank.c/100))<1e-9&&r.bank.c>500,JSON.stringify(r.bank));
 k.check('ripartendo si ferma, litri e soldi allineati (meno il consumo del passo in cui riparte)',r.go.on===0&&r.go.why==='partito'&&r.go.paid===r.go.c&&Math.abs(r.go.dfu-r.go.L)<.001&&r.go.L>0,JSON.stringify(r.go));
 k.check('pausa e telefono: erogazione congelata, poi riprende',r.pz.paused===1&&r.pz.d===0&&r.pz.ph===0&&r.pz.res&&r.pz.on===1,JSON.stringify(r.pz));
 k.check('polizia: si ferma, e con le stelle non si comincia',r.cop.on===0&&r.cop.why==='pula'&&r.cop.start===0,JSON.stringify(r.cop));
 k.check('scendere ferma il rifornimento',r.exit.on===0&&r.exit.why==='scesa'&&r.exit.L>0,JSON.stringify(r.exit));
 k.check('veicolo distrutto: si ferma',r.dead.on===0&&r.dead.why==='rotta',JSON.stringify(r.dead));
 k.check('cambio veicolo: ognuno il suo serbatoio, la pompa si ferma',r.swap.vSame&&r.swap.on===0&&r.swap.w>.2,JSON.stringify(r.swap));
 k.check('bici: niente serbatoio, niente tasto, niente rifornimento',r.bici.fc===0&&!/benzina/i.test(r.bici.btn)&&r.bici.on===0,JSON.stringify(r.bici));
 k.check('salvataggio durante: soldi già pagati = litri già nel serbatoio',r.save.on===1&&r.save.spent===r.save.c&&Math.abs(r.save.vfu-(r.save.fu0+r.save.L))<.006,JSON.stringify(r.save));
 k.check('ricarica: nessun rifornimento a metà, stessi soldi e stesso livello, niente benzina gratis dopo',r.load.on===0&&Math.abs(r.load.money-r.save.money)<1e-9&&r.load.fu===r.save.vfu&&r.load.after===r.load.money&&r.load.fu2<=r.load.fu,JSON.stringify(r.load));
 k.check('riserva: distanza e navigatore sul distributore più vicino',!r.hint.tg0&&/distributore a/.test(r.hint.note)&&/Distributore/.test(r.hint.wpt||''),r.hint.note+' · '+r.hint.wpt);
 k.check('radar e mappa grande con le stazioni, la mappa si chiude',r.maps===true,String(r.maps));
 // ---- 3. foto (facoltative): stazione con il tasto, di giorno e di notte ----
 if(process.env.FOTO){for(const night of[0,1]){await k.eval(night=>{const S=ND.STAZ[2],F=S.F,P=ND.P;if(P.veh)ND.exitVeh(true);const p=F.w(-3.5,-2.6),v=ND.addVeh('panda',p[0],p[1],F.a+Math.PI/2,'free');ND.enterVeh(v);v.x=p[0];v.z=p[1];v.vx=v.vz=0;ND.fuelSet(v,.1);ND.G.money=200;
   const t=night?22:11;ND.G.gh=Math.floor(ND.G.gh/24)*24+t;ND.G.tod=t;ND.applyLight(t);ND.CAM.init=0;for(let i=0;i<30;i++)ND.sim(1/60);ND.ctxUpdate()},night);await k.render(6);await k.shot(path.join(process.env.FOTO,'ciro-distributore-hud-'+(night?'notte':'giorno')+'.png'))}}
 const ok=await k.close();console.log(ok?'DISTRIBUTORI OK':'DISTRIBUTORI FALLITO');
})().catch(e=>{console.error('DISTRIBUTORI FALLITO:',e);process.exit(1)});

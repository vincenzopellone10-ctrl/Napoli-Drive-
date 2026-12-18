/* Ciro 18/12/2026 (decisione 0005, salto grafico): tipi nuovi di veicolo. 'sport' diventa la Lamborghini Huracán (stessa chiave: salvataggi e garage validi),
 * nuovi 'ferrari' (F8 Tributo), 'p911' (911 Carrera S, 992), 'urus' (Lamborghini Urus), 'panda141' (Fiat Panda prima serie).
 * Controlli: 1) tipi presenti, nomi dalla tabella NOMI, misure vere; 2) guida: 0-100, velocità massima, frenata da 100 (con ND.vstep), sterzo/aderenza;
 * 3) tabelle per tipo (frenata, volante esclusivo, cambio e timbro, carburante, clacson, concessionarie, posti, cerchi); 4) scocca di riserva costruita e istanze;
 * 5) traffico (vMix: supercar divise per quattro, più Urus nei quartieri ricchi, Panda 141 nelle zone popolari e in campagna) e traffico vero in simulazione;
 * 6) garage e salvataggio vecchio (la "Supercar" diventa la Huracán); 7) città identica: OB, LAMPS, TREES, posizioni delle parcheggiate
 *    uguali con e senza i tipi nuovi (window.__ndNoMix=1), cambiano solo i tipi Panda -> Panda 141 e qualche berlina dei quartieri ricchi.
 * Uso: node tests/ciro-tipi-supercar.cjs [src|index] */
'use strict';
const kit=require('./kit.cjs');
const NEW=['sport','ferrari','p911','urus','panda141'];
const hashOf=()=>{let h=0;const mix=v=>{h=(Math.imul(h,31)+Math.round(v*100))|0};const{OB,LAMPS,TREES,VEH}=ND;for(const o of OB){mix(o.cx);mix(o.cz);mix(o.hx);mix(o.hz);mix(o.h)}for(const l of LAMPS){mix(l.x);mix(l.z)}for(const t of TREES){mix(t.x);mix(t.z)}
 let hp=0;const pk=VEH.filter(v=>v.state==='parked');for(const v of pk){hp=(Math.imul(hp,31)+Math.round(v.x*100))|0;hp=(Math.imul(hp,31)+Math.round(v.z*100))|0;hp=(Math.imul(hp,31)+Math.round(v.h*100))|0}
 const ty=pk.map(v=>v.t);return{h,hp,ty,n:pk.length,PARKED:ND.PARKED_N()}};
(async()=>{const file=process.argv[2]||process.env.ND_FILE||'src';
 // 7) città identica: prima senza i tipi nuovi, poi con
 const H={};for(const[nm,init]of[['senza',()=>{window.__ndNoMix=1}],['con',null]]){const k=await kit.open({file,q:0,seed:1,log:false,init:init||undefined});await k.start('story');await k.sim(.1);H[nm]=await k.page.evaluate(`(${hashOf.toString()})()`);await k.close({quiet:1}).catch(()=>{})}
 const k=await kit.open({file,q:0,seed:4242});await k.start('story');await k.sim(1);
 {const a=H.senza,b=H.con;let diff=0,okd=1;const cnt={};for(let i=0;i<a.ty.length;i++)if(a.ty[i]!==b.ty[i]){diff++;cnt[a.ty[i]+'>'+b.ty[i]]=(cnt[a.ty[i]+'>'+b.ty[i]]||0)+1;if(!(a.ty[i]==='panda'&&b.ty[i]==='panda141'||a.ty[i]==='sedan'&&(b.ty[i]==='p911'||b.ty[i]==='sport')))okd=0}
  k.check('7. città identica: OB, LAMPS, TREES, posizioni e direzioni delle parcheggiate e loro numero uguali',a.h===b.h&&a.hp===b.hp&&a.n===b.n&&a.PARKED===b.PARKED,JSON.stringify({h:[a.h,b.h],hp:[a.hp,b.hp],n:[a.n,b.n]}));
  k.check('7. cambiano solo i tipi: Panda -> Panda 141, qualche berlina dei quartieri ricchi -> 911 o Huracán',okd&&diff>0&&(cnt['panda>panda141']|0)>=5,JSON.stringify(cnt)+' su '+a.n+' parcheggiate')}
 const r=await k.eval(NEW=>{const VT=ND.VT,N=ND.NOMI,o={};
  o.tipi=NEW.map(t=>VT[t]?{t,n:VT[t].n,L:VT[t].L,W:VT[t].W,wb:+(VT[t].wh[0][0]-VT[t].wh[1][0]).toFixed(2),r:VT[t].wh[0][1],acc:VT[t].acc,max:VT[t].max,steer:VT[t].steer,grip:VT[t].grip,hp:VT[t].hp,cols:VT[t].cols.length,cn:VT[t].cn&&VT[t].cn.length}:{t,manca:1});
  o.nomi=[N.lamboHuracan,N.ferrariF8,N.porsche911,N.lamboUrus,N.fiatPanda141];
  o.tab=NEW.map(t=>({t,brk:ND.VBRK[t],sw:ND.SWT[t]||'c',swx:ND.SWX[t]||'',gbx:!!ND.GBX[t],prf:!!ND.PRF[t],fuel:!!ND.FUEL.T[t],horn:ND.hornKind(t),deal:ND.DEAL.some(L=>L.some(d=>d.t===t)),vr:!!(ND.VR()[t]&&ND.VR()[t].n>0)}));
  o.vtk=Object.keys(VT).length;return o},NEW);
 const T={};for(const x of r.tipi)T[x.t]=x;
 k.check('1. cinque tipi presenti con nome vero dalla tabella NOMI (la Supercar è la Huracán)',r.tipi.every(x=>!x.manca)&&T.sport.n===r.nomi[0]&&/Hurac/.test(T.sport.n)&&T.ferrari.n===r.nomi[1]&&T.p911.n===r.nomi[2]&&T.urus.n===r.nomi[3]&&T.panda141.n===r.nomi[4],JSON.stringify(r.tipi.map(x=>x.n)));
 const near=(a,b,e)=>Math.abs(a-b)<=e;
 k.check('1. misure vere (L, W, passo): Huracán 4,52x1,93 p 2,62; F8 4,61x1,98 p 2,65; 911 4,52x1,85 p 2,45; Urus 5,11x2,02 p 3,00; Panda 141 3,38x1,49 p 2,16',
  near(T.sport.L,4.52,.02)&&near(T.sport.W,1.93,.02)&&near(T.sport.wb,2.62,.03)&&near(T.ferrari.L,4.61,.02)&&near(T.ferrari.W,1.98,.02)&&near(T.ferrari.wb,2.65,.03)&&near(T.p911.L,4.52,.02)&&near(T.p911.W,1.85,.02)&&near(T.p911.wb,2.45,.03)&&near(T.urus.L,5.11,.02)&&near(T.urus.W,2.02,.02)&&near(T.urus.wb,3,.03)&&near(T.panda141.L,3.38,.02)&&near(T.panda141.W,1.49,.02)&&near(T.panda141.wb,2.16,.03),
  JSON.stringify(r.tipi.map(x=>[x.t,x.L,x.W,x.wb])));
 k.check('1. colori di serie con i nomi (cn) per tutti i tipi nuovi',r.tipi.every(x=>x.cols>=5&&x.cn===x.cols));
 const tb={};for(const x of r.tab)tb[x.t]=x;
 k.check('3. frenata VBRK: 911 la più precisa, Lamborghini e Ferrari 24, Urus (2,2 t) meno, Panda 141 sotto la Panda 2012',tb.p911.brk>tb.sport.brk&&tb.sport.brk===tb.ferrari.brk&&tb.urus.brk<tb.sport.brk&&tb.panda141.brk<16,JSON.stringify(r.tab.map(x=>[x.t,x.brk])));
 k.check('3. volante esclusivo per le 4 supercar con colori diversi tra loro; Panda 141 volante comune',['sport','ferrari','p911','urus'].every(t=>tb[t].sw==='x')&&new Set(['sport','ferrari','p911','urus','merc','suv'].map(t=>(r.tab.find(x=>x.t===t)||{swx:t==='merc'?'#ff3b30':'#d8b25a'}).swx)).size===6&&tb.panda141.sw==='c',JSON.stringify(r.tab.map(x=>[x.t,x.sw,x.swx])));
 k.check('3. cambio vero e timbro del motore (GBX, PRF) per le supercar, timbro per la Panda 141; carburante, clacson, concessionaria, istanze',['sport','ferrari','p911','urus'].every(t=>tb[t].gbx&&tb[t].prf)&&tb.panda141.prf&&r.tab.every(x=>x.fuel&&x.deal&&x.vr)&&tb.panda141.horn==='small'&&tb.urus.horn==='big',JSON.stringify(r.tab));
 // 2) guida: 0-100, massima, frenata da 100
 const g=await k.eval(NEW=>{const P=ND.P,D=1/60,o={};ND.MTO.wet=0;let X=null,Z=null;const c=P.ch;for(let rr=0;rr<160&&X==null;rr+=4)for(let a=0;a<6.28&&X==null;a+=.4){const x=c.x+Math.sin(a)*rr,z=c.z+Math.cos(a)*rr;let ok=ND.onLand(x,z)&&!ND.solidAt(x,z);for(let d=3;d<=14&&ok;d+=3.6)for(let q=0;q<6.28;q+=.5)if(ND.solidAt(x+Math.sin(q)*d,z+Math.cos(q)*d))ok=0;if(ok){X=x;Z=z}}
  const fw=v=>v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h);const mk=(t,s)=>{if(P.veh){const u=P.veh;ND.exitVeh(true);ND.delVeh(u)}const v=ND.addVeh(t,X,Z,0,'free');ND.enterVeh(v);v.x=X;v.z=Z;v.px=X;v.pz=Z;v.h=0;v.vx=0;v.vz=s;v.w=0;v.hp=v.V.hp;v.fu=v.fc;P.x=X;P.z=Z;return v};
  const st=v=>{v.x=X;v.z=Z;P.x=X;P.z=Z};
  for(const t of NEW.concat(['panda','merc','suv'])){const v=mk(t,0);let n=0,a100=null,mx=0;while(n<60*60){ND.vstep(v,D,1,0,0);st(v);n++;const f=fw(v);mx=Math.max(mx,f);if(a100==null&&f>=27.8)a100=n*D}
   const w=mk(t,27.8);let d=0,m=0;while(fw(w)>.05&&m<1200){ND.vstep(w,D,-1,0,0);d+=fw(w)*D;st(w);m++}
   o[t]={a100:a100==null?null:+a100.toFixed(1),vmax:Math.round(mx*3.6),f100:+d.toFixed(1)}}
  if(P.veh){const u=P.veh;ND.exitVeh(true);ND.delVeh(u)}return o},NEW);
 k.log('guida (0-100 s, massima km/h di gioco, frenata da 100 m):',JSON.stringify(g));
 k.check('2. 0-100: Ferrari e Huracán le più svelte, poi 911 e Urus; Panda 141 la più lenta (più della Panda 2012)',g.ferrari.a100<=g.sport.a100&&g.sport.a100<g.p911.a100&&g.p911.a100<=g.urus.a100&&g.urus.a100<g.merc.a100&&(g.panda141.a100==null||g.panda141.a100>g.panda.a100),JSON.stringify(g));
 k.check('2. velocità massima: Ferrari > Huracán > 911 > Urus > Mercedes; Panda 141 sotto la Panda 2012',g.ferrari.vmax>g.sport.vmax&&g.sport.vmax>g.p911.vmax&&g.p911.vmax>g.urus.vmax&&g.urus.vmax>g.merc.vmax&&g.panda141.vmax<g.panda.vmax,JSON.stringify(g));
 k.check('2. frenata da 100 km/h: 911 la più corta, Urus più lunga delle sportive ma meglio del SUV, Panda 141 la più lunga; tutte tra 15 e 32 m',g.p911.f100<g.sport.f100&&g.sport.f100<g.urus.f100&&g.urus.f100<g.suv.f100&&g.panda141.f100>g.panda.f100&&NEW.every(t=>g[t].f100>=15&&g[t].f100<=32),JSON.stringify(g));
 k.check('2. sterzo e aderenza: 911 la più precisa, Urus la più pesante, Panda 141 la meno aderente',T.p911.grip>T.sport.grip&&T.p911.steer>T.sport.steer&&T.urus.steer<T.sport.steer&&T.urus.grip<T.sport.grip&&T.panda141.grip<8,JSON.stringify(r.tipi.map(x=>[x.t,x.steer,x.grip])));
 // 5) traffico
 const m=await k.eval(()=>{const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(12345),o={},cnt=(t,x,z,n)=>{const c={};for(let i=0;i<n;i++){const u=ND.vMix(t,x,z,R);c[u]=(c[u]||0)+1}return c};
  o.zone={chiaia:ND.vZona(-629,202),qs:ND.vZona(-128,-269),frignano:ND.vZona(-1077,-3417),campagna:ND.vZona(-400,-1500),toledo:ND.vZona(-2,-332)};
  o.sportRicco=cnt('sport',-629,202,4000);o.sportAltro=cnt('sport',1018,-629,4000);o.suvRicco=cnt('suv',-629,202,4000);o.suvAltro=cnt('suv',1018,-629,4000);
  o.pandaPop=cnt('panda',-128,-269,4000);o.pandaCamp=cnt('panda',-400,-1500,4000);o.pandaRicco=cnt('panda',-629,202,4000);o.altri=['sedan','merc','c500','moto'].every(t=>ND.vMix(t,-128,-269,R)===t);return o});
 const pc=(c,t)=>(c[t]|0)/4000;
 k.check('5. lo slot Supercar del traffico si divide tra le 4 (nessuna sotto il 15%); nei quartieri ricchi la Urus è la più frequente',['sport','ferrari','p911','urus'].every(t=>pc(m.sportAltro,t)>.15)&&pc(m.sportRicco,'urus')>pc(m.sportAltro,'urus')&&pc(m.sportRicco,'urus')>pc(m.sportRicco,'ferrari'),JSON.stringify([m.sportRicco,m.sportAltro]));
 k.check('5. nei quartieri ricchi un SUV su tre diventa Urus, altrove nessuno',pc(m.suvRicco,'urus')>.25&&pc(m.suvRicco,'urus')<.4&&!m.suvAltro.urus,JSON.stringify([m.suvRicco,m.suvAltro]));
 k.check('5. Panda 141: comune in campagna e nelle zone popolari, rara nei quartieri ricchi; gli altri tipi non cambiano',pc(m.pandaCamp,'panda141')>.5&&pc(m.pandaPop,'panda141')>.38&&pc(m.pandaRicco,'panda141')<.2&&m.altri,JSON.stringify([m.zone,m.pandaPop,m.pandaCamp,m.pandaRicco]));
 // traffico vero: Quartieri Spagnoli, 90 s di gioco
 await k.go('quartieri');const seen={};let tot=0;for(let s=0;s<90;s+=5){await k.sim(5);const L=await k.eval(()=>ND.VEH.filter(v=>v.state==='traffic').map(v=>v.t));for(const t of L){seen[t]=(seen[t]||0)+1;tot++}}
 k.check('5. traffico vero ai Quartieri: la Panda 141 gira insieme alla Panda 2012',(seen.panda141|0)>0,JSON.stringify(seen));
 // 4) scocca di riserva visibile: tutti i tipi nuovi messi vicino alla telecamera e disegnati
 const vis=await k.eval(NEW=>{const P=ND.P,o={};const vs=NEW.map((t,i)=>{const v=ND.addVeh(t,P.x+4+i*5.5,P.z+6,0,'parked');if(v)v.parked=1;return v});o.ok=vs.every(Boolean);o.geo=NEW.map(t=>{const R=ND.VR()[t];const g=R.body.geometry;return g.attributes.position.count});for(const v of vs)if(v)ND.delVeh(v);return o},NEW);
 k.check('4. scocca procedurale di riserva costruita per ogni tipo nuovo e istanze disponibili',vis.ok&&vis.geo.every(n=>n>300),JSON.stringify(vis));
 // 6) garage e salvataggio vecchio
 const s=await k.eval(()=>{const o={};const d=JSON.parse(JSON.stringify(ND.serialize()));d.cars=[{t:'sport',c:0xd61f1f},{t:'urus',c:0xf2b705},{t:'panda141',c:0xc8102e},{t:'nonEsiste',c:1}];ND.startGame(d,'story');o.cars=ND.G.cars.map(c=>c.t);o.nome=ND.VT[ND.G.cars[0].t].n;
  const d2=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d2,'story');o.cars2=ND.G.cars.map(c=>c.t);
  const sh=ND.POI.shops.find(q=>q.k==='garage');o.garage=!!sh;if(sh){ND.P.lastVeh=null;ND.carSpawnAt('urus',0xf2b705,sh,1,ND.G.cars[1]);const v=ND.P.lastVeh;o.spawn=!!v&&v.t==='urus'&&v.own===1;if(v)ND.delVeh(v)}return o});
 k.check('6. salvataggio vecchio: la "Supercar" in garage torna come Huracán; Urus e Panda 141 si salvano e si ricaricano; tipo sconosciuto scartato',JSON.stringify(s.cars)==='["sport","urus","panda141"]'&&/Hurac/.test(s.nome)&&JSON.stringify(s.cars2)===JSON.stringify(s.cars)&&(!s.garage||s.spawn),JSON.stringify(s));
 k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,300));
 await k.close()})();

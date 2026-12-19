/* Ciro 19/12 (capo): veicolo distrutto in guida = esci vivo; morte solo con vita quasi a zero; scritte "SÌ MUORT." / "T'HANNO ACCISO";
 * rinascita a 4-8 m su un punto libero dopo la fase di morte; urti necessari per distruggere ogni categoria (regola del 10% inclusa).
 * Uso: node tests/ciro-distruzione-ko.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:0});
 await k.start('story');await k.go('toledo');
 // 1) veicolo distrutto in guida: niente morte, danno 20, pavimento a 5 se avevi almeno 15
 const a=await k.eval(()=>{const G=ND.G,P=ND.P,c=P.ch,out=[];
  const one=(hp,armor,sp,by)=>{if(P.veh)ND.exitVeh(true);ND.deathReset();G.safeT=0;c.fl=null;c.state='foot';const v=ND.addVeh('panda',c.x+3,c.z,0,'free');ND.enterVeh(v);G.hp=hp;G.armor=armor;v.vx=0;v.vz=sp;const ko0=G.stats.ko;
   if(by)ND.dmgVeh(v,1,1);ND.dmgVeh(v,9999);const r={hp0:hp,hp:Math.round(G.hp*10)/10,inVeh:!!P.veh,dead:!!v.dead,ko:G.stats.ko-ko0,death:ND.DEATH.on,cause:ND.DEATH.cause,fl:!!c.fl,big:(ND.FXH.death?ND.DTXT[ND.DEATH.cause]:document.getElementById('bigT').textContent)/*con la grafica di Nunzia la scritta la mostra lei, col testo di DTXT*/};
   for(let i=0;i<300&&(ND.DEATH.on||c.fl);i++)ND.sim(1/60);ND.delVeh(v);return r};
  out.push(one(100,0,0),one(100,0,15),one(40,0,0),one(16,0,0),one(30,50,0),one(10,0,0),one(10,0,0,1));return out});
 k.log(JSON.stringify(a));
 k.check('in guida, vita 100: veicolo distrutto, giocatore fuori e vivo (100 -> 80, nessun KO)',a[0].dead&&!a[0].inVeh&&a[0].hp===80&&a[0].ko===0&&!a[0].death,JSON.stringify(a[0]));
 k.check('in guida a 54 km/h: sbalzato fuori (volo) e vivo',!a[1].inVeh&&a[1].fl&&a[1].ko===0&&a[1].hp===80,JSON.stringify(a[1]));
 k.check('vita 40 -> 20, vita 16 -> 5 (pavimento), nessun KO',a[2].hp===20&&a[3].hp===5&&a[2].ko+a[3].ko===0,a[2].hp+' / '+a[3].hp);
 k.check('il giubbotto para una parte del danno (30 di vita, giubbotto 50 -> 24,4)',Math.abs(a[4].hp-24.4)<.2&&a[4].ko===0,a[4].hp);
 k.check('KO solo con vita quasi a zero (10): morte, scritta "SÌ MUORT."',a[5].ko===1&&a[5].death===1&&a[5].cause==='muort'&&a[5].big==='SÌ MUORT.',JSON.stringify(a[5]));
 k.check('veicolo distrutto da altri con vita 10: scritta "T\'HANNO ACCISO"',a[6].ko===1&&a[6].cause==='acciso'&&a[6].big==="T'HANNO ACCISO",JSON.stringify(a[6]));
 // 2) cause a piedi + rinascita a pochi metri su punto libero (3 zone x 3 morti)
 const pts=['toledo','quartieri','garibaldi'],R=[];
 for(const pt of pts){await k.go(pt);
  R.push(await k.eval(()=>{const G=ND.G,P=ND.P,c=P.ch,res=[];for(let t=0;t<3;t++){if(P.veh)ND.exitVeh(true);ND.deathReset();G.safeT=0;G.hp=100;G.money=50;G.bank=500;c.state='foot';c.fl=null;
   const by=t===1;ND.dmgPlayer(500,by);let near=0;for(let r=4;r<=8;r+=.5)for(let j=0;j<48;j++){const a=j*Math.PI/24,px=c.x+Math.sin(a)*r,pz=c.z+Math.cos(a)*r;if(ND.spotOk(px,pz)&&!ND.roadHit(px,pz))near=1}const big=(ND.FXH.death?ND.DTXT[ND.DEATH.cause]:document.getElementById('bigT').textContent)/*con la grafica di Nunzia la scritta la mostra lei, col testo di DTXT*/,x=ND.DEATH.x,z=ND.DEATH.z,on=ND.DEATH.on,cause=ND.DEATH.cause,st=c.state;let n=0;
   for(;n<400&&ND.DEATH.on;n++)ND.sim(1/60);const d=Math.hypot(c.x-x,c.z-z);
   res.push({near,by,big,on,cause,st,frames:n,d:Math.round(d*10)/10,ok:ND.spotOk(c.x,c.z)?1:0,road:ND.roadHit(c.x,c.z)?1:0,hp:G.hp,money:G.money,bank:G.bank,after:c.state,hosp:Math.hypot(c.x-ND.POI.hosp.x,c.z-ND.POI.hosp.z)<5})}return res}))}
 const L=[].concat(...R);k.log(JSON.stringify(L));
 k.check('colpo di altri: "T\'HANNO ACCISO"; morte tua: "SÌ MUORT."',L.every(r=>r.on===1&&(r.by?r.cause==='acciso'&&r.big==="T'HANNO ACCISO":r.cause==='muort'&&r.big==='SÌ MUORT.')),JSON.stringify(L.map(r=>r.big)));
 k.check('fase di morte: corpo a terra, rinascita dopo ~2,6 s',L.every(r=>r.st==='down'&&r.frames>=150&&r.frames<=160),L.map(r=>r.frames).join(','));
 k.check('rinascita a 4-8 m su punto libero, fuori strada, in piedi (piu\' lontano solo se entro 8 m non c\'e\' un marciapiede libero)',L.every(r=>r.d>=3.4&&(r.d<=9.1||!r.near)&&r.d<=20.1&&r.ok&&!r.road&&r.after==='foot'),JSON.stringify(L.map(r=>[r.d,r.near,r.ok,r.road])));
 k.check('almeno 7 rinascite su 9 entro 8 m',L.filter(r=>r.d<=9.1).length>=7,L.filter(r=>r.d<=9.1).length);
 k.check('conseguenze invariate: vita 100, contanti persi, banca salva',L.every(r=>r.hp===100&&r.money===0&&r.bank===500));
 // 3) urti per distruggere: formula del muro di vstep ((v-5)*3, moto x1,5) passata da crashDmg
 const H=await k.eval(()=>{const c=ND.P.ch,o={};for(const t of['panda','sport','ferrari','suv','urus','moto']){o[t]={};for(const kmh of[50,80,110]){const v=ND.addVeh(t,c.x+30,c.z+30,0,'free');const imp=kmh/3.6,d=(imp-5)*3*(v.V.two?1.5:1);let n=0;while(!v.dead&&n<50){ND.crashDmg(v,d);n++}o[t][kmh]=n;ND.delVeh(v)}}
  const v=ND.addVeh('panda',c.x+30,c.z+30,0,'free');ND.crashDmg(v,5000);o.floor=Math.round(v.hp/v.V.hp*100);ND.crashDmg(v,26.7);o.floor2=!!v.dead;ND.delVeh(v);o.cls=['panda','sport','suv','moto','sedan','van'].map(t=>ND.vehCls({t,V:{two:t==='moto'}}));return o});
 k.log(JSON.stringify(H));
 const X={panda:[7,4,3],sport:[7,4,4],ferrari:[7,4,3],suv:[12,6,5],urus:[14,7,5],moto:[3,2,2]};
 for(const t in X)k.check(t+': urti a 50/80/110 km/h = '+X[t].join('/'),[50,80,110].every((s,i)=>H[t][s]===X[t][i]),JSON.stringify(H[t]));
 k.check('un singolo urto non porta mai sotto il 10% (poi un urto a 50 km/h distrugge)',H.floor===10&&H.floor2,H.floor+'% '+H.floor2);
 k.check('categorie: auto, supercar, SUV, moto',H.cls.join()==='car,sup,suv,two,car,suv',H.cls.join());
 await k.close();
})();

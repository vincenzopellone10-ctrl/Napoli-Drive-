/* Bug (regola C8): il personaggio camminava "storto" dopo essere sceso dal motorino.
 * Causa: playerDrive copia la piega della moto in P.ch.lean e nessuno la rimetteva a 0 a piedi;
 * anche P.ch.nod (testa china del vomito) restava se la partita ripartiva durante il vomito.
 * Uso: node tests/bug-giocatore-storto.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':process.argv[2]||'src',gl:false});
 await k.start('story');
 const a=await k.eval(()=>{const m=ND.VEH.find(v=>v.t==='moto'&&v.state==='free');ND.enterVeh(m);
  for(let i=0;i<240;i++){ND.IN.jy=1;ND.IN.jx=1;ND.sim(1/60)}const inMoto=ND.P.ch.lean;
  ND.IN.jy=0;ND.IN.jx=0;ND.exitVeh(true);for(let i=0;i<180;i++)ND.sim(1/60);
  return{inMoto,piedi:ND.P.ch.lean||0,st:ND.P.ch.state}});
 k.check('la moto si piega in curva',Math.abs(a.inMoto)>.2,'lean '+a.inMoto.toFixed(2));
 k.check('a piedi il personaggio è dritto (lean 0)',Math.abs(a.piedi)<1e-6,'lean '+a.piedi.toFixed(2)+', stato '+a.st);
 const b=await k.eval(()=>{ND.vomit();ND.sim(1/60);const durante=ND.P.ch.nod;ND.startGame(null,'story');for(let i=0;i<60;i++)ND.sim(1/60);return{durante,dopo:ND.P.ch.nod||0}});
 k.check('testa china mentre vomita',b.durante>0,'nod '+b.durante);
 k.check('nuova partita: testa dritta (nod 0)',Math.abs(b.dopo)<1e-6,'nod '+b.dopo);
 // caduta dal motorino per uno schianto (ejectPlayer dentro vstep): nel fotogramma della caduta playerDrive
 // ricopiava sul giocatore posizione, direzione e piega della moto (P.ch.lean=v.lean) dopo exitVeh
 const c2=await k.eval(()=>{const c=ND.P.ch;const res=[];
  for(let t=0;t<12&&res.length<3;t++){if(ND.P.veh)ND.exitVeh(true);c.x=-2;c.z=-332;c.y=ND.groundY(-2,-332);ND.G.hp=100;
   const v=ND.addVeh(t%2?'scoot':'moto',c.x+2,c.z,t*.9,'free');if(!v)continue;ND.enterVeh(v);
   for(let i=0;i<600;i++){ND.IN.jy=1;ND.IN.jx=(t%3-1)*.5;ND.sim(1/60);if(!ND.P.veh){const fl=!!c.fl;for(let j=0;j<400&&(c.fl||ND.DEATH.on);j++)ND.sim(1/60);/*Ciro 19/12: la moto distrutta ora sbalza il pilota (volo di Nunzia, che piega il corpo apposta): si guarda la piega a fine caduta*/res.push({fl,lean:c.lean||0,st:c.state,suMoto:Math.hypot(c.x-v.x,c.z-v.z)<.01});break}}}
  ND.IN.jy=0;ND.IN.jx=0;return res});
 k.check('schianto in moto: almeno una caduta provata',c2.length>0,c2.length+' cadute');
 k.check('schianto in moto: appena caduto è dritto e non sta sopra la moto',c2.every(r=>Math.abs(r.lean)<1e-6&&!r.suMoto),JSON.stringify(c2));
 // K.O. nello schianto (veicolo distrutto con poca vita): respawn all'ospedale dentro vstep; playerDrive poi
 // riportava il giocatore sopra la moto rotta, lontano dall'ospedale
 const c3=await k.eval(()=>{const c=ND.P.ch;if(ND.P.veh)ND.exitVeh(true);c.x=-2;c.z=-332;c.y=ND.groundY(-2,-332);for(let i=0;i<120;i++)ND.sim(1/60);
  let r=null;for(let t=0;t<8&&!r;t++){if(ND.P.veh)ND.exitVeh(true);c.x=-2;c.z=-332;c.y=ND.groundY(-2,-332);const v=ND.addVeh('moto',c.x+2,c.z,t*.9,'free');if(!v)continue;ND.enterVeh(v);v.hp=1;ND.G.hp=5;ND.G.armor=0;
   for(let i=0;i<600;i++){ND.IN.jy=1;ND.sim(1/60);if(!ND.P.veh){for(let j=0;j<400&&(ND.DEATH.on||ND.P.ch.fl);j++)ND.sim(1/60);/*Ciro 19/12: si aspetta la fine della fase di morte (corpo a terra 2,6 s) prima di guardare il risveglio*/r={ko:ND.G.stats.ko,dH:Math.round(Math.hypot(c.x-ND.POI.hosp.x,c.z-ND.POI.hosp.z)),dV:Math.round(Math.hypot(c.x-v.x,c.z-v.z)),st:c.state,lean:c.lean||0};break}}}
  ND.IN.jy=0;return r});
 // (Pasquale, 03/12) koSpot: "Ti risvegli poco distante" (10-20 m dal K.O.) o, se non trova un posto libero, all'ospedale: dipende dal caso e dalla zona. Resta valido il punto del bug: niente moto rotta sotto i piedi, a piedi e dritto.
 k.check('K.O. in moto: ti risvegli all\'ospedale o poco distante, a piedi e dritto',c3&&c3.ko>=1&&(c3.dH<15||c3.dV<=25)&&c3.st!=='down'&&Math.abs(c3.lean)<1e-6,JSON.stringify(c3));
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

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
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

/* Ciro: motorini col pilota, fischi vari, K.O. (contanti 0, banca salva, risveglio 4-8 m, dal 19/12), Borrelli e reel. Uso: node tests/ciro-borrelli.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:0});
 await k.start('story');
 // 1) nessun due ruote del traffico in movimento senza pilota dopo 60 s (in 3 punti)
 for(const pt of['toledo','quartieri','garibaldi']){await k.go(pt);
  const r=await k.eval(()=>{let tot=0,bad=0,motos=0;for(let i=0;i<3600;i++){ND.sim(1/60);if(i%30===0)for(const v of ND.VEH)if(v.state==='traffic'&&v.V.two&&Math.hypot(v.vx,v.vz)>.3){motos++;if(!ND.CH.some(c=>c.on&&c.ride===v)){bad++;window.__dbg=[v.t,v.drv,v.state,ND.CH.filter(c=>c.ride===v).map(c=>[c.on,c.dead,c.state,c.role])]}}tot++}return{bad,motos,dbg:window.__dbg}});
  k.log(pt+': due ruote viste '+r.motos+', senza pilota '+r.bad+JSON.stringify(r.dbg));k.check(pt+': nessun due ruote senza pilota',r.bad===0,r.bad)}
 // 2) fischi: 7 varianti, mai uguale di fila
 const f=await k.eval(()=>{const a=[];for(let i=0;i<300;i++)a.push(ND.AU.fvPick());let rep=0;for(let i=1;i<a.length;i++)if(a[i]===a[i-1])rep++;return{n:new Set(a).size,rep}});
 k.check('fischi: almeno 5 varianti',f.n>=5,f.n);k.check('fischi: mai uguale di fila',f.rep===0,f.rep);
 // 3) K.O.
 const ko=await k.eval(()=>{ND.G.money=345;ND.G.bank=1000;const x=ND.P.x,z=ND.P.z;let bad=0,dmin=1e9,dmax=0;for(let i=0;i<40;i++){const s=ND.koSpot(x,z),d=Math.hypot(s.x-x,s.z-z);if(ND.solidAt(s.x,s.z)||ND.roadHit(s.x,s.z))bad++;dmin=Math.min(dmin,d);dmax=Math.max(dmax,d)}
  ND.wasted();for(let i=0;i<240&&ND.DEATH.on;i++)ND.sim(1/60);/*Ciro 19/12: la rinascita arriva dopo la fase di morte (2,6 s)*/return{bad,dmin,dmax,money:ND.G.money,bank:ND.G.bank,d:Math.hypot(ND.P.ch.x-x,ND.P.ch.z-z)}});
 k.log('KO: '+JSON.stringify(ko));k.check('K.O.: contanti 0, banca resta',ko.money===0&&ko.bank===1000);k.check('K.O.: punti validi',ko.bad===0,ko.bad);k.check('K.O.: distanza 4-20 m (4-8 m se c\'e\' un marciapiede libero: lo controlla tests/ciro-distruzione-ko.cjs; qui il punto di prova e\' in mezzo alla strada)',ko.dmin>=3.4&&ko.dmax<=20.1&&ko.d>=3.4&&ko.d<=20.1,ko.dmin+'/'+ko.dmax+'/'+ko.d);
 // 4) Borrelli
 await k.go('toledo');
 const b=await k.eval(async()=>{ND.G.state==='play';ND.BOR.cd=0;const ok=ND.borSpawn('marciapiede');const c=ND.BOR.c;let ev=0;for(let i=0;i<1800&&ND.BOR.st!=='film';i++)ND.sim(1/60);const film=ND.BOR.st==='film';
  const dlgT=document.getElementById('dlgT').textContent,cvs=document.querySelectorAll('#dlgB canvas').length,btn=[...document.querySelectorAll('#dlgB button')].map(x=>x.textContent);
  const rl=ND.G.bor.rl.length;ND.G.bor.rl.push({id:'bor-t',n:99,at:ND.G.gh,why:'urto',l:ND.BORF[0],z:'Toledo',sh:0});for(let i=0;i<90;i++)ND.sim(1/60);
  const item=ND.IGM.find(i=>i.id==='bor-t');let drawn=0;if(item){const cv=document.createElement('canvas');cv.width=cv.height=200;item.draw(cv.getContext('2d'),200);drawn=1}
  const sv=ND.serialize?1:0;return{ok,film,dlgT,cvs,btn,item:!!item,drawn,hasRisp:item&&typeof item.rispondi==='function',F0:ND.BORF[0],R0:ND.BORR[0],nf:ND.BORF.length,nr:ND.BORR.length,saved:JSON.stringify(ND.G.bor).length>20,name:ND.NOMI.borrelli}});
 k.log(JSON.stringify(b));
 k.check('Borrelli compare e filma',b.ok&&b.film);k.check('banner CIALTRONATO con canvas e Rispondi',b.dlgT==='CIALTRONATO!'&&b.cvs===1&&b.btn.includes('↩ Rispondi'));
 k.check('frasi: almeno 6 e obbligatoria',b.nf>=6&&b.F0==='Ma tuo padre e tua madre così ti hanno educato?');k.check('risposte: 5 e obbligatoria',b.nr>=5&&b.R0==='Sborrelli, m par o cazz');
 k.check('reel in Instagram con Rispondi e disegno',b.item&&b.drawn&&b.hasRisp);k.check('nome in NOMI',b.name==='Francesco Emilio Borrelli');
 const ok=await k.close();console.log(ok?'BORRELLI OK':'BORRELLI FALLITA');
})().catch(e=>{console.error('BORRELLI FALLITA:',e);process.exit(1)});

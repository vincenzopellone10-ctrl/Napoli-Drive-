/* Carburante, fasi C1 e C2 (Ciro, 06/12). Prova: consumo proporzionale a distanza e gas, niente consumo da fermo,
 * durata di un pieno (auto 25-45 min a guida tipica, scooter meno), a secco senza blocco (rallenta, frena, sterza, si scende),
 * singhiozzo in riserva, distribuzione dei livelli iniziali (FUEL.rnd, niente srnd), auto rubata che conserva il livello
 * (scendi, risali, cambi mezzo), garage, salvataggio e ricarica, vecchio salvataggio senza campo, contachilometri.
 * Uso: node tests/ciro-carburante.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:0});await k.start('story');await k.sim(1);
 const r=await k.eval(()=>{const o={},F=ND.FUEL,P=ND.P;
  // punto libero vicino a casa
  let X=null,Z=null;const c=P.ch;for(let q=0;q<80&&X==null;q+=3)for(let a=0;a<6.28&&X==null;a+=.5){const x=c.x+Math.sin(a)*q,z=c.z+Math.cos(a)*q;let ok=1;for(let b=0;b<6.28;b+=.8)if(ND.solidAt(x+Math.sin(b)*6,z+Math.cos(b)*6))ok=0;if(ok&&!ND.solidAt(x,z)){X=x;Z=z}}
  if(X==null)return{err:'nessun punto libero'};o.at=[Math.round(X),Math.round(Z)];
  // 1. consumo con la formula (fuelUse): stessa velocità e doppio tempo = doppio; velocità e gas diversi = come la formula
  const mk=t=>{const v=ND.addVeh(t,X,Z,0,'free');ND.fuelSet(v,1);return v};
  const burn=(v,sp,thr,n)=>{ND.fuelSet(v,1);const f0=v.fu;for(let i=0;i<n;i++){v.vx=0;v.vz=sp;v.h=0;ND.fuelUse(v,thr,1/60)}return f0-v.fu};
  const pa=mk('panda');const a1=burn(pa,10,.5,600),a2=burn(pa,10,.5,1200),b1=burn(pa,20,.5,600),c1=burn(pa,10,1,600),z0=burn(pa,0,0,3600),zr=burn(pa,0,1,600);
  o.lin=a2/a1;o.sp2=b1/a1;o.sp2exp=(20*(F.base+F.gas*.5)+.5*F.rev)/(10*(F.base+F.gas*.5)+.5*F.rev);o.gas=c1/a1;o.gasExp=(10*(F.base+F.gas)+F.rev)/(10*(F.base+F.gas*.5)+.5*F.rev);o.z0=z0;o.zr=zr;
  // durata di un pieno (minuti) a velocità e gas costanti
  const dur=(t,sp,thr)=>{const T=F.T[t];return T[1]*1000/(sp*(F.base+F.gas*thr)+thr*F.rev+F.idle)/60};
  o.min={panda:[dur('panda',12,.5),dur('panda',16,.8),dur('panda',22,1)],scoot:[dur('scoot',11,.5),dur('scoot',15,.8)],sedan:[dur('sedan',12,.5),dur('sedan',16,.8)]};
  // 2. guida vera con ND.sim: in movimento consuma, fermo no
  const v=mk('panda');ND.enterVeh(v);ND.IN.jx=0;ND.IN.jy=0;ND.IN.thr=1;let f0=v.fu,x0=v.x,z0p=v.z;for(let i=0;i<300;i++)ND.sim(1/60);
  o.drive={used:f0-v.fu,m:Math.hypot(v.x-x0,v.z-z0p),sp:Math.hypot(v.vx,v.vz)};
  ND.IN.thr=0;ND.IN.jy=-1;for(let i=0;i<240;i++)ND.sim(1/60);ND.IN.jy=0;v.vx=v.vz=0;for(let i=0;i<10;i++)ND.sim(1/60);f0=v.fu;for(let i=0;i<600;i++)ND.sim(1/60);o.idle=f0-v.fu;
  // 3. singhiozzo sotto il 3%
  ND.fuelSet(v,.02);let cut=0,on=0;for(let i=0;i<240;i++){ND.G.t+=1/60;ND.fuelThr(v,1)===0?cut++:on++}o.sput={cut,on};
  // 4. a secco: niente gas, rallenta per inerzia, sterza, frena, si scende
  ND.fuelSet(v,1e-6);v.vx=Math.sin(v.h)*15;v.vz=Math.cos(v.h)*15;const sp0=15;ND.IN.thr=1;ND.IN.jy=1;ND.sim(1/60);const nt=document.getElementById('notify').textContent;let mono=1,prev=Math.hypot(v.vx,v.vz);for(let i=0;i<90;i++){ND.sim(1/60);const s=Math.hypot(v.vx,v.vz);if(s>prev+.05)mono=0;prev=s}
  o.dry={sp:prev,mono,thrIn:ND.thrIn(v),notify:nt,nag:v.fuN>0};
  const h0=v.h;ND.IN.jy=0;ND.IN.thr=0;ND.IN.jx=1;for(let i=0;i<40;i++)ND.sim(1/60);ND.IN.jx=0;o.dry.steer=Math.abs(Math.atan2(Math.sin(v.h-h0),Math.cos(v.h-h0)));
  ND.IN.jy=-1;for(let i=0;i<240;i++)ND.sim(1/60);ND.IN.jy=0;o.dry.stop=Math.hypot(v.vx,v.vz);
  ND.IN.jy=-1;for(let i=0;i<120;i++)ND.sim(1/60);ND.IN.jy=0;o.dry.rev=Math.hypot(v.vx,v.vz);o.dry.fu=v.fu;
  ND.exitVeh();o.dry.out=!P.veh;
  // 5. distribuzione dei livelli iniziali (stesso codice di addVeh, oggetti finti)
  const N=4000,L=[];for(let i=0;i<N;i++){const q={t:'panda',state:i%2?'traffic':'parked'};ND.fuelInit(q);L.push(q.fu/q.fc)}
  o.dist={mid:L.filter(p=>p>=.3&&p<=.9).length/N,low:L.filter(p=>p>=.05&&p<=.12).length/N,empty:L.filter(p=>p<=0).length,min:Math.min(...L),max:Math.max(...L)};
  const bi={t:'bici',state:'traffic'};ND.fuelInit(bi);o.bici=[bi.fc,bi.fu];
  // tutti i veicoli del mondo hanno un livello valido
  let bad=0,nf=0;for(const w of ND.VEH){if(w.fc>0){nf++;if(!(w.fu>=0&&w.fu<=w.fc))bad++}}o.world={nf,bad};
  // 6. auto rubata: conserva il livello; scendi, risali, cambi mezzo
  for(let i=0;i<20;i++)ND.sim(1/60);
  let tv=ND.VEH.find(w=>w.state==='traffic'&&w.fc>0&&!w.V.two&&!w.dead);if(!tv){tv=ND.addVeh('sedan',X+8,Z,0,'traffic');tv.drv='ai'}
  const lv=tv.fu;ND.enterVeh(tv);o.steal={before:lv,after:tv.fu,same:P.veh===tv};ND.IN.thr=0;ND.IN.jy=0;tv.vx=tv.vz=0;ND.exitVeh(true);const lv2=tv.fu;ND.enterVeh(tv);o.steal.reenter=tv.fu===lv2;
  const ot=ND.addVeh('c500',tv.x+6,tv.z,0,'free');ND.fuelSet(ot,.33);ND.exitVeh(true);ND.enterVeh(ot);ND.exitVeh(true);ND.enterVeh(tv);o.steal.swap=tv.fu===lv2&&Math.abs(ot.fu/ot.fc-.33)<1e-9;
  // 7. salvataggio: vfu nel salvataggio esistente, ricarica, vecchio salvataggio senza campo, valore rotto, oltre la capienza
  ND.fuelSet(tv,.4137);const d=ND.serialize();o.save={vfu:d.vfu,fu:tv.fu,veh:d.veh};
  ND.startGame(JSON.parse(JSON.stringify(d)),'story');o.save.loaded=P.veh?P.veh.fu:null;o.save.lt=P.veh?P.veh.t:null;
  const d2=JSON.parse(JSON.stringify(d));delete d2.vfu;ND.startGame(d2,'story');o.save.old=P.veh?P.veh.fu/P.veh.fc:null;
  const d3=JSON.parse(JSON.stringify(d));d3.vfu='rotto';ND.startGame(d3,'story');o.save.bad=P.veh?P.veh.fu/P.veh.fc:null;
  const d4=JSON.parse(JSON.stringify(d));d4.vfu=9999;ND.startGame(d4,'story');o.save.big=P.veh?P.veh.fu/P.veh.fc:null;
  const d5=JSON.parse(JSON.stringify(d));d5.veh=null;delete d5.vfu;ND.startGame(d5,'story');o.save.foot=ND.serialize().vfu;
  // 8. garage: ricorda il serbatoio; auto nuova = piena
  const s={x:P.ch.x,z:P.ch.z,fx:1,fz:0},ref={t:'panda',c:0xffffff,fu:7};ND.carSpawnAt('panda',0xffffff,s,1,ref);const gv=P.lastVeh;o.gar={fu:gv.fu,ref:ref.fu};
  const ref2={t:'panda',c:0xffffff};ND.carSpawnAt('panda',0xffffff,s,1,ref2);o.gar.nuova=P.lastVeh.fu/P.lastVeh.fc;
  ND.enterVeh(gv);ND.IN.thr=1;for(let i=0;i<120;i++)ND.sim(1/60);ND.IN.thr=0;o.gar.sync=ref.fu===gv.fu&&gv.fu<7;
  // 9. contachilometri: la chiave di ridisegno contiene il carburante e il disegno non dà errori
  ND.fuelSet(gv,.5);ND.spdUpd(1/60);const k1=ND.SPD?ND.SPD.k:'';ND.fuelSet(gv,.03);ND.spdUpd(1/60);const k2=ND.SPD?ND.SPD.k:'';o.hud={k1,k2};
  ND.exitVeh(true);return o});
 if(r.err){k.check('punto di prova',0,r.err);await k.close();return}
 const f=x=>Math.round(x*1000)/1000;
 k.log('punto '+r.at+'; minuti per un pieno: panda tranquilla/svelta/tavoletta '+r.min.panda.map(x=>x.toFixed(1)).join(' / ')+', scooter '+r.min.scoot.map(x=>x.toFixed(1)).join(' / ')+', Giulia '+r.min.sedan.map(x=>x.toFixed(1)).join(' / '));
 k.check('stessa velocità, tempo doppio = consumo doppio',Math.abs(r.lin-2)<.01,f(r.lin));
 k.check('velocità doppia = consumo come la formula (distanza)',Math.abs(r.sp2/r.sp2exp-1)<.01,f(r.sp2)+' atteso '+f(r.sp2exp));
 k.check('gas pieno consuma più di gas a metà, come la formula',r.gas>1&&Math.abs(r.gas/r.gasExp-1)<.01,f(r.gas)+' atteso '+f(r.gasExp));
 k.check('fermo senza gas: consumo zero (60 s)',r.z0===0,r.z0);
 k.check('sgommata da fermo: consuma poco ma consuma (meno dello 0,5% del pieno in 10 s)',r.zr>0&&r.zr<35*.005,f(r.zr)+' L in 10 s');
 k.check('auto: pieno a guida tipica tra 25 e 45 min',r.min.panda[0]<=45&&r.min.panda[1]>=25&&r.min.sedan[0]<=45&&r.min.sedan[1]>=25,r.min.panda.map(f).join(' '));
 k.check('scooter: un po\' meno dell\'auto',r.min.scoot[0]<r.min.panda[0]&&r.min.scoot[1]<r.min.panda[1]&&r.min.scoot[1]>15,r.min.scoot.map(f).join(' '));
 k.check('guida vera (ND.sim): in 5 s consuma',r.drive.used>0&&r.drive.m>10,f(r.drive.used)+' L su '+Math.round(r.drive.m)+' m');
 k.check('guida vera: fermo 10 s nel veicolo non consuma',r.idle===0,r.idle);
 k.check('riserva sotto il 3%: il gas va a singhiozzo',r.sput.cut>10&&r.sput.on>10,r.sput.cut+' tagli / '+r.sput.on);
 k.check('a secco: col gas premuto rallenta per inerzia',r.dry.mono&&r.dry.sp<15&&r.dry.sp>5,f(r.dry.sp)+' m/s');
 k.check('a secco: motore spento (contagiri a zero)',r.dry.thrIn===0);
 k.check('a secco: messaggio chiaro quando finisce e promemoria col gas',/secco/i.test(r.dry.notify)&&r.dry.nag,r.dry.notify);
 k.check('a secco: lo sterzo funziona',r.dry.steer>.05,f(r.dry.steer));
 k.check('a secco: il freno ferma il veicolo',r.dry.stop<.6,f(r.dry.stop));
 k.check('a secco: niente retromarcia e livello mai negativo',r.dry.rev<.6&&r.dry.fu===0,f(r.dry.rev)+' '+r.dry.fu);
 k.check('a secco: si può scendere',r.dry.out);
 k.check('livelli: maggioranza tra 30 e 90%',r.dist.mid>=.6&&r.dist.mid<=.8,f(r.dist.mid));
 k.check('livelli: una piccola quota quasi a secco (5-12%)',r.dist.low>=.05&&r.dist.low<=.12,f(r.dist.low));
 k.check('livelli: nessuna vuota, tutti tra 5 e 100%',r.dist.empty===0&&r.dist.min>=.05&&r.dist.max<=1,f(r.dist.min)+'..'+f(r.dist.max));
 k.check('bici: niente serbatoio',r.bici[0]===0&&r.bici[1]===null);
 {const s=require('fs').readFileSync(require('path').join(__dirname,'..','src','napoli-drive.html'),'utf8'),m=s.match(/function fuelInit\([\s\S]*?\n(?=function )/),src=m?m[0]:'';k.check('livelli con FUEL.rnd, mai srnd né Math.random (sorgente)',/FUEL\.rnd/.test(src)&&!/srnd|Math\.random/.test(src))}
 k.check('veicoli del mondo: livelli validi',r.world.nf>0&&r.world.bad===0,r.world.nf+' veicoli, '+r.world.bad+' sbagliati');
 k.check('auto rubata: conserva il suo livello',r.steal.same&&r.steal.before===r.steal.after,f(r.steal.before));
 k.check('scendi e risali: stesso livello',r.steal.reenter);
 k.check('cambi mezzo e torni: ognuno il suo livello',r.steal.swap);
 k.check('salvataggio: vfu nel salvataggio esistente',r.save.vfu===Math.round(r.save.fu*100)/100&&r.save.veh!=null,r.save.vfu);
 k.check('ricarica: stesso veicolo, stesso livello',r.save.loaded===r.save.vfu&&r.save.lt===r.save.veh,r.save.loaded);
 k.check('vecchio salvataggio senza vfu: tre quarti',Math.abs(r.save.old-.75)<1e-9,r.save.old);
 k.check('vfu rotto: tre quarti, niente NaN',Math.abs(r.save.bad-.75)<1e-9,r.save.bad);
 k.check('vfu oltre la capienza: pieno, non di più',r.save.big===1,r.save.big);
 k.check('a piedi: vfu nullo',r.save.foot===null);
 k.check('garage: il serbatoio resta com\'era, nuova = piena',r.gar.fu===7&&r.gar.nuova===1,r.gar.fu+' / '+r.gar.nuova);
 k.check('garage: guidando il livello si aggiorna anche nella scheda del veicolo',r.gar.sync);
 k.check('contachilometri: la barra del carburante cambia col livello',r.hud.k1&&r.hud.k1!==r.hud.k2,r.hud.k1+' → '+r.hud.k2);
 const ok=await k.close();console.log(ok?'CARBURANTE OK':'CARBURANTE FALLITO');
})().catch(e=>{console.error('CARBURANTE FALLITO:',e);process.exit(1)});

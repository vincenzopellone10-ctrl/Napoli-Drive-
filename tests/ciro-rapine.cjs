/* Ciro: rapine ai passanti ben vestiti e ricettatore "sottobanco" (Zi' Nicola 'o Scarfalietto).
 * Uso: node tests/ciro-rapine.cjs [src|index|percorso]
 * Seme fisso 11. Gli esiti della rapina si forzano con Math.random solo dentro robStart (scelta dell'esito). */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]||'src',q:1,seed:11});
 await k.start('story');await k.go('chiaia');await k.sim(25);
 // 1) passanti ben vestiti: ce ne sono a Chiaia, e la frequenza segue il quartiere
 const r1=await k.eval(()=>{const CH=ND.CH,o={};o.vivi=CH.filter(c=>c.on&&c.rich>0).length;
  const c=CH.find(c=>c.role==='civ'&&!c.on);const rate=d=>{let n=0;for(let i=0;i<400;i++){c.req=null;c.und=0;c.name=null;ND.richAssign(c,d);if(c.rich)n++}return n/400};
  o.chiaia=rate('chiaia');o.aversa=rate('aversa');c.rich=0;c.name=null;o.ric=ND.POI.shops.filter(s=>s.k==='ricett').map(s=>s.zone);o.nome=ND.NOMI.ricettatore;return o});
 k.log('eleganti '+JSON.stringify(r1));
 k.check('a Chiaia ci sono passanti ben vestiti',r1.vivi>=1,r1.vivi);
 k.check('frequenza: Chiaia ~14%, Aversa ~1,5%',r1.chiaia>.08&&r1.chiaia<.22&&r1.aversa<.05,r1.chiaia+' / '+r1.aversa);
 k.check('un solo ricettatore, in un quartiere popolare',r1.ric.length===1&&/Quartieri|Sanit|Centro/i.test(r1.ric[0]),r1.ric.join());
 k.check('nome del ricettatore in NOMI',r1.nome==='Zi’ Nicola ’o Scarfalietto');
 // preparazione: un elegante vicino al giocatore, nessuna polizia
 const prep=`(()=>{const P=ND.P,G=ND.G,CH=ND.CH;ND.W.call=null;ND.ROB.next=0;ND.setStars(0);
  let c=CH.find(c=>c.on&&c.role==='civ'&&c.rich>0&&ND.robCan(c))||CH.find(c=>c.on&&c.role==='civ'&&!c.req&&!c.gang&&!c.fight&&c.state!=='down'&&c.state!=='incar');
  c.rich=2;c.rw=1;c.rc=1;c.rf=0;c.rl=null;c.robT=0;c.flee=0;c.panic=0;c.arg=0;c.fight=0;c.state='walk';c.watchOn=true;c.chainOn=true;c.name=c.name||'Dottore';
  c.x=P.ch.x+1.6;c.z=P.ch.z;c.y=P.ch.y;window.__v=c;return c.i})()`;
 const robWith=async(wp,r)=>k.eval(([wp,r,prep])=>{const G=ND.G;eval(prep);const c=window.__v;G.wp=ND.WPN.findIndex(w=>w.id===wp);if(wp!=='pugni'){G.own[wp]=1;G.ammo[wp]=30}
  ND.ctxUpdate();const lab=ND.CTX.lab;const m0=G.money,l0=G.loot.length,r0=Math.random;Math.random=()=>r;let ok;try{ok=ND.robStart(c)}finally{Math.random=r0}const out=ND.ROB.out;
  let maxBeg=0,down=0;for(let i=0;i<240&&ND.ROB.on;i++){ND.sim(1/60);if(c.beg)maxBeg=1;if(c.state==='down')down=1}
  return{lab,ok,out,dm:G.money-m0,dl:G.loot.length-l0,got:(ND.ROB.got||[]).map(x=>x.k),beg:maxBeg,down,flee:c.flee>0,fight:!!c.fight,watch:c.watchOn,again:ND.robCan(c),on:ND.ROB.on,p:ND.ROB.p}},[wp,r,prep]);
 // 2) con l'arma: minaccia, consegna tutto (orologio, oro, contanti), lui porge e poi scappa
 await k.eval(()=>{const G=ND.G,P=ND.P;G.wp=ND.WPN.findIndex(w=>w.id==='pistola')});
 const a=await robWith('pistola',.1);
 k.log('arma '+JSON.stringify(a));
 k.check('tasto Rapina con l’arma',/Rapina 🔫/.test(a.lab),a.lab);
 k.check('minaccia: consegna',a.ok&&a.out==='give'&&a.beg===1);
 k.check('bottino: orologio + oro nello zaino, contanti in tasca',a.dl>=2&&a.got.includes('rolex')&&a.got.includes('oro')&&a.dm>0,JSON.stringify(a.got)+' +€'+a.dm);
 k.check('la vittima scappa e non ha più l’orologio al polso',a.flee&&a.watch===false);
 k.check('non si rapina di nuovo la stessa persona',a.again===false);
 // 3) a mani nude: strappo (un pezzo, la vittima cade), fuga, rissa
 const s=await robWith('pugni',.1);k.log('strappo '+JSON.stringify(s));
 k.check('tasto Rapina a mani nude',/Rapina ✋/.test(s.lab),s.lab);
 k.check('strappo: un pezzo solo e la vittima cade',s.out==='snatch'&&s.dl===1&&s.got[0]==='rolex'&&s.down===1);
 const f=await robWith('pugni',.6);k.log('fuga '+JSON.stringify(f));
 k.check('a mani nude può scappare senza darti niente',f.out==='flee'&&f.dl===0&&f.dm===0&&f.flee);
 const g=await robWith('pugni',.9);k.log('rissa '+JSON.stringify(g));
 k.check('a mani nude può reagire (rissa)',g.out==='fight'&&g.fight&&g.dl===0);
 await k.eval(()=>{for(const c of ND.CH)if(c.fight){c.fight=0;c.on=0}});
 // 4) polizia: testimoni e volante vicina
 const po=await k.eval(()=>{const P=ND.P,W=ND.W,CH=ND.CH,o={},r0=Math.random;ND.setStars(0);W.call=null;ND.ROB.c=null;
  const civ=CH.filter(c=>c.on&&c.role==='civ'&&c.state!=='down'&&c.state!=='incar').slice(0,6);civ.forEach((c,i)=>{c.x=P.x+5+i;c.z=P.z+5});
  for(const c of CH)if(c.role==='cop'){c.on=0;c.state='off'}
  Math.random=()=>.01;try{ND.robHeat(1,0)}finally{Math.random=r0}o.call=!!W.call&&W.call.level===2;o.p=ND.ROB.p;W.call=null;
  for(const c of CH)if(c.on&&c.role==='civ'&&Math.hypot(c.x-P.x,c.z-P.z)<40){c.x+=300}
  Math.random=()=>.99;try{ND.robHeat(0,0)}finally{Math.random=r0}o.p0=ND.ROB.p;o.call0=!!W.call;
  const cop=CH.find(c=>c.role==='cop');cop.on=1;cop.state='walk';cop.x=P.x+4;cop.z=P.z;cop.y=P.ch.y;o.sees=ND.copSees(P.x,P.z,90);ND.robHeat(1,0);o.stars=W.stars;cop.on=0;cop.state='off';ND.setStars(0);W.call=null;return o});
 k.log('polizia '+JSON.stringify(po));
 k.check('con testimoni la chiamata alla polizia è probabile (2 stelle con l’arma)',po.call&&po.p>=.6,po.p);
 k.check('senza testimoni e a mani nude la probabilità è bassa',po.p0<=.2&&!po.call0,po.p0);
 k.check('con un agente che vede: ricercato subito',!po.sees||po.stars>=2,po.sees+' '+po.stars);
 // 5) ricettatore: 30-40%, falsi riconosciuti, quota fissa, roba dei negozi, "troppo caldo"
 const rc=await k.eval(()=>{const G=ND.G,o={};G.loot=[{k:'rolex',n:'Rolex d’oro',v:10000,f:0},{k:'rolex',n:'Rolex d’oro',v:7000,f:1},{k:'cell',n:'Cellulare ultimo modello',v:800,f:0}];G.ric=ND.ricNorm(null);G.money=0;
  const s=ND.POI.shops.find(q=>q.k==='ricett');ND.shopOpen(s);o.pan=document.getElementById('pan').classList.contains('on')||getComputedStyle(document.getElementById('pan')).display!=='none';o.paused=G.paused;
  o.q=G.loot[0].q;o.txt=document.getElementById('panL').textContent;ND.panelClose();o.un=G.paused;ND.shopOpen(s);o.q2=G.loot[0].q;
  const m0=G.money;ND.ricSell(0);o.e1=G.money-m0;const m1=G.money;ND.ricSell(0);o.e2=G.money-m1;ND.panelClose();
  // roba dei negozi: Rolex d'oro comprato e indossato
  const ri=ND.CLOTH.findIndex(c=>c.n==='Rolex d’oro');G.ward=[ri];G.outfit={watch:ND.CLOTH[ri].c};const m2=G.money;ND.ricSellWard(ri);o.e3=G.money-m2;o.ward=G.ward.length;o.watch=G.outfit.watch;
  // troppo caldo: 4 pezzi caldi di fila
  G.ric=ND.ricNorm(null);G.loot=[1,2,3,4,5].map(i=>({k:'oro',n:'Catenina d’oro',v:1000,f:0}));let n=0;for(let i=0;i<5;i++)if(ND.ricSell(0))n++;o.sold=n;o.hot=ND.ricHotNow();o.left=G.loot.length;
  G.gh=Math.ceil(G.gh/24)*24+10;o.hotDopo=ND.ricHotNow();return o});
 k.log('ricettatore '+JSON.stringify(rc));
 k.check('il negozio del ricettatore si apre e mette in pausa; chiudendo la pausa si toglie',rc.paused&&rc.un===0);
 k.check('quota tra 30% e 40%, fissa alla seconda visita',rc.q>=30&&rc.q<=40&&rc.q2===rc.q,rc.q+'/'+rc.q2);
 k.check('Rolex vero pagato al 30-40%',rc.e1>=3000&&rc.e1<=4000,rc.e1);
 k.check('Rolex falso riconosciuto e pagato pochissimo',rc.e2>=15&&rc.e2<=40&&/tarocco/.test(rc.txt),rc.e2);
 k.check('Rolex comprato in negozio: 30-40% di 5200 e si toglie dal polso',rc.e3>=1560&&rc.e3<=2080&&rc.ward===0&&!rc.watch,rc.e3);
 k.check('troppo caldo dopo 4 pezzi, riapre il giorno dopo',rc.sold===4&&rc.hot&&rc.left===1&&!rc.hotDopo,JSON.stringify(rc)); // 6) salvataggio: refurtiva e stato del ricettatore si salvano; i salvataggi vecchi partono vuoti
 const sv=await k.eval(()=>{const G=ND.G,o={};G.loot=[{k:'rolex',n:'Rolex d’oro',v:8800,f:1,q:null,fp:22,id:1}];G.ric=ND.ricNorm({n:2,t0:5,blk:0,wq:{41:35}});
  const d=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d,'story');o.loot=JSON.stringify(G.loot);o.ric=JSON.stringify(G.ric);
  delete d.loot;delete d.ric;ND.startGame(d,'story');o.old=G.loot.length===0&&G.ric.n===0&&G.ric.blk===0;
  d.loot=[{n:5},null,{k:'x',n:'Rotto',v:'abc'}];d.ric='rotto';ND.startGame(d,'story');o.bad=G.loot.length===0&&typeof G.ric.wq==='object';
  ND.startGame(null,'story');o.nuovo=Array.isArray(G.loot)&&G.loot.length===0;return o});
 k.log('salvataggio '+JSON.stringify(sv));
 k.check('la refurtiva si salva e si ricarica uguale',sv.loot.includes('"v":8800')&&sv.loot.includes('"fp":22')&&sv.ric.includes('"41":35'),sv.loot+' '+sv.ric);
 k.check('salvataggio vecchio (senza refurtiva) compatibile',sv.old);
 k.check('dati rotti scartati senza errori',sv.bad);
 k.check('partita nuova senza refurtiva',sv.nuovo);
 // 7) arresto: la refurtiva si perde
 const ar=await k.eval(()=>{const G=ND.G;G.loot=[{k:'oro',n:'Catenina d’oro',v:900,f:0}];ND.busted();return G.loot.length});
 k.check('arrestato: refurtiva sequestrata',ar===0);
 await k.close();
})();

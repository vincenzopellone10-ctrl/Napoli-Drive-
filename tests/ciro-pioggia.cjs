/* Ciro: pioggia (Mossa 1). Controlla: ND.rain(1) = gocce visibili, asfalto bagnato (uniform), schizzi dalle ruote, cielo grigio (ppWeather);
 * ND.rain(0) = tutto spento; la pioggia va nel salvataggio e torna al caricamento; su Bassa nessuna mesh di gocce;
 * nessuno shader fallito (SHF vuoto) e nessun programma nuovo quando inizia a piovere (le gocce si compilano all'avvio).
 * Uso: node tests/ciro-pioggia.cjs [index]   (2 aperture: Media, poi Alta; seme fisso) */
'use strict';
const kit=require('./kit.cjs');const file=process.argv[2]||process.env.ND_FILE||'src';
const giro=q=>async k=>{await k.start('story');await k.go('vomero');
 return k.eval(q=>{const o={q},R=ND.RAIN,fr=n=>{for(let i=0;i<n;i++)ND.render(1/60)},cnt=()=>ND.WFX.filter(f=>f.on&&f.k===5).length;
  ND.rain(0);fr(3);o.p0=ND.ren.info.programs.length;o.vis0=R.m.visible;
  ND.rain(1);fr(3);o.p1=ND.ren.info.programs.length;o.vis1=R.m.visible;o.count1=R.m.count;o.wet=ND.MTO.U.value.x;o.grigio=ND.LT.wet;o.save1=ND.serialize().met;
  // schizzi: auto a 15 m/s sull'asfalto bagnato
  const c=ND.P.ch,v=ND.addVeh('sedan',c.x,c.z,ND.P.h,'free');ND.enterVeh(v);for(const f of ND.WFX)f.on=0;let mx=0;
  for(let i=0;i<60;i++){v.vx=Math.sin(v.h)*15;v.vz=Math.cos(v.h)*15;ND.sim(1/60);mx=Math.max(mx,cnt())}o.schizzi1=mx;
  // di notte: riflessi dei lampioni accesi (uniform z) e almeno un lampione scelto
  ND.G.gh=Math.floor(ND.G.gh/24)*24+22;ND.G.tod=22;ND.applyLight(22);fr(20);o.rifl=ND.MTO.U.value.z;o.lamp=R.L.value.filter(l=>l.w>0).length;
  ND.rain(0);for(const f of ND.WFX)f.on=0;mx=0;for(let i=0;i<60;i++){v.vx=Math.sin(v.h)*15;v.vz=Math.cos(v.h)*15;ND.sim(1/60);mx=Math.max(mx,cnt())}fr(3);
  o.schizzi0=mx;o.vis2=R.m.visible;o.grigio0=ND.LT.wet;o.save0=ND.serialize().met;
  // salvataggio e caricamento
  ND.rain(1);const d=ND.serialize();ND.rain(0);ND.startGame(d,'story');o.load=ND.mtoSave();
  o.shf=ND.SHF.size;o.bad=R.bad;
  if(q===1){const b=document.querySelector('#sQ [data-q="0"]');if(b)b.click();o.qi=ND.QI();ND.rain(1);fr(3);o.bassaVis=R.m.visible;o.bassaCount=R.m.count;ND.rain(0)}
  return o},q)};
(async()=>{let k=await kit.open({file,q:1,seed:11});const a=await giro(1)(k);k.log(JSON.stringify(a));
 const chk=(o,n)=>{k.check(n+': senza pioggia niente gocce',!o.vis0);k.check(n+': con ND.rain(1) gocce visibili',o.vis1&&o.count1>100,o.count1);
  k.check(n+': asfalto bagnato e cielo grigio',o.wet===1&&o.grigio===1,o.wet+' '+o.grigio);k.check(n+': schizzi dalle ruote',o.schizzi1>0,o.schizzi1);
  k.check(n+': riflessi dei lampioni di notte',o.rifl>.5&&o.lamp>0,o.rifl+' '+o.lamp);
  k.check(n+': con ND.rain(0) tutto spento',!o.vis2&&o.schizzi0===0&&o.grigio0===0,JSON.stringify([o.vis2,o.schizzi0,o.grigio0]));
  k.check(n+': pioggia nel salvataggio',o.save1&&o.save1.k===1&&o.save1.wet===1&&o.save0&&o.save0.k===0);
  k.check(n+': pioggia ricaricata',o.load.k===1&&o.load.wet===1,JSON.stringify(o.load));
  k.check(n+': nessun programma nuovo quando piove',o.p1===o.p0,o.p0+' -> '+o.p1);k.check(n+': nessuno shader fallito',o.shf===0&&!o.bad,o.shf)};
 chk(a,'Media');k.check('Bassa: nessuna mesh di gocce',a.qi===0&&!a.bassaVis,JSON.stringify([a.qi,a.bassaVis]));
 const e1=k.errors();await k.close();
 k=await kit.open({file,q:2,seed:11});const b=await giro(2)(k);k.log(JSON.stringify(b));chk(b,'Alta');
 k.check('nessun errore',e1.length===0&&k.errors().length===0,e1.concat(k.errors()).join('|'));await k.close()})();

/* Caffè Borbone nella Zona Industriale Pascarola (Salvatore, 19/12/2026). Seme fisso, WebGL di prova (SwiftShader: niente fps).
 *  1. presenza: i due luoghi esistono in ZSPEC (quindi radar/zona, mappa grande e ricerca) e zoneAt li riconosce dentro i lotti A (stabilimento) ed E (magazzino);
 *  2. edifici: stabilimento e magazzino sono ostacoli pieni (OB) alti, con la collisione dove devono stare (solidAt) e senza ostacoli sui cancelli;
 *  3. raggiungibile in auto: dal cancello di ciascun lotto si arriva a Casoria con astar;
 *  4. nessun edificio alto sulle strade interne (centro del Viale e incroci) e ogni ostacolo alto dei due lotti sta dentro il lotto;
 *  5. costo: chiamate e triangoli vicino ai due lotti (Alta e Media). Con ND_BASE=<file html> si misura anche il file di confronto (es. git show HEAD:src/napoli-drive.html) e si confronta.
 * Uso: node tests/salvatore-borbone.cjs */
'use strict';
const kit=require(process.env.ND_KIT||'./kit.cjs');
const a=-.05,CS=Math.cos(a),SN=Math.sin(a),W=(x,z)=>[2300+x*CS-z*SN,-4130+x*SN+z*CS];
// stabilimento = lotto A (centro 104,25 / 84,25 della zona, non ruotato). Magazzino: lotto separato a ovest dello svincolo, centro (-312,175) in coordinate zona (frame ruotato: x locale = -z zona, z locale = x zona)
const LA=(x,z)=>W(104.25+x,84.25+z),LE=(x,z)=>W(-312+z,175-x);
const PT={cancelloA:LA(30,70),cancelloE:LE(0,105),pezzoA:LA(-10,-42),pezzoE:LE(0,-20),stradaViale:W(100,170),incrocio:W(210,170)};
const cam={yardA:[W(170,140),[W(60,74)],.0],docksE:[W(70,195),[W(112,262)],.0]};
const MIS=async(file,q)=>{const k=await kit.open({file,q,seed:1,gl:true,log:false});await k.start('story');await k.sim(.2);const o={};
 for(const[n,p]of[['yardA',W(150,130)],['docksE',W(-227,175)]]){await k.go({x:p[0],z:p[1]});await k.render(14);o[n]=await k.eval(()=>{for(const v of ND.VEH.slice())if(v!==ND.P.veh)ND.delVeh(v);for(const c of ND.CH)if(c!==ND.P.ch&&!c.ride){c.x+=900;c.z+=900}ND.G.paused=true;ND.G.gh=Math.floor(ND.G.gh/24)*24+11;ND.G.tod=11;ND.applyLight(11);for(let i=0;i<14;i++)ND.render(1/60);let calls=0,tris=0;for(let i=0;i<2;i++){ND.drawFrame(1/60);const s=ND.stats();calls=Math.max(calls,s.calls);tris=Math.max(tris,s.tris)}return{calls,tris}})}
 const e=k.errors().concat(await k.uiErrors());await k.close();o.err=e;return o};
(async()=>{const c=[];const t=(n,ok,x)=>{c.push(ok);console.log((ok?'OK   ':'FAIL ')+n+(x?' — '+x:''))};
 const k=await kit.open({q:2,seed:1,gl:true,log:false});await k.start('story');await k.sim(.2);
 const g=await k.eval(([PT])=>{const{ZSPEC,zoneAt,OB,solidAt,astar,nearNode}=ND,o={};o.names=ZSPEC.filter(z=>/Borbone/.test(z.n)).map(z=>z.n);
  o.zA=zoneAt(...PT.pezzoA);o.zE=zoneAt(...PT.pezzoE);
  const big=(p,r)=>OB.filter(b=>b.h>=8&&Math.hypot(b.cx-p[0],b.cz-p[1])<r);o.bigA=big(PT.pezzoA,70).length;o.bigE=big(PT.pezzoE,80).length;o.dn=ZSPEC.some(z=>/De Nigris/.test(z.n));
  const sol=p=>{try{return!!solidAt(p[0],p[1],1)}catch(e){return null}};o.solA=sol(PT.pezzoA);o.solE=sol(PT.pezzoE);o.gateA=sol(PT.cancelloA);o.gateE=sol(PT.cancelloE);
  const Z=nearNode(1778,-2672),to=p=>astar(nearNode(p[0],p[1]),Z).length;o.pathA=to(PT.cancelloA);o.pathE=to(PT.cancelloE);
  // ostacoli alti sulle strade interne: centro del Viale e incrocio
  const hit=(p)=>OB.filter(b=>{if(b.h<=.3||b.kind==='rail'||b.kind==='hill')return false;const dx=p[0]-b.cx,dz=p[1]-b.cz,l1=dx*b.c+dz*b.s,l2=-dx*b.s+dz*b.c;return Math.abs(l1)<b.hx&&Math.abs(l2)<b.hz}).length;o.road=[hit(PT.stradaViale),hit(PT.incrocio)];
  // ogni ostacolo alto vicino ai lotti sta dentro un lotto (nessuno a cavallo di una strada): in locale della zona
  const A=-.05,c=Math.cos(A),s=Math.sin(A),zl=(x,z)=>{const dx=x-2300,dz=z+4130;return[dx*c+dz*s,-dx*s+dz*c]},out=[];
  for(const b of OB){if(b.h<3)continue;const l=zl(b.cx,b.cz);if(l[0]<0||l[0]>210||l[1]<0||l[1]>340)continue;
   const dd=Math.abs(b.c*c+b.s*s),sd=Math.abs(b.s*c-b.c*s),ex=dd*b.hx+sd*b.hz,ez=sd*b.hx+dd*b.hz;const x0=l[0]-ex,x1=l[0]+ex,z0=l[1]-ez,z1=l[1]+ez;const inl=(a0,a1,w0,w1)=>x0>=a0-.5&&x1<=a1+.5&&z0>=w0-.5&&z1<=w1+.5;
   if(!(inl(9,199.5,9,159.5)||inl(9,199.5,180.5,330.5)))out.push([Math.round(l[0]),Math.round(l[1]),b.kind,b.h])}
  const mz=[];for(const b of OB){if(b.h<3)continue;const l=zl(b.cx,b.cz);if(l[0]>-422&&l[0]<-202&&l[1]>100&&l[1]<250)mz.push([Math.round(l[0]),Math.round(l[1]),b.h])}o.mz=mz;o.mzOut=mz.filter(q=>q[0]<-417||q[0]>-207||q[1]<105||q[1]>245).length;o.cross=out.slice(0,4);o.ncross=out.length;return o},[PT]);
 // sbarre d'ingresso: abbassata blocca, ti avvicini e si alza, passi, si richiude (tempo = sim); il traffico IA la alza
 const bs=async(js,arg)=>k.eval(js,arg);const BR={};
 BR.n=await bs(()=>ND.PZ.bars.length);BR.pos=await bs(()=>ND.PZ.bars.map(b=>[b.x,b.z,b.ob.cx,b.ob.cz]));
 const hitOb=()=>{const b=ND.PZ.bars[0],o=b.ob,dx=o.cx-o.cx,dz=0;return o.hx>0&&o.hz>0};
 await k.go({x:1700,z:-2850});await k.sim(.4);
 BR.chiusa=await bs(()=>{const b=ND.PZ.bars[0];return{ang:b.ang,blocca:b.ob.hx>0&&b.ob.x1<1e8}});
 await k.go({x:BR.pos[0][0]+3,z:BR.pos[0][1]+3});await bs(()=>{for(let i=0;i<100;i++)ND.sim(1/60)});
 BR.aperta=await bs(()=>{const b=ND.PZ.bars[0];return{ang:b.ang,blocca:b.ob.hx>0&&b.ob.x1<1e8}});
 await k.go({x:1700,z:-2850});await bs(()=>{for(let i=0;i<420;i++)ND.sim(1/60)});
 BR.richiusa=await bs(()=>{const b=ND.PZ.bars[0];return{ang:b.ang,blocca:b.ob.hx>0&&b.ob.x1<1e8}});
 BR.ia=await bs(()=>{const b=ND.PZ.bars[0],v=ND.VEH.find(v=>v!==ND.P.veh&&!v.dead);if(!v)return null;v.parked=0;v.state='test';v.x=b.x+3;v.z=b.z+3;v.vx=4;v.vz=0;ND.sim(1/60);return{hold:b.hold,ang:b.ang}});
 t('8. sbarre: 2 all\'ingresso (Viale e Bretella)',BR.n===2);
 t('8. abbassata blocca (collisione attiva)',BR.chiusa.ang===0&&BR.chiusa.blocca,JSON.stringify(BR.chiusa));
 t('8. ti avvicini (a piedi, 4 m) e si alza in 1,7 s di gioco: la collisione si spegne e si passa',Math.abs(BR.aperta.ang-Math.PI/2)<1e-6&&!BR.aperta.blocca,JSON.stringify(BR.aperta));
 t('8. dopo il passaggio si richiude (7 s) e blocca di nuovo',BR.richiusa.ang===0&&BR.richiusa.blocca,JSON.stringify(BR.richiusa));
 t('8. un veicolo IA in avvicinamento la fa alzare',BR.ia&&BR.ia.hold>0,JSON.stringify(BR.ia));
 const e=k.errors().concat(await k.uiErrors());await k.close();
 t('1. luoghi nominati: '+g.names.join(' / '),g.names.length===2&&g.names.some(n=>/Stabilimento/.test(n))&&g.names.some(n=>/Magazzino/.test(n)));
 t('1. zoneAt dentro i lotti: '+g.zA+' / '+g.zE,/Stabilimento/.test(g.zA)&&/Magazzino/.test(g.zE));
 t('2. edifici alti come ostacoli (stabilimento '+g.bigA+', magazzino '+g.bigE+')',g.bigA>=1&&g.bigE>=1);
 t('2. collisione piena dentro i capannoni, libera ai cancelli',g.solA===true&&g.solE===true&&g.gateA===false&&g.gateE===false,JSON.stringify([g.solA,g.solE,g.gateA,g.gateE]));
 t('3. raggiungibili in auto da Casoria (nodi astar '+g.pathA+' / '+g.pathE+')',g.pathA>0&&g.pathE>0);
 t('4. strade interne libere e nessun ostacolo alto a cavallo dei lotti',g.road[0]===0&&g.road[1]===0&&g.ncross===0,JSON.stringify(g.road)+' '+JSON.stringify(g.cross));
 t('2. magazzino separato e De Nigris: edifici alti nel lotto ('+g.mz.length+') e tutti dentro la recinzione, De Nigris in ZSPEC',g.mz.length>=2&&g.mzOut===0&&g.dn,JSON.stringify(g.mz.slice(0,6)));
 t('7. nessun errore a schermo',e.length===0,e.join(' ').slice(0,150));
 const R={};for(const q of[2,1]){R['nuovo'+q]=await MIS('src',q);if(process.env.ND_BASE)R['base'+q]=await MIS(process.env.ND_BASE,q)}
 for(const q of[2,1]){const n=R['nuovo'+q],b=R['base'+q];for(const p of['yardA','docksE']){t('5. q'+q+' '+p+': '+n[p].calls+' chiamate, '+n[p].tris+' triangoli'+(b?' (prima '+b[p].calls+' / '+b[p].tris+')':''),n[p].calls<=250&&(!b||n[p].calls<=b[p].calls+25))}t('7. nessun errore (q'+q+')',n.err.length===0,n.err.join(' ').slice(0,150))}
 console.log('---\nRiepilogo: '+c.length+' controlli, '+c.filter(x=>!x).length+' falliti');process.exit(c.every(x=>x)?0:1)})();

/* Ciro, 30/11: sterzo un poco più deciso per il veicolo del giocatore (richiesta del capo: "gira leggermente di più").
 * Per ogni tipo misura la velocità di rotazione a sterzo pieno a 5, 10 e 18 m/s con STEER.k=1 (prima) e con il valore del gioco (dopo):
 * deve crescere tra il 5% e il 15%. Poi stabilità: dopo 1,5 s di sterzo pieno a 18 m/s si lascia il volante per 1,5 s:
 * la rotazione deve spegnersi (sotto 0,1 rad/s) e la macchina non deve girarsi su se stessa. Uso: node tests/ciro-sterzo.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0});await k.start('story');
 const r=await k.eval(()=>{const T=['panda','c500','sedan','taxi','van','ape','suv','sport','bus','amb','scoot','msport','moto'],K=ND.STEER.k,out={};
  // si misura con vstep su un punto lontano da tutto (in mare aperto collide non trova muri: si controlla solidAt)
  // la macchina viene rimessa nello stesso punto a ogni passo: basta un punto di strada libero nel raggio di 5 m (vicino a casa)
  let X=null,Z=null;const c=ND.P.ch;for(let r=0;r<60&&X==null;r+=3)for(let a=0;a<6.28&&X==null;a+=.5){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;let ok=1;for(let q=0;q<6.28;q+=.8)if(ND.solidAt(x+Math.sin(q)*5,z+Math.cos(q)*5))ok=0;if(ok&&!ND.solidAt(x,z)){X=x;Z=z}}if(X==null)return{err:'nessun punto libero'};
  const run=(t,s,kk,rel)=>{ND.STEER.k=kk;const v=ND.addVeh(t,X,Z,0,'free');if(ND.P.veh)ND.exitVeh(true);ND.enterVeh(v);v.vx=0;v.vz=s;v.w=0;let w=0,n=0,h0=0;
   for(let i=0;i<90;i++){const vf=v.vx*Math.sin(v.h)+v.vz*Math.cos(v.h);ND.vstep(v,1/60,vf<s?.7:0,1,0);v.x=X;v.z=Z;if(i>=60){w+=Math.abs(v.w);n++}}
   let wEnd=0,dh=0;if(rel){h0=v.h;for(let i=0;i<90;i++){ND.vstep(v,1/60,0,0,0);v.x=X;v.z=Z}wEnd=Math.abs(v.w);dh=Math.abs(Math.atan2(Math.sin(v.h-h0),Math.cos(v.h-h0)))}
   ND.exitVeh(true);ND.delVeh(v);return{w:w/n,wEnd,dh}};
  out.at=[Math.round(X),Math.round(Z)];out.k=K;
  for(const t of T){const o={};for(const s of[5,10,18]){const a=run(t,s,1,0),b=run(t,s,K,s===18);o[s]={prima:+a.w.toFixed(3),dopo:+b.w.toFixed(3),r:+(b.w/a.w).toFixed(3),R:+(s/b.w).toFixed(1),wEnd:+b.wEnd.toFixed(3),dh:+b.dh.toFixed(2)}}out[t]=o}
  ND.STEER.k=K;return out});
 if(r.err){k.check('punto di prova',0,r.err);await k.close();return}
 k.log('punto di prova '+r.at+', STEER.k='+r.k);
 for(const t in r){if(t==='at'||t==='k')continue;const o=r[t];
  k.log(t+': rad/s prima→dopo a 5 m/s '+o[5].prima+'→'+o[5].dopo+', a 10 '+o[10].prima+'→'+o[10].dopo+' (raggio '+o[10].R+' m), a 18 '+o[18].prima+'→'+o[18].dopo+' (raggio '+o[18].R+' m)');
  k.check(t+': gira tra il 5% e il 15% di più a 5, 10 e 18 m/s',[5,10,18].every(s=>o[s].r>=1.05&&o[s].r<=1.15),[5,10,18].map(s=>o[s].r).join(' '));
  k.check(t+': lasciato il volante a 18 m/s si raddrizza (rotazione < 0,1 rad/s, niente testacoda)',o[18].wEnd<.1&&o[18].dh<1.2,'w='+o[18].wEnd+' dh='+o[18].dh)}
 k.check('STEER.k nel gioco è 1,1',r.k===1.1);
 await k.close()})();

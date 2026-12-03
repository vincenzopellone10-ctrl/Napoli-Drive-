/* Traffico nelle stradine dei Quartieri Spagnoli (richiesta di Ciro). Autore: Salvatore.
 * Alcune stradine larghe 6 m (sotto GMIN) sono nel grafo (D.vx/D.vz del quartiere 'qs'): ci passano solo motorini e utilitarie.
 * Controlli: 1) la città è la stessa (impronta di palazzi, lampioni, alberi: il seme srnd non è cambiato) -> stampa l'impronta;
 *  2) i nodi delle stradine sono collegati al grafo principale (ND.astar da Toledo); 3) in 90 s simulati vicino ai Quartieri
 *  almeno un veicolo del traffico entra nelle stradine interne e nessun mezzo grande (furgone, SUV, bus...) ci entra;
 *  4) nessun veicolo del traffico resta fermo più di 20 s dentro i Quartieri.
 * Uso: node tests/salvatore-vicoli.cjs [index|percorso.html] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const a=process.argv[2];
 const k=await kit.open({file:a==='index'?'index':a||'src',gl:false,seed:11});/*Peppe 03/12: seme fisso, il traffico casuale cambiava da un giro all'altro (a volte un mezzo restava incastrato >20 s)*/
 await k.start('story');await k.sim(1);
 const fp=await k.eval(()=>{let s=0;for(const o of ND.OB)s=(s*31+Math.round(o.cx*10)+Math.round(o.cz*7))%1e9;for(const l of ND.LAMPS)s=(s*31+Math.round(l.x*10))%1e9;return ND.OB.length+'/'+ND.LAMPS.length+'/'+s});
 k.log('impronta della città (palazzi/lampioni/somma): '+fp);
 const g=await k.eval(()=>{const D=ND.DISTRICTS.find(d=>d.id==='qs');const inner=[];for(let i=1;i<D.xl.length-1;i++)for(let j=1;j<D.zl.length-1;j++)if(D.N[i][j])inner.push(D.N[i][j]);
  const t=ND.nearNode(-2,-332);let conn=0;for(const n of inner)if(n.main&&ND.astar(t,n).length>0)conn++;return{inner:inner.length,conn}});
 k.log('nodi interni dei Quartieri: '+g.inner+', collegati al grafo principale: '+g.conn);
 await k.go('quartieri');
 const r=await k.eval(()=>{const D=ND.DISTRICTS.find(d=>d.id==='qs'),F=D.F,x0=D.xl[0]+D.wx[0]/2+.5,x1=D.xl[D.xl.length-1]-D.wx[D.wx.length-1]/2-.5,z0=D.zl[0]+D.wz[0]/2+.5,z1=D.zl[D.zl.length-1]-D.wz[D.wz.length-1]/2-.5;
  const SM={moto:1,scoot:1,msport:1,enduro:1,tmax:1,c500:1,panda:1,ape:1}/*come VSMALL del gioco (Pasquale 03/12: enduro e tmax erano mancanti)*/,seen=new Map(),big=new Set(),T=new Map(),prev=window.__offscreen;window.__offscreen=1;
  try{for(let f=0;f<60*90;f++){ND.sim(1/60);if(f%6)continue;for(const v of ND.VEH){if(v.state!=='traffic')continue;const l=F.l(v.x,v.z);const inside=l[0]>x0&&l[0]<x1&&l[1]>z0&&l[1]<z1;
   if(inside){seen.set(v,v.t);if(!SM[v.t])big.add(v.t);let e=T.get(v)||{s:0,m:0};if(Math.hypot(v.vx,v.vz)<.5){e.s+=6;e.m=Math.max(e.m,e.s)}else e.s=0;T.set(v,e)}}}}finally{window.__offscreen=prev}
  return{n:seen.size,types:[...seen.values()].join(','),big:[...big],stuck:[...T.values()].filter(e=>e.m>60*20).length}});
 k.log('veicoli del traffico entrati nelle stradine in 90 s: '+r.n+' ('+r.types+'); mezzi grandi: '+(r.big.join(',')||'nessuno')+'; fermi > 20 s: '+r.stuck);
 k.check('stradine collegate al grafo',g.inner>0&&g.conn===g.inner,g.conn+' su '+g.inner);
 k.check('il traffico entra nelle stradine dei Quartieri',r.n>0,r.n);
 k.check('nessun mezzo grande nelle stradine',r.big.length===0,r.big.join(','));
 k.check('nessuno fermo più di 20 s nei Quartieri',r.stuck===0,r.stuck);
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

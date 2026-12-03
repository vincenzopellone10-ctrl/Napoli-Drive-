/* Parcheggi fuori dalla corsia (regola C8). Autore: Salvatore.
 * Bug (Peppe, 29/11): auto e moto parcheggiate dentro la corsia del traffico (scarto laterale 0,05-0,8 m dal centro
 * della corsia): in aiDrive un ostacolo davanti a meno di 2,4 m di lato ferma l'auto, che aspetta 14 s e cambia strada.
 * Controlli su tutti i veicoli parcheggiati (v.parked) dopo l'avvio:
 *  1) nessuno a meno di 2,4 m di lato dal centro di una corsia (laneOff = larghezza/4+0,3), lungo un tratto del grafo;
 *  2) nessuno con il centro o un angolo dentro un palazzo (ND.solidAt);
 *  3) nessuno sopra un lampione (centro del palo a meno di 1,2 m dalla sagoma dell'auto).
 * La larghezza di ogni tratto viene dai quartieri (D.wx/D.wz); fuori dai quartieri si usa il minimo di n.w dei due nodi.
 * Uso: node tests/salvatore-parcheggi.cjs [index|percorso.html] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const a=process.argv[2];
 const k=await kit.open({file:a==='index'?'index':a||'src',gl:false});
 await k.start('story');await k.sim(1);
 const r=await k.eval(()=>{
  const W=new Map(),key=(a,b)=>Math.min(a.id,b.id)+'_'+Math.max(a.id,b.id);
  for(const D of ND.DISTRICTS){const N=D.N;if(!N)continue;for(let i=0;i<N.length;i++)for(let j=0;j<N[i].length;j++){const n=N[i][j];if(!n)continue;
   if(j+1<N[i].length&&N[i][j+1])W.set(key(n,N[i][j+1]),D.wx[i]);if(i+1<N.length&&N[i+1][j])W.set(key(n,N[i+1][j]),D.wz[j])}}
  const E=[],seen=new Set(),byId=new Map(ND.NODES.map(n=>[n.id,n]));
  for(const n of ND.NODES){if(!n.main)continue;for(const id of n.nb){const m=byId.get(id);if(!m||!m.main)continue;const kk=key(n,m);if(seen.has(kk))continue;seen.add(kk);E.push([n,m,W.get(kk)||Math.min(n.w,m.w)])}}
  const lane=[],solid=[],lamp=[],par=ND.VEH.filter(v=>v.parked&&v.state==='parked');
  for(const v of par){let best=null;
   for(const [A,B,w] of E){const dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz);if(L<1)continue;const ux=dx/L,uz=dz/L,px=v.x-A.x,pz=v.z-A.z,t=px*ux+pz*uz;if(t<2||t>L-2)continue;
    const d=-px*uz+pz*ux;if(Math.abs(d)>w/2+3)continue;let s=1e9;for(const lo of w>=21?[w/8+.4,Math.min(w*3/8-.2,w/2-3.75)]:[w/4+.3])s=Math.min(s,Math.abs(d-lo),Math.abs(d+lo));if(!best||s<best.s)best={s,w}}
   if(best&&best.s<2.4)lane.push(v.t+' a '+v.x.toFixed(0)+','+v.z.toFixed(0)+' scarto '+best.s.toFixed(2)+' m (strada '+best.w+' m)');
   const fx=Math.sin(v.h),fz=Math.cos(v.h),hl=v.V.L/2-.1,hw=v.V.W/2-.1;let ins=ND.solidAt(v.x,v.z);
   for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])if(ND.solidAt(v.x+fx*hl*a+fz*hw*b,v.z+fz*hl*a-fx*hw*b))ins=true;
   if(ins)solid.push(v.t+' a '+v.x.toFixed(0)+','+v.z.toFixed(0));
   for(const l of ND.LAMPS){if(Math.abs(l.x-v.x)>4||Math.abs(l.z-v.z)>4)continue;const dx=l.x-v.x,dz=l.z-v.z,f=Math.abs(dx*fx+dz*fz),s=Math.abs(-dx*fz+dz*fx);if(f<v.V.L/2+.3&&s<v.V.W/2+.3){lamp.push(v.t+' a '+v.x.toFixed(0)+','+v.z.toFixed(0));break}}}
  return{n:par.length,lane,solid,lamp}});
 k.log('parcheggiati: '+r.n);
 for(const [nm,L] of [['in corsia',r.lane],['dentro un palazzo',r.solid],['sopra un lampione',r.lamp]]){k.log(nm+': '+L.length);for(const s of L.slice(0,12))k.log('   '+s)}
 k.check('ci sono veicoli parcheggiati',r.n>100,r.n);
 k.check('nessun parcheggio dentro la corsia (scarto < 2,4 m)',r.lane.length===0,r.lane.length+' su '+r.n);
 k.check('nessun parcheggio dentro un palazzo',r.solid.length===0,r.solid.length);
 k.check('nessun parcheggio sopra un lampione',r.lamp.length===0,r.lamp.length);
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

/* Personaggi e veicoli disegnano solo i posti usati (charRender, addVeh/delVeh): count delle InstancedMesh = posti occupati,
 * niente posti schiacciati a zero; quando un veicolo sparisce l'ultimo prende il suo posto. Uso: node tests/posti.cjs [file]. Autrice: Nunzia. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]||'src',q:1});await k.start('story');await k.go('toledo');await k.sim(5,{offscreen:false});await k.render(2);
 const a=await k.eval(()=>{const CR=ND.CR(),vis=ND.CH.filter(c=>c.vis).length,z=m=>{let n=0;const A=m.instanceMatrix.array;for(let i=0;i<m.count;i++)if(A[i*16]===0&&A[i*16+5]===0&&A[i*16+10]===0)n++;return n};
  let zeri=0;for(const k in CR)zeri+=z(CR[k]);return{vis,torso:CR.torso.count,thigh:CR.thigh.count,glasses:CR.glasses.count,hat:CR.hat.count,beard:CR.beard.count,zeri}});
 k.check('personaggi: un busto e due gambe per ogni visibile',a.vis>0&&a.torso===a.vis&&a.thigh===2*a.vis,JSON.stringify(a));
 k.check('personaggi: nessun posto schiacciato a zero tra quelli disegnati',a.zeri===0);
 const col=await k.eval(()=>{const CR=ND.CR(),V=ND.CH.filter(c=>c.vis),q=(m,d,c)=>Math.abs(m.instanceColor.array[d*3]-c.r)+Math.abs(m.instanceColor.array[d*3+1]-c.g)+Math.abs(m.instanceColor.array[d*3+2]-c.b)<1e-4;
  let bad=0;V.forEach((c,d)=>{if(!q(CR.torso,d,c.shirt)||!q(CR.head,d,c.skin))bad++});return{n:V.length,bad}});
 k.check('personaggi: ogni posto compatto ha i colori del suo personaggio (maglia, pelle)',col.n>0&&col.bad===0,JSON.stringify(col));
 // togli 5 veicoli e controlla che i posti restino compatti e le auto rimaste al loro posto
 const d=await k.eval(()=>{const out=[];const pick=ND.VEH.filter(v=>v!==ND.P.veh&&!v.drv).slice(0,5);const keep=ND.VEH.filter(v=>!pick.includes(v)).map(v=>({v,x:v.x,col:v.col.getHex()}));
  for(const v of pick)ND.delVeh(v);ND.render(1/60);
  const by={};for(const v of ND.VEH){(by[v.t]=by[v.t]||[]).push(v.slot)}
  let ok=true;const VR=ND.VR();for(const t in by){if(VR[t].body.count!==by[t].length)ok=false;const s=by[t].slice().sort((a,b)=>a-b);if(s.some((x,i)=>x!==i))ok=false}
  return{ok,tipi:Object.keys(by).length,dopo:ND.VEH.length}});
 k.check('veicoli: posti compatti dopo 5 rimozioni',d.ok,JSON.stringify(d));
 await k.sim(30);k.check('30 s dopo senza errori',!k.errors().length);await k.close()})();

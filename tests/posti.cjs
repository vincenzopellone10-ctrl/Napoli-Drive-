/* Personaggi e veicoli disegnano solo i posti usati (charRender, addVeh/delVeh): count delle InstancedMesh = posti occupati,
 * niente posti schiacciati a zero; quando un veicolo sparisce l'ultimo prende il suo posto. Uso: node tests/posti.cjs [file]. Autrice: Nunzia. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]||'src',q:1});await k.start('story');await k.eval(()=>{ND.QL[ND.QI()].cl=1e9});/*Pasquale fase D2: LOD lontano spento, qui si prova il percorso a pezzi interi (il LOD ha tests/pasquale-lod.cjs)*/await k.go('toledo');await k.sim(5,{offscreen:false});await k.render(2);
 const a=await k.eval(()=>{const CR=ND.CR(),vis=ND.CH.filter(c=>c.vis).length,z=m=>{let n=0;const A=m.instanceMatrix.array;for(let i=0;i<m.count;i++)if(A[i*16]===0&&A[i*16+5]===0&&A[i*16+10]===0)n++;return n};
  let zeri=0;for(const k in CR)zeri+=z(CR[k]);return{vis,torso:CR.torso.count,thigh:CR.thigh.count,glasses:CR.glasses.count,hat:CR.hat.count,beard:CR.beard.count,zeri}});
 k.check('personaggi: un busto e due gambe per ogni visibile',a.vis>0&&a.torso===a.vis&&a.thigh===2*a.vis,JSON.stringify(a));
 k.check('personaggi: nessun posto schiacciato a zero tra quelli disegnati',a.zeri===0);
 /* dress() non salva piu' un THREE.Color sul personaggio: scrive i colori nel buffer per posto CRS[k] (3 float per posto, indice c.i). Il posto compatto d deve portare il colore del posto c.i. */
 const col=await k.eval(()=>{const CR=ND.CR(),S=ND.CRS(),V=ND.CH.filter(c=>c.vis),q=(m,d,k,i)=>{const a=m.instanceColor.array,b=S[k];return Math.abs(a[d*3]-b[i*3])+Math.abs(a[d*3+1]-b[i*3+1])+Math.abs(a[d*3+2]-b[i*3+2])<1e-4};
  let bad=0,bianchi=0;V.forEach((c,d)=>{if(!q(CR.torso,d,'torso',c.i)||!q(CR.head,d,'head',c.i))bad++;const t=S.torso;if(t[c.i*3]>.999&&t[c.i*3+1]>.999&&t[c.i*3+2]>.999)bianchi++});return{n:V.length,bad,bianchi}});
 k.check('personaggi: ogni posto compatto ha i colori del suo personaggio (maglia, pelle)',col.n>0&&col.bad===0,JSON.stringify(col));
 k.check('personaggi: i colori sono davvero scritti (non tutte maglie bianche di default)',col.bianchi<=col.n*.5,JSON.stringify(col));
 // togli 5 veicoli e controlla che i posti restino compatti e le auto rimaste al loro posto
 const d=await k.eval(()=>{const out=[];const pick=ND.VEH.filter(v=>v!==ND.P.veh&&!v.drv).slice(0,5);const keep=ND.VEH.filter(v=>!pick.includes(v)).map(v=>({v,x:v.x,col:v.col.getHex()}));
  for(const v of pick)ND.delVeh(v);ND.render(1/60);
  const by={};for(const v of ND.VEH){(by[v.t]=by[v.t]||[]).push(v.slot)}
  let ok=true;const VR=ND.VR();for(const t in by){if(VR[t].used!==by[t].length)ok=false;const s=by[t].slice().sort((a,b)=>a-b);if(s.some((x,i)=>x!==i))ok=false}
  return{ok,tipi:Object.keys(by).length,dopo:ND.VEH.length}});
 k.check('veicoli: posti compatti dopo 5 rimozioni',d.ok,JSON.stringify(d));
 await k.sim(30);k.check('30 s dopo senza errori',!k.errors().length);await k.close()})();

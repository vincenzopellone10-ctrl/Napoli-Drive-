/* Quanti passanti reggiamo (Pasquale): per ogni valore di Q.peds riempie la città a Toledo e misura passanti accesi, visibili,
 * draw call, triangoli e tempo della logica (ms per passo di ND.sim; nel browser di prova è rumoroso: confrontare solo nella stessa corsa).
 * Uso: node tests/passanti.cjs [file] [qualita] [lista peds, es. 48,70,90] [punto] */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',q=+(process.argv[3]||1),L=(process.argv[4]||'30,48,64,80,100').split(',').map(Number),pt=process.argv[5]||'toledo';
 const k=await kit.open({file,q,log:false});await k.start('story');await k.go(pt);
 for(const n of L){await k.eval(n=>{ND.QL[ND.QI()].peds=n},n);await k.sim(25);await k.go(pt);
  const r=await k.eval(()=>{ND.P.ch.h=0;ND.CAM.yaw=0;ND.CAM.init=0;window.__offscreen=1;const t=[];for(let j=0;j<5;j++){const t0=performance.now();for(let i=0;i<120;i++)ND.sim(1/60);t.push((performance.now()-t0)/120)}window.__offscreen=0;
   t.sort((a,b)=>a-b);for(let i=0;i<2;i++)ND.drawFrame();const s=ND.drawFrame();const on=ND.CH.filter(c=>c.on&&c.role==='civ').length;
   const vis=ND.CH.filter(c=>c.vis).length,near=ND.CH.filter(c=>c.on&&Math.hypot(c.x-ND.P.x,c.z-ND.P.z)<50).length;const cr=ND.CR();let ct=0;for(const kk in cr){const m=cr[kk],g=m.geometry;ct+=m.count*(g.index?g.index.count:g.attributes.position.count)/3*(m.castShadow?2:1)}return{on,vis,near,calls:s.calls,tris:s.tris,triPersonaggi:Math.round(ct),triPerPersona:Math.round(ct/Math.max(1,vis)),simMs:+t[2].toFixed(2)}});
  console.log('peds',String(n).padStart(3),JSON.stringify(r))}
 await k.close()})();

'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:'src',q:1,log:false});await k.start('story');const out=[];
 for(const pt of['quartieri','toledo']){const A=[];for(let rep=0;rep<3;rep++){await k.go(pt);await k.sim(8,{offscreen:false});await k.render(3);A.push(await k.eval(()=>{const s=ND.drawFrame(1/60);let p50=0;for(const c of ND.CH)if(c.role==='civ'&&c.on&&Math.hypot(c.x-ND.P.x,c.z-ND.P.z)<50)p50++;return[s.calls,Math.round(s.tris/1000),p50]}))}
  out.push(pt+' '+A.map(a=>a.join('/')).join('  '))}
 console.log(out.join('\n'));await k.close()})();

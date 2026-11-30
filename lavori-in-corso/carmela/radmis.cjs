// misura il tempo di radarDraw: 600 chiamate a piedi ferme e 600 in movimento veloce (0,6 m a chiamata)
const kit=require(process.env.ND_KIT);(async()=>{const k=await kit.open({file:process.argv[2],q:1,log:false});await k.start('story');await k.sim(1);
for(const pt of ['quartieri','toledo','garibaldi']){await k.go(pt);
 const r=await k.eval(()=>{const RG=document.getElementById('radar').getContext('2d'),D=()=>{ND.radarDraw();RG.getImageData(0,0,1,1)},P=ND.P,x0=P.x,z0=P.z,T=f=>{for(let i=0;i<30;i++)f(i);const t=performance.now();for(let i=0;i<600;i++)f(i);return +((performance.now()-t)/600).toFixed(3)};
  const still=T(()=>D());const mov=T(i=>{P.x=x0+i*.6*(i<300?1:-1)+(i<300?0:360);P.z=z0;D()});P.x=x0;P.z=z0;return {still,mov}});
 console.log(pt,'ms per radarDraw: fermo',r.still,'in movimento',r.mov)}
await k.page.evaluate(()=>ND.radarDraw());await k.page.locator('#radar').screenshot({path:process.argv[3]});
await k.close()})();

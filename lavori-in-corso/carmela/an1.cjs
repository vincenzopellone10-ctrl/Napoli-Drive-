const kit=require('/home/user/Napoli-Drive-/tests/kit.cjs');
(async()=>{const file=process.argv[2]||'src',dir=process.argv[3];
const k=await kit.open({file,q:0,w:844,h:390,log:false});const p=k.page;
await k.start('story');await k.sim(1);
const ids=['news','obj','bubble','zoneName','bCtx','bPause','bPhone','radarBox','topR','btns','speedo','notify','gpsD'];
for(const [w,h] of [[844,390],[740,360],[1024,768],[390,844]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(200);
 const r=await k.eval(ids=>{ND.G.paused=0;const z=document.getElementById('zoneName');z.textContent='Quartieri Spagnoli';z.style.opacity=1;const b=document.getElementById('bCtx');b.textContent='Cantina di casa (deposito)';b.style.display='block';
  ND.news('Napoli 1-0 Pisa','⚽','GOL DEL NAPOLI!');document.getElementById('bubble').textContent='Consiglio: muoviti col joystick a sinistra. Vicino a un veicolo tocca Entra.';document.getElementById('bubble').style.opacity=1;
  return new Promise(res=>setTimeout(()=>{const o={};for(const id of ids){const e=document.getElementById(id);const q=e.getBoundingClientRect();o[id]=[Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom),getComputedStyle(e).display]}res(o)},700))},ids);
 const ov=[];const keys=Object.keys(r).filter(k=>r[k][4]!=='none'&&r[k][2]>r[k][0]);
 for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){const a=r[keys[i]],b=r[keys[j]];if(a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3])ov.push(keys[i]+'/'+keys[j])}
 console.log(w+'x'+h,JSON.stringify(r));console.log('  sovrapposti:',ov.join(', '));
 await k.render(1);await k.shot('an1_'+w+'x'+h+'.png',dir)}
await k.close()})();

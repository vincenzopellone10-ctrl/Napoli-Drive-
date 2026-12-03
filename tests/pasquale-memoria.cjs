/* Memoria texture e programmi (Pasquale, Fase 1): stima byte delle texture canvas/immagine (larghezza x altezza x 4 x 1,33 se con mipmap),
 * soglia su Alta, e nessun programma nuovo dopo il cambio Media->Alta. Uso: node tests/pasquale-memoria.cjs [src|index] */
const kit=require('./kit.cjs');
const MB=70;
const meas=()=>{const T=ND.T,seen=new Set(),L=[];let cur={};
 const add=(t,n)=>{if(!t||!t.isTexture||seen.has(t.uuid))return;seen.add(t.uuid);const im=t.image;const w=im&&(im.width||im.videoWidth)||0,h=im&&im.height||0;const mip=t.generateMipmaps&&t.minFilter!==T.LinearFilter&&t.minFilter!==T.NearestFilter;L.push({n:n+'@'+(cur.name||cur.type)+'/'+(cur.m&&cur.m.name||''),w,h,b:w*h*4*(mip?1.33:1)})};
 ND.scene.traverse(o=>{const ms=o.material?[].concat(o.material):[];for(const m of ms){cur={name:o.name,type:o.type,m};for(const k in m)if(m[k]&&m[k].isTexture)add(m[k],k)}if(o.isSprite&&o.material.map)add(o.material.map,'spr')});
 if(ND.scene.environment)add(ND.scene.environment,'env');
 const tot=L.reduce((a,x)=>a+x.b,0);L.sort((a,b)=>b.b-a.b);
 return{tex:ND.ren.info.memory.textures,n:L.length,mb:+(tot/1048576).toFixed(1),top:L.slice(0,30).map(x=>x.n+' '+x.w+'x'+x.h+' '+(x.b/1048576).toFixed(1))}};
(async()=>{const file=process.argv[2]||'src';const out={};
 for(const q of [1,2]){const k=await kit.open({file,q,log:false,seed:11,draw:false});await k.start('story');await k.sim(2);await k.render(3);
  out[q]=await k.eval(meas);
  if(q===2)k.check('memoria texture su Alta sotto '+MB+' MB',out[q].mb<MB,out[q].mb+' MB');
  if(q===1){
   // cambio Media->Alta: nessun programma nuovo
   const r=await k.eval(async()=>{const N=ND;const p0=N.ren.info.programs.length;const nb=N.SHF.size;document.getElementById('sQ').children[3].click();for(let i=0;i<8;i++)await new Promise(r=>setTimeout(r,60));
    const p1=N.ren.info.programs.length;let t=performance.now();N.render(1/60);const f1=performance.now()-t;N.render(1/60);N.render(1/60);const p2=N.ren.info.programs.length;t=performance.now();N.render(1/60);const f2=performance.now()-t;
    return{qi:N.QI(),hq:N.HQ(),p0,p1,p2,f1:+f1.toFixed(1),f2:+f2.toFixed(1),sh:N.SHF.size-nb}});
   console.log('swap',JSON.stringify(r));
   k.check('Media->Alta fatto',r.qi===2&&r.hq===1,JSON.stringify([r.qi,r.hq]));
   k.check('nessun programma nuovo dopo il cambio Media->Alta',r.p2===r.p1,r.p0+' -> '+r.p1+' -> '+r.p2);
   k.check('shGuard non scatta',r.sh===0,r.sh);
   k.check('primo fotogramma dopo il cambio sotto 50 ms',r.f1<50,r.f1);
  }
  await k.close()}
 console.log(JSON.stringify(out));})().catch(e=>{console.error(e);process.exit(1)});

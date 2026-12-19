/* Totonno: pioggia vera (mandato cinematografico, sezione 8). Controlla, su Media e su Alta:
 * strada più scura col bagnato (pixel dall'alto, gocce nascoste), pozzanghere che crescono con l'intensità (pixel molto più scuri della media),
 * riflessi SSR attivi solo su Alta e solo col bagnato, basolato e marciapiedi bagnati anche su Media (materiale Phong 'roadP'),
 * passaggio graduale asciutto -> temporale -> asciutto (ND.rainTo), foschia coerente con l'intensità, schizzi dei passi,
 * nessun programma nuovo quando piove, costo in chiamate di disegno di ogni livello (ND.RPX) e nessun errore.
 * Uso: node tests/totonno-pioggia.cjs [src|index]   (seme fisso; i tempi di SwiftShader non contano, valgono chiamate e triangoli) */
'use strict';
const kit=require('./kit.cjs');const file=process.argv[2]||process.env.ND_FILE||'src';
const giro=async(k,q)=>{await k.start('story');await k.sim(1);await k.go('toledo');
 return k.eval(q=>{const o={q},R=ND.RAIN,X=ND.RPX,H=13;ND.G.gh=Math.floor(ND.G.gh/24)*24+H;ND.G.tod=H;ND.applyLight(H);
  const c=ND.P.ch,gl=ND.ren.getContext();
  // foto dall'alto della strada davanti al giocatore (gocce, cortina e impatti nascosti: si misura la superficie)
  const px=()=>{const u=ND.MTO.U.value.x;for(let i=0;i<3;i++)ND.render(1/60);ND.MTO.U.value.x=u;for(const m of [R.m,R.far,R.imp])if(m)m.visible=false;const cm=ND.cam;cm.position.set(c.x,c.y+22,c.z-4);cm.lookAt(c.x,c.y,c.z-12);cm.updateMatrixWorld();ND.ppRender();
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);const L=[];
   for(let y=Math.floor(h*.25);y<h*.75;y+=2)for(let x=Math.floor(w*.3);x<w*.7;x+=2){const i=(y*w+x)*4;L.push(.3*b[i]+.59*b[i+1]+.11*b[i+2]+1)}return L};
  const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
  // stessa luce (cielo da temporale) per tutte e tre le foto: cambia solo quanto è bagnata la superficie (MTO.U.x)
  ND.rain(1);ND.applyLight(H);const U=ND.MTO.U.value,sw=w=>{U.x=w;return px()},L0=sw(0),L1=sw(.35),L2=sw(1);
  ND.rain(0);ND.applyLight(H);o.fog0=ND.scene.fog.far;ND.rain(.35);ND.applyLight(H);o.fog1=ND.scene.fog.far;o.cls1=ND.rainInfo().cls;ND.rain(1);ND.applyLight(H);o.fog2=ND.scene.fog.far;o.cls2=ND.rainInfo().cls;
  const r1=L1.map((v,i)=>v/L0[i]),r2=L2.map((v,i)=>v/L0[i]),pud=r=>{const m=med(r);return r.filter(x=>x<.8*m||x>1.25*m).length/r.length};/*pozzanghera = chiazza più scura (acqua sopra la pietra) o più lucida (riflesso) del resto bagnato*/
  o.scuro1=+(avg(L1)/avg(L0)).toFixed(3);o.scuro2=+(avg(L2)/avg(L0)).toFixed(3);o.pud1=+pud(r1).toFixed(4);o.pud2=+pud(r2).toFixed(4);
  // riflessi, materiali di Media, programmi
  const fr=n=>{for(let i=0;i<n;i++)ND.render(1/60)};ND.rain(0);fr(3);o.p0=ND.ren.info.programs.length;o.ssr0=ND.rainInfo().ssr;
  ND.rain(1);fr(3);o.p1=ND.ren.info.programs.length;const I=ND.rainInfo();o.ssr1=I.ssr;o.bas=I.bas;o.walk=I.walk;o.cortina=I.cortina;o.impatti=I.impatti;o.gocce=I.gocce;
  X.ssr=0;fr(2);o.ssrOff=ND.rainInfo().ssr;X.ssr=1;
  // schizzi dei passi: il giocatore cammina 4 m sul bagnato
  const n5=()=>ND.WFX.filter(f=>f.on&&f.k===5).length;for(const f of ND.WFX)f.on=0;let mx=0;for(let i=0;i<40;i++){c.z-=.1;fr(1);mx=Math.max(mx,n5())}o.passi=mx;
  ND.rain(0);for(const f of ND.WFX)f.on=0;mx=0;for(let i=0;i<40;i++){c.z+=.1;fr(1);mx=Math.max(mx,n5())}o.passi0=mx;
  // passaggio graduale (come in partita: ND.rainTo cambia solo l'obiettivo)
  ND.rain(0);ND.rainTo(1);const st=s=>{for(let i=0;i<s*10;i++)ND.sim(.1)},snap=()=>{const r=ND.rainInfo();ND.applyLight(ND.G.tod);return{k:+r.k.toFixed(2),wet:+r.wet.toFixed(2),far:Math.round(ND.scene.fog.far),cls:r.cls}};
  st(5);o.g5=snap();st(25);o.g30=snap();ND.rainTo(0);st(30);o.g60=snap();st(200);o.g260=snap();
  // costo per livello: stessa inquadratura, gioco in pausa, media di 8 fotogrammi (tutte le passate: ombre, scena, post-processing)
  ND.G.paused=true;const Z={wet:0,ssr:0,air:0,far:0,imp:0,stp:0},cost=(rp,v)=>{Object.assign(X,rp);ND.rain(v);ND.applyLight(H);for(let i=0;i<4;i++)ND.drawFrame(1/60);let s=0,t=0,p=0,mx=0;for(let i=0;i<8;i++){const a=ND.drawFrame(1/60);s+=a.calls;t+=a.tris;p=a.programs;mx=Math.max(mx,a.calls)}return{calls:+(s/8).toFixed(1),picco:mx,tri:Math.round(t/8),prog:p}};
  o.costo={asciutto:cost(Z,0),'pioggia di prima':cost(Z,1),'+superfici':cost({...Z,wet:1},1),'+gocce':cost({...Z,wet:1,air:1},1),'+cortina':cost({...Z,wet:1,air:1,far:1},1),'+impatti':cost({...Z,wet:1,air:1,far:1,imp:1},1),'+riflessi=tutto':cost({wet:1,ssr:1,air:1,far:1,imp:1,stp:1},1)};
  const nt=22;ND.G.gh=Math.floor(ND.G.gh/24)*24+nt;ND.G.tod=nt;H===13;o.costo['notte asciutto']=(()=>{ND.rain(0);ND.applyLight(nt);for(let i=0;i<4;i++)ND.drawFrame(1/60);let s=0;for(let i=0;i<8;i++)s+=ND.drawFrame(1/60).calls;return+(s/8).toFixed(1)})();
  o.costo['notte temporale']=(()=>{ND.rain(1);ND.applyLight(nt);for(let i=0;i<4;i++)ND.drawFrame(1/60);let s=0;for(let i=0;i<8;i++)s+=ND.drawFrame(1/60).calls;return+(s/8).toFixed(1)})();
  ND.G.paused=false;ND.rain(0);o.shf=ND.SHF.size;o.bad=R.bad;return o},q)};
(async()=>{for(const q of (process.env.QQ||"1,2").split(",").map(Number)){const k=await kit.open({file,q,seed:21});const o=await giro(k,q);k.log(JSON.stringify(o));const n=q===2?'Alta':'Media',C=o.costo;
  k.check(n+': strada più scura col bagnato',o.scuro2<.85&&o.scuro1<1,o.scuro1+' '+o.scuro2);
  k.check(n+': pozzanghere che crescono con l\'intensità',o.pud2>o.pud1*1.3&&o.pud2>.02,o.pud1+' -> '+o.pud2);
  k.check(n+': riflessi SSR '+(q===2?'accesi col bagnato e spenti da asciutto':'mai accesi'),q===2?o.ssr1===1&&o.ssr0===0&&o.ssrOff===0:o.ssr1===0&&o.ssr0===0,[o.ssr0,o.ssr1,o.ssrOff].join(' '));
  k.check(n+': basolato e marciapiedi bagnati',q===2?o.bas==='MeshStandardMaterial'&&o.walk==='MeshStandardMaterial':o.bas==='MeshPhongMaterial'&&o.walk==='MeshPhongMaterial',o.bas+' '+o.walk);
  k.check(n+': gocce, impatti e (solo Alta) cortina col temporale',o.gocce>(q===2?2000:1000)&&(q===2?o.cortina:!o.cortina)&&o.impatti===(q===2?360:180),[o.gocce,o.cortina,o.impatti].join(' '));
  k.check(n+': classi pioviggine e temporale',o.cls1==='pioviggine'&&o.cls2==='temporale',o.cls1+' '+o.cls2);
  k.check(n+': foschia più fitta con l\'intensità',o.fog0>o.fog1&&o.fog1>o.fog2,[o.fog0,o.fog1,o.fog2].map(Math.round).join(' > '));
  k.check(n+': passaggio graduale (sale in 20 s, asciuga piano)',o.g5.k>.1&&o.g5.k<.4&&o.g30.k===1&&o.g30.wet>.95&&o.g60.k===0&&o.g60.wet>.6&&o.g260.wet<.05&&o.g5.far>o.g30.far&&o.g60.far>o.g30.far,JSON.stringify([o.g5,o.g30,o.g60,o.g260]));
  k.check(n+': schizzi dei passi solo col bagnato',o.passi>0&&o.passi0===0,o.passi+' '+o.passi0);
  k.check(n+': nessun programma nuovo quando piove',o.p1===o.p0,o.p0+' -> '+o.p1);
  const ex=C['+riflessi=tutto'].calls-C['pioggia di prima'].calls;k.check(n+': livelli nuovi al massimo +4 chiamate sulla pioggia di prima',ex<=4,ex.toFixed(1));
  k.check(n+': picco di chiamate col temporale non sopra la pioggia di prima (+4), notte+temporale non sopra la notte asciutta',C['+riflessi=tutto'].picco<=C['pioggia di prima'].picco+4&&C['notte temporale']<=C['notte asciutto']+4,JSON.stringify(C));
  k.check(n+': nessuno shader fallito',o.shf===0&&!o.bad,o.shf);
  k.check(n+': nessun errore',k.errors().length===0,k.errors().join('|'));await k.close()}})();

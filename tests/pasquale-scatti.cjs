/* (draw call e render della GPU non si misurano qui: ren.render è sostituito da una funzione vuota, si misura il lavoro JS del gioco; le draw call si leggono a fine prova.)
 * Micro-scatti (Pasquale): 60 s di guida nel traffico con seme fisso. Misura per fotogramma il tempo di sim e di render (p99 e massimo),
 * quanti oggetti THREE (Vector3, Matrix4, Color...) il gioco crea, le nascite (veicoli, passanti, effetti) e le draw call.
 * Uso: node tests/pasquale-scatti.cjs [src|index] [qualita 0/1/2] [secondi]. Soglie larghe (SwiftShader): servono a vedere un peggioramento grosso.
 * Nel browser di prova non c'è scheda grafica: i tempi di render non valgono per il telefono, quelli di sim sì (CPU). */
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||'src',q=+(process.argv[3]||1),sec=+(process.argv[4]||60);
 const k=await kit.open({file,q,log:false,seed:11});await k.start('story');await k.sim(3);await k.go('toledo');
 const r=await k.eval(async sec=>{
  const T=window.THREE,cnt={};let tot=0;
  for(const n of ['Vector2','Vector3','Vector4','Matrix3','Matrix4','Quaternion','Euler','Color','Box3','Sphere','Ray','Plane','Object3D','Mesh','Group','BufferGeometry','Float32BufferAttribute','BufferAttribute','MeshBasicMaterial','MeshLambertMaterial','MeshStandardMaterial']){const C=T[n];if(!C)continue;try{T[n]=new Proxy(C,{construct(t,a,nt){cnt[n]=(cnt[n]||0)+1;tot++;return Reflect.construct(t,a,nt)}})}catch(e){}}
  const N=ND;let v=N.VEH.find(x=>x.state==='free'&&!x.V.two&&!x.dead)||N.addVeh('car',N.P.ch.x+3,N.P.ch.z,0,'free');N.enterVeh(v);
  const rr0=N.ren.render;N.ren.render=function(){};const pg0=N.ren.info.programs.length;const nv0=N.VEH.length,ts=[],tr=[],tt=[];let pk=0,calls=0,cn=0,births={veh:0,ch:0,fx:0};let pv=new Set(N.VEH),pc=new Set(N.CH.filter(c=>c.on));
  const n=sec*60;const t00=performance.now();
  for(let f=0;f<n;f++){N.IN.jy=1;N.IN.jx=Math.sin(f/90)*.6;
   let a=performance.now();N.sim(1/60);const s=performance.now()-a;
   a=performance.now();N.render(1/60);const rr=performance.now()-a;ts.push(s);tr.push(rr);tt.push(s+rr);
   if(f%60===0){for(const x of N.VEH)if(!pv.has(x)){births.veh++}pv=new Set(N.VEH);const cc=new Set(N.CH.filter(c=>c.on));for(const x of cc)if(!pc.has(x))births.ch++;pc=cc}}
  N.ren.render=rr0;N.render(1/60);N.render(1/60);const stf=N.stats();calls=stf.calls;const pg=N.ren.info.programs.length;
  const P=(a,p)=>{const b=[...a].sort((x,y)=>x-y);return +b[Math.min(b.length-1,Math.floor(b.length*p))].toFixed(2)};
  const mx=a=>+Math.max(...a).toFixed(1);
  return{sec,newPerSec:+(tot/sec).toFixed(1),cnt,simP99:P(ts,.99),simMax:mx(ts),simMed:P(ts,.5),renP99:P(tr,.99),renMax:mx(tr),totP99:P(tt,.99),totMax:mx(tt),calls:calls,prog0:pg0,prog1:pg,births,veh:N.VEH.length}},sec);
 console.log(JSON.stringify(r));
 k.check('p99 sim sotto 10 ms',r.simP99<10,r.simP99);
 k.check('nessuno shader compilato a meta partita',r.prog1===r.prog0,r.prog0+' -> '+r.prog1);
 k.check('oggetti THREE creati al secondo sotto 60',r.newPerSec<60,r.newPerSec);
 await k.close()})().catch(e=>{console.error(e);process.exit(1)});

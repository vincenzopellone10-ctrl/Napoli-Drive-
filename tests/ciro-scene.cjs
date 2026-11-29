/* Scene di Ciro: pusher di Abbasc' a Sces (con POI.sces finto se Salvatore non l'ha ancora messo), scenette dei passanti,
 * testo delle voci, Cristian il Cuozzo, battute di Michele.
 * Nota: nella sola simulazione i timer del fumetto (3,8 s veri) non scattano: la prova spegne il fumetto ogni 5 s di gioco. Uso: node tests/ciro-scene.cjs [index] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]==='index'?'index':'src',q:0,log:false});await k.start('story');
 const v=await k.eval(()=>({a:ND.voxClean('SO’ ’O CCHIÙ A LOTA E MO’ V’’O DIMOSTRO!'),b:ND.voxClean('Statte zitto, sto parlanno c’ ’o cruscotto!'),n:ND.CRIST.n,f:ND.MRL.fast.length,an:ND.MRL.ane.length}));
 k.check('voci: niente maiuscole urlate né apostrofi doppi',!/[A-Z]{3}|''/.test(v.a),v.a);k.check('voci: c’ ’o -> co',/co cruscotto/.test(v.b),v.b);
 k.check('Cristian il Cuozzo',v.n==='Cristian il Cuozzo');k.check('Michele: battute di fastidio e aneddoti',v.f>=5&&v.an>=6);
 const real=await k.eval(()=>!!ND.POI.sces);if(!real)await k.eval(()=>{ND.POI.sces={x:1018,z:-629,r:45}});
 const c0=await k.eval(()=>ND.POI.sces.x!=null?{x:ND.POI.sces.x,z:ND.POI.sces.z}:{x:ND.POI.sces[0].x,z:ND.POI.sces[0].z});
 // si arriva da 150 m (come in gioco): i pusher nascono quando non sono in vista, poi si va in piazza
 await k.go({x:c0.x+150,z:c0.z});await k.sim(2);await k.go(c0);await k.sim(1);
 const p=await k.eval(()=>{const L=ND.PUSH.list,c=L[0];const o={n:L.length,role:L.every(c=>c.role==='push')};if(!c)return o;
  ND.G.money=1000;const mr=Math.random;Math.random=()=>.5;c.pushCD=0;ND.pushTalk(c);Math.random=mr;o.dlg=document.getElementById('dlg').classList.contains('on');o.p1=ND.G.paused;ND.dlgClose();o.p2=ND.G.paused;
  let got=0;for(let i=0;i<60;i++){c.pushCD=0;ND.G.money=1000;const m=ND.G.money;ND.pushBuy(c,'Mousse',20,40);if(ND.G.money!==m-40)got=-99;c.flee=0;c.state='stand'}o.money=got===0;return o});
 k.check((real?'POI.sces vero':'POI.sces finto')+': 3 pusher in piazza',p.n===3&&p.role,JSON.stringify(p)+' centro '+JSON.stringify(c0));
 k.check('pusher: la trattativa mette in pausa e si chiude togliendo la pausa',p.dlg&&p.p1&&!p.p2,JSON.stringify(p));k.check('pusher: si paga in contanti',p.money);
 await k.go({x:c0.x+2000,z:c0.z});await k.sim(1);k.check('pusher tornano passanti quando ti allontani',await k.eval(()=>ND.PUSH.list.length===0&&!ND.CH.some(c=>c.role==='push')));
 await k.go('toledo');const n=await k.eval(()=>{let s=0,last='';for(let i=0;i<18000;i++){if(i%300===0)document.getElementById('bubble').style.opacity='0';ND.sim(1/60);if(ND.SBR.q.length&&ND.SBR.q[0]!==last){last=ND.SBR.q[0];s++}}return s});
 k.check('scenette dei passanti: almeno 1 e non più di 8 in 5 minuti',n>=1&&n<=8,n);
 const ok=await k.close();console.log(ok?'SCENE OK':'SCENE FALLITE')})().catch(e=>{console.error('SCENE FALLITE:',e);process.exit(1)});

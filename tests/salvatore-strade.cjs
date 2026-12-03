/* Strade larghe e mondo doppio (Salvatore, 03/12/2026).
 * Controlla, dopo l'avvio:
 *  1) strade: ogni strada dei quartieri è larga almeno 1,5 volte la misura di prima (vicoli 6->9 m, strade 9->13,5 m) e ogni strada libera (arterial) pure;
 *  2) niente dentro le carreggiate: nessun palazzo, guardrail, muro (OB) e nessun lampione sulle corsie di ogni tratto del grafo;
 *  3) mondo: area dei confini (WB) almeno doppia di prima (5060 x 4760 m); i quartieri nuovi esistono e hanno il nome (zoneAt);
 *  4) grafo unito: da Via Toledo si arriva per strada a tutti i quartieri, ai luoghi delle missioni (POI) e ai 10 punti fissi del kit;
 *  5) i 10 punti del kit e i POI non sono dentro un palazzo;
 *  6) mondo deterministico: due avvii danno la stessa impronta (nodi, ostacoli, lampioni, POI);
 *  7) salvataggi vecchi: una posizione dentro un palazzo o in mezzo alla carreggiata viene spostata in un punto sicuro (ND.safeSpot).
 * Uso: node tests/salvatore-strade.cjs [index|percorso.html] */
'use strict';
const kit=require(process.env.ND_KIT||'./kit.cjs');
const probe=PTS=>{
 const byId=new Map(ND.NODES.map(n=>[n.id,n])),E=[],seen=new Set();
 for(const n of ND.NODES){if(!n.main)continue;for(const id of n.nb){const m=byId.get(id);if(!m||!m.main||m.id<n.id)continue;E.push([n,m])}}
 // 1) larghezze
 let minD=1e9,minV=1e9,minA=1e9;for(const D of ND.DISTRICTS)for(const w of D.wx.concat(D.wz)){if(w<13.5)minV=Math.min(minV,w);else minD=Math.min(minD,w)}
 for(const A of ND.ARTS)if(!A.fix)minA=Math.min(minA,A.w/(A.dirt?7:10));
 // 2) carreggiate libere: griglia degli ostacoli
 const H=new Map(),hk=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40);
 ND.OB.forEach(o=>{if(o.kind==='hill'&&o.h<1)return;for(let i=Math.floor(o.x0/40);i<=Math.floor(o.x1/40);i++)for(let j=Math.floor(o.z0/40);j<=Math.floor(o.z1/40);j++){const k=i+','+j;(H.get(k)||H.set(k,[]).get(k)).push(o)}});
 const inOB=(x,z)=>{const L=H.get(hk(x,z));if(L)for(const b of L){const dx=x-b.cx,dz=z-b.cz,l1=dx*b.c+dz*b.s,l2=-dx*b.s+dz*b.c;if(Math.abs(l1)<b.hx&&Math.abs(l2)<b.hz)return b}return null};
 const bad=[];let samples=0;
 for(const [A,B] of E){if(Math.abs(A.y-B.y)>1)continue;const dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz);if(L<8)continue;const ux=dx/L,uz=dz/L,lo=ND.laneOff(A,B),li=ND.laneOff(A,B,{ln:1});
  for(let s=4;s<L-4;s+=3)for(let o of[lo,-lo,li,-li,0,'e','-e']){let brd=0;if(typeof o==='string'){brd=1;const e=ND.roadHit(A.x+ux*s,A.z+uz*s);if(!e)continue;o=(e.h-.35)*(o==='e'?1:-1)}const x=A.x+ux*s-uz*o,z=A.z+uz*s+ux*o;samples++;const b=inOB(x,z);if(b&&!(brd&&b.kind==='rail')&&bad.length<400)bad.push((b.kind||'b')+' h'+b.h+' a '+x.toFixed(0)+','+z.toFixed(0)+' (tratto '+A.src+'-'+B.src+')')}}
 // 2b) collisioni a cerchio (OC) vive dentro la carreggiata: ammesse solo le fontane delle piazze (r>=5, visibili) e i piloni dell'Arco (r>=3)
 const ocIn=[];for(const c of ND.OC){if(!c.alive||c.r<=0||c.r>=3)continue;const e=ND.roadHit(c.x,c.z);if(e&&Math.abs(e.d)<e.h-.25)ocIn.push(c.kind+' r'+c.r+' '+c.x.toFixed(0)+','+c.z.toFixed(0))}
 const lampIn=[];for(const l of ND.LAMPS){const e=ND.roadHit(l.x,l.z);if(e&&Math.abs(e.d)<e.h-.25)lampIn.push(l.x.toFixed(0)+','+l.z.toFixed(0))}
 // 3) mondo
 const area=(ND.WB.x1-ND.WB.x0)*(ND.WB.z1-ND.WB.z0);
 const ids=ND.DISTRICTS.map(D=>D.id),zn={};for(const D of ND.DISTRICTS){if(['bagnoli','gianturco','ponticelli','casoria'].indexOf(D.id)<0)continue;const N=D.N[1][1]||D.N[0][0],c=D.F.w((D.xl[0]+D.xl[1])/2,(D.zl[0]+D.zl[1])/2);zn[D.id]=ND.zoneAt(c[0],c[1])}
 // 4) grafo unito
 const home=ND.nearNode(-2,-332),reach=(x,z)=>{const n=ND.nearNode(x,z);return n&&Math.hypot(n.x-x,n.z-z)<120&&ND.astar(home,n).length>0},un=[];
 for(const D of ND.DISTRICTS){let n=null;for(const r of D.N)for(const q of r)if(q&&q.main&&!n)n=q;if(!n||!ND.astar(home,n).length)un.push('quartiere '+D.id)}
 for(const A of ND.ARTS){const n=A.nodes[A.nodes.length>>1];if(!n.main||!ND.astar(home,n).length)un.push('strada '+A.name)}
 const P=[];for(const k in ND.POI){const v=ND.POI[k];for(const q of Array.isArray(v)?v:[v])if(q&&typeof q.x==='number')P.push([k,q.x,q.z])}
 for(const s of ND.STOPS)P.push(['fermata',s.x,s.z]);
 const solidP=[];for(const [k,x,z] of P){if(!reach(x,z))un.push('POI '+k+' '+x.toFixed(0)+','+z.toFixed(0));if(ND.solidAt(x,z)&&k!=='stadium'&&k!=='shops'&&k!=='atm'&&k!=='farm'&&k!=='arm')solidP.push(k+' '+x.toFixed(0)+','+z.toFixed(0))}
 const kp=[];for(const id in PTS){const p=PTS[id];if(ND.solidAt(p.x,p.z)||!ND.onLand(p.x,p.z)||!reach(p.x,p.z))kp.push(id)}
 // 6) impronta
 let hsh=0;const add=v=>{hsh=(Math.imul(hsh,31)+Math.round(v*10))|0};for(const n of ND.NODES){add(n.x);add(n.z);add(n.nb.length)}for(const o of ND.OB){add(o.cx);add(o.cz);add(o.hx)}for(const l of ND.LAMPS){add(l.x);add(l.z)}for(const [k,x,z] of P){add(x);add(z)}
 // 7) salvataggi vecchi
 const sv=[];let b0=null;for(const o of ND.OB)if(o.h>=20&&o.kind==='b'&&o.hx>8){b0=o;break}
 const a=ND.safeSpot(b0.cx,b0.cz,0);if(!a||ND.solidAt(a.x,a.z)||ND.roadHit(a.x,a.z))sv.push('a piedi dentro un palazzo -> '+JSON.stringify(a));
 const c=ND.safeSpot(b0.cx,b0.cz,1);if(!c||ND.solidAt(c.x,c.z))sv.push('in auto dentro un palazzo -> '+JSON.stringify(c));
 const d=ND.safeSpot(-2,-332,0);if(!d||ND.roadHit(d.x,d.z)||ND.solidAt(d.x,d.z))sv.push('a piedi in mezzo a Via Toledo -> '+JSON.stringify(d));
 const f=ND.safeSpot(-2,-332,1);if(!f||Math.hypot(f.x+2,f.z+332)>.01)sv.push('in auto su Via Toledo deve restare dov’è');
 return{ocIn,minD,minV,minA,bad,samples,lampIn,area,ids,zn,un,solidP,kp,hsh,sv,sweep:ND.roadSweep.st,n:{nodi:ND.GRAPHN.length,ob:ND.OB.length,lamp:ND.LAMPS.length,poi:P.length,tratti:E.length}}};
(async()=>{
 const a=process.argv[2],file=a==='index'?'index':a||'src';let first=null;
 for(let giro=0;giro<2;giro++){const k=await kit.open({file,gl:false,log:giro===0});await k.start('story');await k.sim(.5);
  const r=await k.eval(probe,kit.POINTS);
  if(giro===0){first=r;k.log('mondo: '+JSON.stringify(r.n)+' area '+(r.area/1e6).toFixed(1)+' km2; tolti dalle carreggiate: '+JSON.stringify(r.sweep));
   k.check('strade dei quartieri almeno 13,5 m (erano 9)',r.minD>=13.5,r.minD);k.check('vicoli almeno 9 m (erano 6)',r.minV>=9,r.minV);k.check('strade libere larghe almeno 1,5 volte',r.minA>=1.5,r.minA);
   for(const s of r.bad.slice(0,15))k.log('   ostacolo in carreggiata: '+s);k.check('nessun palazzo, muro o ostacolo nella carreggiata, bordi compresi ('+r.samples+' punti)',r.bad.length===0,r.bad.length);
   k.check('nessuna collisione a cerchio (palme, alberi, arredi) senza mesh dentro le carreggiate',r.ocIn.length===0,r.ocIn.length+' '+r.ocIn.slice(0,6).join(' '));
   k.check('nessun lampione in carreggiata',r.lampIn.length===0,r.lampIn.length+' '+r.lampIn.slice(0,8).join(' '));
   k.check('mondo almeno doppio (prima 24,09 km2)',r.area>=2*5060*4760,(r.area/1e6).toFixed(2));
   for(const id of['bagnoli','gianturco','ponticelli','casoria'])k.check('quartiere nuovo '+id+' con il suo nome',r.ids.includes(id)&&!!r.zn[id],r.zn[id]);
   for(const s of r.un.slice(0,15))k.log('   non raggiungibile: '+s);k.check('grafo unito: quartieri, strade, POI e fermate raggiungibili da Via Toledo',r.un.length===0,r.un.length);
   k.check('nessun luogo (POI) dentro un palazzo',r.solidP.length===0,r.solidP.join(' '));
   k.check('i 10 punti del kit sono liberi e raggiungibili',r.kp.length===0,r.kp.join(' '));
   for(const s of r.sv)k.log('   salvataggio: '+s);k.check('salvataggi vecchi: posizione spostata nel punto sicuro',r.sv.length===0,r.sv.length)}
  else k.check('mondo deterministico (stessa impronta in due avvii)',r.hsh===first.hsh&&JSON.stringify(r.n)===JSON.stringify(first.n),first.hsh+' / '+r.hsh);
  if(giro===1||!(await k.close())){if(giro===1)await k.close();break}}
})().catch(e=>{console.error(e);process.exit(1)});

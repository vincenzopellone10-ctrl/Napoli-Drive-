/* Totonno: livello superiore dei veicoli (passo 5 di docs/prompt/veicoli-comandi-camminata.md).
 * Controlla: razze dei cerchi girate verso l'esterno (bug: le 5 razze non si vedevano), Mercedes a misure vere e entro +30% di triangoli,
 * vernice opaca/perlata per istanza (iRM) anche nel traffico, stop accesi dalla frenata vera, segni delle gomme che sfumano (forza per istanza,
 * larghezza fissa), ombre a terra e pozze dei lampioni nello stesso programma, pioggia = sole più debole, più luce diffusa, ombre più morbide,
 * meno riflesso del cielo; nessun programma in più e nessuno shader fallito con la pioggia.
 * Uso: node tests/totonno-veicoli-livello.cjs [src|index] [qualità 1-2]. Una sola apertura, seme fisso. SwiftShader: gli fps non contano. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||process.env.ND_FILE||'src',q=process.argv[3]==null?2:+process.argv[3];
 const k=await kit.open({q,seed:4242,file});await k.start('story');await k.sim(1);await k.go('plebiscito');
 const r=await k.eval(()=>{const o={},VR=ND.VR(),P=ND.P,T=ND.T;window.__offscreen=1;ND.G.paused=true;ND.rain(0);ND.G.tod=12;ND.applyLight(12);
  // 1. razze: ogni triangolo piatto delle razze (normale lungo x) guarda dalla parte della sua faccia
  const spk=g=>{const p=g.attributes.position.array,n=g.attributes.normal.array;let ok=0,bad=0;for(let i=0;i<p.length;i+=9){if(Math.abs(n[i])<.999||Math.abs(n[i+3])<.999)continue;if(Math.abs(p[i])>.47)continue;
   const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2],fx=ay*bz-az*by;if(Math.abs(fx)<1e-6)continue;if(fx*n[i]>0)ok++;else bad++}return[ok,bad]};
  o.w1=spk(VR.wheels.geometry);o.w2=spk(VR.wheels2.geometry);
  // 2. Mercedes: misure e triangoli
  const tri=t=>VR[t].body.geometry.attributes.position.count/3,g=VR.merc.body.geometry;g.computeBoundingBox();const b=g.boundingBox;o.merc={L:b.max.z-b.min.z,H:b.max.y,W:b.max.x-b.min.x,tri:tri('merc'),sed:tri('sedan')};
  o.trip={};for(const t of['panda','sedan','sport','suv'])o.trip[t]=tri(t);o.wtri=VR.wheels.geometry.attributes.position.count/3;
  // 3. vernici per istanza
  for(const v of ND.VEH.slice())if(Math.hypot(v.x-P.x,v.z-P.z)<120)ND.delVeh(v);
  const V=ND.VT.merc,mk=(i,dx)=>{const v=ND.addVeh('merc',P.x+6,P.z+dx,0,'free',V.cols[i]);v.parked=0;v.moved=1;return v};const a=mk(1,-4),c=mk(2,0),d=mk(3,4);d.fin=2;
  ND.render(1/60);const A=VR.merc.irm.array;o.irm=[A[0],A[1],A[3],A[4],A[6],A[7]];o.fin=[a.fin,c.fin,d.fin];o.dk=[A[2],A[5],A[8]];o.irmW=VR.wheels.geometry.attributes.iRM?VR.wheels.geometry.attributes.iRM.array[2]:-1;
  // 4. stop dalla frenata vera (senza beccheggio)
  const lr=()=>{ND.render(1/60);const x=VR.lr.instanceColor.array;let m=0;for(let i=0;i<VR.lr.count;i++)m=Math.max(m,x[i*3]);return m};
  for(const v of[a,c,d]){v.pitch=0;v.pv=0;v.brk=0}o.stop0=lr();a.vx=0;a.vz=12;ND.vstep(a,1/60,-1,0,0);a.pitch=0;o.brk=a.brk;o.stop1=lr();a.vx=a.vz=0;a.brk=0;a.pitch=0;
  // 5. segni delle gomme: forza per istanza, larghezza fissa
  const S=ND.SKM,B=ND.BLOB();for(const s of S)s.on=0;S[0].on=1;S[0].x=P.x+3;S[0].z=P.z;S[0].y=P.ch.y;S[0].h=0;S[0].l=1;S[0].t=ND.G.t;S[1].on=1;S[1].x=P.x+3;S[1].z=P.z+2;S[1].y=P.ch.y;S[1].h=0;S[1].l=1;S[1].t=ND.G.t-22;
  ND.decalUpdate();const n=B.count,ic=B.instanceColor.array,im=B.instanceMatrix.array,sx=i=>Math.hypot(im[i*16],im[i*16+1],im[i*16+2]);o.sk=[ic[(n-2)*3],ic[(n-1)*3],sx(n-2),sx(n-1)];for(const s of S)s.on=0;
  let pool=null;ND.scene.traverse(x=>{if(x.isInstancedMesh&&x.renderOrder===3&&x.material.blending===T.AdditiveBlending&&x.material.map)pool=x});const pr=m=>{const p=ND.ren.properties.get(m);return p&&p.currentProgram?p.currentProgram.id:-1};o.prog=[pr(B.material),pool?pr(pool.material):-2];
  // 6. pioggia: luci e ombre
  let sun=null,hemi=null;ND.scene.traverse(x=>{if(x.isDirectionalLight&&x.castShadow&&x.intensity>0)sun=x;if(x.isHemisphereLight)hemi=x});const env=()=>VR.merc.body.material.envMapIntensity;
  ND.render(1/60);const p0=ND.ren.info.programs.length;o.dry=[sun.intensity,hemi.intensity,sun.shadow.radius,env()];ND.rain(1);for(let i=0;i<3;i++)ND.render(1/60);o.wet=[sun.intensity,hemi.intensity,sun.shadow.radius,env()];o.pr=[p0,ND.ren.info.programs.length];o.shf=ND.SHF.size;
  o.soft=/shadowMapSize\/=max\(shadowRadius,1\.\)/.test(T.ShaderChunk.shadowmap_pars_fragment);ND.rain(0);return o});
 k.check('razze dei cerchi verso l\'esterno (5 razze e multirazza)',r.w1[0]>=20&&r.w1[1]===0&&r.w2[0]>=40&&r.w2[1]===0,JSON.stringify([r.w1,r.w2]));
 k.check('Mercedes a misure vere (4,84 x 1,90 x 1,46 m; la lunghezza comprende lama e scarichi, la larghezza gli specchietti)',Math.abs(r.merc.L-4.84)<.12&&Math.abs(r.merc.H-1.46)<.03&&r.merc.W>1.9&&r.merc.W<2.3,JSON.stringify(r.merc));
 k.check('Mercedes: triangoli entro +30% della berlina',r.merc.tri<=r.merc.sed*1.3,r.merc.tri+' / '+r.merc.sed);
 k.check('triangoli: panda '+r.trip.panda+', berlina '+r.trip.sedan+', supercar '+r.trip.sport+', suv '+r.trip.suv+', ruota '+r.wtri+' (tetti: +5% sul 3/12)',r.trip.panda<=(q>1?1531:1090)&&r.trip.sedan<=(q>1?1682:1279)&&r.trip.sport<=(q>1?1581:1191)&&r.wtri<=(q>1?298:229));
 k.check('vernice per istanza: opaca, perlata di serie, perlata d\'officina',r.irm.join()==='1,0,0,1,0,1'&&r.fin.join()==='1,2,2',JSON.stringify([r.irm,r.fin]));
 k.check('sporco per veicolo tra 0 e 1, ruote senza sporco',r.dk.every(x=>x>.05&&x<=1)&&r.irmW===0,JSON.stringify([r.dk,r.irmW]));
 k.check('stop accesi dalla frenata (senza beccheggio)',r.stop0<2&&r.brk>0&&r.stop1>2,JSON.stringify([r.stop0,r.brk,r.stop1]));
 k.check('segni delle gomme: sfumano e non si assottigliano',r.sk[0]===1&&r.sk[1]>.3&&r.sk[1]<.7&&Math.abs(r.sk[2]-.3)<1e-3&&Math.abs(r.sk[3]-.3)<1e-3,JSON.stringify(r.sk));
 k.check('ombre a terra e pozze dei lampioni nello stesso programma',r.prog[0]>=0&&r.prog[0]===r.prog[1],JSON.stringify(r.prog));
 k.check('pioggia: sole sotto il 40%, più luce diffusa, ombre più morbide, meno riflesso sulla vernice',r.wet[0]<r.dry[0]*.4&&r.wet[1]>r.dry[1]*1.2&&r.dry[2]===1&&r.wet[2]>1.5&&r.wet[3]<r.dry[3]*.8&&r.soft,JSON.stringify([r.dry,r.wet,r.soft]));
 k.check('pioggia: nessun programma in più e nessuno shader fallito',r.pr[0]===r.pr[1]&&r.shf===0,JSON.stringify([r.pr,r.shf]));
 k.check('nessun errore',k.errors().length===0,k.errors().join('|'));await k.close()})();

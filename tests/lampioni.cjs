/* Lampioni (buildProps/knockLamp): ogni pezzo ha solo i lampioni giusti e knockLamp abbatte quello giusto.
 * Uso: node tests/lampioni.cjs [file]. Autrice: Nunzia. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const k=await kit.open({file:process.argv[2]||'src',q:1});await k.start('story');
 // con la distanza di Pasquale (instKeep) la copia completa e' in userData.M/N; senza, e' instanceMatrix
 const c=await k.eval(()=>{const L=ND.LAMPS,M=ND.LAMPM(),nc=L.filter(l=>l.cand).length,N=m=>m.userData.N!=null?m.userData.N:m.count;return{tot:L.length,nc,pole:N(M.pole),arm:N(M.arm),head:N(M.head),cand:N(M.cand)}});
 k.check('pali per tutti, bracci e teste solo ai normali, sfere solo ai candelabri',c.pole===c.tot&&c.arm===c.tot-c.nc&&c.head===c.arm&&c.cand===c.nc,JSON.stringify(c));
 const r=await k.eval(c0=>{const L=ND.LAMPS,M=ND.LAMPM(),A=m=>m.userData.M||m.instanceMatrix.array,isz=(m,j)=>{const a=A(m);return a[j*16]===0&&a[j*16+5]===0&&a[j*16+10]===0};const out=[];
  for(const f of[l=>l.cand,l=>!l.cand&&!l.wall,l=>l.wall]){const i=L.findIndex(l=>l.alive&&f(l));if(i<0)continue;const j=M.slot[i],p0=A(M.pole)[i*16+13];ND.knockLamp(i);
   out.push({i,cand:!!L[i].cand,ok:L[i].alive===0&&(L[i].cand?isz(M.cand,j):isz(M.arm,j)&&isz(M.head,j))&&(L[i].cand?!isz(M.cand,(j+1)%c0.cand):!isz(M.arm,(j+1)%c0.arm))&&A(M.pole)[i*16+13]!==p0})}
  return out},c);
 for(const o of r)k.check('lampione '+o.i+(o.cand?' (candelabro)':'')+' abbattuto, vicini intatti',o.ok);
 await k.sim(60);k.check('60 s dopo gli abbattimenti senza errori',!k.errors().length);await k.close()})();

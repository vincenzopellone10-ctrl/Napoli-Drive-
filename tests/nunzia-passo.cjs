/* Passo del personaggio (Nunzia): misura lo scivolamento del piede d'appoggio a 3 velocità (passante 1.3, camminata 2.8, corsa 6.6 m/s).
 * Per ogni fotogramma prende dalla matrice reale della scarpa (CR.shoe) il piede più basso; se è a terra (<6 cm) la sua velocità
 * sul terreno è lo scivolamento. Misura anche il contatto (quanti fotogrammi il piede più basso tocca terra) e l'ampiezza del rimbalzo del bacino.
 * Uso: node tests/nunzia-passo.cjs [src|index]   (esce 1 se supera le soglie) */
'use strict';
const kit=require('./kit.cjs');
// soglie: a passo (1.3 e 2.8 m/s) il piede resta fermo; in corsa c'e' la fase di volo (contatto minore) e un po' di scivolamento a inizio/fine appoggio
const SOGLIA=n=>n.startsWith('corsa')?{slipMedio:1.2,slipMax:3,contatto:.5}:{slipMedio:.2,slipMax:.7,contatto:.85};
(async()=>{
 const k=await kit.open({file:process.argv[2]||'src',q:1,log:false,seed:7});await k.start('story');await k.go('plebiscito');
 const out={};
 for(const [nome,jy,aux] of [['passante 1.3',.42,0],['camminata 2.8',.9,0],['corsa 6.6',1,1]]){
  const r=await k.eval(([jy,aux,nome])=>{const c=ND.P.ch;c.h=0;ND.CAM.yaw=0;ND.CAM.init=0;window.__offscreen=1;
   for(const v of ND.VEH)if(Math.hypot(v.x-c.x,v.z-c.z)<120){v.x+=4000;v.z+=4000} // via le auto vicine: la prova misura il passo, non gli investimenti
   const IN=ND.IN;IN.jx=0;IN.jy=jy;IN.aux=aux;
   const cr=ND.CR(),sh=cr.shoe.instanceMatrix.array,dt=1/60,i=c.i,res=[];let prev=null,nb=0,pelv=[],h0=c.h;
   for(let f=0;f<300;f++){for(const v of ND.VEH)if(Math.hypot(v.x-c.x,v.z-c.z)<25){v.x+=4000;v.z+=4000}ND.sim(dt);ND.charRender();if(f<60)continue;
    if(Math.abs(c.h-h0)>.02){h0=c.h;prev=null;continue} // urto contro un ostacolo (il personaggio gira di colpo): non e' passo, si salta il fotogramma
    h0=c.h;
    const p=[0,1].map(s=>{const o=(i*2+s)*16+12;return[sh[o],sh[o+1]-c.y,sh[o+2]]});
    const s=p[0][1]<=p[1][1]?0:1,pe=p[s];
    if(prev&&prev.s===s&&pe[1]<.06)res.push(Math.hypot(pe[0]-prev.p[0],pe[2]-prev.p[2])/dt);
    nb++;pelv.push(pe[1]);prev=pe[1]<.06?{s,p:pe}:null}
   return{spd:c.spd,res,nb,min:Math.min(...pelv),max:Math.max(...pelv)}},[jy,aux,nome]);
  // velocità del piede nel mondo = (spostamento piede)/dt; lo scivolamento e' la velocita' del piede a terra
  const v=r.res.filter(x=>x>=0),contatto=v.length/r.nb,m=v.reduce((a,b)=>a+b,0)/Math.max(1,v.length),mx=Math.max(...v);
  out[nome]={velocita:+r.spd.toFixed(2),slipMedio:+m.toFixed(3),slipMax:+mx.toFixed(3),contatto:+contatto.toFixed(2),piedeBasso:[+r.min.toFixed(3),+r.max.toFixed(3)]};
  await k.eval(()=>{ND.IN.jy=0;ND.IN.aux=0;ND.sim(1/60)});
 }
 console.log(JSON.stringify(out,null,1));
 for(const n in out){const o=out[n],S=SOGLIA(n);k.check(n+': scivolamento medio '+o.slipMedio+' m/s',o.slipMedio<=S.slipMedio);k.check(n+': scivolamento max '+o.slipMax+' m/s',o.slipMax<=S.slipMax);k.check(n+': contatto '+o.contatto,o.contatto>=S.contatto)}
 // 4 stili di camminata presenti tra i passanti (frettoloso, passeggio, anziano, spavaldo)
 const st=await k.eval(()=>{const s=new Set();for(const c of ND.CH)if(c.role==='civ'&&c.gst!=null)s.add(c.gst);return[...s].sort()});
 k.check('4 stili presenti tra i passanti: '+st.join(','),st.length===4);
 const e=await k.collect();k.check('nessun errore',!e.length,e.join('|'));
 process.exitCode=await k.close()?0:1;
})();

/* Bug (regola C8): auto e moto del traffico ferme per sempre (rapporto di Giuann, priorità 3).
 * Cause: (1) in aiDrive la moto vedeva il proprio passeggero/guidatore (c.ride===v) come ostacolo a 0 m davanti
 * e non ripartiva più, e chi stava dietro faceva la fila; (2) il clacson rimetteva ai.wait a 1, così il cambio di
 * strada dopo 14 s di attesa non scattava quasi mai.
 * (3) incroci in stallo: A aspetta B, B aspetta C, C aspetta A, per sempre.
 * Prova: in 3 punti fissi, 40 s simulati con __offscreen=1 (regola C4); conta i veicoli del traffico fermi > 20 s.
 * Prima della correzione (29/11): 22 su 132 (17%). Dopo: 1 su 142. Soglia: al massimo il 5% (chi è fermo perché il
 * giocatore sta in piedi in mezzo alla strada, o dietro un'auto parcheggiata in corsia, resta possibile).
 * Uso: node tests/bug-traffico-fermo.cjs [index|percorso.html] */
'use strict';
const kit=require('./kit.cjs');
(async()=>{
 const a=process.argv[2];
 const k=await kit.open({file:a==='index'?'index':a||'src',gl:false});
 await k.start('story');await k.sim(5);
 let tot=0,ferm=0;
 for(const pt of ['toledo','garibaldi','aversa']){
  await k.go(pt);
  const r=await k.eval(()=>{const T=new Map(),prev=window.__offscreen;window.__offscreen=1;
   try{for(let f=0;f<60*40;f++){ND.sim(1/60);for(const v of ND.VEH){if(v.state!=='traffic')continue;let e=T.get(v);if(!e){e={still:0,max:0,t:v.t};T.set(v,e)}
    if(Math.hypot(v.vx,v.vz)<.5){e.still++;if(e.still>e.max)e.max=e.still}else e.still=0}}}finally{window.__offscreen=prev}
   const stuck=[...T.values()].filter(e=>e.max>60*20).map(e=>e.t+' '+(e.max/60|0)+'s');return{tot:T.size,stuck}});
  tot+=r.tot;ferm+=r.stuck.length;k.log(kit.POINTS[pt].n+': '+r.tot+' veicoli visti, fermi più di 20 s: '+(r.stuck.join(', ')||'nessuno'));
 }
 k.check('traffico fermo più di 20 s al massimo nel 5% dei veicoli',tot>0&&ferm<=tot*.05,ferm+' su '+tot);
 await k.close();
})().catch(e=>{console.error(e);process.exit(1)});

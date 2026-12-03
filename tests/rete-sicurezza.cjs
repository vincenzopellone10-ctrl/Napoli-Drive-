/* Rete di sicurezza (passo 0 della decisione 0001, Rafele). Un solo browser (regola C2), circa 30 s.
 * 1) Contratto di window.ND: ogni ND.nome usato da tests/*.cjs (kit compreso) deve esistere nel gioco.
 *    Se una funzione usata dalle prove sparisce o cambia nome, questa prova lo dice prima delle altre.
 * 2) Colori: colore medio della parte alta (cielo, palazzi) e bassa (strada) dello schermo in 3 punti fissi
 *    (Quartieri alle 12, Plebiscito alle 12, Chiaia alle 22), confrontato con tests/colori-riferimento.json.
 *    Trova errori come "colori sbagliati" (es. sRGBEncoding mancante) che la prova di fumo non vede.
 * Uso: node tests/rete-sicurezza.cjs [index]        (senza argomento: src/napoli-drive.html)
 *      node tests/rete-sicurezza.cjs [index] --riferimento   riscrive i colori di riferimento: SOLO dopo un cambio
 *      di grafica voluto, dicendolo nel registro (prima/dopo). Tolleranza: 12 livelli su 255 per canale.
 *      Misure del 30/11: fra un giro e l'altro lo scarto è 0-5; con i colori delle texture rotti apposta (sRGB tolto) 27-103. */
'use strict';
const kit=require('./kit.cjs'),fs=require('fs'),path=require('path');
const RIF=path.join(__dirname,'colori-riferimento.json');
const TOLL=12;
const PUNTI=[['quartieri',12],['plebiscito',12],['chiaia',22]];
// Nomi di ND usati dalle prove: ND.nome, window.ND.nome, e i nomi presi con {a,b}=ND.
// Tranne i ripieghi facoltativi di kit.info() (ND.ren||ND.renderer||ND.R()): basta che ci sia ren.
const FACOLTATIVI=new Set(['renderer','R']);
function nomiUsati(){
 const n=new Set();
 for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.cjs')&&f!=='rete-sicurezza.cjs')){
  const s=fs.readFileSync(path.join(__dirname,f),'utf8');
  for(const m of s.matchAll(/\bND\.([A-Za-z_$][\w$]*)/g))n.add(m[1]);
  for(const m of s.matchAll(/\{([\w$\s,:]+)\}\s*=\s*(?:window\.)?ND\b/g))for(const p of m[1].split(','))if(p.trim())n.add(p.split(':')[0].trim());
 }
 return [...n].filter(x=>!FACOLTATIVI.has(x)).sort();
}
(async()=>{
 const file=process.argv.includes('index')?'index':'src',scrivi=process.argv.includes('--riferimento');
 const k=await kit.open({file,q:1,log:false});
 // 1) contratto
 const nomi=nomiUsati();
 const manca=await k.eval(n=>n.filter(x=>!(x in window.ND)),nomi);
 k.check('contratto di window.ND: '+nomi.length+' nomi usati dalle prove',!manca.length,manca.length?'mancano: '+manca.join(', '):'tutti presenti');
 // 2) colori
 await k.start('story');
 const mis={};
 for(const [p,h] of PUNTI){
  await k.go(p);
  await k.eval(h=>{const G=ND.G;G.gh=Math.floor(G.gh/24)*24+h;G.tod=h;ND.applyLight(h);ND.CAM.init=0;ND.CAM.yaw=0;ND.CAM.pitch=.18},h);
  await k.sim(1,{offscreen:false});
  // solo il mondo fermo: via traffico e passanti (fari e posizioni a caso cambierebbero il colore medio)
  await k.eval(()=>{for(const v of ND.VEH.slice())if(v!==ND.P.veh)ND.delVeh(v);for(const c of ND.CH)if(c!==ND.P.ch)c.on=false;ND.G.paused=true});/* pausa: il ciclo vivo del gioco (rAF) non rimette traffico e passanti mentre misuro */
  // telecamera con direzione fissa (a Chiaia a volte guardava il mare): 14 fotogrammi fermi, yaw e pitch rimessi a ogni giro
  mis[p]=await k.eval(()=>{for(let i=0;i<14;i++){/* il ciclo vivo del gioco rimette traffico e passanti fra una chiamata e l'altra: tolti a ogni fotogramma */for(const v of ND.VEH.slice())if(v!==ND.P.veh)ND.delVeh(v);for(const c of ND.CH)if(c!==ND.P.ch)c.on=false;ND.CAM.yaw=0;ND.CAM.pitch=.18;ND.drawFrame(1/60)/* drawFrame = instCull(1)+render: la potatura degli alberi a tempo (perf) non conta */}
   const c=ND.ren.domElement,W=64,H=32,g=document.createElement('canvas');g.width=W;g.height=H;
   const x=g.getContext('2d');x.drawImage(c,0,0,W,H);const d=x.getImageData(0,0,W,H).data;
   const med=(y0,y1)=>{let r=0,gg=0,b=0,n=0;for(let y=y0;y<y1;y++)for(let xx=0;xx<W;xx++){const i=(y*W+xx)*4;r+=d[i];gg+=d[i+1];b+=d[i+2];n++}return[r/n,gg/n,b/n].map(v=>Math.round(v))};
   const r={alto:med(0,H/2),basso:med(H/2,H)};ND.G.paused=false;return r});
 }
 const rif=fs.existsSync(RIF)?JSON.parse(fs.readFileSync(RIF,'utf8')):null;
 if(scrivi){
  const out={nota:'Colore medio RGB (0-255) in qualità Media, metà alta e metà bassa dello schermo 844x390. Si riscrive solo con --riferimento dopo un cambio di grafica voluto.',data:new Date().toISOString().slice(0,10),punti:mis};
  fs.writeFileSync(RIF,JSON.stringify(out).replace('"punti":{','"punti":{\n ').replace(/\},"/g,'},\n "')+'\n');console.log('riferimento scritto: '+RIF+'\n'+JSON.stringify(mis));
 }else if(!rif){k.check('colori: manca '+path.basename(RIF)+' (lancia con --riferimento)',0)}
 else for(const [p] of PUNTI)for(const parte of ['alto','basso']){
  const a=mis[p][parte],b=rif.punti[p]&&rif.punti[p][parte];
  const diff=b?Math.max(...a.map((v,i)=>Math.abs(v-b[i]))):999;
  console.log('colori '+p+' '+parte+': misurato '+a.join(',')+', riferimento '+(b?b.join(','):'?')+', scarto '+diff);
  k.check('colori '+p+' '+parte+' (scarto massimo '+TOLL+')',diff<=TOLL);
 }
 await k.collect();
 const ok=await k.close();
 console.log(ok?'RETE OK ('+file+')':'RETE FALLITA ('+file+')');
})().catch(e=>{console.error('RETE FALLITA:',e);process.exit(1)});

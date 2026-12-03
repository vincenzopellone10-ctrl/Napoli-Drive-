/* Nunzia: i tre veicoli nuovi (enduro = Transalp 750, tmax = T-Max, merc = Classe C AMG), Obiettivo 1 di docs/prompt/veicoli-comandi-camminata.md.
 * Controlla: dati (VT, NOMI, LOGHI con versione generica), creazione da ND, triangoli entro +30% del tipo di riferimento, +1 chiamata di disegno
 * per tipo solo se vicino (si contano le mesh dei veicoli visibili: le chiamate totali su Alta oscillano con le ombre a cascata) (mesh nascosta con 0 istanze), sagoma lontana giusta, pilota e posa in sella, concessionaria con scelta del colore,
 * officina con finitura, salvataggio, e che i tre tipi compaiano nel traffico entro 3 minuti di gioco col seme fisso.
 * Uso: node tests/nunzia-veicoli-nuovi.cjs [src|index] [qualità 0-2]. SwiftShader: gli fps non contano. */
'use strict';
const kit=require('./kit.cjs');
(async()=>{const file=process.argv[2]||process.env.ND_FILE||'src',q=process.argv[3]==null?1:+process.argv[3];
 const k=await kit.open({q,seed:4242,file});await k.start('story');await k.sim(1);
 const NEW=['enduro','tmax','merc'],REF={enduro:'msport',tmax:'scoot',merc:'sedan'};
 // 1. dati
 const d=await k.eval(()=>{const VT=ND.VT,L=ND.LOGHI,N=ND.NOMI,o={};for(const t of['enduro','tmax','merc']){const V=VT[t];o[t]=V?{n:V.n,L:V.L,W:V.W,two:!!V.two,cols:V.cols.length,cn:V.cn&&V.cn.length,fin:V.fin&&V.fin.length,lodF:V.lodF,lp:!!V.lp}:null}
  o.nomi=[N.hondaTransalp,N.yamahaTmax,N.mercedesClasseC];o.loghi=['mercedes','honda','yamaha'].map(b=>L[b]&&L[b].o.length>0&&L[b].g.length>0);o.gen=L.gen;
  o.deal=ND.DEAL.map(r=>r.map(e=>e.t+':'+e.p).join(','));const VR=ND.VR(),tri={};for(const t in VR)if(VR[t]&&VR[t].body)tri[t]=VR[t].body.geometry.attributes.position.count/3;o.tri=tri;return o});
 for(const t of NEW){const V=d[t];k.check(t+': dati in VT',V&&V.cols===V.cn&&V.cols===V.fin&&V.lp,JSON.stringify(V));
  k.check(t+': sagoma lontana '+(V.two?2:0),V.lodF===(V.two?2:0));
  const r=d.tri[t]/d.tri[REF[t]];k.check(t+': triangoli '+d.tri[t]+' entro +30% di '+REF[t]+' ('+d.tri[REF[t]]+')',r<=1.3,'rapporto '+r.toFixed(2))}
 k.check('nomi in NOMI e usati da VT',d.enduro.n===d.nomi[0]&&d.tmax.n===d.nomi[1]&&d.merc.n===d.nomi[2],d.nomi.join(' | '));
 k.check('LOGHI: originale e generico per le tre marche, originali attivi',d.loghi.every(Boolean)&&d.gen===0);
 k.check('concessionarie: tmax fascia 1, enduro e merc fascia 2',/tmax:12000/.test(d.deal[1])&&/enduro:13000/.test(d.deal[2])&&/merc:75000/.test(d.deal[2]),d.deal.join(' / '));
 // 2. traffico entro 3 minuti (seme fisso), con pilota sui due ruote
 await k.go('garibaldi');const seen={};let sec=0;
 const TMAX=180;
 while(sec<TMAX&&NEW.some(t=>!seen[t])){await k.sim(5);sec+=5;const r=await k.eval(()=>ND.VEH.filter(v=>v.state==='traffic'&&ND.VT[v.t].cn).map(v=>[v.t,!!(v.rider&&v.rider.on&&v.rider.ride===v),Math.hypot(v.vx,v.vz)]));for(const[t,rd,sp]of r)if(!seen[t])seen[t]={sec,rd,sp}}
 for(const t of NEW)k.check(t+': nel traffico entro '+TMAX+' s',!!seen[t]&&(t==='merc'||seen[t].rd),seen[t]?'dopo '+seen[t].sec+' s'+(t==='merc'?'':', pilota '+(seen[t].rd?'sì':'no')):'mai visto in '+TMAX+' s');
 // 3. chiamate di disegno: +1 per tipo quando è vicino, nascosto con 0 istanze; ruote multirazza in una sola mesh in più
 await k.go('plebiscito');
 const c=await k.eval(()=>{const VR=ND.VR(),P=ND.P,out={};window.__offscreen=1;const clr=()=>{for(const v of ND.VEH.slice())if(v.t!=='panda'&&ND.VT[v.t].cn||Math.hypot(v.x-P.x,v.z-P.z)<120&&!v.keepT)ND.delVeh(v)};clr();ND.G.paused=true;const ref=ND.addVeh('panda',P.x-6,P.z+6,.5,'free');ref.parked=1;ref.keepT=1;/*tiene accese ruote e fari comuni*/
  const cnt=()=>{ND.drawFrame(0);let n=0;for(const k in VR){const R=VR[k];for(const m of Array.isArray(R)?R:R&&R.isMesh?[R]:R?[R.body,R.bar]:[])if(m&&m.visible)n++}return n},base=cnt();out.base=base;out.hid=['enduro','tmax','merc'].every(t=>!VR[t].body.visible)&&!VR.wheels2.visible;
  for(const t of['tmax','enduro','merc']){clr();const v=ND.addVeh(t,P.x+5,P.z+5,.5,'free');if(!v){out[t]=null;continue}v.parked=1;out[t]={d:cnt()-base,vis:VR[t].body.visible,w2:VR.wheels2.visible,n:VR[t].body.count};
   v.x+=400;const far=ND.drawFrame(0);out[t].far=!VR[t].body.visible;out[t].lod=VR.lod[v.V.lodF].count>0;ND.delVeh(v)}
  ND.delVeh(ref);ND.G.paused=false;return out});
 k.check('con 0 istanze le mesh nuove sono nascoste',c.hid);
 for(const t of NEW){const o=c[t],w=t!=='tmax';k.check(t+': creato da ND, vicino = +'+(w?'2 mesh (carrozzeria e ruote '+(t==='merc'?'multirazza':'a raggi')+')':'1 mesh')+' visibili in più (1 chiamata ciascuna, più le passate delle ombre), lontano = sagoma',o&&o.d===(w?2:1)&&o.vis&&o.n===1&&o.far&&o.lod&&o.w2===w,JSON.stringify(o))}
 // 4. guida: il giocatore sale, posa propria del veicolo, il veicolo accelera
 for(const t of NEW){await k.go('plebiscito');const r=await k.eval(([t])=>{const P=ND.P;const v=ND.addVeh(t,P.x+9,P.z+2,0,'free');ND.enterVeh(v);ND.IN.jy=1;for(let i=0;i<120;i++)ND.sim(1/60);ND.IN.jy=0;const sp=Math.hypot(v.vx,v.vz);ND.render(1/60);const o={sp,st:P.ch.state,ok:P.veh===v,rp:!!v.V.rp};ND.exitVeh(1);ND.delVeh(v);return o},[t]);
  k.check(t+': si guida (2 s di gas)',r.ok&&r.sp>8&&(t==='merc'?r.st==='incar':r.st==='seat'&&r.rp),JSON.stringify(r))}
 // 5. concessionaria con scelta del colore, officina con finitura, salvataggio
 const b=await k.eval(()=>{const G=ND.G,P=ND.P;G.money=300000;const s={k:'dLux',x:P.x,z:P.z,fx:0,fz:1,id:'prova'};ND.shopOpen(s);const row=[...document.querySelectorAll('#panL *')].find(e=>e.textContent===ND.VT.merc.n);
  const btn=e=>{let r=e;while(r&&!r.querySelector('button'))r=r.parentElement;return r&&r.querySelector('button')};if(!row)return{err:'riga merc non trovata'};btn(row).click();
  const names=ND.VT.merc.cn.filter(n=>[...document.querySelectorAll('#panL *')].some(e=>e.textContent===n)).length;const r2=[...document.querySelectorAll('#panL *')].find(e=>e.textContent===ND.VT.merc.cn[1]);btn(r2).click();
  const en=G.cars[G.cars.length-1],v=P.lastVeh;const o={names,car:en&&en.t,c:en&&en.c===ND.VT.merc.cols[1],fin:en&&en.fin,veh:v&&v.t,vfin:v&&v.fin,money:G.money};
  ND.offOpen(s);const i=ND.OFP.findIndex(p=>p[2]===2),r3=[...document.querySelectorAll('#panL *')].find(e=>e.textContent===ND.OFP[i][0]);if(r3)btn(r3).click();o.pm=en.pm===i+1;o.fin2=en.fin;o.vfin2=v.fin;ND.panelClose();
  ND.save(1);const sv=ND.saveGet&&ND.saveGet();o.saved=JSON.stringify(sv||localStorage).includes('"fin":2');return o});
 k.check('concessionaria: scelta fra i 5 colori, compra il Grigio opaco con finitura opaca',!b.err&&b.names===5&&b.car==='merc'&&b.c&&b.fin===1&&b.veh==='merc'&&b.vfin===1,JSON.stringify(b));
 k.check('officina: vernice perlata applicata e ricordata nel salvataggio',b.pm&&b.fin2===2&&b.vfin2===2&&b.saved,JSON.stringify(b));
 await k.close()})();

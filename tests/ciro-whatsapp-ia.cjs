/* Ciro 17/12: WhatsApp "intelligente" senza internet. 38 messaggi realistici (italiano, napoletano, abbreviazioni, emoji): intenzione giusta e risposta del gruppo giusto;
 * memoria breve (domanda in sospeso -> sì/no, promessa del giocatore -> il giorno dopo ne parla), contesto del gioco nei copioni, salvataggio e ricaricamento,
 * "sta scrivendo…" e due messaggi di fila, niente ripetizioni recenti. uso: node tests/ciro-whatsapp-ia.cjs [src|index|percorso] */
const kit=require('./kit.cjs');
const M=[
 ['datony','Ciaooo 👋','sal','sal'],['michele','uè fratm','sal','sal'],['cristian','buonasera bello','sal','sal'],
 ['datony','come stai?','come','come'],['cristian','tt bn? che fai di bello','come','come'],['intu','tutto apposto?','come','come'],
 ['michele','addò staje mo?','dove','dove'],['cristian','dove sei?','dove','dove'],['intu','ndo ci vediamo?','dove','frig'],
 ['datony','a che ora apre il maj nott?','quando','quando'],['cristian','quando ci vediamo?','quando','quando'],
 ['michele','quanto ti devo?','quanto','quanto'],['intu','quanto costa un impianto?','quanto','quanto'],
 ['datony','xké nn rispondi?','perche','perche'],['cristian','pk sei così?','perche','perche'],
 ['michele','chi è stato?','chi','chi'],['intu','chi è zi peppe?','chi','chi'],
 ['datony','mi puoi fare un favore?','rich','rich'],['cristian','me serve na mano','rich','rich'],
 ['cristian','stasera usciamo?','usc','usc'],['intu','jesce stasera?','usc','usc'],['michele','jamme a fa nu giro','usc','imp'],['datony','usciamo stasera?','usc','inv'],
 ['datony','si','si','ok'],['michele','nono','no','ko'],['cristian','va bene dai','si','ok'],['intu','no grazie','no','ko'],
 ['datony','sei proprio un cretino','ins','ins'],['michele','statte zitto scemo','ins','ins'],
 ['cristian','sei un mito fratm','comp','comp'],['intu','grande gioele sei il migliore','comp','comp'],
 ['datony','grazie mille 🙏','graz','graz'],['cristian','grz fra','graz','graz'],
 ['michele','ridammi i soldi','soldi','rabbia'],['cristian','mi presti 50 euro?','soldi','soldi'],
 ['datony','hai fatto la consegna?','miss','miss'],['intu','c è un carico pronto?','miss','ci'],
 ['michele','la polizia mi sta cercando','pol','pol'],['cristian','ci sono le guardie a giugliano?','pol','polW',2],
 ['datony','boh','','ril'],['michele','asdfgh','','ril'],
 ['datony','🙅 Stasera nun bevo','no','ko'],['cristian','stasera non vengo','no','ko'],['datony','Ma chi sì tu','chi','chi']]; // Ciro 18/12: rifiuti (prima diventavano un invito) e la frase del capo
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844,seed:777});await k.start('story');await k.go('toledo');await k.sim(2);
const R=await k.eval(M=>{const G=ND.G,es=x=>x.replace(/[.*+?^$()|[\]\\]/g,'\\$&'),inG=(id,g,t)=>ND.WAS[id].g[g].some(x=>new RegExp('^'+es(x).replace(/\\?\{\w+\\?\}/g,'.+')+'$').test(t)),out=[];
 for(const[id,t,i,g,st]of M){const K=ND.waK(id);K.q=null;K.p=null;ND.W.stars=st|0;const r=ND.waReply(id,t,1).split('\n'),I=ND.waIntent(t).i||'';
  const ok=I===i&&ND.WA.lg===g&&(g==='ci'||inG(id,g,r[0]))&&(g!=='sal'||r.length===2&&ND.WAS[id].g[r[1]]===undefined);out.push({id,t,I,g:ND.WA.lg,ok,r:r.join(' / ')})}ND.W.stars=0;return out},M);
let bad=R.filter(x=>!x.ok);k.check(M.length+' messaggi: intenzione e gruppo di risposta giusti',bad.length===0,JSON.stringify(bad.slice(0,5)));
k.check('almeno 30 messaggi provati, 4 personaggi',M.length>=30&&new Set(M.map(m=>m[0])).size===4,M.length);
console.log('ESEMPI:\n'+R.filter((x,j)=>[0,6,13,24,33,37].includes(j)).map(x=>'  '+x.id+': "'+x.t+'" -> '+x.r).join('\n'));
// memoria: domanda del personaggio + sì -> appuntamento; il giorno dopo ne parla; promessa di soldi -> messaggio spontaneo il giorno dopo
const Mm=await k.eval(()=>{const G=ND.G,o={};for(const id in G.wa.k){G.wa.k[id].q=null;G.wa.k[id].p=null}
 ND.waSend('datony','Stasera Maj Nott? Viene?','inv');o.q=ND.waK('datony').q&&ND.waK('datony').q.g;const r1=ND.waReply('datony','sii',1);o.ok=ND.WA.lg==='ok';o.p=ND.waK('datony').p&&ND.waK('datony').p.k;
 const h0=G.gh;G.gh+=2;const r2=ND.waReply('datony','ciao',1).split('\n');o.same=r2.length===2;G.gh=h0+24;const r3=ND.waReply('datony','ue ciao',1).split('\n');o.pU=r3.length===3&&ND.WAS.datony.g.pU.some(x=>r3[0].indexOf(x.split('{')[0].slice(0,18))===0);o.done=ND.waK('datony').p.d===1;
 const r4=ND.waReply('datony','ciao',1).split('\n');o.once=r4.length===2;o.r3=r3[0];
 ND.waReply('michele','stasera ci vediamo al bar',1);o.mp=ND.waK('michele').p&&ND.waK('michele').p.k;
 ND.waReply('cristian','dimane te pavo tutto, giuro',1);o.cp=ND.waK('cristian').p&&ND.waK('cristian').p.k;const n0=ND.waMsgs('cristian').length;
 G.gh=Math.floor(G.gh/24)*24+24+11;G.tod=G.gh%24;G.wa.last=-99;ND.waK('michele').p=null;for(const id in G.wa.nx)G.wa.nx[id]=G.gh+50;ND.waTick();const L=ND.waMsgs('cristian');o.spont=L.length===n0+1&&ND.WAS.cristian.g.pS.some(x=>L[L.length-1].t.indexOf(x.split('{')[0].slice(0,16))===0)&&ND.waK('cristian').p.d===1;
 const K=ND.waK('michele');K.q={g:'ril',h:G.gh};K.p=null;ND.waReply('michele','no',1);o.no=ND.WA.lg==='ko';return o});
k.check('memoria: domanda di Datony, il giocatore dice sì -> risposta "ok" e appuntamento ricordato',Mm.q==='inv'&&Mm.ok&&Mm.p==='usc',JSON.stringify(Mm));
k.check('memoria: lo stesso giorno niente rimprovero; il giorno dopo lo dice una volta sola (3 messaggi, poi 2)',Mm.same&&Mm.pU&&Mm.done&&Mm.once,JSON.stringify(Mm));
k.check('memoria: "stasera ci vediamo" e "dimane te pavo" diventano promesse; il giorno dopo Cristian scrive lui dei soldi',Mm.mp==='usc'&&Mm.cp==='sold'&&Mm.spont,JSON.stringify(Mm));
k.check('memoria: "no" alla domanda in sospeso -> gruppo "ko"',Mm.no);
// contesto del gioco
const C=await k.eval(()=>{const G=ND.G;G.money=1234.56;G.delivered=7;ND.W.stars=3;G.tod=21.5;const o={t:ND.waCtx('{ora}|{soldi}|{zona}|{stelle}|{cons}|{meteo}|{tempo}')};const Q=[],P=[],Mi=[];
 for(let i=0;i<4;i++){Q.push(ND.waReply('datony','quanto costa?',1));P.push(ND.waReply('michele','ci sono le guardie?',1));Mi.push(ND.waReply('cristian','come va con le consegne?',1))}
 o.money=Q.some(x=>/€1\.?234\b/.test(x));o.stars=P.every(x=>ND.WAS.michele.g.polW.some(y=>x.indexOf(y.split('{')[0].slice(0,14))===0))&&P.some(x=>x.indexOf('3 stelle')>=0);o.cons=Mi.some(x=>x.indexOf('7 consegne')>=0);ND.W.stars=0;return o});
const ct=C.t.split('|');k.check('contesto: ora, soldi, quartiere, stelle, consegne, meteo, momento del giorno',ct[0]==='21:30'&&/^1\.?234$/.test(ct[1])&&ct[2]&&ct[2]!=='Napule'&&ct[3]==='3'&&ct[4]==='7'&&/^Cu st/.test(ct[5])&&ct[6]==='Stasera',C.t);
k.check('contesto dentro le risposte: soldi, stelle della polizia, consegne',C.money&&C.stars&&C.cons,JSON.stringify(C));
// niente ripetizioni recenti
const D=await k.eval(()=>{const A=[];for(let i=0;i<4;i++)A.push(ND.waReply('michele','come stai?',1));const B=[];for(let i=0;i<12;i++)B.push(ND.waReply('intu','boh',1));return{a:new Set(A).size,b:new Set(B).size}});
k.check('nessuna ripetizione recente (4 "come stai?" tutte diverse, 12 risposte di rilancio coprono tutto il gruppo)',D.a===4&&D.b>=4,JSON.stringify(D));
// salvataggio e ricaricamento
const S=await k.eval(()=>{const G=ND.G,o={};const K=ND.waK('datony');K.p={k:'usc',h:G.gh,d:0};K.q={g:'inv',h:G.gh};K.t='inv';const d=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d,'story');const K2=ND.G.wa.k.datony;o.same=K2.p&&K2.p.k==='usc'&&K2.q&&K2.q.g==='inv'&&K2.t==='inv';
 const d2=JSON.parse(JSON.stringify(ND.serialize()));delete d2.wa.k;ND.startGame(d2,'story');o.old=JSON.stringify(ND.G.wa.k.datony)==='{"t":"","q":null,"p":null}';
 const d3=JSON.parse(JSON.stringify(ND.serialize()));d3.wa.k={datony:{t:5,q:'x',p:{k:'boh',h:1}},michele:'rotto'};ND.startGame(d3,'story');o.bad=JSON.stringify(ND.G.wa.k.datony)==='{"t":"","q":null,"p":null}'&&ND.G.wa.k.michele.p===null;
 o.r=ND.G.wa.r.michele.length<=60;return o});
k.check('salvataggio: memoria uguale dopo il ricaricamento; salvataggi vecchi e rovinati ripuliti',S.same&&S.old&&S.bad&&S.r,JSON.stringify(S));
// "sta scrivendo…" e due messaggi di fila
const T0=await k.eval(()=>{for(const id in ND.G.wa.k)ND.G.wa.k[id].p=null;ND.G.wa.m.datony=[];const n=ND.waMsgs('datony').length;ND.waReply('datony','uè bella');return{n,ty:ND.WA.typing}});
await k.page.waitForTimeout(1500);const T1=await k.eval(()=>({n:ND.waMsgs('datony').length,ty:ND.WA.typing}));await k.page.waitForTimeout(3500);const T2=await k.eval(()=>({n:ND.waMsgs('datony').length,ty:ND.WA.typing}));
k.check('"sta scrivendo…" e saluto in due messaggi, uno dopo l\'altro',T0.ty==='datony'&&T1.n<=T0.n+2&&T2.n===T0.n+3&&T2.ty===null,JSON.stringify([T0,T1,T2]));
// Ciro 18/12 (bug del capo): scrivi mentre il contatto sta ancora scrivendo -> le sue risposte di prima arrivano prima della tua domanda, il messaggio "di carattere" dopo il saluto si scarta:
// l'ultima cosa che dice è la risposta alla domanda nuova (prima arrivava "Ogge nun bevo…" dopo "Ma chi sì tu")
const es=x=>x.replace(/[.*+?^$()|[\]\\]/g,'\\$&'),inGrp=async(id,g,t)=>k.eval(([id,g,t,es])=>{const f=new Function('x','return '+es)();return ND.WAS[id].g[g].some(x=>new RegExp('^'+f(x).replace(/\\?\{\w+\\?\}/g,'.+')+'$').test(t))},[id,g,t,es.toString()]);
const SEQ=[['Ciao','Ma chi sì tu'],['Stasera Maj Nott?','🙅 Stasera nun bevo','Ma chi sì tu']],SR=[];
for(const seq of SEQ){await k.eval(()=>{ND.G.wa.m.datony=[];for(const id in ND.G.wa.k){ND.G.wa.k[id].q=null;ND.G.wa.k[id].p=null}});for(const t of seq){await k.eval(t=>ND.waReply('datony',t),t);await k.page.waitForTimeout(900)}await k.page.waitForTimeout(6000);
 const L=await k.eval(()=>ND.waMsgs('datony').map(m=>({f:m.f,t:m.t})));const iq=L.map(m=>m.f?m.t:null).lastIndexOf(seq[seq.length-1]),after=L.slice(iq+1);SR.push({seq:seq.join(' + '),L:L.map(m=>(m.f?'TU: ':'DT: ')+m.t),after:after.length,chi:after.length===1&&await inGrp('datony','chi',after[0].t),ord:L.filter(m=>m.f).length===seq.length&&L[0].f===1&&L[1].f===0})}
console.log('SEQUENZE:\n'+SR.map(x=>'  '+x.seq+'\n    '+x.L.join('\n    ')).join('\n'));
k.check('domanda mentre il contatto scrive: le risposte vecchie arrivano prima, dopo "Ma chi sì tu" c\'è UNA sola risposta ed è del gruppo "chi"',SR.every(x=>x.chi&&x.ord),JSON.stringify(SR.map(x=>[x.after,x.chi,x.ord])));
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,300));await k.close()})();

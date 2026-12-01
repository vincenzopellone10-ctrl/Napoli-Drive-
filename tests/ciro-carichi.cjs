/* Ciro, 30/11: WhatsApp (copioni, niente ripetizioni, parole chiave, non letti, salvataggio) e missioni Carichinturchiati 1–5
 * giocate dall'inizio alla fine con ND.sim (window.__offscreen=1, regola C4): il giocatore viene spostato dove serve, le missioni no.
 * Più: fallimento e riorganizzazione, arresto in missione, uscita al menu a metà, dati vecchi o rotti.
 * Uso: node tests/ciro-carichi.cjs [index]   (ND_FILE=percorso per provare una copia) */
'use strict';
const kit=require('./kit.cjs');
const arg=process.argv[2]||process.env.ND_FILE||'src';
(async()=>{const k=await kit.open({file:arg,q:0});await k.start('story');
 // simula fino a che cond (testo JS) è vera, al massimo sec secondi di gioco; restituisce i secondi usati o -1
 const until=(cond,sec)=>k.eval(([c,s])=>{const f=new Function('return ('+c+')');const prev=window.__offscreen;window.__offscreen=1;try{for(let i=0;i<s*60;i++){if(f())return i/60;ND.sim(1/60)}return f()?s:-1}finally{window.__offscreen=prev}},[cond,sec]);
 const st=()=>k.eval(()=>ND.CI.cur?ND.CI.cur.st:(document.getElementById("notify").textContent||"nessuna")+" "+JSON.stringify(ND.G.ci.rec.slice(-1)));
 const tp=(x,z,inCar)=>k.eval(([x,z,c])=>{const P=ND.P;if(c&&P.veh){const v=P.veh;v.x=x;v.z=z;v.vx=v.vz=0;v.y=ND.groundY(x,z)}else{if(P.veh)ND.exitVeh(true);P.ch.x=x;P.ch.z=z;P.ch.y=ND.groundY(x,z)}ND.sim(1/60)},[x,z,inCar?1:0]);
 const org=n=>k.eval(n=>{const G=ND.G;G.delivered=Math.max(G.delivered,ND.CIM[n-1].need);G.ci.at=0;G.money=Math.max(G.money,6000);const b=ND.waActs('intu').find(a=>a.cls==='pri');if(!b)return'nessun pulsante';b.fn();return ND.CI.cur?ND.CI.cur.n:'non partita'},n);
 const car=()=>k.eval(()=>{const P=ND.P;if(P.veh&&!P.veh.V.two)return 1;const v=ND.addVeh('sedan',P.ch.x+3,P.ch.z,0,'free');ND.enterVeh(v);return!!P.veh});
 const killGang=()=>k.eval(()=>{for(const c of ND.GANG.foot)if(c.on&&!c.dead)ND.hitChar(c,999,c.x,c.z,false);ND.setStars(0)});
 // ---------- WhatsApp ----------
 const w=await k.eval(()=>{const r={},cnt=id=>{let t=0;for(const g in ND.WAS[id].g)t+=ND.WAS[id].g[g].length;return t};r.ids=ND.waList().map(c=>c.id).sort().join(',');r.n={datony:cnt('datony'),michele:cnt('michele'),intu:cnt('intu'),cristian:cnt('cristian')};
  const M=[];for(let i=0;i<30;i++)M.push(ND.waReply('michele','uè '+i,1));r.distM=new Set(M).size;const I=[];for(let i=0;i<25;i++)I.push(ND.waReply('intu','ciao '+i,1));r.distI=new Set(I).size;
  const D=[];for(let i=0;i<20;i++)D.push(ND.waReply('datony','ciao',1));r.dOk=D.every(t=>t&&!/\{d\}/.test(t));
  r.ruota=ND.WAS.michele.g.ruota.includes(ND.waReply('michele','Staje a ruota?',1));{const es=x=>x.replace(/[.*+?^$()|[\]\\{}]/g,'\\$&'),dr=ND.waReply('datony','Stasera Maj Nott?',1);r.drink=ND.WAS.datony.g.inv.some(t=>new RegExp('^'+t.split('{d}').map(es).join('.+')+'$').test(dr))}
  r.luce=ND.WAS.intu.g.luce.includes(ND.waReply('intu','Che lavoro hê fatto ogge?',1));r.pill=ND.WAS.cristian.g.pill.includes(ND.waReply('cristian','Nun tengo pilloline',1));
  r.len=ND.waMsgs('michele').length;ND.waSend('michele','prova');r.un=ND.waUnread();ND.waRead('michele');r.un2=ND.G.wa.u.michele;
  r.long=ND.waReply('datony','x'.repeat(500),1);r.longLen=ND.waMsgs('datony').slice(-2)[0].t.length;r.empty=ND.waReply('datony','   ',1);
  r.noBtn=!ND.waActs('intu').some(a=>a.cls==='pri');return r});
 k.check('WhatsApp: 4 contatti',w.ids==='cristian,datony,intu,michele',w.ids);
 k.check('copioni: Datony ≥40, Michele Oralota ≥60, Inturchiato ≥40, Cristian ≥20',w.n.datony>=40&&w.n.michele>=60&&w.n.intu>=40&&w.n.cristian>=20,JSON.stringify(w.n));
 k.check('Michele: 30 risposte di fila tutte diverse',w.distM===30,w.distM);k.check('Inturchiato: 25 risposte di fila tutte diverse',w.distI===25,w.distI);
 k.check('Datony: risposte con i drink al posto di {d}',w.dOk);
 k.check('parole chiave: ruota, drink, lavori da elettricista, pilloline',w.ruota&&w.drink&&w.luce&&w.pill,JSON.stringify([w.ruota,w.drink,w.luce,w.pill]));
 k.check('chat: massimo 40 messaggi, non letti e letti',w.len===40&&w.un>=1&&w.un2===0,JSON.stringify([w.len,w.un,w.un2]));
 k.check('testo lungo tagliato a 200, testo vuoto ignorato',w.longLen===200&&w.empty==='');
 k.check('niente pulsante missione prima di 5 consegne',w.noBtn);
 // risposta con il "sta scrivendo"
 const ty=await k.eval(()=>{let cb=0;ND.WA.cb=()=>cb++;const r=ND.waReply('michele','addò staje?');return{r:!!r,typing:ND.WA.typing}});await k.page.waitForTimeout(2500);
 const ty2=await k.eval(()=>{const m=ND.waMsgs('michele');return{typing:ND.WA.typing,last:m[m.length-1].f}});
 k.check('risposta dopo "sta scrivendo…"',ty.r&&ty.typing==='michele'&&ty2.typing===null&&ty2.last===0,JSON.stringify([ty,ty2]));
 // salvataggio: ritorno, dati vecchi, dati rotti
 const sv=await k.eval(()=>{const d=JSON.parse(JSON.stringify(ND.serialize()));const n=ND.waMsgs('michele').length;ND.startGame(d,'story');const r={same:ND.waMsgs('michele').length===n,ci:ND.G.ci.v===1};
  const old={v:4,t:1,money:50,bank:0,delivered:3};ND.startGame(old,'story');r.old=ND.G.ci.lv===0&&ND.waMsgs('datony').length===0&&ND.G.wa.v===1;
  ND.startGame(Object.assign({},old,{ci:'rotto',wa:{m:{michele:'no',datony:[{t:5},null,{t:'ok',f:1}]},u:{michele:'x'}}}),'story');r.bad=ND.G.ci.lv===0&&ND.waMsgs('michele').length===0&&ND.waMsgs('datony').length===1&&ND.G.wa.u.michele===0;
  ND.startGame(null,'story');return r});
 k.check('salvataggio: le chat tornano uguali',sv.same&&sv.ci);k.check('salvataggio vecchio senza dati nuovi: valori di partenza',sv.old);k.check('dati rotti ripuliti',sv.bad);
 await k.sim(2);
 // ---------- Missione 1 ----------
 k.check('M1: si organizza dal pulsante in chat',await org(1)===1);
 await k.eval(()=>ND.phoneClose&&ND.phoneClose());
 k.check('M1: arriva la Panda dell’Inturchiato',await until("ND.CI.cur&&ND.CI.cur.st==='wait'",150)>=0,await st());
 // fallimento e riorganizzazione
 const f1=await k.eval(()=>{ND.ciFail('prova');return{cur:ND.CI.cur,fail:ND.G.ci.fail,lv:ND.G.ci.lv}});k.check('M1: annullata, si può rifare',!f1.cur&&f1.fail===1&&f1.lv===0);
 k.check('M1: riorganizzata',await org(1)===1);k.check('M1: la Panda torna',await until("ND.CI.cur&&ND.CI.cur.st==='wait'",150)>=0,await st());
 const b1=await k.eval(()=>{const c=ND.CI.cur.car;const q=ND.ciCtx();if(q)q[1]();else ND.enterVeh(c);return{pas:ND.P.pas,st:ND.CI.cur.st,veh:ND.P.veh===c,gps:!!ND.gpsTarget()}});
 k.check('M1: salgo da passeggero (Sali in macchina)',b1.pas===1&&b1.veh&&b1.st==='ride'&&b1.gps,JSON.stringify(b1));
 const t1=await until("ND.CI.cur&&ND.CI.cur.st==='arrive'",420);const r1=await k.eval(()=>({w:ND.CI.cur&&ND.CI.cur.wrongDone|0,tt:ND.CI.cur&&Math.round(ND.CI.cur.tt)}));
 k.check('M1: guida lui fino alla meta (in meno di 7 minuti di gioco)',t1>=0,'secondi '+t1+', svolte sbagliate '+r1.w);
 k.check('M1: si inturchia almeno una volta (sbaglia strada)',r1.w>=1,r1.w);
 k.check('M1: la scena (furgone e 4 a terra)',await k.eval(()=>{const M=ND.CI.cur;return!!M.van&&M.van.dead&&M.npc.filter(c=>c.dead).length===4}));
 k.check('M1: poi carica',await until("ND.CI.cur&&ND.CI.cur.st==='load'",30)>=0);
 const l1=await k.eval(()=>{ND.exitVeh();const M=ND.CI.cur,P=ND.P;P.ch.x=M.van.x+2;P.ch.z=M.van.z+1;ND.sim(1/60);const q=ND.ciCtx();if(!q)return'niente tasto';const t=q[0];q[1]();return t+' / '+(ND.G.inv['Vape pen']|0)+' / '+ND.CI.cur.st});
 k.check('M1: "Carica le vape pen": +9000',/9000 \/ flee$/.test(l1)&&/Carica/.test(l1),l1);
 await k.eval(()=>{const c=ND.CI.cur.car,P=ND.P;P.ch.x=c.x+2;P.ch.z=c.z;ND.sim(1/60);const q=ND.ciCtx();if(q)q[1]();else ND.enterVeh(c)});
 k.check('M1: si scappa e lui ti lascia: missione compiuta',await until('!ND.CI.cur',120)>=0,await st());
 const e1=await k.eval(()=>({lv:ND.G.ci.lv,pas:ND.P.pas,svapo:ND.PREMC.some(p=>p.id==='svapo')&&ND.G.pc.svapo===1,inv:ND.G.inv['Vape pen']|0,cred:ND.G.ci.cred}));
 k.check('M1: livello 1, cliente ’O Svapatore sbloccato, vape pen addosso',e1.lv===1&&e1.svapo&&e1.inv===9000&&e1.pas===0,JSON.stringify(e1));
 const vp=await k.eval(()=>{const n=4000;let a=0,b=0;for(let i=0;i<n;i++)if(ND.ordProduct().n==='Vape pen')a++;ND.G.ci.sold=150;for(let i=0;i<n;i++)if(ND.ordProduct().n==='Vape pen')b++;ND.G.ci.sold=0;return[a/n,b/n]});
 k.check('vape pen: chieste spesso, e di più quando si sparge la voce',vp[0]>=.15&&vp[1]>=.5&&vp[1]>vp[0],vp.map(x=>x.toFixed(2)).join(' → '));
 // ---------- Missione 2 ----------
 const m0=await k.eval(()=>ND.G.money+ND.G.bank);k.check('M2: si organizza e si pagano €3000',await org(2)===2&&await k.eval(m=>Math.round(m-ND.G.money-ND.G.bank),Math.max(m0,6000))===3000);
 await k.sim(.5);const F=await k.eval(()=>ND.CI.cur.F);await tp(F.x+4,F.z+4);await car();
 k.check('M2: lo passi a prendere a Frignano in macchina',await until("ND.CI.cur&&ND.CI.cur.st==='nav'",15)>=0,await st());
 k.check('M2: niente GPS, naviga lui',await k.eval(()=>ND.gpsTarget()===null));
 await k.sim(2);const nav=await k.eval(()=>{const M=ND.CI.cur;return{T:!!M.T,miss:M.miss}});k.check('M2: il navigatore trova la prossima svolta',nav.T,JSON.stringify(nav));
 const D=await k.eval(()=>ND.CI.cur.D);await tp(D.x+3,D.z+3,1);
 k.check('M2: arrivati in ritardo, arriva la volante e se lo porta',await until("ND.CI.cur&&ND.CI.cur.st==='follow'",90)>=0,await st());
 let ok2=-1;for(let i=0;i<90&&ok2<0;i++){await k.eval(()=>{const pc=ND.CI.cur&&ND.CI.cur.pol,v=ND.P.veh;if(pc&&v){const b=pc.h+Math.PI;v.x=pc.x+Math.sin(b)*35;v.z=pc.z+Math.cos(b)*35;v.vx=v.vz=0}});ok2=await until("!ND.CI.cur||ND.CI.cur.st==='bar'",2)}
 k.check('M2: segui la volante fino al bar',await st()==='bar',(await st())+' — '+await k.eval(()=>JSON.stringify(ND.CI.cur&&ND.CI.cur.pol?{veh:!!ND.P.veh,d:Math.round(Math.hypot(ND.CI.cur.pol.x-ND.P.x,ND.CI.cur.pol.z-ND.P.z)),dB:Math.round(Math.hypot(ND.CI.cur.pol.x-ND.CI.cur.B.x,ND.CI.cur.pol.z-ND.CI.cur.B.z)),ai:!!ND.CI.cur.pol.ai}:0)+' '+document.getElementById('notify').textContent+' / '+JSON.stringify(ND.G.ci.rec.slice(-1))));
 if(await st()!=='bar'){await k.close();return}
 const o2=await k.eval(()=>{const M=ND.CI.cur,pc=M.pol,P=ND.P;const v=P.veh;ND.exitVeh(true);v.x=pc.x+Math.cos(pc.h)*7;v.z=pc.z-Math.sin(pc.h)*7;P.ch.x=pc.x+Math.cos(pc.h)*2.5;P.ch.z=pc.z-Math.sin(pc.h)*2.5;ND.sim(1/60);const q=ND.ciCtx();if(!q)return'niente tasto';q[1]();return ND.CI.cur.st+' '+(ND.G.inv['Frignano Kush']|0)});
 k.check('M2: "Apri lo sportello": riprendi l’Inturchiato e 1500 Frignano Kush',/^grab 1500/.test(o2),o2);
 await k.eval(()=>{const v=ND.P.lastVeh;ND.enterVeh(v)});k.check('M2: l’Inturchiato risale con te',await until("ND.CI.cur&&ND.CI.cur.rider",20)>=0);
 const B=await k.eval(()=>ND.CI.cur.B);await tp(B.x+260,B.z,1);await k.eval(()=>{const P=ND.P,n=ND.nearNode(P.x,P.z);if(n){P.veh.x=n.x;P.veh.z=n.z}});
 k.check('M2: scappate: missione compiuta',await until('!ND.CI.cur',5)>=0&&await k.eval(()=>ND.G.ci.lv)===2,await st());
 // ---------- Missione 3 ----------
 k.check('M3: si organizza',await org(3)===3);await k.sim(.5);const S=await k.eval(()=>ND.CI.cur.S);await tp(S.x+3,S.z+3,1);
 k.check('M3: alla sagra lui fa il palo e s’addorme: rubano il furgone',await until("ND.CI.cur&&ND.CI.cur.st==='chase'",30)>=0,await st());
 await k.eval(()=>{ND.CI.cur.van.hp=140});k.check('M3: furgone fermato, escono armati',await until("ND.CI.cur&&ND.CI.cur.st==='fight'",3)>=0);
 await killGang();k.check('M3: scontro vinto',await until("ND.CI.cur&&ND.CI.cur.st==='load'",10)>=0,await st());
 const l3=await k.eval(()=>{const M=ND.CI.cur,P=ND.P;if(P.veh)ND.exitVeh(true);P.ch.x=M.van.x+2.5;P.ch.z=M.van.z;ND.sim(1/60);const q=ND.ciCtx();if(!q)return'niente tasto';q[1]();return ND.CI.cur.st});
 k.check('M3: ripresa la roba',l3==='dep',l3);const H=await k.eval(()=>ND.POI.home);await tp(H.x+1,H.z+1);
 k.check('M3: al deposito: missione compiuta',await until('!ND.CI.cur',3)>=0&&await k.eval(()=>ND.G.ci.lv===3&&(ND.G.dep.Amnesia|0)>=3000),await st());
 // ---------- Missione 4 ----------
 k.check('M4: si organizza',await org(4)===4);await k.sim(.5);const Wp=await k.eval(()=>ND.CI.cur.W);await tp(Wp.x+3,Wp.z+3);
 k.check('M4: blackout',await until("ND.CI.cur&&ND.CI.cur.st==='dark'",15)>=0&&await k.eval(()=>/brightness/.test(document.getElementById('c').style.filter)));
 const l4=await k.eval(()=>{const M=ND.CI.cur,P=ND.P;P.ch.x=M.tab.x+1;P.ch.z=M.tab.z;ND.sim(1/60);const q=ND.ciCtx();if(!q)return'niente tasto';q[1]();return ND.CI.cur.st+' '+(ND.G.inv.Crumble|0)});
 k.check('M4: bomboniere col fiocco verde: 300 Crumble',/^run 3\d\d/.test(l4),l4);
 k.check('M4: torna la luce, carabiniere: 3 stelle',await until('ND.W.stars>=3',5)>=0&&await k.eval(()=>document.getElementById('c').style.filter==='none'));
 await k.eval(()=>ND.setStars(0));k.check('M4: seminata la polizia: missione compiuta',await until('!ND.CI.cur',3)>=0&&await k.eval(()=>ND.G.ci.lv)===4);
 // ---------- arresto in missione e uscita a metà ----------
 k.check('M5: si organizza',await org(5)===5);
 const bu=await k.eval(()=>{ND.busted();return{cur:ND.CI.cur,lv:ND.G.ci.lv}});k.check('arresto in missione: la missione salta, si può rifare',!bu.cur&&bu.lv===4);
 k.check('M5: riorganizzata',await org(5)===5);
 const rr=await k.eval(()=>{const d=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d,'story');return{cur:ND.CI.cur,pas:ND.P.pas,lv:ND.G.ci.lv}});k.check('uscita a metà: al rientro nessuna missione in corso, si riorganizza',!rr.cur&&rr.pas===0&&rr.lv===4);
 // ---------- Missione 5 ----------
 k.check('M5: si organizza di nuovo',await org(5)===5);await k.sim(.5);const Q=await k.eval(()=>ND.CI.cur.Q);await tp(Q.x+4,Q.z+4);await car();await tp(Q.x+4,Q.z+4,1);
 k.check('M5: al Porto, prima ondata',await until("ND.CI.cur&&ND.CI.cur.st==='w1'",15)>=0,await st());await killGang();
 k.check('M5: seconda ondata',await until("ND.CI.cur&&ND.CI.cur.st==='w2'",10)>=0,await st());await killGang();
 k.check('M5: carico pronto',await until("ND.CI.cur&&ND.CI.cur.st==='load'",10)>=0,await st());
 const l5=await k.eval(()=>{const M=ND.CI.cur,P=ND.P;const v=P.veh;ND.exitVeh(true);v.x=M.van.x+6;v.z=M.van.z;P.ch.x=M.van.x+2.5;P.ch.z=M.van.z;ND.sim(1/60);const q=ND.ciCtx();if(!q)return'niente tasto';q[1]();return ND.CI.cur.st+' '+ND.W.stars});
 k.check('M5: caricato, arrivano le guardie',/^serra [3-5]/.test(l5),l5);
 const SR=await k.eval(()=>ND.POI.serra);await tp(SR.x+12,SR.z);await k.sim(1);k.check('M5: alla serra con le guardie dietro non finisce',await st()==='serra');
 await k.eval(()=>ND.setStars(0));await tp(SR.x+3,SR.z);
 k.check('M5: alla serra senza guardie: missione compiuta',await until('!ND.CI.cur',3)>=0&&await k.eval(()=>ND.G.ci.lv)===5);
 const e5=await k.eval(()=>({sup:ND.SUP?ND.SUP.some(s=>s.id==='intuv'):null,ok:ND.G.sup.intuv,next:ND.ciNext(),chat:ND.waReply('intu','jamme a fa’ nu carico',1)}));
 k.check('dopo la 5: l’Inturchiato fornitore di vape pen su Telegram',(e5.sup===null||e5.sup)&&e5.ok===1&&e5.next===null,JSON.stringify(e5));
 const sv5=await k.eval(()=>{const d=JSON.parse(JSON.stringify(ND.serialize()));ND.startGame(d,'story');const a=ND.G.ci.lv===5&&ND.PREMC.some(p=>p.id==='svapo');ND.startGame(null,'story');return a&&!ND.PREMC.some(p=>p.id==='svapo')&&ND.G.ci.lv===0});
 k.check('salvataggio con 5 missioni; partita nuova da zero',sv5);
 await k.sim(3);
 await k.close()})();

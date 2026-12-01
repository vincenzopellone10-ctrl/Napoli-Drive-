// ================= CARICHINTURCHIATI: MISSIONI CON L’INTURCHIATO (Ciro) =================
// Progetto: docs/gameplay/carichinturchiati.md. Si organizzano su WhatsApp con l'Inturchiato (Gioele).
// G.ci si salva (versione 1, la ripulisce ciNorm). CI.cur (missione in corso) NON si salva: si azzera in resetRun e al rientro la missione si riorganizza.
const VAPE='Vape pen';
const CIM=[{n:1,t:'’O passaggio',need:5,cost:0,p:VAPE,q:9000},{n:2,t:'’O navigatore',need:9,cost:3000,p:'Frignano Kush',q:1500},{n:3,t:'’A sagra',need:14,cost:4500,p:'Amnesia',q:3000},{n:4,t:'’O matrimonio',need:20,cost:3000,p:'Crumble',q:300},{n:5,t:'’O carico d’ ’a vita',need:26,cost:0,p:VAPE,q:6000}];
const CIO={
 1:{ask:'Fra’, tengo n’amico, Ciccio ’o Svapo: 3000 vape pen 99% THC a 10 euro l’una. ’E vennimmo a 50! Guido je, te vengo a piglià cu ’a Panda mia. Quanno si’ pronto scrivime “jamme”.',
  plan:['Perfetto! L’appuntamento cu Ciccio è alle {h}. Te vengo a piglià addò staje. Nun te movere… cioè, muovete, ma nun troppo.','’E sorde ’e mette Ciccio, pagamento alla consegna. Tu viene pe’ fa’ paura. Tieni ’a faccia giusta.'],
  ok:'Ciccio… pace all’anema soja. Però ’e vape pen mo’ so’ ’e noste. Vinnele a 30, ca a stu prezzo ’a gente ’e vo’ tutte.',fail:'Scusa fra’, me so’ inturchiato. Quanno vuò ce riprovammo.'},
 2:{ask:'Fra’, sta vota nun facimmo tardi: guide tu! Passame a piglià a Frignano. Te porto addò ’o Biondo: 1500 Frignano Kush a 2 euro. Servono 3000 euro.',
  plan:['Affare fatto! T’aspetto a Frignano. Te faccio ’a strada cu ’o navigatore d’ ’o telefono mio, accussì nun ce perdimmo.','Viene cu na machina, eh. ’Ncopp’ ’o motorino nun ce saglio: tengo ’e vertigini.'],
  ok:'’O Biondo dice ca simme ’e clienti cchiù strane ca ha maie avuto. ’A prossima vota guido je. No, aspié…',fail:'Me so’ addurmuto ’n’ata vota. ’E sorde ’e tengo da parte: quanno vuò ce riprovammo, senza pavà n’ata vota.'},
 3:{ask:'Fra’, a Frignano ce sta ’a sagra d’ ’a salsiccia. Int’ ’o casino nisciuno guarda: 3000 Amnesia a 1,50. Servono 4500 euro. Je faccio ’o palo!',
  plan:['T’aspetto ’a sagra. Porta famma e na machina.','Je faccio ’o palo. ’O palo cchiù sveglio ’e Frignano. Fidate.'],
  ok:'Scusa p’ ’o suonno, fra’. Ma ’a salsiccia era bbona, eh?',fail:'’E Cinghiale s’hanno pigliato tutto… ’e sorde però stanno da parte. Riproviamo quanno vuò.'},
 4:{ask:'Fra’, m’hanno chiammato a fa’ ’e luce a nu matrimonio a Aversa. ’O carico sta mmiezo ’e bomboniere: 300 Crumble a 10 euro. Servono 3000 euro. Viene?',
  plan:['Porta ’a giacca, ca è nu matrimonio. E porta na machina veloce. Nun saccio pecché, ma portala.','Je attacco ’e luce, tu piglie ’e bomboniere cu ’o fiocco verde. Chille cu ’o fiocco russo so’ confetti overe.'],
  ok:'’E spose dicono ca è stato ’o matrimonio cchiù bello d’ ’a vita lloro. Pure ’o carabiniere s’è divertito.',fail:'Nu disastro, fra’. ’A sposa me cerca ancora. ’E sorde stanno da parte.'},
 5:{ask:'Fra’, chist’è ’o carico d’ ’a vita: 6000 vape pen ’o Porto. Gratis, l’aggio vinte a carte. Doppo ’e vape pen t’’e venno je, tutte ’e vote ca vuò.',
  plan:['T’aspetto ’o Porto. Porta na machina grossa e tutte ’e pistole ca tiene. ’E carte ’e vinciette a Iron, e Iron nun sape perdere.','Doppo ’o Porto purtammo tutto ’a serra ’e Frignano. Senza guardie appriesso, mi raccomando.'],
  ok:'Simme ’e meglio! Da mo’ ’nnanze ’e vape pen t’’e venno je ’ncopp’ a {telegram}. Prezzo d’amico.',fail:'Iron s’ha pigliato tutto… pe’ mo’. Riproviamo quanno vuò.'}};
// chiacchiere in macchina, svolte sbagliate, ritrovata la strada
const CIT=['Mo’ te porto pe’ na scorciatoia. È cchiù longa, ma è cchiù bella.','Stu navigatore parla troppo veloce. Je ’o tengo a mezza velocità.','Aspié, chesta strada ’a cunosco… no, era n’ata.','Tu ’o ssaje ca je guido meglio quanno so’ stanco? Pecché vaco chiano.','Na vota aggio fatto ’o giro ’e Napule pe’ ghì a Frignano. Ce aggio miso tre ore e na pizza.','Nun guardà ’o tachimetro, ca se mette scuorno.','Si vide na guardia, fa’ ’a faccia ’e chi va a messa.','Ciccio ’o Svapo è nu bravo guaglione. Pure ’a nonna soja svapa.','Sta Panda tene 300.000 chilometri. 200.000 l’ha fatte ’a cainata mia, ’e cchiù brutte.','Pecché me guarde accussì? Je sto lucidissimo. Lucido comm’ a nu cerino.','Aiere aggio fatto ’o lavoro a na signora: mo’ quanno appiccia ’a luce parte ’a lavatrice. Bello, no?','Mo’ giro a destra… o a sinistra. Vabbuò, giro.'];
const CIW=['Aspié… era a destra? Vabbuò, ormai…','Uh! Aggio pigliato ’a strada d’ ’a zia mia. Pe’ abitudine.','Chesta nun è ’a strada… però è bella, eh?','’O navigatore dice “ricalcolo”. Pure je sto ricalcolanno ’a vita mia.','Me so’ inturchiato nu mumento. Mo’ me ripiglio. Forse.'];
const CIF=['Ah, eccoce! Mo’ saccio addò stammo. Quasi.','Ok, ricalcolato. Sta vota è chella bona.','Jamme, jamme, simme quasi arrivate… cchiù o meno.'];
const CI={cur:null,sayT:0};
const INTUD={shirt:0x8a7a5a,pant:0x3d3d3d,skin:0xdcae88,hair:0x77736d,shoe:0x3a2a1e,hairSt:2,beardSt:1,beard:1,ws:1.18,hs:.99};
const COPD=()=>({shirt:0x22346a,pant:0x1b2647,skin:sp(SKIN),hair:0x141c38,hat:0x1b2647,shoe:0x111111,hairSt:1,ws:sr(.95,1.15)});
function ciNorm(d){const o={v:1,lv:0,at:0,fail:0,sold:0,told:0,cred:0,rec:[]};if(!d||typeof d!=='object'||Array.isArray(d))return o;
 o.lv=cl(d.lv|0,0,CIM.length);o.at=isFinite(d.at)?+d.at:0;o.fail=Math.max(0,d.fail|0);o.sold=Math.max(0,d.sold|0);o.told=cl(d.told|0,0,CIM.length);o.cred=Math.max(0,+d.cred||0);
 o.rec=Array.isArray(d.rec)?d.rec.filter(r=>r&&isFinite(r.n)).slice(-10).map(r=>({n:r.n|0,h:+r.h||0,ok:r.ok?1:0})):[];return o}
function ciNext(){return G.ci&&G.ci.lv<CIM.length?CIM[G.ci.lv]:null}
function ciReady(){const m=ciNext();return!!m&&!CI.cur&&G.mode==='story'&&G.delivered>=m.need&&G.gh>=G.ci.at}
function ciCheck(){const m=ciNext();if(!m||CI.cur||!ciReady()||G.ci.told===m.n)return;G.ci.told=m.n;waSend('intu',CIO[m.n].ask)}
// risposta dell'Inturchiato quando gli scrivi di carichi e missioni (null = risponde il copione)
function ciChat(t){if(!/caric|mission|jamm|andiam|pront|affar|vape|svap|organizz/i.test(t))return null;const m=ciNext();
 if(CI.cur)return pick(['Stammo già facenno ’o carico, fra’! Concentrate!','Mo’ nun scrivere, ca stammo lavoranno. Je so’ concentrato. Zzz… no, so’ sveglio.']);
 if(!m)return'Carichi? Mo’ ’e vape pen t’’e venno je ’ncopp’ a {telegram}. Je mo’ me riposo: aggio fatto ’o carico d’ ’a vita.';
 if(G.mode!=='story')return'Mo’ staje a fa’ ’o turista. Quanno turne a lavorà, parlammo.';
 if(G.delivered<m.need)return'Tengo nu carico pe’ te, ma prima fatte cunoscere: fa’ n’ati '+(m.need-G.delivered)+' consegne e te chiammo je.';
 if(G.gh<G.ci.at)return'Fra’, aggio appena fatto nu carico, mo’ dormo. Riscrivime tra '+Math.max(1,Math.ceil(G.ci.at-G.gh))+' ore.';
 if(/jamm|andiam|pront|organizz/i.test(t)){setTimeout(()=>{if(!CI.cur&&ciReady())ciOrganize(1)},1200);return'Jamme! Mo’ te scrivo ’e dettagli.'}
 G.ci.told=m.n;return CIO[m.n].ask}
function ciFill(t){return t.replace('{h}',hhmm(G.gh+1))}
// organizza la missione pronta (dal pulsante o scrivendo "jamme"): paga (o usa il credito di una missione fallita) e parte quando chiudi il telefono
function ciOrganize(quiet){const m=ciNext();if(!m||CI.cur||!ciReady())return;const due=Math.max(0,m.cost-(G.ci.cred||0));
 if(due>0&&!pay(due)){if(!quiet)waPush('intu','Jamme a fa’ ’o carico!',1);waPush('intu','Fra’, servono €'+fmt(due)+' (contante più banca). Quanno ’e tiene, scrivime.',0);if(WA.cb)WA.cb('intu');return}
 G.ci.cred=m.cost;if(due){AU.cash();hudMoney()}if(!quiet)waPush('intu','Jamme! Carichinturchiati '+m.n+': ce stongo.',1);for(const l of CIO[m.n].plan)waPush('intu',ciFill(l),0);if(WA.cb)WA.cb('intu');
 if(G.ord){if(G.ord.ped)G.ord.ped.client=0;G.ord=null}CI.cur={n:m.n,st:'start',t:0,tt:0,npc:[],veh:[],paid:m.cost,obj:'',gps:undefined,say:rnd(6,9)};notify('Carichinturchiati '+m.n+': '+m.t);hudObj();save(1)}
function ciObj(t){if(CI.cur){CI.cur.obj=t;hudObj()}}
function ciGps(p){if(CI.cur){CI.cur.gps=p?{x:p.x,z:p.z}:null;gpsNow()}}
function ciSay(t,who,v){if(!t)return;t=conNomi(t);bubble(who||'L’Inturchiato',t);speak(t,v||'intu');CI.sayT=G.t+Math.max(3.2,t.length*.065)}
function ciFree(){return G.t>=CI.sayT&&!DLG.on}
// personaggi delle missioni: passanti presi in prestito (ruolo 'ci', niente pedAI); l'Inturchiato è sempre INTU.c
function ciNPC(name,d,x,z,h){const c=freeCiv();if(!c)return null;c.oname=c.oname||c.name;c.role='ci';c.res=1;c.on=1;c.hp=100;c.dead=0;c.gang=0;c.flee=0;c.fight=0;c.req=null;c.client=0;c.busw=null;c.ride=null;c.loop=null;c.pin=0;c.pose=null;c.state='walk';c.spd=0;c.talk=0;
 dress(c,d);c.name=name;c.x=x;c.z=z;c.y=groundY(x,z);c.h=h||0;CI.cur.npc.push(c);return c}
function ciIntu(x,z,h){const c=INTU.c;if(!c)return null;CI.cur.useI=1;c.on=1;c.hp=100;c.dead=0;c.flee=0;c.fight=0;c.pin=0;c.pose=null;c.state='walk';c.spd=0;c.nod=0;c.lean=0;c.loop=null;c.name='L’Inturchiato';dress(c,Object.assign({prop:'beer'},INTUD));c.x=x;c.z=z;c.y=groundY(x,z);c.h=h||0;return c}
function ciCorpse(c){c.state='down';c.dead=1;c.hp=0;c.t=1e9;c.spd=0;c.pose=null;BLOODS.push({x:c.x,z:c.z,y:groundY(c.x,c.z),s:1.2,a:Math.random()*6});if(BLOODS.length>40)BLOODS.shift()}
function ciWalk(c,tx,tz,dt,s){const dx=tx-c.x,dz=tz-c.z,d=hyp(dx,dz);if(d<.6){c.spd=0;return true}const v=Math.min(d,(s||1.6)*dt);c.x+=dx/d*v;c.z+=dz/d*v;c.y=groundY(c.x,c.z);c.h=Math.atan2(dx,dz);c.spd=s||1.6;c.ph=(c.ph||0)+c.spd*dt*3.2;return false}
// se i posti di quel tipo sono tutti presi, libera la macchina del traffico più lontana (mai quella del giocatore)
function ciCar(t,x,z,h,col){let v=addVeh(t,x,z,h,'ci',col);if(!v){let o=null,b=0;for(const q of VEH)if(q.t===t&&q!==P.veh&&q!==P.lastVeh&&!q.ci&&(q.state==='traffic'||q.parked&&!q.moved)){const d=hyp(q.x-P.x,q.z-P.z);if(d>b){b=d;o=q}}if(o){delVeh(o);v=addVeh(t,x,z,h,'ci',col)}}if(!v)return null;v.drv='ci';v.ci=1;CI.cur.veh.push(v);return v}
// punto di strada tra r0 e r1 da p; far = lontano almeno far.d da far; from = nodo da cui ci deve essere un percorso (le reti di strade non sono tutte collegate)
function ciReach(a,b){return a===b||(astar(a,b)||[]).length>1}
function ciNode(p,r0,r1,far,from){let C=nodesNear(p.x,p.z,r0,r1).filter(n=>!solidAt(n.x,n.z));if(far)C=C.filter(n=>hyp(n.x-far.x,n.z-far.z)>=far.d);
 for(let i=0;i<12&&C.length;i++){const n=C.splice((Math.random()*C.length)|0,1)[0];if(!from||ciReach(from,n))return{x:n.x,z:n.z,n}}const n=nearNode(p.x,p.z);return n?{x:n.x,z:n.z,n}:{x:p.x,z:p.z,n:null}}
// meta scelta sulla lunghezza vera della strada (in campagna e ad Aversa le strade girano molto): percorso tra L0 e L1 metri da 'from' (nodo)
function ciPathLen(R){let L=0;for(let i=1;i<R.length;i++)L+=hyp(R[i].x-R[i-1].x,R[i].z-R[i-1].z);return L}
function ciNodeL(from,r0,r1,L0,L1){const C=nodesNear(from.x,from.z,r0,r1).filter(n=>!solidAt(n.x,n.z));let best=null,bd=1e9;
 for(let i=0;i<16&&C.length;i++){const n=C.splice((Math.random()*C.length)|0,1)[0],R=astar(from,n);if(R.length<2)continue;const L=ciPathLen(R);if(L>=L0&&L<=L1)return{x:n.x,z:n.z,n};const e=L<L0?L0-L:L-L1;if(e<bd){bd=e;best={x:n.x,z:n.z,n}}}
 return best||{x:from.x,z:from.z,n:from}}
// nodo di partenza per una macchina della missione: fuori vista e con un percorso verso 'to'
function ciSpawn(p,r0,r1,to){const C=nodesNear(p.x,p.z,r0,r1).filter(n=>!onScreen(n.x,1,n.z)&&!solidAt(n.x,n.z));let best=null,bl=1e9;for(let i=0;i<12&&C.length;i++){const n=C.splice((Math.random()*C.length)|0,1)[0];if(!to)return n;const R=astar(n,to);if(n!==to&&R.length<2)continue;const L=ciPathLen(R);if(L<=r1*1.6)return n;if(L<bl){bl=L;best=n}}return best} /* con 'to': il percorso vero non più lungo di 1,6 volte r1, se no il più corto trovato */
function ciZone(d){let x=0,z=0,k=0;for(const L of LOOPS)if(L.d===d){x+=L.cx;z+=L.cz;k++}return k?{x:x/k,z:z/k}:{x:POI.home.x,z:POI.home.z}}
// guida con l'AI del traffico verso una meta: pickNext chiede la strada a ciRoute; wrong = svolte sbagliate apposta (si inturchia)
function ciGo(v,p,cruise,wrong){const nn=nearNode(v.x,v.z);v.dest=p.n||nearNode(p.x,p.z);v.wrong=wrong|0;v.lostN=0;if(!nn||!v.dest){v.ai=null;return}const R=astar(nn,v.dest),m=R&&R.length>1?R[1]:NODE[pick(nn.nb)];if(!m){v.ai=null;return}
 v.ai={a:nn.id,b:m.id,lo:laneOff(nn,m),cruise:cruise||12,wait:0,s:0,crazy:0}}
function ciRoute(n,prev,v){if(n===v.dest)return null;if(v.lostN>0){v.lostN--;if(!v.lostN&&v.onFound)v.onFound(v);return null}
 const R=astar(n,v.dest),nx=R&&R.length>1?R[1]:null;
 if(nx&&v.wrong>0&&G.t>(v.wrongT||0)&&n.nb.length>=3&&Math.random()<.8){let o=n.nb.filter(id=>id!==prev&&id!==nx.id&&NODE[id]);const om=o.filter(id=>NODE[id].main);if(om.length)o=om;if(o.length){v.wrong--;v.wrongT=G.t+12;v.lostN=ri(1,2);if(v.onWrong)v.onWrong(v);return NODE[pick(o)]}}
 return nx}
// se resta ferma più di 12 s (incastrata o bloccata nel traffico) salta 2 nodi avanti sul percorso, con le svolte sbagliate che le restano
function ciDrive(v,dt){if(!v.ai){vstep(v,dt,0,0,1);return}aiDrive(v,dt);if(!v.dest)return;if(vehSpeed(v)<.6)v.stk=(v.stk||0)+dt;else v.stk=0;
 if(v.stk>12){v.stk=0;const R=astar(nearNode(v.x,v.z),v.dest),n=R&&R[Math.min(2,R.length-1)];if(n){v.x=n.x;v.z=n.z;v.vx=v.vz=0;v.y=groundY(n.x,n.z);ciGo(v,{x:v.dest.x,z:v.dest.z,n:v.dest},v.ai?v.ai.cruise:12,v.wrong|0)}}}
function ciStop(v){if(v){v.ai=null;v.dest=null}}
// modalità passeggero: tu seduto accanto, guida lui (sim chiama pasDrive al posto di playerDrive)
function pasDrive(dt){const v=P.veh;ciDrive(v,dt);if(P.veh!==v)return;P.ch.x=v.x;P.ch.z=v.z}
function ciBoard(v){P.pas=1;v.drv='ci';v.state='ci';$('bCar').textContent='Scendi';const M=CI.cur;if(M&&M.onBoard)M.onBoard(v)}
function ciLeft(v){v.state='ci';v.drv='ci';const M=CI.cur;if(M&&M.onLeave)M.onLeave(v)}
function ciRelease(){const M=CI.cur;if(!M)return;for(const c of M.npc){c.role='civ';c.res=0;c.on=0;c.state='off';c.dead=0;c.pin=0;c.hp=100;if(c.oname)c.name=c.oname}
 for(const v of M.veh){v.dest=null;v.ci=0;if(v.gone)continue;if(v===P.veh){P.pas=0;v.state='player';v.drv='player';v.ai=null;continue}const nn=!v.dead&&nearNode(v.x,v.z),m=nn&&NODE[pick(nn.nb)];if(m&&hyp(v.x-P.x,v.z-P.z)<170){v.ai={a:nn.id,b:m.id,lo:laneOff(nn,m),cruise:12,wait:0,s:0};v.state='traffic';v.drv='ai'}else delVeh(v)}
 if(M.useI&&INTU.c){INTU.c.on=0;INTU.c.state='off'}if(M.dark)$('c').style.filter='none';CI.cur=null;P.pas=0}
function ciDone(){const M=CI.cur,m=CIM[M.n-1];G.ci.lv=Math.max(G.ci.lv,M.n);G.ci.cred=0;G.ci.at=G.gh+6;G.ci.rec.push({n:M.n,h:Math.round(G.gh),ok:1});if(G.ci.rec.length>10)G.ci.rec.shift();
 ciRelease();waSend('intu',CIO[M.n].ok);bigMsg('CARICHINTURCHIATI '+M.n,'Missione compiuta: '+m.t);AU.fanfare();
 if(M.n===1){premVapeOn();G.pc.svapo=1;G.premNext=Math.min(G.premNext||1e9,G.gh+2);later(5,()=>news('Nuovo prodotto: le vape pen (€30 al cliente). Più ne vendi, più ’a voce se sparge.','💨','Vape pen'))}
 if(M.n===5){supVapeOn();G.sup.intuv=1;later(5,()=>news(conNomi('L’Inturchiato ora vende vape pen su {telegram}: da 500 pezzi a €9.'),'🔌','Nuovo fornitore'))}
 hudObj();gpsNow();save(1);if(G.mode==='story')later(4,()=>{if(!G.ord&&!CI.cur)newOrder()})}
function ciFail(why,user){const M=CI.cur;if(!M)return;G.ci.fail++;G.ci.at=G.gh+2;G.ci.told=0;G.ci.rec.push({n:M.n,h:Math.round(G.gh),ok:0});if(G.ci.rec.length>10)G.ci.rec.shift();
 ciRelease();if(why)notify(why);waSend('intu',user?'Va buo’, lassamme sta’. Quanno vuò ce riprovammo.':CIO[M.n].fail);hudObj();gpsNow();save(1);if(G.mode==='story')later(5,()=>{if(!G.ord&&!CI.cur)newOrder()})}
// azione del tasto contestuale durante la missione: [testo, funzione] (ctxUpdate la mostra)
function ciCtx(){const M=CI.cur;return M&&M.ctx?M.ctx():null}
function ciUpdate(dt){const M=CI.cur;if(!M||G.state!=='play')return;M.t+=dt;M.tt+=dt;
 if(M.useI&&INTU.c&&INTU.c.dead){ciFail('Hai fatto fuori l’Inturchiato… la missione è saltata.');return}
 const f=CIRUN[M.n];if(f)f(M,dt)}
// ---------- Missione 1: ’O passaggio (guida lui, tu passeggero; si inturchia tre volte) ----------
function ciM1(M,dt){const v=M.car;
 if(M.st==='start'){const n=ciSpawn(P,110,230,nearNode(P.x,P.z));if(!n)return;M.car=ciCar('panda',n.x,n.z,Math.atan2(P.x-n.x,P.z-n.z),0x9aa3a8);if(!M.car){ciFail('Nessuna macchina libera: riprova tra poco.');return}
  M.car.hp=999;ciGo(M.car,{x:P.x,z:P.z},11);M.st='come';M.t=0;ciObj('L’Inturchiato ti viene a prendere con la sua Panda: aspettalo');ciGps(M.car);
  M.onBoard=c=>{if(M.st!=='come'&&M.st!=='wait'){ciStop(c);return}M.st='ride';M.t=0;const D=M.dest||(M.dest=ciNodeL(nearNode(c.x,c.z),450,900,700,1200));M.late=0;ciGo(c,D,12,3-(M.wrongDone|0));c.wrongT=G.t+5;c.onWrong=()=>{M.wrongDone=(M.wrongDone|0)+1;ciSay(pick(CIW))};c.onFound=()=>later(1,()=>ciSay(pick(CIF)));ciObj('Goditi il viaggio: guida l’Inturchiato (Scendi = la missione salta)');ciGps(D);ciSay('Saglie, saglie! Appuntamento alle '+hhmm(G.gh+.8)+'. Facimmo ampressa.')};
  M.onLeave=c=>{if(M.st==='ride'){ciStop(c);M.st='wait';ciObj('Risali in macchina con l’Inturchiato (o la missione salta)');ciSay('Uè! E mo’ addò vaje? Saglie!');M.t=0}else if(M.st==='flee'||M.st==='out'){ciStop(c)}};
  M.ctx=()=>{const c=M.car;if(!c||c.gone)return null;if(!P.veh&&(M.st==='wait'||M.st==='flee')&&hyp(c.x-P.x,c.z-P.z)<5)return['Sali in macchina con l’Inturchiato',()=>enterVeh(c)];
   if(!P.veh&&M.st==='load'&&M.van&&hyp(M.van.x-P.x,M.van.z-P.z)<5.5)return['Carica le '+CIM[0].q+' vape pen',ciM1Load];return null};return}
 if(!v||v.gone){ciFail('La Panda dell’Inturchiato è sparita.');return}
 if(v.dead){ciFail('Hai distrutto la Panda dell’Inturchiato!');return}
 const dP=hyp(v.x-P.x,v.z-P.z);
 if(M.st==='come'){if(P.veh!==v)ciDrive(v,dt);M.rt=(M.rt||0)-dt;if(M.rt<=0){M.rt=3;v.dest=nearNode(P.x,P.z)}ciGps(v);
  if(dP<22||v.dest&&hyp(v.x-v.dest.x,v.z-v.dest.z)<9){ciStop(v);M.st='wait';M.t=0;ciObj('Sali sulla Panda dell’Inturchiato (lato passeggero)');ciSay('Uè! Saglie, ca facimmo tarde!')}
  else if(M.t>100&&!onScreen(v.x,1,v.z)){const n=ciSpawn(P,60,120,nearNode(P.x,P.z));if(n){v.x=n.x;v.z=n.z;v.vx=v.vz=0;ciGo(v,{x:P.x,z:P.z},11);M.t=60}}return}
 if(M.st==='wait'){if(P.veh!==v)vstep(v,dt,0,0,1);ciGps(v);if(P.veh&&P.veh!==v&&M.t>1&&ciFree()){M.t=-7;ciSay('Scinne d’ ’a machina toja e saglie ’ncopp’ ’a mia!')}if(dP>220){M.st='come';ciGo(v,{x:P.x,z:P.z},11);M.t=0;ciObj('L’Inturchiato ti viene a prendere: aspettalo')}return}
 if(M.st==='ride'){const D=M.dest,dd=hyp(v.x-D.x,v.z-D.z);M.say-=dt;if(M.say<=0&&ciFree()&&dd>140){M.say=rnd(9,14);ciSay(pick(CIT))}
  if(dd<150&&!M.scene)ciM1Scene(M);
  if(dd<26){ciStop(v);M.st='arrive';M.t=0;const late=Math.max(1,Math.round((M.tt/50)*60+35));ciSay('Simme arrivate… cu '+late+' minuti ’e ritardo. È colpa d’ ’o navigatore.')}
  if(vehSpeed(v)<.6)M.stk=(M.stk||0)+dt;else M.stk=0;if(M.stk>25){M.stk=0;const R=astar(nearNode(v.x,v.z),D.n||nearNode(D.x,D.z));const n=R&&R[Math.min(2,R.length-1)];if(n){v.x=n.x;v.z=n.z;v.vx=v.vz=0;ciGo(v,D,12,v.wrong|0)}}return}
 if(M.st==='arrive'){if(P.veh!==v)vstep(v,dt,0,0,1);if(M.t>4.2&&!M.s1){M.s1=1;ciSay('Uh Maronna… Ciccio! Ciccio, scetate! …Ciccio?')}if(M.t>8.4&&!M.s2){M.s2=1;ciSay('Ciccio è muorto. E pure ’o cainato… e pure chill’ate. Ccà hanno sparato.')}
  if(M.t>13&&!M.s3){M.s3=1;ciSay('Aspié… ’o furgone è chino ’e scatole… chiste nun so’ 3000… so’ 9000 vape pen! E nisciuno ’e vo’ cchiù pavà!')}
  if(M.t>18){M.st='load';ciObj('Scendi e carica le vape pen dal furgone');ciGps(M.van);ciSay('Scinne e caricale, ambressa, primma ca arrivano ’e guardie!')}return}
 if(M.st==='load'){if(P.veh!==v)vstep(v,dt,0,0,1);if(M.van)M.van.dead=1;return}
 if(M.st==='flee'){const S=M.sp,dS=hyp(P.x-S.x,P.z-S.z);if(P.veh!==v)ciDrive(v,dt);if(M.van)M.van.dead=1;
  if(M.t>22&&!M.cops&&dS<130){M.cops=1;setStars(Math.max(W.stars,2));notify('Arrivano le volanti!')}
  if(dS>230){if(P.veh===v){if(!M.out){M.out=1;ciStop(v);ciSay('Te lascio ccà, fra’. Je vaco a Frignano a me fa’ na doccia.')}if(vehSpeed(v)<1.2){exitVeh(true);ciDone()}else vstep(v,dt,0,0,1)}else ciDone()}}}
function ciM1Scene(M){M.scene=1;const D=M.dest;let ux=1,uz=0;const nb=D.n&&NODE[D.n.nb[0]];if(nb){const l=hyp(nb.x-D.x,nb.z-D.z)||1;ux=(nb.x-D.x)/l;uz=(nb.z-D.z)/l}
 const vx=D.x+ux*7+(-uz)*3.2,vz=D.z+uz*7+ux*3.2;M.van=ciCar('van',vx,vz,Math.atan2(ux,uz),0xf4f4f2);if(M.van){const w=M.van;w.hp=0;w.dead=1;w.col.multiplyScalar(.3);VR[w.t].body.setColorAt(w.slot,w.col);VR[w.t].body.instanceColor.needsUpdate=true}
 const B=[['Ciccio ’o Svapo',{shirt:0xe8572a,pant:0xece8dc,skin:0xd9a47c,hair:0x2a1a10,shoe:0xf2f2f2,hairSt:1,chain:1,glasses:1,ws:1.12}],['’O cainato ’e Ciccio',THUG()],['Uno d’ ’e suoje',THUG()],['N’ato sfortunato',THUG()]];
 B.forEach((b,i)=>{const a=i*1.7+.4,r=i?rnd(3,6):2.2,c=ciNPC(b[0],b[1],vx+Math.cos(a)*r,vz+Math.sin(a)*r,Math.random()*6.28);if(c)ciCorpse(c)})}
function ciM1Load(){const M=CI.cur;if(!M||M.st!=='load')return;invAdd(VAPE,CIM[0].q);AU.cash();notify('+'+CIM[0].q+' vape pen nello zaino (gratis!)');M.st='flee';M.t=0;M.sp={x:P.x,z:P.z};
 ciObj('Scappate! Allontanati dal furgone (meglio in macchina con l’Inturchiato)');ciGps(null);const cv=M.car,far=ciNode(P,300,500,null,cv?nearNode(cv.x,cv.z):null);M.dest=far;
 M.onBoard=c=>{ciGo(c,far,15,0);ciSay('Jammuncenne! Ccà fra poco è chino ’e guardie!')};later(2.5,()=>{if(CI.cur===M){AU.siren(1);ciSay('Sento ’e sirene! Saglie, jammuncenne!')}});save(1)}
// ---------- Missione 2: ’O navigatore (guidi tu, lui legge il navigatore… e s’addorme) ----------
function ciM2(M,dt){
 if(M.st==='start'){M.F=ciNode(ciZone('frignano'),0,260);M.D=ciNode(ciZone('aversa'),0,520,{x:M.F.x,z:M.F.z,d:700},M.F.n);M.miss=3;M.tc=0;M.st='goF';ciObj('Passa a prendere l’Inturchiato a Frignano, con una macchina');ciGps(M.F);
  M.ctx=()=>{if(M.st==='nav'&&M.T&&M.T.sleep&&!M.T.woke)return['Scetalo! 👋',ciM2Wake];const pc=M.pol;if(M.st==='bar'&&pc&&!P.veh&&hyp(pc.x-P.x,pc.z-P.z)<4.8)return['Apri lo sportello della volante',ciM2Open];return null};return}
 if(M.st==='goF'){const c=INTU.c,d=hyp(P.x-M.F.x,P.z-M.F.z);if(d<130&&!M.iOn){M.iOn=1;ciIntu(M.F.x+3,M.F.z+3,0)}if(M.iOn&&c){c.h=Math.atan2(P.x-c.x,P.z-c.z);c.nod=.1}
  if(d<11){const v=P.veh;if(v&&!v.V.two&&vehSpeed(v)<2.2){c.on=0;c.state='off';M.st='nav';M.t=0;M.tt=0;ciGps(null);ciObj('Segui le indicazioni dell’Inturchiato (il navigatore ce l’ha lui)');ciSay('Uè! Puntuale! Mo’ ’o navigatore ’o tengo je. Parte… vai deritto.');AU.door()}
   else if(ciFree()&&M.t>0){M.t=-8;ciSay(v?'Cu ’o motorino? Nun ce saglio manco muorto. Piglia na machina.':'A piede? Jamme, piglia na machina, ca ’a strada è longa.')}}return}
 if(M.st==='nav'){ciM2Nav(M,dt);return}
 if(M.st==='late'){const D=M.D;if(!M.e1){M.e1=1;M.t=0;ciIntu(P.x+2,P.z+2,0);M.comp=ciNPC('’O Cumpariello d’ ’o Biondo',{shirt:0x2e4a7a,pant:0x1c1c1c,skin:0xd9a47c,hair:0x141414,shoe:0xf2f2f2,hairSt:0},D.x+5,D.z+4,0);M.ape=ciCar('ape',D.x+6,D.z+7,0,0x6fb7c9);if(M.ape)M.ape.parked=1;
   ciSay('Simme arrivate… ’o Biondo se n’è ghiuto. Ha lassato ’e scatole a ’o cumpariello suojo. Scengo a vedé.')}
  const c=INTU.c;if(c&&c.on&&M.comp&&!M.e2){ciWalk(c,M.comp.x-1.5,M.comp.z-1,dt,1.5);M.comp.h=Math.atan2(c.x-M.comp.x,c.z-M.comp.z)}
  if(M.t>5&&!M.pol){const n=ciSpawn(D,90,170,D.n);if(n){M.pol=ciCar('pol',n.x,n.z,Math.atan2(D.x-n.x,D.z-n.z),0x1f4f9c);if(M.pol){M.pol.hp=999;ciGo(M.pol,D,13)}}}
  const pc=M.pol;if(pc){if(!M.polIn)ciDrive(pc,dt);if(!M.polIn&&M.t>32&&!M.pj){M.pj=1;const R=astar(nearNode(pc.x,pc.z),D.n||nearNode(D.x,D.z)),n=R[Math.max(0,R.length-3)];if(n&&!onScreen(n.x,1,n.z)){pc.x=n.x;pc.z=n.z;pc.vx=pc.vz=0;pc.y=groundY(n.x,n.z);ciGo(pc,D,13)}}if(!M.polIn&&hyp(pc.x-D.x,pc.z-D.z)<16){M.polIn=1;ciStop(pc);M.t2=0;M.b=ciNPC('Brigadiere Esposito',COPD(),pc.x+Math.cos(pc.h)*1.9,pc.z-Math.sin(pc.h)*1.9,0);M.a=ciNPC('Agente Capasso',COPD(),pc.x-Math.cos(pc.h)*1.9,pc.z+Math.sin(pc.h)*1.9,0);
     ciSay('Buonasera. Controllo. Ma che state facenno ccà a chest’ora?','Brigadiere Esposito','npc')}
   if(M.polIn){vstep(pc,dt,0,0,1);M.t2+=dt;const ic=INTU.c;
    if(M.t2>4.5&&!M.e2){M.e2=1;ciSay('Uè guagliù, finalmente! Site ’e cumpagne d’ ’o Biondo? Mettimmo ’e scatole int’ ’a machina vosta!')}
    if(M.t2>4.5&&M.t2<11&&ic)ciWalk(ic,pc.x-Math.sin(pc.h)*2.6,pc.z-Math.cos(pc.h)*2.6,dt,2);
    if(M.t2>9.5&&!M.e3){M.e3=1;ciSay('Ma… vabbuò. ’E scatole e chisto, tutto in caserma. Doppo ’o cafè.','Brigadiere Esposito','npc')}
    if(M.t2>13&&!M.e4){M.e4=1;ciSay('Je m’assetto areto, ca sto stanco. Svegliateme a Frignano.');if(M.comp){M.comp.state='walk';M.cr=1}}
    if(M.cr&&M.comp)ciWalk(M.comp,D.x+60,D.z+60,dt,5.5);
    if(M.t2>16.5){if(ic){ic.on=0;ic.state='off'}for(const q of[M.a,M.b])if(q){q.on=0;q.state='off'}const B=ciNodeL(D.n||nearNode(D.x,D.z),200,450,300,650);M.B=B;ciGo(pc,B,12);M.polIn=0;M.st='follow';M.t=0;M.lost=0;M.near=0;
     ciObj('Segui la volante senza farti notare: né troppo vicino, né troppo lontano');ciGps(pc);bubble('’O Cumpariello','Fra’… chille erano guardie overe. Je me ne vaco.');notify('L’Inturchiato se n’è andato con la polizia… e con le scatole!')}}}return}
 if(M.st==='follow'){const pc=M.pol;if(!pc||pc.gone||pc.dead){ciFail('La volante è sparita… e l’Inturchiato pure.');return}ciDrive(pc,dt);ciGps(pc);const d=hyp(pc.x-P.x,pc.z-P.z);
  if(d>170)M.lost+=dt;else M.lost=Math.max(0,M.lost-dt*.5);if(M.lost>7){ciFail('Hai perso la volante. L’Inturchiato è finito in caserma.');return}
  if(d<12)M.near+=dt;if(M.near>3&&!M.seen){M.seen=1;setStars(Math.max(W.stars,1));bubble('Brigadiere Esposito','Ma chillo ce sta seguenno?');if(pc.ai)pc.ai.cruise=16}
  if(hyp(pc.x-M.B.x,pc.z-M.B.z)<18){ciStop(pc);M.st='bar';M.t=0;M.bar={x:pc.x+Math.sin(pc.h+1.3)*9,z:pc.z+Math.cos(pc.h+1.3)*9};for(const q of[M.a,M.b])if(q){q.on=1;q.state='walk';q.x=pc.x+rnd(-1.5,1.5);q.z=pc.z+rnd(-1.5,1.5);q.y=groundY(q.x,q.z)}
   ciSay('Fermammoce nu mumento: ’o cafè è sacro.','Brigadiere Esposito','npc');ciObj('Hai 40 secondi: apri lo sportello della volante e libera l’Inturchiato');ciGps(pc)}return}
 if(M.st==='bar'){const pc=M.pol;vstep(pc,dt,0,0,1);for(const q of[M.a,M.b])if(q&&q.on){if(ciWalk(q,M.bar.x+(q===M.a?1:-1),M.bar.z,dt,1.4))q.h=Math.atan2(M.bar.x+6-q.x,M.bar.z-q.z)}
  for(const q of[M.a,M.b])if(q&&!M.seen2&&hyp(q.x-P.x,q.z-P.z)<8&&los(q.x,q.z,P.x,P.z)&&!P.veh&&hyp(pc.x-P.x,pc.z-P.z)<6){M.seen2=1;setStars(Math.max(W.stars,2));bubble(q.name,'Uè! Chi è chillo vicino ’a machina nosta?!')}
  if(M.t>40){for(const q of[M.a,M.b])if(q){q.on=0;q.state='off'}ciFail('Il caffè è finito: la volante riparte con l’Inturchiato. Missione fallita.');return}
  if(M.t>28&&!M.w1){M.w1=1;bubble('Agente Capasso','Brigadiè, n’ato cafè o jammo?')}return}
 if(M.st==='grab'){const c=INTU.c,v=P.veh;if(c&&c.on){if(v&&!v.V.two&&hyp(v.x-c.x,v.z-c.z)<9){c.on=0;c.state='off';M.rider=1;AU.door();ciSay('Partimmo! E sta vota ’o navigatore ’o guardo je… no, guarda tu.')}else if(P.veh||P.lastVeh){const t=P.veh||P.lastVeh;ciWalk(c,t.x,t.z,dt,4.2)}}
  if(M.rider&&hyp(P.x-M.B.x,P.z-M.B.z)>180&&v){ciDone();return}}}
function ciM2Wake(){const M=CI.cur;if(!M||!M.T)return;M.T.woke=1;const T=M.T;ciSay(T.d>12?'Eh? Ah… gira a '+T.dir+' fra… '+Math.round(T.d/5)*5+' metri. Scusa, m’ero appennicato.':'Eh? Uh… avive girà a '+T.dir+'… mo’ mo’!')}
function ciM2Open(){const M=CI.cur;if(!M||M.st!=='bar')return;const pc=M.pol;ciIntu(pc.x-Math.sin(pc.h)*2.4,pc.z-Math.cos(pc.h)*2.4,pc.h);ciSay('Uè! Ma chisti so’ guardie overe?! E pecché nun m’’o dicive?! Piglia ’e scatole e fujimmo!');
 invAdd(CIM[1].p,CIM[1].q);AU.cash();notify('+'+CIM[1].q+' '+CIM[1].p+' recuperati dalla volante');M.st='grab';M.t=0;ciObj('Porta l’Inturchiato alla tua macchina e scappate lontano dal bar');ciGps(null);save(1)}
// navigatore: prossima svolta dal percorso di astar; tre volte s'addorme e la salta
function ciM2Nav(M,dt){const D=M.D,dD=hyp(P.x-D.x,P.z-D.z);if(dD<32&&(!P.veh||vehSpeed(P.veh)<4)){M.st='late';M.t=0;ciObj('Siete arrivati… in ritardo');return}
 M.pT=(M.pT||0)-dt;if(M.pT<=0){M.pT=.8;const R=astar(nearNode(P.x,P.z),D.n||nearNode(D.x,D.z))||[];let T=null,acc=R.length?hyp(R[0].x-P.x,R[0].z-P.z):0;
  for(let i=1;i<R.length-1;i++){acc+=hyp(R[i].x-R[i-1].x,R[i].z-R[i-1].z);const ax=R[i].x-R[i-1].x,az=R[i].z-R[i-1].z,bx=R[i+1].x-R[i].x,bz=R[i+1].z-R[i].z,la=hyp(ax,az)||1,lb=hyp(bx,bz)||1,cr=(ax*bz-az*bx)/(la*lb),dt2=(ax*bx+az*bz)/(la*lb);
   if(Math.abs(Math.atan2(cr,dt2))>.6){T={id:R[i].id,x:R[i].x,z:R[i].z,dir:cr>0?'destra':'sinistra',d:acc};break}}
  const O=M.T;if(O&&(!T||T.id!==O.id)){if(O.sleep&&!O.woke&&hyp(P.x-O.x,P.z-O.z)>14){M.late++;ciSay(pick(['Uh! Era llà! Avive girà a '+O.dir+'! Mo’ ricalcolo…','Zzz… eh? Addò stammo? Uh, l’avimmo passata! Era a '+O.dir+'!','Scusa fra’, m’ero appennicato. Turnammo areto… o giramme ’o palazzo.']))}else if(!O.sleep&&O.said&&hyp(P.x-O.x,P.z-O.z)>16&&T&&T.d>60&&Math.random()<.5)ciSay('Ma addò vaje? Avevo ditto a '+O.dir+'!');M.T=null}
  if(T&&(!M.T||M.T.id!==T.id)){M.tc++;T.sleep=M.miss>0&&M.tc%2===0;if(T.sleep)M.miss--;M.T=T}else if(T&&M.T)M.T.d=T.d}
 const T=M.T;if(!T){M.say-=dt;if(M.say<=0&&ciFree()){M.say=rnd(12,18);ciSay(pick(['Vai deritto, vai deritto. Chesto ’o saccio pur’ je.',...CIT]))}return}
 if(T.sleep&&!T.woke){if(T.d<110&&!T.z){T.z=1;bubble('L’Inturchiato','Zzz… zzz… (s’è addormentato col telefono in mano)')}return}
 if(!T.s90&&T.d<95&&T.d>40){T.s90=1;T.said=1;ciSay('Fra '+Math.max(10,Math.round(T.d/10)*10)+' metri gira a '+T.dir+'.')}
 if(!T.s30&&T.d<=40){T.s30=1;T.said=1;ciSay('Gira a '+T.dir+' mo’! Mo’! MO’!')}}
// ---------- Missione 3: ’A sagra (lui fa ’o palo e s’addorme: inseguimento e scontro) ----------
function ciM3(M,dt){
 if(M.st==='start'){M.S=POI.ciSagra?Object.assign({n:nearNode(POI.ciSagra.x,POI.ciSagra.z)},POI.ciSagra):ciNode(ciZone('frignano'),0,300);M.st='go';ciObj('Vai alla sagra della salsiccia a Frignano (con una macchina)');ciGps(M.S);
  M.ctx=()=>{if(M.st==='load'&&M.van&&!P.veh&&hyp(M.van.x-P.x,M.van.z-P.z)<6)return['Riprendi le '+CIM[2].q+' Amnesia dal furgone',ciM3Load];return null};return}
 const S=M.S;
 if(M.st==='go'){const d=hyp(P.x-S.x,P.z-S.z);if(d<140&&!M.on1){M.on1=1;ciIntu(S.x+2,S.z-2,0);M.van=ciCar('van',S.x-5,S.z+4,0,0xe8e8e8);if(M.van)M.van.hp=300;for(let i=0;i<3;i++)ciNPC(pick(['Zi’ Peppe','’A signora d’ ’a salsiccia','Nu guaglione d’ ’a sagra']),{shirt:sp([0xc0392b,0x2e86de,0xf1c40f,0xecf0f1]),pant:0x2c3e50,skin:sp(SKIN),hair:sp(HAIR),shoe:0x3a2a1e,hairSt:ri(0,2)},S.x+rnd(-9,9),S.z+rnd(-9,9),Math.random()*6)}
  if(d<12&&(!P.veh||vehSpeed(P.veh)<3)){M.st='palo';M.t=0;ciSay('Je faccio ’o palo. Tu piglia na salsiccia, ca ’o fornitore ha lassato ’o furgone e torna mo’.')}return}
 if(M.st==='palo'){const c=INTU.c;if(c){c.nod=M.t>6?.35:.05;c.spd=0}if(M.t>7&&!M.z){M.z=1;bubble('L’Inturchiato','Zzz… zzz…')}
  if(M.t>11){M.st='chase';M.t=0;const v=M.van;if(!v){ciFail('Il furgone non c’è.');return}const far=ciNode(S,900,1400,null,nearNode(v.x,v.z));ciGo(v,far,16);if(v.ai)v.ai.crazy=1;
   notify('’E Cinghiale ’e Lago Patria si sono presi il furgone col carico!');bubble('Zi’ Peppe','Uè! ’O furgone! S’ ’o stanno arrubbanno!');honk(v);ciObj('Ferma il furgone: speronalo o sparagli (quando è mezzo distrutto si ferma)');ciGps(v)}return}
 if(M.st==='chase'){const v=M.van;if(!v||v.gone||v.dead||v.hp<=0){ciFail('Il furgone è distrutto… e pure il carico.');return}ciDrive(v,dt);ciGps(v);const d=hyp(v.x-P.x,v.z-P.z);
  if(d>420)M.lost=(M.lost||0)+dt;else M.lost=0;if(M.lost>10){ciFail('’E Cinghiale sono scappati col furgone.');return}
  if(v.ai&&v.dest&&hyp(v.x-v.dest.x,v.z-v.dest.z)<30){ciGo(v,ciNode(v,700,1100,null,nearNode(v.x,v.z)),16);if(v.ai)v.ai.crazy=1}
  if(v.hp<150){ciStop(v);M.st='fight';M.t=0;gangSpawn(v.x,v.z,3,0,'’E Cinghiale ’e Lago Patria');notify('Il furgone si è fermato: escono armati!');ciObj('Vinci lo scontro con ’E Cinghiale ’e Lago Patria');ciGps(v)}return}
 if(M.st==='fight'){vstep(M.van,dt,0,0,1);if(M.t>2&&!GANG.foot.some(c=>c.on&&!c.dead)){M.st='load';ciObj('Riprendi la roba dal furgone');ciGps(M.van)}return}
 if(M.st==='load'){vstep(M.van,dt,0,0,1);return}
 if(M.st==='dep'){const H=POI.home,gar=POI.shops.filter(s=>s.k==='garage'&&G.gar[s.id]),near=hyp(H.x-P.x,H.z-P.z)<8||gar.some(s=>hyp(s.x-P.x,s.z-P.z)<8);
  if(invN(CIM[2].p)<1){ciFail('La roba non ce l’hai più addosso.');return}if(near){const q=Math.min(invN(CIM[2].p),CIM[2].q);invAdd(CIM[2].p,-q);depAdd(CIM[2].p,q);notify(q+' Amnesia al sicuro nel deposito');ciDone()}}}
function ciM3Load(){const M=CI.cur;if(!M||M.st!=='load')return;invAdd(CIM[2].p,CIM[2].q);AU.cash();notify('+'+CIM[2].q+' '+CIM[2].p+' nello zaino');M.st='dep';ciObj('Porta la roba al deposito: cantina di casa o un tuo garage');ciGps(POI.home);save(1)}
// ---------- Missione 4: ’O matrimonio (lui sbaglia i fili: blackout, bomboniere, carabiniere) ----------
function ciM4(M,dt){
 if(M.st==='start'){M.W=POI.ciSposi?Object.assign({n:nearNode(POI.ciSposi.x,POI.ciSposi.z)},POI.ciSposi):ciNode(ciZone('aversa'),80,500);M.st='go';ciObj('Vai al matrimonio ad Aversa');ciGps(M.W);
  M.ctx=()=>{if(M.st==='dark'&&!P.veh&&hyp(M.tab.x-P.x,M.tab.z-P.z)<5)return['Prendi le bomboniere col fiocco verde',ciM4Take];return null};return}
 const Wp=M.W;
 if(M.st==='go'){const d=hyp(P.x-Wp.x,P.z-Wp.z);if(d<140&&!M.on1){M.on1=1;ciIntu(Wp.x+3,Wp.z,0);M.tab={x:Wp.x-4,z:Wp.z+5};const G2=[['’A sposa',{shirt:0xffffff,pant:0xffffff,skin:sp(SKIN),hair:0x3a2414,shoe:0xffffff,hairSt:2,fem:1,skirt:1}],['’O sposo',{shirt:0x1c1c1c,pant:0x1c1c1c,skin:sp(SKIN),hair:0x141414,shoe:0x111111,hairSt:1}],['Zi’ Carmine (carabiniere in borghese)',{shirt:0x22346a,pant:0x1c1c1c,skin:sp(SKIN),hair:0x77736d,shoe:0x111111,hairSt:0,glasses:1}],['N’invitata',{shirt:0xd35400,pant:0xd35400,skin:sp(SKIN),hair:0x3a2414,shoe:0x3a2a1e,hairSt:2,fem:1,skirt:1}]];
   G2.forEach((g,i)=>{const c=ciNPC(g[0],g[1],Wp.x+rnd(-8,8),Wp.z+rnd(-8,8),Math.random()*6);if(c&&i===2)M.cara=c})}
  if(d<12&&(!P.veh||vehSpeed(P.veh)<3)){M.st='wire';M.t=0;ciSay('Mo’ attacco ’e luce d’ ’a festa… ’o filo russo cu ’o filo blu… o era ’o verde?')}return}
 if(M.st==='wire'){if(M.t>5){M.st='dark';M.t=0;M.dark=1;$('c').style.filter='brightness(.3) saturate(.6)';AU.crash(.4);notify('BLACKOUT! Tutto il quartiere al buio');ciSay('Uh… aggio stutato Aversa. Ambressa, piglia ’e bomboniere cu ’o fiocco verde: tiene 30 secondi!');ciObj('Al buio: prendi le bomboniere col fiocco verde (30 s)');ciGps(M.tab)}return}
 if(M.st==='dark'){if(M.t>30){M.dark=0;$('c').style.filter='none';setStars(3);ciFail('È tornata la luce: zi’ Carmine è un carabiniere e ti ha visto a mani vuote!');}return}
 if(M.st==='run'){if(M.t>2&&!M.lit){M.lit=1;M.dark=0;$('c').style.filter='none';setStars(Math.max(W.stars,3));bubble('Zi’ Carmine','Fermo! So’ carabiniere! Chillo s’arrobba ’e bomboniere!');ciSay('Je scappo cu ’a torta! Ce vedimmo a Frignano!');ciObj('Semina la polizia con il carico');ciGps(null)}
  const c=INTU.c;if(c&&c.on)ciWalk(c,Wp.x+80,Wp.z-80,dt,5.5);if(M.lit&&W.stars===0)ciDone()}}
function ciM4Take(){const M=CI.cur;if(!M||M.st!=='dark')return;invAdd(CIM[3].p,CIM[3].q);AU.cash();notify('+'+CIM[3].q+' '+CIM[3].p+' (erano nelle bomboniere)');M.st='run';M.t=0;save(1)}
// ---------- Missione 5: ’O carico d’ ’a vita (Porto: due ondate, poi la serra di Frignano senza guardie) ----------
function ciM5(M,dt){
 if(M.st==='start'){M.Q=POI.ciPorto?Object.assign({n:nearNode(POI.ciPorto.x,POI.ciPorto.z)},POI.ciPorto):ciNode(ciZone('porto'),0,300);M.st='go';ciObj('Vai al Porto: c’è il carico d’ ’a vita');ciGps(M.Q);
  M.ctx=()=>{if(M.st==='load'&&M.van&&!P.veh&&hyp(M.van.x-P.x,M.van.z-P.z)<6)return['Carica le '+CIM[4].q+' vape pen',ciM5Load];return null};return}
 const Q=M.Q;
 if(M.st==='go'){const d=hyp(P.x-Q.x,P.z-Q.z);if(d<140&&!M.on1){M.on1=1;ciIntu(Q.x+3,Q.z+2,0);M.van=ciCar('van',Q.x-4,Q.z+5,0,0x2c3e50);if(M.van){M.van.hp=999;M.van.parked=1}}
  if(d<14&&(!P.veh||vehSpeed(P.veh)<3)){M.st='w1';M.t=0;ciSay('Chist’è ’o carico d’ ’a vita! Ehm… chilli llà so’ ’e guagliune ’e Iron. Nun sanno perdere a carte.');gangSpawn(Q.x,Q.z,3,0,'Uomini di Iron');ciObj('Difendi il carico: uomini di Iron (1 di 2)')}return}
 const c=INTU.c;if(c&&c.on&&M.st!=='go'){c.nod=0;c.h=Math.atan2(P.x-c.x,P.z-c.z)}
 if(M.st==='w1'){if(M.t>2&&!GANG.foot.some(q=>q.on&&!q.dead)){M.st='w2';M.t=0;gangSpawn(Q.x,Q.z,4,0,'Uomini di Iron');ciSay('N’ata vota! Chiste so’ cchiù gruosse!');ciObj('Difendi il carico: uomini di Iron (2 di 2)')}return}
 if(M.st==='w2'){if(M.t>2&&!GANG.foot.some(q=>q.on&&!q.dead)){M.st='load';ciSay('Vinciuto! Mo’ carica tutto e purtammolo ’a serra ’e Frignano!');ciObj('Carica il carico (serve una macchina vicina)');ciGps(M.van)}return}
 if(M.st==='load')return;
 if(M.st==='serra'){const S=POI.serra;if(!S){ciDone();return}const d=hyp(P.x-S.x,P.z-S.z);if(d<14){if(W.stars===0)ciDone();else if(ciFree()&&M.t>0){M.t=-6;notify('Prima semina la polizia!')}}}}
function ciM5Load(){const M=CI.cur;if(!M||M.st!=='load')return;if(!carCanLoad()){notify('Per 6000 pezzi ti serve una macchina qui vicino (non un motorino)');return}invAdd(VAPE,CIM[4].q);AU.cash();notify('+'+CIM[4].q+' vape pen nello zaino');
 M.st='serra';M.t=0;if(INTU.c){INTU.c.on=0;INTU.c.state='off'}setStars(Math.max(W.stars,3));AU.siren(1);ciObj('Porta il carico alla serra di Frignano, senza polizia alle spalle');ciGps(POI.serra);ciSay('’E guardie! Je me ne vaco cu ’o furgone vacante pe’ fa’ confusione. Tu porta ’a roba ’a serra!');save(1)}
const CIRUN={1:ciM1,2:ciM2,3:ciM3,4:ciM4,5:ciM5};
// ---------- vape pen: la voce si sparge; L’Inturchiato fornitore dopo la missione 5 ----------
const SUPV={id:'intuv',n:'L’Inturchiato (vape pen)',av:'🔌',z:'frignano',need:0,items:{[VAPE]:[[500,9],[2000,7.5]]},rule:'Vape pen 99% da 500 pezzi a 9 euro, da 2000 a 7,50. Ritiro a Frignano… si m’arricordo addò.',hi:'So’ je, Gioele. ’E vape pen t’’e porto je. Quasi sempe.'};
function supVapeOn(){if(!SUP.includes(SUPV))SUP.push(SUPV)}
// ’O Svapatore: cliente premium delle vape pen, arriva con la missione 1 (ci:1 = non si sblocca con le consegne)
const PREMV={id:'svapo',n:'’O Svapatore',av:'💨',z:'fuori',need:0,ci:1,p:VAPE,q:[100,400],pr:26,step:50,hi:'Uè, so’ ’O Svapatore. Aggio sentito ca tiene ’e vape pen. Me servono pe’ ’o negozio… cioè, p’ ’o cortile.',meet:'',ins:['Fra’, ’e clienti mie svapano comm’ ’e ciminiere: rispunne!','’O Svapatore nun aspetta… vabbuò, aspetta n’atu ppoco.']};
function premVapeOn(){if(!PREMC.includes(PREMV))PREMC.push(PREMV)}
// all'avvio: fornitore e cliente delle vape pen solo se sbloccati in questa partita
function vapeSync(){const lv=G.ci?G.ci.lv:0;if(lv>=1)premVapeOn();else{const i=PREMC.indexOf(PREMV);if(i>=0)PREMC.splice(i,1)}if(lv>=5)supVapeOn();else{const i=SUP.indexOf(SUPV);if(i>=0)SUP.splice(i,1)}}
function vapeVoce(){return Math.min(1,(G.ci?G.ci.sold:0)/150)}
function vapeSold(n){const a=G.ci.sold;G.ci.sold+=n;if(a<30&&G.ci.sold>=30)news('Al bar non si parla d’altro: le vape pen a €30. Ne chiedono sempre di più.','💨','La voce si sparge');if(a<150&&G.ci.sold>=150)news('Ormai le vape pen le vogliono tutti: metà degli ordini sono vape pen.','💨','Vape pen di moda')}

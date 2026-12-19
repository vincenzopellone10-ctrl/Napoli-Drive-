/* Effetti, negozi con anteprima, officina (salvataggio, NOS a tempo), calcolatrice, gratta e vinci dal telefono (Carmela).
 * uso: node tests/carmela-bottega.cjs [src|index]   foto: FOTO_DIR=cartella */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',q:0,w:390,h:844});const p=k.page;await k.start('story');await k.sim(1);const FD=process.env.FOTO_DIR,shot=async n=>{if(FD)await p.screenshot({path:FD+'/'+n+'.png'})};
// ---- calcolatrice
const C=await k.eval(()=>{const c=ND.calcKeys,o={};const run=s=>{c('A');return c(s)};
 o.prec=run('2+3*4=');o.prec2=run('10-2*3+8/4=');o.div0=run('5/0=');o.div0b=run('0/0=');o.dec=run('0.1+0.2=');o.third=run('1/3*3=');o.pct=run('200+10%=');o.pct2=run('50%=');o.cifre=run('1234567890123456');
 c('A');o.cat=c('7+');o.rep=run('5+*3=');o.errC=(c('A'),c('1/0='),c('1'),c('C'),c('2+2='));o.ovf=run('999999999999+1=');o.neg=run('3-8=');o.catena=(c('A'),c('6*7='),c('+8='));o.dot=run('1.5.2+1=');o.back=(c('A'),c('123<<'));o.fine=run('0.5*0.5=');
 return o});
k.check('precedenza 2+3×4=14 e 10−2×3+8÷4=6',C.prec==='14'&&C.prec2==='6',C.prec+' '+C.prec2);
k.check('divisione per zero = Errore (anche 0÷0)',C.div0==='Errore'&&C.div0b==='Errore',C.div0+' '+C.div0b);
k.check('0,1+0,2=0,3 e 1÷3×3=1',C.dec==='0,3'&&C.third==='1',C.dec+' '+C.third);
k.check('percentuale: 200+10%=220, 50%=0,5',C.pct==='220'&&C.pct2==='0,5',C.pct+' '+C.pct2);
k.check('massimo 12 cifre',C.cifre==='123456789012',C.cifre);
k.check('overflow = Errore, negativi, catena dopo =, un solo punto, cancella',C.ovf==='Errore'&&C.neg==='-5'&&C.catena==='50'&&C.dot==='2,52'&&C.back==='1'&&C.fine==='0,25',JSON.stringify(C));
k.check('operatore ripetuto sostituito, C dopo errore',C.rep==='15'&&C.errC==='4',C.rep+' '+C.errC);
// ---- effetti: pool
const J=await k.eval(()=>{ND.G.state='play';ND.G.paused=0;for(let i=0;i<40;i++)ND.juice(['eur','hs','ko','jack','spend','combo'][i%6],i*3+1,i%2?{sx:100+i*5,sy:300}:null);const on=[...document.querySelectorAll('.ju.on')].length,tot=document.querySelectorAll('.ju').length;ND.juice('txt','Prova',null,1);const m=ND.G.money;ND.reward(25,'prova');return{on,tot,rew:ND.G.money-m,txt:document.querySelectorAll('.ju').length}});
k.check('effetti: al massimo 6 a schermo, pool riusato (6 elementi in tutto)',J.on<=6&&J.tot===6&&J.txt===6,JSON.stringify(J));
k.check('ND.reward accredita e mostra il testo',J.rew===25);
await shot('effetti');
// ---- negozi: vestiti
const S=await k.eval(()=>{const G=ND.G,o={};G.money=5000;G.bank=0;G.ward=[];G.outfit={};const s=ND.POI.shops.find(q=>q.k==='mid')||{k:'mid',x:0,z:0,zone:'Centro'};ND.shopOpen(s);
 o.rows=document.querySelectorAll('#panL .shopItem').length;o.cat=[...document.querySelectorAll('#panL .shopItem')[0].querySelectorAll('button')].map(b=>b.textContent);
 const pr=[...document.querySelectorAll('#panL button')].find(b=>b.textContent==='Prova');pr.click();o.pv=ND.PV.on;o.pvc=document.getElementById('pan').classList.contains('pv');o.same=JSON.stringify(G.outfit);
 const m0=G.money;const by=[...document.querySelectorAll('#panL button')].find(b=>/^€/.test(b.textContent));by.click();o.paid=m0-G.money;o.ward=G.ward.length;o.out=Object.keys(G.outfit).length;
 const w=[...document.querySelectorAll('#panL .shopItem button')].find(b=>b.textContent==='Orologi');w.click();o.orol=[...document.querySelectorAll('#panL .shopItem')].some(r=>/Orologio/.test(r.textContent));
 [...document.querySelectorAll('#panL button')].find(b=>b.textContent==='Prova').click();o.pv2=ND.PV.on;ND.panelClose();o.pv3=ND.PV.on;o.cls=document.getElementById('pan').classList.contains('pv');return o});
k.check('negozio: reparti, anteprima senza salvare, acquisto, orologi',S.rows>3&&S.cat.some(t=>/Orologi/.test(t))&&S.pv===1&&S.pvc&&S.same==='{}'&&S.paid>0&&S.ward===1&&S.out>0&&S.orol&&S.pv2===1&&S.pv3===0&&!S.cls,JSON.stringify(S));
await k.eval(()=>{ND.G.outfit={};const s=ND.POI.shops.find(q=>q.k==='mid');ND.shopOpen(s);[...document.querySelectorAll('#panL button')].find(b=>b.textContent==='Prova').click()});await p.waitForTimeout(150);await shot('negozio-anteprima');
const Bz=await k.eval(()=>{const G=ND.G,o={};ND.panelClose();G.money=500;G.bank=0;G.outfit={};const s=ND.POI.shops.find(q=>q.k==='barber');ND.barberOpen(s);
 const clk=t=>{const b=[...document.querySelectorAll('#panL button')].find(x=>x.textContent===t||x.textContent==='● '+t);b.click()};
 clk('Prova');o.h0=G.money;const rows=[...document.querySelectorAll('#panL .shopItem')];const sf=rows.find(r=>/Sfumatura alta/.test(r.textContent));sf.querySelector('button').click();clk('Blu elettrico');
 const br=[...document.querySelectorAll('#panL .shopItem')].find(r=>/Baffi/.test(r.textContent));br.querySelector('button').click();o.nopay=G.money===500&&!G.outfit.hairSt;o.pv=ND.PV.on;
 const cf=[...document.querySelectorAll('#panL button')].find(b=>/^Conferma €/.test(b.textContent));o.cf=cf&&cf.textContent;cf.click();o.paid=500-G.money;o.st=[G.outfit.hairSt,G.outfit.hair,G.outfit.beardSt];return o});
k.check('barbiere: prova senza pagare, conferma una volta',Bz.nopay&&Bz.pv===1&&Bz.paid===15+20+10&&Bz.st[0]===4&&Bz.st[1]===0x1f5fff&&Bz.st[2]===3,JSON.stringify(Bz));
await k.eval(()=>{ND.panelClose()});
// ---- officina
const O=await k.eval(()=>{const G=ND.G,P=ND.P,o={};ND.panelClose();G.money=3000;G.bank=0;G.paused=0;const s=ND.POI.shops.find(q=>q.k==='garage');P.ch.x=s.x;P.ch.z=s.z;const v=ND.addVeh('panda',s.x+5,s.z+5,0,'free',0xf0ece2);const en={t:'panda',c:0xf0ece2};G.cars.push(en);v.ref=en;v.parked=1;P.lastVeh=v;
 ND.offOpen(s);const pb=[...document.querySelectorAll('#panL .shopItem')].find(r=>/Rosso Vesuvio/.test(r.textContent)).querySelector('button');pb.click();o.pm=en.pm;o.c=en.c;o.m1=G.money;o.col=v.col.getHex();
 [...document.querySelectorAll('#panL .shopItem button')].find(b=>b.textContent==='Rosa').click();o.nn=en.nn;
 [...document.querySelectorAll('#panL .shopItem button')].find(b=>b.textContent==='€900').click();o.ns=en.ns;o.m2=G.money;
 const sv=JSON.parse(JSON.stringify(ND.serialize().cars));o.sv=sv[0];return o});
k.check('officina: vernice (colore e soldi), neon, NOS, salvati nel veicolo',O.pm===2&&O.c===0xb0151f&&O.col===0xb0151f&&O.m1===2650&&O.nn===0xff3fa8&&O.ns===1&&O.m2===2650-220-900&&O.sv&&O.sv.pm===2&&O.sv.nn===0xff3fa8&&O.sv.ns===1,JSON.stringify(O));
await shot('officina');await k.eval(()=>ND.panelClose());
const N=await k.eval(()=>{const G=ND.G,P=ND.P,o={},v=P.lastVeh;ND.enterVeh(v);G.paused=0;ND.panelClose();const sp=()=>Math.hypot(v.vx,v.vz),rs=()=>{v.x=-59;v.z=62;v.h=0;v.vx=v.vz=0;v.y=ND.groundY(v.x,v.z);P.ch.x=v.x;P.ch.z=v.z};rs();
 for(let i=0;i<3*60;i++)ND.sim(1/60);o.base=sp();rs();o.ok=ND.nosGo();o.on=ND.NOS.on;o.btn=getComputedStyle(document.getElementById('bNos')).display;for(let i=0;i<1.5*60;i++)ND.sim(1/60);o.mid=sp();o.pos=[v.x|0,v.z|0];o.again=ND.nosGo();for(let i=0;i<2*60;i++)ND.sim(1/60);o.off=ND.NOS.on;o.cd=ND.NOS.cd;o.deny=ND.nosGo();for(let i=0;i<13*60;i++)ND.sim(1/60);o.cd2=ND.NOS.cd;o.re=ND.nosGo();return o});
k.check('NOS: parte, spinta in più, dura 3,2 s, ricarica 12 s, poi riparte',N.ok&&N.on===1&&N.mid>N.base&&!N.again&&N.off===0&&N.cd>8&&!N.deny&&N.cd2===0&&N.re&&N.btn==='flex',JSON.stringify(N));
await k.eval(()=>{ND.exitVeh&&ND.exitVeh()});
// ---- app del telefono
const A=await k.eval(()=>{ND.G.paused=0;ND.G.money=100;ND.phoneOpen();const a=[...document.querySelectorAll('.app')].map(x=>x.textContent);return{n:a.length,svg:document.querySelectorAll('.app svg').length,a}});
k.check('15 app con icona SVG (calcolatrice, gratta e vinci, Uber, Vaje)',A.n===15&&A.svg===15&&A.a.some(t=>/Vaje/.test(t))&&A.a.some(t=>/Calcolatrice/.test(t))&&A.a.some(t=>/Gratta/i.test(t)),JSON.stringify(A.a));
await k.eval(()=>{ND.phoneOpen('calc')});await p.waitForTimeout(300);await k.eval(()=>{document.querySelectorAll('.cK button').forEach(b=>{if(['7','×','6','='].includes(b.textContent))b.click()})});await shot('calcolatrice');
const gv=await k.eval(()=>{ND.phoneOpen('gv');const m=ND.G.money;[...document.querySelectorAll('#phS button')].find(b=>/Compra/.test(b.textContent)).click();const paid=m-ND.G.money;const cv=document.querySelectorAll('.gvBox canvas').length;[...document.querySelectorAll('#phS button')].find(b=>/Scopri/.test(b.textContent)).click();return{paid,cv,done:!!ND.G&&true}});
k.check('gratta e vinci dal telefono: costa, ha la scheda, si scopre',gv.paid>0&&gv.cv===2,JSON.stringify(gv));await p.waitForTimeout(1200);await shot('gratta-telefono');
// ---- casino: tavolo, limite
const R=await k.eval(()=>{const G=ND.G,C=ND.CAS,o={};C.sess=C.lim-1;C.spin=0;C.b={};C.u=[];G.money=1000;G.paused=0;ND.phoneOpen('cas');C.chip=50;[...document.querySelectorAll('#phS .rlG.n button')][17].click();o.stk=document.querySelectorAll('.stk').length;o.r=ND.rlGo(17,1);C.b={};C.u=[];C.spin=0;
 ND.rlPlace('R');o.ok1=ND.rlGo(5);C.spin=0;C.b={};C.u=[];o.lim=C.lim;o.sess=C.sess;o.rej=ND.rlPlace('R');o.msg=C.msg;o.go2=ND.rlGo(5);return o});
await p.waitForTimeout(5200);k.check('casino: pila di fiches sul tavolo (1 pila), ultima giocata ok, poi limite raggiunto',R.stk===1&&R.ok1===true&&R.sess===R.lim&&R.rej===false&&/Limite/.test(R.msg)&&R.go2===false,JSON.stringify(R));
await k.eval(()=>{const C=ND.CAS;C.sess=0;C.spin=0;C.b={};C.u=[];ND.G.money=1000;ND.G.paused=0;ND.phoneOpen('cas')});await p.waitForTimeout(200);
await k.eval(()=>{const b=[...document.querySelectorAll('#phS .rlG.n button')];[3,17,17,25,0].forEach(i=>b[i].click());[...document.querySelectorAll('#phS .rlG.s button')][0].click()});await p.waitForTimeout(200);await shot('roulette-tavolo');
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,400));await k.close()})();

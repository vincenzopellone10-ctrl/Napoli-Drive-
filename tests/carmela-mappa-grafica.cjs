/* Mappa grande (Carmela): icone a goccia per ogni categoria, filtri salvati, etichette senza sovrapposizioni, tempi. uso: node tests/carmela-mappa-grafica.cjs [src|index]
   I tempi sono del browser di prova (niente scheda grafica): soglie larghe, servono a vedere i salti grossi. */
const kit=require('./kit.cjs');
(async()=>{const k=await kit.open({file:process.argv[2]||'src',device:'iPhone 14 Pro Max',q:0,seed:12345,log:false});await k.start('story');await k.sim(1);
await k.eval(()=>{ND.G.cut=0;ND.G.paused=0});
const T=await k.eval(()=>{ND.BM.base=null;ND.BM.dl=null;let t0=performance.now();ND.bigMapBuild();ND.BM.base.getContext('2d').getImageData(0,0,1,1);const b=performance.now()-t0;ND.bigMapOpen();const c=ND.BM.c;let t1=performance.now();for(let i=0;i<10;i++)ND.bmDraw();c.getContext('2d').getImageData(0,0,1,1);return{build:b,draw:(performance.now()-t1)/10,open:ND.G.paused}});
k.check('mappa aperta e base disegnata',T.open===1&&!!(await k.eval(()=>ND.BM.base)),JSON.stringify(T));
k.check('tempo di bigMapBuild sotto 800 ms ('+T.build.toFixed(0)+')',T.build<800);k.check('tempo di bmDraw sotto 40 ms ('+T.draw.toFixed(1)+')',T.draw<40);
// icone: ogni categoria presente ha un pin non vuoto e un nome
const cat=await k.eval(()=>{const ids=[...new Set(ND.BM.pins.map(p=>p.c))],out={};for(const id of ids){const I=ND.BMC.find(x=>x[0]===id);if(!I){out[id]='manca in BMC';continue}const s=ND.bmSpr(id,I[2]),d=s.getContext('2d').getImageData(0,0,s.width,s.height).data;let a=0,w=0;for(let i=0;i<d.length;i+=4){if(d[i+3]>200)a++;if(d[i]>240&&d[i+1]>240&&d[i+2]>240&&d[i+3]>200)w++}out[id]=a>800&&w>40?'ok':'vuota '+a+'/'+w}return out});
const bad=Object.entries(cat).filter(e=>e[1]!=='ok');k.check('icona a goccia con simbolo per ogni categoria ('+Object.keys(cat).length+')',!bad.length&&Object.keys(cat).length>=15,JSON.stringify(bad)+' '+Object.keys(cat).join(','));
k.check('ci sono le fermate bus, la zona Pascarola e i quartieri tra le etichette',await k.eval(()=>ND.BM.pins.some(p=>p.c==='bus')&&ND.BM.lab.some(l=>/Pascarola/.test(l.t))&&ND.BM.lab.filter(l=>l.d).length>=15));
// etichette senza sovrapposizioni a tre zoom
for(const[n,s]of[['lontana',.12],['media',.5],['vicina',1.6]]){const r=await k.eval(s=>{const B=ND.BM;B.s=s;B.ox=ND.P.x;B.oz=ND.P.z;ND.bmDetail();ND.bmDraw();const L=B.lp;let o=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a[1]<b[3]&&a[3]>b[1]&&a[2]<b[4]&&a[4]>b[2])o++}return{n:L.length,o,hit:B.hit.length}},s);k.check('etichette '+n+': '+r.n+' disegnate, nessuna sovrapposta',r.o===0&&(n==='lontana'?r.n>=3:r.n>=2),JSON.stringify(r))}
// nomi mai tagliati ne' sotto i pulsanti: a tre zoom e con i pin spinti contro i quattro bordi
const ed=await k.eval(()=>{const B=ND.BM,c=B.c,W=c.width,H=c.height,out=[];const chk=(tag)=>{ND.bmDraw();let n=0,bad=0;for(const l of B.lp){n++;const inside=l[1]>=0&&l[3]<=W&&l[2]>=0&&l[4]<=H;const under=B.ur.some(r=>l[1]<r[2]&&l[3]>r[0]&&l[2]<r[3]&&l[4]>r[1]);if(!inside||under)bad++}out.push([tag,n,bad])};
 for(const s of[.12,.5,1.6]){B.s=s;B.ox=ND.P.x;B.oz=ND.P.z;ND.bmDetail();chk('z'+s)}
 B.s=1.6;const pins=B.pins.filter(p=>p.c==='barber'||p.c==='bar'||p.c==='pizza').slice(0,4);for(const p of pins)for(const[fx,fy]of[[.97,.5],[.03,.5],[.5,.04],[.5,.96]]){B.ox=p.x+(.5-fx)*W/B.s;B.oz=p.z+(.5-fy)*H/B.s;chk(p.c+fx+fy)}
 return out});
const eb=ed.filter(e=>e[2]>0);k.check('nomi sempre dentro lo schermo e fuori dai pulsanti ('+ed.length+' viste, '+ed.reduce((a,e)=>a+e[1],0)+' nomi)',!eb.length&&ed.length>=15,JSON.stringify(eb));
// parchi: il disegno e' una volta sola nella base (verde chiaro nei parchi, non una macchia scura)
k.check('parchi: verde morbido e alberi nella base',await k.eval(()=>{const B=ND.BM,p=ND.PARK[0];if(!p)return 0;const c=p.F.w((p.r[0]+p.r[1])/2+9,(p.r[2]+p.r[3])/2+9),g=B.base.getContext('2d'),d=g.getImageData(Math.round((c[0]-B.X0)/B.res),Math.round((c[1]-B.Z0)/B.res),1,1).data;return d[1]>d[0]+20&&d[1]>d[2]&&d[1]>80}));
// toccabilita': pin grandi (almeno 44 px CSS di altezza) e bmPinAt trova il pin
const t=await k.eval(()=>{const B=ND.BM;B.s=1.6;ND.bmDetail();ND.bmDraw();const h=B.hit.find(x=>x.p.c==='atm'||x.p.c==='pizza')||B.hit[0];const p=ND.bmPinAt(h.x,h.y);const k2=Math.min(2,devicePixelRatio);return{ok:!!p&&p===h.p,r:h.r/k2}});
k.check('pin toccabile (raggio '+t.r.toFixed(0)+' px CSS) e bmPinAt lo trova',t.ok&&t.r>=22,JSON.stringify(t));
// filtri
await k.eval(()=>{document.getElementById('bmFB').click()});
const f0=await k.eval(()=>({on:document.getElementById('bmFil').classList.contains('on'),chips:document.querySelectorAll('#bmFil .bmChip').length,min:Math.min(...[...document.querySelectorAll('#bmFil .bmChip,#bmFil .bmT,#bmBar button,#bmSide button')].map(e=>e.getBoundingClientRect().height))}));
k.check('pannello Luoghi: chip per le categorie, tasti alti almeno 44 px',f0.on&&f0.chips>=15&&f0.min>=44,JSON.stringify(f0));
await k.eval(()=>{const c=[...document.querySelectorAll('#bmFil .bmChip')].find(e=>/Bancomat/.test(e.textContent));c.click()});
const f1=await k.eval(()=>{const B=ND.BM;B.s=1.6;ND.bmDetail();ND.bmDraw();return{atm:B.hit.filter(h=>h.p.c==='atm').length,other:B.hit.filter(h=>h.p.c!=='atm').length,saved:JSON.parse(localStorage.getItem('nd_set')).bmF}});
k.check('filtro: Bancomat nascosto e scelta salvata nelle impostazioni',f1.atm===0&&f1.other>0&&(f1.saved||[]).includes('atm'),JSON.stringify(f1));
await k.eval(()=>{[...document.querySelectorAll('#bmFil .bmT')].find(e=>e.textContent==='Nessuno').click()});
const f2=await k.eval(()=>{ND.bmDraw();return{hit:ND.BM.hit.length,off:ND.BM.off.size}});
k.check('filtro Nessuno: nessun pin',f2.hit===0&&f2.off>=15,JSON.stringify(f2));
await k.eval(()=>{[...document.querySelectorAll('#bmFil .bmT')].find(e=>e.textContent==='Tutti').click()});
k.check('filtro Tutti: i pin tornano e le impostazioni si azzerano',await k.eval(()=>{ND.bmDraw();return ND.BM.hit.length>0&&JSON.parse(localStorage.getItem('nd_set')).bmF.length===0}));
// i controlli restano dentro lo schermo e non coprono Ciro: bmBar, bmSide
k.check('pulsanti dentro lo schermo (zona sicura)',await k.eval(()=>{const W=innerWidth,H=innerHeight;return[...document.querySelectorAll('#bmBar button,#bmSide button')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=W&&r.top>=0&&r.bottom<=H})}));
// chiusura: memoria del livello di dettaglio liberata
await k.eval(()=>ND.bigMapClose());
k.check('chiusura: gioco riparte e livello dettaglio liberato',await k.eval(()=>ND.G.paused===0&&!ND.BM.dl));
k.check('nessun errore',!k.errors().length,JSON.stringify(k.errors()).slice(0,300));await k.close()})();

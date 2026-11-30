const R=String.raw;module.exports=[
// HTML: quadrante (canvas), velocità digitale, marcia, nome del veicolo
[R`<div id="speedo"><span id="spdV">0</span><small>km/h</small><span id="vehName"></span></div>`,R`<div id="speedo"><canvas id="spdC" width="232" height="232"></canvas><div id="spdD"><span id="spdV">0</span><small>km/h</small></div><b id="spdG">N</b><span id="vehName"></span></div>`],
// CSS in fondo
[R`@media (max-height:430px){#bCtx{top:calc(var(--st) + 150px);bottom:auto}}@media (max-height:375px){#bCtx{top:calc(var(--st) + 136px)}}`,R`@media (max-height:430px){#bCtx{top:calc(var(--st) + 150px);bottom:auto}}@media (max-height:375px){#bCtx{top:calc(var(--st) + 136px)}}
/* Carmela 30/11: contachilometri a cruscotto (quadrante su canvas, cifre e marcia in HTML). In verticale sta a destra sopra i tasti; il pulsante d'azione va a sinistra e la radio sopra il quadrante */
#speedo{--spd:132px;width:var(--spd);height:var(--spd);bottom:calc(var(--sb) + 8px);text-shadow:none}
#spdC{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;box-shadow:0 6px 18px rgba(0,0,0,.55)}
#spdD{position:absolute;left:0;right:0;top:67%;transform:translateY(-50%);text-align:center;line-height:1}
#spdV{font-size:calc(var(--spd)*.24);text-shadow:0 2px 4px #000}
#speedo small{display:block;margin:1px 0 0;font-size:calc(var(--spd)*.085);color:var(--ink2);font-weight:700}
#spdG{position:absolute;left:50%;bottom:8%;transform:translateX(-50%);min-width:calc(var(--spd)*.2);padding:0 5px;border-radius:6px;background:#0b0d14;border:1px solid rgba(255,255,255,.28);font:800 calc(var(--spd)*.12)/1.25 var(--ui);color:var(--sun);text-align:center}
#vehName{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);white-space:nowrap;margin-bottom:2px;font-size:13px;text-shadow:0 1px 3px #000}
@media (max-height:430px){#speedo{--spd:116px;bottom:calc(var(--sb) + 4px)}}
@media (min-height:700px) and (min-width:900px){#speedo{--spd:156px}}
@media (max-width:520px){#speedo{--spd:110px;left:auto;right:calc(var(--sr) + 14px);transform:none;bottom:calc(var(--sb) + 236px)}#vehName{left:auto;right:0;transform:none}
 #bCtx{left:calc(var(--sl) + 16px);right:auto;transform:none;bottom:calc(var(--sb) + 250px);max-width:min(230px,calc(100vw - 160px));white-space:normal;text-align:left}
 #bRadio{left:auto;right:calc(var(--sr) + 14px);transform:none;bottom:calc(var(--sb) + 372px)}#zoneName{top:46%;width:-webkit-fit-content;width:fit-content;margin:0 auto}}`],
// HUD: funzioni del quadrante
[R`// ---------- minimappa ----------`,R`// ---------- contachilometri (Carmela 30/11) ----------
// Sfondo del quadrante (ghiera, scala, numeri, zona rossa dei giri) disegnato una volta per veicolo e misura; a ogni aggiornamento solo arco dei giri e lancetta,
// e solo quando cambiano. Marcia e giri vengono da engRpm (audio di Ciro) chiamata su una copia: la marcia che usa l'audio non cambia.
const SPD={bg:null,k:'',sc:null,dv:0,rpm:0,dk:-9,dr:-9,gi:1,g:'',t:0,n:0};
function spdScale(v){const V=v.V,cvt=v.t==='scoot'||v.t==='moto'||v.t==='ape';return{top:Math.ceil(V.max*3.6*1.12/20)*20,rmax:v.t==='msport'?11000:v.t==='sport'?8000:v.t==='van'||v.t==='bus'?4500:cvt?9000:6500,cvt}}
function spdFit(){const c=$('spdC');if(!c)return;const w=Math.round((c.clientWidth||116)*Math.min(2,DPR));if(c.width!==w){c.width=c.height=w;SPD.k=''}}
function spdBg(S,sc){const[c,g]=cvs(S,S),R=S/2,A=f=>PI*.75+f*PI*1.5;
 let gr=g.createRadialGradient(R,R*.75,R*.1,R,R,R);gr.addColorStop(0,'#222a3b');gr.addColorStop(1,'#06080c');g.fillStyle=gr;g.beginPath();g.arc(R,R,R-1,0,7);g.fill();
 gr=g.createLinearGradient(0,0,0,S);gr.addColorStop(0,'#b7bfce');gr.addColorStop(.5,'#2b303b');gr.addColorStop(1,'#7c8396');g.strokeStyle=gr;g.lineWidth=S*.032;g.beginPath();g.arc(R,R,R-S*.018,0,7);g.stroke();
 g.lineWidth=S*.05;g.strokeStyle='rgba(255,255,255,.09)';g.beginPath();g.arc(R,R,R*.56,A(0),A(1));g.stroke();g.strokeStyle='rgba(255,70,60,.6)';g.beginPath();g.arc(R,R,R*.56,A(.85),A(1));g.stroke();
 const st=sc.top<=100?10:20,lab=sc.top<=160?st:40;g.textAlign='center';g.textBaseline='middle';g.font='700 '+Math.round(S*.078)+'px Arial,sans-serif';
 for(let s=0;s<=sc.top;s+=st/2){const a=A(s/sc.top),ca=Math.cos(a),sa=Math.sin(a),maj=s%st===0,r0=R*(maj?.76:.81);g.strokeStyle=maj?'#eef1f7':'rgba(238,241,247,.45)';g.lineWidth=S*(maj?.014:.007);g.beginPath();g.moveTo(R+ca*r0,R+sa*r0);g.lineTo(R+ca*R*.88,R+sa*R*.88);g.stroke();
  if(s%lab===0){g.fillStyle=s/sc.top>.85?'#ff8a80':'#eef1f7';g.fillText(String(s),R+ca*R*.66,R+sa*R*.66)}}
 gr=g.createLinearGradient(0,0,0,R);gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(R,R*.55,R*.78,R*.42,0,PI,0);g.fill();return c}
function spdDraw(){const v=P.veh,c=$('spdC');if(!v||!c)return;const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-(SPD.t||now))/1000));SPD.t=now;
 const sp=vehFwd(v),kmh=Math.abs(sp)*3.6,thr=Math.abs(IN.jy),q={t:v.t,V:v.V,gi:SPD.gi},Rr=engRpm(q,Math.abs(sp),thr),k=v.t+'/'+c.width;SPD.gi=q.gi||1;
 if(SPD.k!==k){SPD.k=k;SPD.sc=spdScale(v);SPD.bg=spdBg(c.width,SPD.sc);SPD.dk=-9}const sc=SPD.sc;
 const gr=sp<-.6?'R':kmh<2&&thr<.1?'N':sc.cvt?'D':String(SPD.gi),s=String(Math.round(kmh));if($('spdV').textContent!==s)$('spdV').textContent=s;if(gr!==SPD.g){SPD.g=gr;$('spdG').textContent=gr}
 SPD.dv+=(kmh-SPD.dv)*Math.min(1,dt*12);SPD.rpm+=(Rr.rpm-SPD.rpm)*Math.min(1,dt*(Rr.rpm<SPD.rpm?14:9));
 if(Math.abs(SPD.dv-SPD.dk)<.3&&Math.abs(SPD.rpm-SPD.dr)<40)return;SPD.dk=SPD.dv;SPD.dr=SPD.rpm;SPD.n++;
 const g=c.getContext('2d'),S=c.width,Rd=S/2,A=f=>PI*.75+cl(f,0,1)*PI*1.5;g.clearRect(0,0,S,S);g.drawImage(SPD.bg,0,0);
 const fr=cl(SPD.rpm/sc.rmax,0,1);if(fr>.01){g.lineWidth=S*.05;g.lineCap='round';g.strokeStyle=fr>.85?'#ff4a3d':fr>.7?'#ffc24a':'#3cb4ff';g.beginPath();g.arc(Rd,Rd,Rd*.56,A(0),A(fr));g.stroke()}
 const a=A(SPD.dv/sc.top),ca=Math.cos(a),sa=Math.sin(a),L=Rd*.86,w=S*.02,b=Rd*.14;g.fillStyle='#ff4a3d';g.beginPath();g.moveTo(Rd+ca*L,Rd+sa*L);g.lineTo(Rd-sa*w-ca*b,Rd+ca*w-sa*b);g.lineTo(Rd+sa*w-ca*b,Rd-ca*w-sa*b);g.closePath();g.fill();
 g.fillStyle='#1b2030';g.beginPath();g.arc(Rd,Rd,S*.042,0,7);g.fill();g.strokeStyle='#ff4a3d';g.lineWidth=S*.012;g.stroke()}
// ---------- minimappa ----------`],
// RENDER (zona di Totonno, una riga): il contachilometri si aggiorna da spdDraw
[R`if(P.veh){const s=String(Math.round(Math.abs(vehFwd(P.veh))*3.6));if($('spdV').textContent!==s)$('spdV').textContent=s}`,R`if(P.veh)spdDraw();`],
[R`$('speedo').style.display=P.veh?'block':'none';`,R`$('speedo').style.display=P.veh?'block':'none';if(P.veh)spdFit();`],
[R`function oriResize(){if(JOY.id===null&&G.state==='play')joyReset();oriCheck();hudStack();`,R`function oriResize(){if(JOY.id===null&&G.state==='play')joyReset();oriCheck();hudStack();if(P.veh)spdFit();`],
[R`SET,ORI,oriCheck,`,R`SET,ORI,oriCheck,SPD,spdDraw,`]
];

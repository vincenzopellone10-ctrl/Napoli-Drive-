R=[
# 1) orologio di gioco: le cose "più tardi" non succedono in pausa (sim non gira in pausa)
("""// ================= SIMULAZIONE =================
const STEP=1/60;""","""// ================= SIMULAZIONE =================
// Ciro: later(s,fn) = fn tra s secondi di GIOCO (in pausa il tempo si ferma: niente voci né fumetti a gioco fermo). Si svuota in resetRun.
const LATER=[];function later(s,fn){LATER.push([G.t+s,fn])}
function laterRun(){for(let i=0;i<LATER.length;i++){if(G.t>=LATER[i][0]){const f=LATER[i][1];LATER.splice(i--,1);try{f()}catch(e){console.error(e)}}}}
const STEP=1/60;""",1),
(""" gpsUpdate(dt);if(P.hurt>0)P.hurt-=dt}""",""" gpsUpdate(dt);if(P.hurt>0)P.hurt-=dt;if(LATER.length)laterRun()}""",1),
# 2) Michele non parla in pausa: i tempi del bombolone sono di gioco
("""const T=(ms,fn)=>setTimeout(()=>{if(MIC.st==='captured'&&G.state==='play'&&!G.cut){const l=fn();bubble(micName(),l);speak(l,'mic')}},ms);""",
 """const T=(ms,fn)=>later(ms/1000,()=>{if(MIC.st==='captured'&&G.state==='play'&&!G.cut){const l=fn();bubble(micName(),l);speak(l,'mic')}});""",1),
("""bubble(s.n,L[0]);speak(L[0],'npc');setTimeout(()=>{if(G.mis===M){bubble(s.n,L[1]);speak(L[1],'npc')}},3200)}}""",
 """bubble(s.n,L[0]);speak(L[0],'npc');later(3.2,()=>{if(G.mis===M){bubble(s.n,L[1]);speak(L[1],'npc')}})}}""",1),
("""IN.mgrab=0;MIC.smokeT=0;MIC.crazy=0;PP.smk=0;DLG.on=0;""","""IN.mgrab=0;MIC.smokeT=0;MIC.crazy=0;PP.smk=0;DLG.on=0;LATER.length=0;""",1),
# 3) salvataggio: se la memoria è piena prova senza la copia di riserva; se non riesce lo dice (al massimo una volta al minuto)
("""function saveWrite(d){const prev=rawGet(SK);try{if(prev&&rawOk(prev))localStorage.setItem(SKB,prev);localStorage.setItem(SK,JSON.stringify(d));return 1}catch(e){return 0}}""",
 """function saveWrite(d){const prev=rawGet(SK),s=JSON.stringify(d);try{if(prev&&rawOk(prev))localStorage.setItem(SKB,prev);localStorage.setItem(SK,s);return 1}catch(e){
 // Ciro: memoria piena. Se la principale è buona, la riserva (uguale o più vecchia) si toglie per fare spazio e si riprova; se la principale è rotta la riserva non si tocca
 try{if(prev&&rawOk(prev))localStorage.removeItem(SKB);localStorage.setItem(SK,s);return 2}catch(e2){return 0}}}""",1),
("""function save(force){if(G.state!=='play')return;saveWrite(serialize());cloudDirty=1;if(force)cloudPush()}""",
 """let saveFailT=0;
function save(force){if(G.state!=='play')return;const ok=saveWrite(serialize());if(!ok){const n=Date.now();if(n-saveFailT>60000){saveFailT=n;news('Memoria del telefono piena: libera spazio, i progressi non sono salvati.','⚠️','Salvataggio non riuscito')}}else saveFailT=0;cloudDirty=1;if(force)cloudPush();return ok}""",1),
# 4) pausa automatica quando il gioco va in background, e tasto indietro di Android/browser
("""document.addEventListener('visibilitychange',()=>{if(document.hidden){save(1);AU.sleep()}else AU.wake()});""",
 """document.addEventListener('visibilitychange',()=>{if(document.hidden){save(1);AU.sleep();if(G.state==='play'&&!G.paused)pauseGame(1)}else AU.wake()});
// Ciro: tasto indietro (Android, anche dentro Capacitor, e browser): chiude la finestra aperta o torna indietro nel telefono; senza finestre mette in pausa o la toglie. Al menu esce.
function backBtn(){if(G.state!=='play')return 0;const on=id=>$(id).classList.contains('on');
 if(on('settings')){$('sBack').onclick();return 1}if(on('phone')){if(PH.sub){PH.sub=null;phoneDraw()}else if(PH.app){PH.app=null;phoneDraw()}else phoneClose();return 1}
 if(on('bigmap')){bigMapClose();return 1}if(on('sis')){sisClose();return 1}if(on('shop')){closeShop();return 1}if(on('barDlg')){closeBar();return 1}if(on('pan')){panelClose();return 1}if(on('num')){$('numNo').onclick();return 1}
 if(on('dlg')||G.cut)return 1;pauseGame(on('pause')?0:1);return 1}
let histOn=0;function histArm(){if(histOn)return;try{history.pushState({nd:1},'');histOn=1}catch(e){}}
addEventListener('popstate',()=>{histOn=0;if(backBtn())histArm()});""",1),
(""" micInit();zoneCur='';hudAll();ensureWP();""",""" micInit();zoneCur='';hudAll();ensureWP();histArm();""",1),
# 5) una sola grafia: "Abbasc’ a sces" (come la zona di Salvatore e come l'ha scritto il capo)
("""Abbasc’ a Sces""","""Abbasc’ a sces""",3),
# 6) "nu juorno" senza apostrofo
("""’nu juorno""","""nu juorno""",1),
# ND: save e later per le prove
("""serialize,loadData,saveGet,saveDel,""","""serialize,loadData,saveGet,saveDel,save,later,backBtn,""",1),
]
R+=[
(""" if(mode==='story')setTimeout(()=>{if(G.state==='play'&&!G.ord&&G.mode==='story')newOrder()},1800);""",""" if(mode==='story')later(1.8,()=>{if(!G.ord&&G.mode==='story')newOrder()});""",1),
("""if(saveWarn){const w=saveWarn;saveWarn='';setTimeout(()=>{if(G.state==='play')bubble('Salvataggio',w)},1200)}""","""if(saveWarn){const w=saveWarn;saveWarn='';later(1.2,()=>bubble('Salvataggio',w))}""",1),
(""" if(!d){setTimeout(()=>{if(G.state==='play')bubble('Consiglio','Muoviti col joystick a sinistra. Vicino a un veicolo tocca Entra.')},2600);setTimeout(()=>{if(G.state==='play')bubble('Consiglio','Il telefono 📱 in alto: Telegram per la merce, risultati, scommesse e mappa. Tocca il radar per la mappa grande.')},17000);setTimeout(()=>{if(G.state==='play')bubble('Consiglio','Segui la linea viola sulla mappa e fermati vicino al cliente. Occhio alle volanti!')},10000);setTimeout(()=>{if(G.state==='play')bubble('Voci di strada','L’uomo più a lota passa le serate al Maj Nott, in Via Seggio ad Aversa. Dalla pausa puoi attivare il navigatore.')},24000)}""",
 """ // Ciro: consigli col tempo di gioco (in pausa non escono)
 if(!d){later(2.6,()=>bubble('Consiglio','Muoviti col joystick a sinistra. Vicino a un veicolo tocca Entra.'));later(17,()=>bubble('Consiglio','Il telefono 📱 in alto: Telegram per la merce, risultati, scommesse e mappa. Tocca il radar per la mappa grande.'));later(10,()=>bubble('Consiglio','Segui la linea viola sulla mappa e fermati vicino al cliente. Occhio alle volanti!'));later(24,()=>bubble('Voci di strada','L’uomo più a lota passa le serate al Maj Nott, in Via Seggio ad Aversa. Dalla pausa puoi attivare il navigatore.'))}""",1),
]

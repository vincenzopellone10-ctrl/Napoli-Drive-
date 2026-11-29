# Registro dei lavori degli agenti

Ogni agente aggiunge qui una voce alla fine del suo lavoro (con il lucchetto). Giuann lo usa per i suoi rapporti.

Formato:

```
## AAAA-MM-GG — Nome (nome-agente)
- Richiesta:
- Cosa ho cambiato (file e funzioni):
- Come l'ho provato:
- Problemi o cose rimaste aperte:
```

## 2026-11-29 — Pasquale (pasquale-performance)
- Richiesta: strumenti di misura in `window.ND` (regola C6). Partito da `a8f1bea`.
- Cosa ho cambiato (file e funzioni): `src/napoli-drive.html`, zona QUALITÀ: dopo `perf` un piccolo involucro su `ren.render` che somma draw call e triangoli di tutto il fotogramma (ombre e post-processing compresi; `ren.info.autoReset` ora è falso e l'azzeramento lo fa l'involucro prima di ogni `ren.render`); nuove funzioni `statsFlush` (chiamata all'inizio di `perf`, una volta per fotogramma), `ndStats`, `drawFrame`. In AVVIO (elenco `window.ND`, zona di Ciro, una riga): aggiunti `scene, ren, cam, T, MAT, stats, drawFrame, autoQ, applyQuality, QL, QI()`. `ND.stats()` restituisce calls, tris, sceneCalls/sceneTris (passata della scena con ombre), passes, geometries, textures, texMB (stima delle texture dei materiali visibili), objVis, inst, instN, qi, pr. `ND.drawFrame(dt)` disegna un fotogramma subito e ne restituisce le misure. Nota per Peppe: `k.info()` del kit legge `ren.info.render`, che ora contiene solo l'ultima passata: meglio `ND.stats()`.
- Come l'ho provato: lucchetto 14:53–14:56. Sintassi ok, build ok (439 KB -> 390 KB), kit `tests/kit.cjs` su src e index: avvio, 60 s di `ND.sim`, 0 errori. Prima misura all'avvio (Quartieri, Media, browser senza scheda grafica): 327 draw call, 3,1 milioni di triangoli, 11 passate, 121 InstancedMesh visibili, 108 texture (stima 81 MB).
- Problemi o cose rimaste aperte: nessuno per questo passo.

## 2026-11-29 — Carmela (carmela-interfaccia)
- Richiesta: priorità 5 di Giuann (schermo più leggibile: titolo del menu tagliato, risultati di calcio enormi al centro, tasto "Auto" a piedi, controllo di HUD e finestre su 390×844 e 844×390) più la richiesta del capo: distanza dalla meta in m/km. Partito da `58dcb51` (con le modifiche non ancora salvate di Pasquale, Ciro e Peppe).
- Cosa ho cambiato (file e funzioni): `src/napoli-drive.html` (+86/−30 righe, compreso il rientro):
  - CSS (blocco nuovo in fondo allo `<style>`): `#notify` più piccolo (20–30 px invece di 26–40) e più in alto; nuova notifica stile telefono `#news`; `#bubble` ("Consiglio") 15 px, più stretto in orizzontale e più in basso in verticale (non copre più l'obiettivo); `#gpsD` (distanza); `#bPause`/`#bPhone` 44 px; pulsanti di quote SISAL, schede, negozi, deposito, barbiere, telefono e mappa grande con altezza minima 44 px; i pulsanti del deposito/barbiere vanno a capo sotto il nome invece di una colonna stretta; barretta di chiusura del telefono `#phX` con area di tocco da 44 px; menu in orizzontale: titolo più piccolo e pulsanti su due colonne (il titolo non è più tagliato), `#menu` scorrevole; in verticale `#zoneName` e `#notify` spostati per non toccare il pulsante contestuale.
  - HTML: `#gpsD` dentro `#radarBox`; `#news` prima del menu (sopra i comandi, senza bloccare i tocchi).
  - JS (zona HUD): nuove `news(t,ico,ti)` accanto a `notify` e `hudDist()` dopo `ctxUpdate`; `hudAux` e `ctxUpdate` nascondono il tasto Entra quando a piedi non c'è un veicolo entro 3,9 m (prima diceva "Auto"); `ctxUpdate` chiama `hudDist` (5 volte al secondo, il DOM cambia solo se cambia il testo). Distanza: lungo `GPS.pts` se il percorso porta alla meta attuale di `gpsTarget()`, altrimenti in linea d'aria; "350 m" (a passi di 10 m) o "1,2 km".
  - Zona CALCIO di Ciro (modifica minima): in `fbUpdate` (finale) e `fbGoal` `notify(...)` diventa `news(...)`; testi uguali. `window.ND` espone anche `news` e `hudDist`.
  - `tests/interfaccia.cjs` (nuovo, usa `tests/kit.cjs`, un solo browser): titolo del menu su 844×390, 740×360, 390×844; tasto Entra nascosto/visibile; distanza visibile, che cala a metà percorso GPS e che sparisce senza meta; notifica risultato in alto dentro lo schermo; pulsanti ≥ 44 px nei comandi, telefono (home, Telegram, Risultati), SISAL, pizzeria, barbiere, deposito, armeria, mappa grande, pausa; foto di tutto su 390×844 e 844×390.
- Come l'ho provato: lucchetto 15:06–15:09. Sintassi ok, `npm run build` ok (445 KB -> 396 KB). `node tests/interfaccia.cjs`: 37 controlli, 0 falliti, 0 errori; kit su `index.html`: avvio + 5 s di sim, 0 errori. Foto prima/dopo nello scratchpad (`carmela/prima_*.png`, `carmela/fin_*.png`). Prima: titolo del menu a −23 px su 844×390; quote SISAL, schede e pulsanti del deposito/barbiere alti 22–30 px; barretta del telefono alta 7 px; in verticale il "Consiglio" copriva l'obiettivo.
- Problemi o cose rimaste aperte: la notifica `#news` copre per 4 s i tasti pausa/telefono in verticale (i tocchi passano lo stesso). Le altre `notify` (anche "Vinto!" della SISAL e le fermate del bus) restano al centro, solo più piccole. La distanza lungo il percorso si ricalcola 1 volta al secondo (`gpsUpdate`): tra un ricalcolo e l'altro può sbagliare di qualche metro. Nel browser di prova le foto in orizzontale dopo il cambio di dimensione a volte restano nere (limite della prova, non del gioco). Non provato su un telefono vero né con il notch reale (solo le variabili --st/--sb).

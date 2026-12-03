# 01 — Audit tecnico di Napoli Drive (HEAD `96a54d1`, 03/12/2026)

**Fonti:** rilievo dello stato, audit core, render, mondo, ui, baseline delle prestazioni, Agente A (Fable), revisione avversaria Agente B.
**Etichette:** **FATTO** = FATTO VERIFICATO (codice o misura) · **IPOTESI** · **RACC.** = RACCOMANDAZIONE · **DA MISURARE**.
**Righe:** `src/napoli-drive.html` a HEAD `96a54d1`. Le misure vengono da Chromium headless con SwiftShader, cioè senza una GPU vera. **Non valgono per l'iPhone.**
Dove l'Agente B ha smentito un collega vale la sua versione, segnata con **[corretto da B]**.

---

## 1. Architettura generale (FATTO)

- **Un file solo:** `src/napoli-drive.html`, 1.019.498 byte, 5.940 righe. `index.html` è generato da `build.mjs`: 875.967 byte, una sola riga, 327.346 byte con gzip -9.
- **Blocchi del file:**
  - font Google con un `<link>` dentro `<body>` (r.12-13; `</head>` è alla r.10);
  - CSS;
  - script 1, errori e blocco dello zoom (r.484-502);
  - script 2, intro in una IIFE separata (r.503-640);
  - Three r128 da CDN, con riserve `document.write` (r.641-643);
  - script 3: **tutto il gioco in una sola IIFE `'use strict'`** (r.644-5937), con circa 925 `function` e 358 dichiarazioni di primo livello.
- **Zone:** 51 intestazioni `// =====` più un preludio senza intestazione (r.645-940, 46 KB: `srnd` 659, `store` 662, `NOMI` 668, `SET` 690, `QL` 691, `autoQ` 694, `rng2` 805).
- **Zone più grandi:** MAPPA 1179-1976 (124 KB), INSTAGRAM 4462-5078 (113 KB), VEICOLI 1977-2404 (63 KB), PERSONAGGI 2405-2704 (47 KB), GRAFICA AVANZATA 941-1178 (44 KB), CARICHINTURCHIATI 5571-5810 (38 KB).
- **Avvio:** `bootAsync` (5907) esegue `ppInit` → `buildTextures`/`txLoad` (12%) → `buildSky`/`buildEnv` (20%) → `buildCity`+`farReg` (70%) → `buildEdges`/`buildDecals` (80%) → `boot()` (5914) → `txSync` → `warmUp()`. In caso di errore, `.catch` porta a `fatal()` (648).
- **Ciclo:** `frame` (3944).
  - `dt` è limitato a 0,1 s; la fisica va a passi fissi `STEP=1/60` (3873), al massimo 5 passi, poi `acc=0`.
  - `interpOn`/`interpOff` usano `try/finally` (3875-3876).
  - `sim` (3885) chiama circa 35 sistemi `*Update`.
  - `render` (3923) finisce con `ppRender`; `perf` (3806) gestisce fps, `instCull` e la qualità automatica.
- **Stato:** `const G` (2706) ha 75 campi e 1.263 accessi. `window.ND` (5933) ha 336 voci, di cui 332 uniche; 4 sono doppie (`buy`, `outfitApply`, `BAR`, `drinkBuy`); 118 non sono usate da nessuna prova.

## 2. Mappa delle aree: file, funzioni, dipendenze, rischi

| Area | Righe / funzioni chiave | Dipende da | Accoppiamenti e rischi (FATTO salvo dove indicato) |
|---|---|---|---|
| **Core** | preludio 645-940; `bootAsync` 5907, `boot` 5914, `frame` 3944, `sim` 3885, `later`/`LATER` 3871, `G` 2706, `ND` 5933 | tutto | `srnd` è usato anche da `boot()` per mescolare `PARKED` (5915): riordinare il codice può cambiare la città o causare errori TDZ. `sim` e `render` stanno nello stesso `try` (3945) |
| **Render** | `QL`/`autoQ` 690-697; renderer 698-706; texture 708-850, 956-988; luci 874-927; materiali `LAM` 943, `hqMorph` 945, `shGuard` 950, `hqSwap` 953; post 989-1076; nebbia 1077-1083; qualità 3796-3830 | `T`, `QI`, `HQ`, `LT`, `MTO.U`, `G.tod` | 11 `onBeforeCompile`, 10 patch a `ShaderChunk` e 2 a `ShaderLib` fatte con `String.replace`, che fallisce senza errori **[corretto da B: 11, non 10]**. `hqMorph` usa `Object.setPrototypeOf` sui materiali |
| **Mondo** | `FR` 1181, hash spaziale 1194-1207, grafo `NODE/NODES` 1215-1227, `astar` 1228, `GB`/`CHUNKS` 320 m 1235-1244, `building` 1261, `mergeStatic` 1385-1397, `buildCity` 1398-1463, `stitchGraph`/`validateGraph` 1481-1487, `inst`/`instPack` 1855-1864, `collide`/`los` 1955-1968, meteo `MTO` 3832-3868 | `srnd`, `rng2`, `LAM` | `mergeStatic` scarta oggetti senza dirlo (1387-1392). `sp`/`sr` (660) usano `srnd` anche a gioco avviato (2274, 2380, 2529, 2546, 2565, 3233, 4350) |
| **Veicoli** | `VT` 1979 (19 tipi), `vLoft` 2020, `vehGeo` 2087, `VNEAR` 2233, `vehShader` 2244, `buildVehicleRender` 2259, `vstep` 2290, `vehVsVeh` 2328, `vehRender` 2344, `pickNext` 2375, `aiDrive` 2386 | `NOMI`, `LAM`, `HQ`, missioni | `pickNext` → `ciRoute` (5647): le missioni entrano nell'IA del traffico. `vstep` mescola giocatore e traffico (2294-2314). `VMAT` viene creato una sola volta (2261) |
| **Personaggi / IA** | `NCH=156` 2406, `buildCharRender` 2471 (34 InstancedMesh), `charLod` 2502, `charRender` 2569-2631, `pedAI` 2661-2687, polizia 2978-3063 | `ambTick` 5462, `reqAI` 3237, `say2`/`bubble` | `buildCharRender` consuma `Math.random` 612 volte per non spostare la sequenza (numero "magico") |
| **Audio** | AUDIO 3466-3591 (`AU.init/resume/wake/sleep` 3491-3507, `AU.update` 3533), AUDIO EXTRA 4413-4461, voci 3168-3205 (`speak` 3200, 40 chiamate; `VREC` fetch 3190) | `SET.audio`, `P.veh` | 2 AudioContext all'avvio, cioè quello dell'intro (558) e `AU` (3779): IPOTESI di sovrapposizione su iOS. `audio/voci/` contiene solo `indice.json = []` |
| **HUD / controlli** | HUD 3342-3465 (`hudMoney` 3352, `hudObj` 3378), COMANDI 3592-3667 (`wireInput` 3597, `oriLock` 3654), pad `gpTick` 3708, `backBtn` 3693, MENU 3737-3795 | `G`, `P`, `IN`, `AU` | `hudMoney` riscrive il DOM ogni 10 fotogrammi (impatto basso, **[confermato da B]**). Strati DOM a tutto schermo sopra il WebGL: `#vig` (26, 3936) e `#drk` (128-129) |
| **Salvataggi** | `SK='napoliDrive2'` 3669, `serialize` 3670 (`v:4`), `saveWrite`/`saveGet`, `loadData` 3686, `initCloud` 3687, `safeSpot` 3775, `startGame` 3778, `resetRun` 3764 | `localStorage`, `window.claude` | Non c'è una migrazione per versione: l'unico controllo è `d.v>=3`. Circa 60 valori di riserva sono assegnati a mano in `startGame` |
| **Build / prove** | `build.mjs` (terser 5.36.0, passes 2, CSS ridotto con regex); `tools/check.mjs` (sintassi → `fette.cjs prova` → build confrontato al byte → `stabili.txt`); `tests/kit.cjs` (mulberry32 r.81, orologio fermo, three locale); `rete-sicurezza.cjs` | `node_modules/three` 0.128.0 | `prestazioni.cjs` (limiti 400 chiamate, 1 M triangoli, r.13) **non è in `stabili.txt`**. Instabili esclusi: `ciro-popolazione`, `scommesse`, `ciro-scene index` |

**Dipendenze trasversali da sciogliere prima di dividere il file (FATTO):**
1. `pickNext` → `ciRoute`;
2. `pedAI` → `reqAI`/`ambTick`;
3. `dmgVeh` → `crimeEvent`/`dmgPlayer`/`hitChar`;
4. funzionalità divise in zone lontane: CONSEGNE 3152+4032, MICHELE 3064+4124, ANTONIO GREEN 3286+4150, MAJ NOTT 3295+5469, AUDIO 3466+4413.

## 3. Misure di riferimento (FATTO, solo SwiftShader, seme 12345, 844x390)

| Misura | Bassa | Media | Alta |
|---|---|---|---|
| "PRONTO" (100%), ms | 1651 / 1819 | 1804 / 1892 | 2349 / 2490 |
| `warmUp`+`txSync`, ms | 516-582 | 553-657 | 984-1122 |
| Programmi shader (non crescono in gioco) | 43 | 48 | 55 |
| Chiamate, caso peggiore | 172 | 248 | 324 (fino a 344, misura di B) |
| Triangoli, caso peggiore | 0,39 M | 0,94 M | 1,43 M |
| Passate | 2 | 7 | 9 |
| `sim` p50, ms | 0,4-0,6 | 0,7-0,9 | 0,9-1,2 |
| `render` JS p50, ms | 2,7-4,0 | 3,9-5,5 | 4,6-6,2 |
| Upload di buffer per fotogramma (B) | 940,6 KB | 951,7 KB | 949,1 KB |
| Chiamate GL per fotogramma (B) | 2.118 | 2.777 | 3.509 |
| Heap JS | 132-136 MB in ogni scenario | | |

- **Limiti:** con `file://` le webp non si caricano (`txLoad` → null, 962), quindi texture e `warmUp` risultano sottostimati. Con 120 fotogrammi il p99 è statisticamente debole **[B]**: ne servono almeno 1.000.
- **IPOTESI:** sul telefono il collo di bottiglia è la GPU (fill-rate, passate, PR) e non la CPU. Il rapporto di raster 1 : 2,6 : 5,1 vale solo come confronto. **DA MISURARE** su iPhone.

## 4. Criticità

### 4.1 Problemi dimostrati (FATTO)

| # | Problema | Evidenza | Conseguenza | Gravità |
|---|---|---|---|---|
| P1 | Three.js e font solo da rete | 641-643, 13; nessun service worker | Senza rete il gioco non parte (`fatal`, 651). Blocca la pubblicazione sugli store | Alta |
| P2 | Upload dell'intera capienza delle istanze a ogni fotogramma | `updateRange` usato 0 volte; r128 `updateBuffer` carica tutto se `count===-1` (three.module.js:12503); `charRender` 2631, `vehRender` 2357-2359 | Circa 950 KB per fotogramma (593 KB matrici, 156 KB personaggi, 135 KB colori, 66 KB Points). IPOTESI: circa 57 MB/s a 60 fps | Alta |
| P3 | Scena disegnata anche in pausa, menu e telefono | `frame` ramo `else render(dt)` (3945); `phoneOpen` imposta solo `G.paused=1` (5197); `backdrop-filter blur(22px)` (241-243) | GPU e batteria al massimo a gioco fermo (effetto IPOTESI) | Media-alta |
| P4 | Picco periodico su Alta | `sunUpdate` 3341: `frameN%3===0` → `sun2.shadow.needsUpdate` | +91 chiamate un fotogramma su tre (245 contro 336); il p95 dipende da quel fotogramma | Media |
| P5 | `VMAT` non segue il cambio di qualità | Creato solo a 2261, non è in `LAMS`, che è l'unico elenco scorso da `hqMorph` (946) | Media→Alta: veicoli senza PBR. Alta→Media: restano Physical, il materiale più costoso | Media |
| P6 | Scendere da Alta con la qualità automatica fa `hqSwap` | 3799 (`user\|\|!hq`), 953 (due rAF + `warmUp`) | Schermo nero e scatto proprio quando il telefono è già in difficoltà | Media |
| P7 | Foto arrivate tardi = compilazione a metà partita | La `.then` di `txLoad` chiama `txSync` (962) ma non `warmUp`; `normalMap` + `needsUpdate` (983) | Nuovo programma, più `getImageData` sul thread principale e PMREM su Alta, a partita in corso | Media |
| P8 | Canvas con MSAA inutile quando c'è il post | `antialias:true` (699); sul canvas arriva solo il quad finale (1075) | Memoria sprecata, calcolo di B: circa 28 MB su Media, circa 44 MB su Alta (IPOTESI sul valore) | Media |
| P9 | Bassa paga comunque il post | Bersaglio RGBA16F + composito con `U.fx=0` (1062-1075), più l'MSAA del canvas | Possibile causa della "Bassa più lenta" (registro:433). IPOTESI | Media |
| P10 | Nessuna soglia ferma le regressioni grafiche | `prestazioni.cjs` non è in `stabili.txt`; Alta è già a 1,42-1,43 M triangoli, sopra il limite di 1 M | Un aumento di chiamate o triangoli passa `npm run check` | Media |
| P11 | `sim` e `render` nello stesso `try` | 3945 | Un errore ripetuto in `sim` blocca il disegno; il banner compare al massimo 3 volte | Media |
| P12 | `<link>` dei font nel `<body>` prima degli script | r.10/13/484 | Blocca gli script che seguono finché il foglio non arriva; effetto su rete mobile DA MISURARE | Media |
| P13 | Salvataggi senza migrazione per versione | `v:4` (3670), unico controllo `d.v>=3` | Un campo che cambia significato non si può convertire | Media |
| P14 | Intro lunga **circa 19 s** **[corretto da B: non 15]** | Dissolvenza a `t>18.2…19` (626); il "15" è solo un commento (504) | Si somma al caricamento prima di poter giocare | Media |
| P15 | `srnd` raggiungibile a gioco avviato tramite `sp`/`sr` | 660 e usi elencati in §2 | Rischio di cambiare la città senza accorgersene, con molti agenti sullo stesso file | Media |
| P16 | `mergeStatic` scarta senza segnalarlo | 1387-1392 (>60.000 vertici, `userData`, trasparenti, senza `uv`) | Chiamate di disegno in più senza che nessuno se ne accorga | Bassa |
| P17 | `SK+'x'` mai pulita | `saveDel` (3683) | Spazio occupato in `localStorage` | Bassa |
| P18 | Documentazione incoerente | CLAUDE.md attribuisce le fette alla "0004"; `fette.cjs:1` cita la **0001**, la 0004 è "nomi propri" | Confusione nei prompt degli agenti | Bassa |
| P19 | Rientro dal background cura il giocatore | `G.hp=Math.max(G.hp,40)` (3690) | Trucco facile | Bassa |

### 4.2 Sospetti (IPOTESI, DA MISURARE)

- **S1. Memoria dei bersagli di disegno.** Calcolo di B con viewport 956x440: Media circa 45 MB, Alta circa 155-165 MB, più circa 49 MB di texture (stima `texMB`). Su iOS c'è rischio di chiusura della pagina per memoria. `ndStats` (3815) conta solo le immagini. Misurare con Instruments.
- **S2. `warmUp` a 0 triangoli potrebbe non preparare la pipeline Metal.** r128 collega il programma ma esce con `drawCount===0` senza disegnare. Possibili scatti alla prima apparizione di pioggia, SSAO o notte.
- **S3. `perf`/`autoQ` scambiano un limite di 30 fps per sovraccarico.** Succede in Risparmio energetico. Il "peggiore" del contatore (3805) è il massimo su circa 30 fotogrammi, non un p95.
- **S4. Strati DOM a schermo intero.** `#vig` con `box-shadow` ripetuto quando hp<30 provoca repaint; `#drk` ha un'animazione infinita anche con opacità 0.
- **S5. Costo di validazione ANGLE su WebKit** per 2-3,5 mila chiamate GL per fotogramma.
- **S6. Piccole allocazioni per fotogramma:** `interpOn`, `glowUpdate`, `radarDraw` (3426-3428), `spdUpd`. Pressione sul GC da vedere nella Timeline di Safari.
- **S7. Cloud.** Vince il `t` più recente (`Date.now()`, 3688): un orologio sbagliato o due dispositivi possono far perdere progressi.
- **S8. CSS ridotto con regex in `build.mjs`.** Casi limite, per esempio stringhe in `content:`.
- **S9. `document.write`** delle riserve CDN (642-643) potrebbe essere bloccato da Chrome Android su rete lenta.

### 4.3 Miglioramenti facoltativi (RACC.)

- **Liste separate per veicoli fermi e in movimento** (circa 342 parcheggiati su 364). **[corretto da B]:** il guadagno "20 volte" vale per il ciclo, non per il fotogramma (`sim` p50 0,4-1,2 ms). Priorità bassa.
- **Griglia da 20 m per gli agenti.** Oggi `vehVsVeh`, `aiDrive` e `pedAI` sono quasi quadratici; va bene con NCH 156 e al massimo 24 auto.
- **IA a 30 Hz per gli agenti lontani;** `vstepPlayer` separato da `vstep`; aggancio `v.route` al posto di `ciRoute`.
- **`noRnd(buildCharRender2)`** al posto dei 612 consumi "magici".
- **`ND` solo in modalità prova** (`?nd=1`); togliere le 4 voci doppie.
- **`G_DEF` unico** per `startGame`/`resetRun`/`serialize` e tabella `MIGRA[v]`.
- **Contatore degli scarti di `mergeStatic` e chiamate per sottosistema** in `ndStats`.
- **Non sono problemi [smentiti da B]:**
  - `shGuard`: 0,08 ms su Media, 0,84 ms su Alta, ogni 120 fotogrammi;
  - `serialize`: 1.642 byte, 0,04-0,06 ms a inizio partita (dopo una partita lunga resta DA MISURARE).

### 4.4 Vincoli reali (FATTO)

- `srnd`: il numero di chiamate non deve cambiare (34 occorrenze di `srnd(` in 27 righe, 659). Per le variazioni si usa `rng2` (805).
- `NOMI` (668): nomi veri fino alla versione per gli store.
- `index.html` solo tramite il build; `check` lo confronta al byte.
- Lucchetto obbligatorio (`tools/lucchetto.sh`, sotto i 10 minuti) e un commit per lavoro (REGOLE B1, B5, G1).
- Budget delle chiamate "pieno" (registro r.878, r.890). Texture sotto 55 MB.
- **Contratto `window.ND`** verificato da `rete-sicurezza.cjs`.
- **Ordine delle dichiarazioni (TDZ)** e scope unico della IIFE.
- **Personaggi:** niente GLTF con scheletro **per la folla**, perché in r128 `SkinnedMesh` non si combina con `InstancedMesh` e romperebbe le 34 chiamate fisse. Per il protagonista e 4-5 personaggi di storia una `SkinnedMesh` separata è possibile (circa 1 chiamata in più per mesh e per passata d'ombra, più gli uniform delle ossa): costo DA MISURARE, lavoro P3 (vedi 05).

## 5. Differenze rispetto a `docs/SCHEDA-TECNICA.md` (FATTO)

| Punto | Scheda | Reale |
|---|---|---|
| Base dichiarata | "`8ff569a` più il passo 5 in corso" (r.3) | Il passo 5 è nel commit `96a54d1` |
| Righe del sorgente | 5.909 | 5.940 (+31, passo 5) |
| `index.html` | 871 KB | 875.967 byte. `build.mjs` conta i caratteri, non i byte UTF-8 |
| Controllo rapido | "20 nel controllo rapido" | 10 righe "veloce" su 16 attive. Il "15/15" del registro probabilmente somma sintassi, build e prove (IPOTESI) |
| Chiamate su Alta | circa 249 su 250 (§9) | 245-253, con un fotogramma su tre a 336-344 (cascata); limite di prova 400 |
| Limite triangoli | — | `prestazioni.cjs` 1 M, ma Alta misura 1,43 M e la prova non è nelle stabili |
| Fette | decisione 0004 (CLAUDE.md) | decisione **0001** |
| Voci registrate | eccezione citata | cartella vuota (`indice.json = []`) |
| Passo 6 veicoli (Peppe) | — | Non fatto, e manca la tabella prima/dopo (`docs/prompt/veicoli-comandi-camminata.md:228-236`) |

## 6. Punti forti da preservare (FATTO)

1. **Fisica a passi fissi con interpolazione**, `try/finally` e protezione dalla spirale (3873-3876, 3945).
2. **`warmUp`:** compila tutto all'avvio, compresi SSAO e post. In gioco non nascono programmi nuovi (misura: 43/48/55 costanti).
3. **Protezioni contro lo schermo nero:** `shGuard` (950), `ppGuard`/`PP_COMP0` (1005, 1045), pioggia che si spegne da sola (3862), guardie della cascata (881-891).
4. **Cambi di qualità senza ricompilare:** `RDK0` (1104), nebbia col trucco del `.5` (921), ombra 4x4 su Bassa (3800).
5. **Istanze ovunque:**
   - veicoli con LOD `VNEAR` (2233);
   - 156 personaggi in 34 InstancedMesh;
   - pioggia da 1.500 strisce in 1 chiamata;
   - coni, decal, `instPack` con al massimo 6.000 istanze;
   - città fusa in blocchi da 320 m e celle da 128 m.
6. **Determinismo:** `srnd`/`rng2`/`noRnd` (725) separati; kit con seme fisso e orologio fermo.
7. **Salvataggio robusto:** copie A/B, recupero, memoria piena gestita, normalizzatori, `safeSpot`/`footSafe`.
8. **Pausa su `visibilitychange`, `AU.wake`/`onstatechange`, `backBtn`/`popstate`,** DualSense completo, joystick dinamico.
9. **Strumenti:** `check` confronta il build al byte; `fette.cjs prova` divide in 53 fette e ricompone identico; `rete-sicurezza`; contatori `ndStats`/`drawFrame`.

## 7. Modularizzazione (RACC.)

- **M1, rischio minimo.** `fette.cjs dividi` → `src/gioco/NN-zona.js` + `fette.json`. Il build ricompone al byte, lo scope resta una IIFE e i lucchetti diventano per fetta.
- **M2.**
  - Preludio in fette "base" (`store`, `SET`, `QL`, `autoQ`, `srnd`, aiuti `cl`/`hyp`/`pick`/`C`/`LAM`).
  - Riunire le zone gemelle solo spostando codice, con un controllo hash di `PARKED`/città dopo `boot`.
  - Dati di INSTAGRAM (113 KB), WhatsApp e copioni separati dalla logica.
- **M3, rischio alto.** Moduli ES partendo dalle foglie (AUDIO, METEO, SISAL, CALCOLATRICE), dopo aver sciolto le dipendenze di §2.
- **Fette per la grafica:** `renderer`, `texture`, `luci`, `materiali`, `post`, `nebbia`, `fx`, `pioggia`, `qualita`. Il primo modulo da fare è **`shaderPatch`**: una funzione `patch(src, cerca, metti, nome)` che conta i successi.

## 8. Ottimizzazioni in ordine di rendimento/sforzo (RACC., effetto DA MISURARE su iPhone)

1. **Three r128 e font in linea da `build.mjs`.** `three.min.js` pesa 603.445 B (148.737 B con gzip). `index.html` arriverebbe a circa 1,48 MB (circa 476 KB con gzip). Usare `<script data-raw>` saltato da terser, poi una prova offline tra le "veloce".
2. **P2:** `instanceMatrix.updateRange.count=m.count*16` e `*3` per i colori. Poche righe per sistema; IPOTESI di circa 80% di upload in meno.
3. **P3:** in pausa disegnare un fotogramma e poi fermarsi, oppure scendere a 10 fps.
4. **Misura sul telefono:** anello di 600 tempi in `perf` con p50/p95/p99 in `ND.stats()`, poi `?bench=1` con i 6 scenari automatici della baseline più i 3 manuali della matrice del mandato (02 §2.1), poi Instruments su una build Capacitor `isInspectable`.
5. **P8:** canvas senza `antialias` quando il post è attivo (sonda WebGL2/float), con ripiego.
6. **P4:** cascata lontana distribuita su più fotogrammi o aggiornata ogni 6 con la telecamera quasi ferma.
7. **P7 / S2:** `warmUp` dopo un `txSync` tardivo, dietro il velo nero, oppure aspettare le foto prima del 100%.
8. **P5, P6, S3:** ricreare `VMAT` in `hqMorph`; in modalità auto ridurre prima PR, SSAO e MSAA, senza togliere `HQ` a partita in corso.
9. **`prestazioni.cjs` in `stabili.txt`** con soglie per preset, più una prova sui byte caricati per fotogramma.

**Budget proposti da B** (RACC., da validare sul telefono):

| | Media | Alta |
|---|---|---|
| p95 | ≤16,7 ms | ≤16,7 ms |
| Chiamate | ≤260 | ≤300 |
| Triangoli | ≤1,0 M | ≤1,2 M |
| Upload per fotogramma | ≤150 KB | ≤150 KB |
| Memoria dei bersagli | ≤45 MB | ≤110 MB |

Alta oggi fa 24 fps sull'iPhone (prova del 30/11, commit precedente).

## 9. Inventario API Three.js e impatto di un aggiornamento

**Uso attuale (FATTO, grep su src):**
- **Geometrie e oggetti:** BoxGeometry 134, CylinderGeometry 58, Mesh 53, Color 51, InstancedMesh 8, Points 2, LineSegments 1.
- **Materiali:** MeshBasicMaterial 19, ShaderMaterial 6, MeshStandardMaterial 6, MeshLambertMaterial 4, MeshPhongMaterial 2, MeshPhysicalMaterial 1.
- **Bersagli e texture:** WebGLRenderTarget 5, PMREMGenerator 4, CanvasTexture 2, WebGLMultisampleRenderTarget 2, InstancedBufferAttribute 2, DataTexture 1, DepthTexture 1, HalfFloatType 1, SpotLight 1.
- **Patch:** `onBeforeCompile` 11, `customProgramCacheKey` 8, `ShaderChunk` 10, `ShaderLib` 2, `#include <` 60.
- **Altro:** `setColorAt`/`instanceColor` 25, `setMatrixAt` 18, `convertSRGBToLinear` 6.
- **API interne:** `ren.properties` 4, `currentProgram`/`diagnostics` 8, `setPrototypeOf` 2.
- **Assenti:** `Geometry`, `*BufferGeometry`, `LinearEncoding`.

**Cosa si rompe salendo di versione** (versioni = IPOTESI, in locale c'è solo r128):

| Versione | Cambio | Impatto nel gioco |
|---|---|---|
| r136-137 | `mapTexelToLinear` tolto | `stoneSh` 932 e `facVar` 940 non compilano; interviene `shGuard` |
| r138 | `WebGLMultisampleRenderTarget` tolto | Guardia a 1049: si perde l'MSAA senza avvisi; va usato `samples:4` |
| r151 | `vUv` → `vMapUv` | `facVar`, `fabSh` 2435 (26 `vUv`, in parte varying propri) |
| r152 | colorSpace + `ColorManagement` attivo | 700, 709, 977; tutti i colori esadecimali e `convertSRGBToLinear` vanno ritarati |
| r154 | `opaque_fragment` | `rimSh` 899: la rim light sparisce senza errori |
| r155-r165 | luci fisiche | `sun`, `hemi`, `HL` (5919): tutte le intensità vanno ritarate |
| r159 | `addUpdateRange` | Rilevante dopo la correzione P2 |
| r160 | `build/three.min.js` tolto | 641-643: servono moduli ES o un bundle nel build |
| r163 | WebGL1 tolto | `ppInit` 1032, `ppAO` 1055 |
| ~r180 | `PCFSoftShadowMap` deprecato | 701 |
| sempre | parti interne | cascata 881-891 (si spegne con `CSC.ok=0`), radius 878, `vehShader` `color_vertex` 2245, `hqMorph` |

**Conclusione (RACC.):** l'aggiornamento è di fatto una ritaratura della grafica.
1. Prima `patch()` con contatore e una prova Playwright sugli effetti.
2. Poi Three r128 in linea.
3. Infine la migrazione a salti (r137 → r150 → r160+) in un ramo separato, con foto di confronto fatte dal kit.

**WebGPU:** con le versioni recenti `onBeforeCompile` e le patch GLSL non sono supportate, quindi servirebbe una riscrittura in TSL. Solo come prova in una pagina separata, e si procede solo se il tempo GPU su iPhone scende di almeno il 20%.

## 10. Da misurare (nessun numero inventato)

- fps, p95/p99 e `PF.swapMs` su iPhone 18 Pro Max per Bassa, Media e Alta, con i 9 scenari della matrice (02 §2.1). L'unica prova reale è vecchia: `rapporti/prova-telefono-capo-2026-11-30.md`.
- Tempo di ogni passo di `bootAsync` e del `warmUp` con le webp caricate (HTTP o `capacitor://`).
- Memoria GPU reale con l'MSAA del canvas acceso e spento (Instruments).
- Upload e tempo del fotogramma prima e dopo P2 e P3.
- Scatti alla prima apparizione degli effetti su Metal (S2).
- `serialize` dopo una partita lunga.
- Effetto del `<link>` dei font su rete 4G.

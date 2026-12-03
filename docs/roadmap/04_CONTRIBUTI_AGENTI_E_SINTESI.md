# 04: Contributi degli agenti e sintesi (HEAD 96a54d1, 03/12/2026)

**In breve:** questo documento dice chi ha prodotto ogni parte dell'analisi, con quale modello, dove i risultati concordano, dove si contraddicono e quale versione resta valida. La regola usata è semplice: quando l'Agente B (revisione indipendente) ha **smentito** un'affermazione con una misura o con il codice, vale la versione dell'Agente B. Nessun agente ha modificato file del progetto, preso il lucchetto o fatto commit. Tutti gli script e le foto stanno nello scratchpad `/tmp/claude-0/-home-user-Napoli-Drive-/942f74cc-604b-510e-8b77-60daf252b4be/scratchpad/audit/`.

Etichette usate: **FATTO VERIFICATO** (letto nel codice o misurato), **IPOTESI** (dedotto, non provato), **RACCOMANDAZIONE** (proposta), **DA MISURARE** (serve una misura, soprattutto sull'iPhone).

---

## 1. Chi ha fatto cosa

| Ruolo | Modello | Cosa ha prodotto | Metodo | Documento |
|---|---|---|---|---|
| Rilievo dello stato | modello della sessione | Stato git, build, prove, regole, ripristino | `git log`, `git status`, letture | `00_STATO_INIZIALE_E_REGOLE.md` |
| Auditor **core** | modello della sessione | Struttura del file, avvio, ciclo, `G`, `window.ND`, salvataggio, build | grep, `zone.cjs`, `node tools/fette.cjs prova` | `01_AUDIT_TECNICO.md` |
| Auditor **render** | modello della sessione | Renderer, materiali, post, nebbia, API Three r128 e migrazione | grep mirati, nessuna misura | `01_AUDIT_TECNICO.md` |
| Auditor **mondo** | modello della sessione | Mappa, veicoli, personaggi, IA, meteo, GLTF | grep + `misura.cjs`/`misura2.cjs` (SwiftShader) | `01_AUDIT_TECNICO.md` |
| Auditor **ui** | modello della sessione | HUD, comandi, audio, salvataggio, onboarding, contenuti per gli store | grep e sed | `01_AUDIT_TECNICO.md` |
| Agente **baseline** | modello della sessione (il materiale non indica un modello diverso) | Tempi di avvio, 6 scenari x 3 qualità x 2 ripetizioni, pesi | `baseline.cjs`, `runall.sh`, `tabella.cjs` con `tests/kit.cjs` | `02_BASELINE_PRESTAZIONI.md` |
| **Agente A** | **Fable** (FATTO VERIFICATO: disponibile come modello per gli agenti) | Direzione artistica, voti su grafica ed esperienza, facciate, GLTF, primi 5 minuti | 113 foto + 5 mosaici con il kit, grep | cartella `audit/fable/` |
| **Agente B** | modello della sessione (il materiale non indica un modello diverso) | Revisione avversaria della baseline e degli audit, 11 criticità nuove (N1-N11), budget per preset | `b/casc.cjs`, `b/glcount.cjs`, `b/glsub.cjs` | cartella `audit/b/` |

**Ultracode, detto onestamente.** In questa sessione "Ultracode" è la **modalità di orchestrazione multi-agente** (un workflow) che ha lanciato e coordinato gli agenti della tabella e ha passato i loro rapporti alla sintesi. **Non è un agente separato** e non ha prodotto analisi proprie: ogni affermazione di questa roadmap viene da uno degli agenti elencati sopra.

**Limiti comuni a tutti (FATTO VERIFICATO):** le misure vengono da Chromium headless con SwiftShader (niente GPU vera), CPU Xeon 4 core, seme `ND_SEED=12345`, file aperto da `file://`. Nessuna misura vale per l'iPhone 18 Pro Max. L'unica prova reale sul telefono resta `rapporti/prova-telefono-capo-2026-11-30.md` (su un commit precedente).

**Materiale incompleto (FATTO VERIFICATO):** il rapporto ui si interrompe nella sezione 5, punto 3. Le sue opportunità oltre il punto 2 non sono arrivate alla sintesi.

---

## 2. Dove gli agenti concordano (FATTO VERIFICATO da almeno due fonti)

| Tema | Fonti | Evidenza |
|---|---|---|
| Three.js da 3 CDN e font Google: niente offline, ostacolo per gli store | core C1, render C8, Agente B §3 e §8 | `src/napoli-drive.html:641-643` e `:13`; senza rete `fatal` (`:651`) |
| Peso di Three r128 da incorporare | core C1 (stima), Agente B (misura) | `three.min.js` = 603.445 B, 148.737 B con gzip -9; `index.html` arriverebbe a circa 1,48 MB (circa 476 KB gzip, somma approssimata) |
| `VMAT` non segue il cambio di qualità | render C1, Agente B, Agente A (coerenza preset) | `VMAT` creato solo a `:2261`; `hqMorph` (`:945-946`) scorre solo `LAMS` |
| La qualità automatica che scende da Alta fa `hqSwap` con schermo nero | render C5, Agente B | `applyQuality` `:3799` (`user\|\|!hq`), `hqSwap` `:953` (due rAF + `warmUp`) |
| Patch shader con `String.replace` che falliscono in silenzio | render C7, Agente B §6 | Agente B conta 11 `onBeforeCompile`, 10 `T.ShaderChunk`, 2 `ShaderLib` |
| `warmUp` compila tutto prima della partita | core §2, render §3, baseline | Baseline: programmi 43/48/55 (B/M/A) uguali nel menu e in tutti gli scenari |
| Logica JS non è il collo di bottiglia | mondo §2, baseline, Agente B | `sim` p50 0,4-1,2 ms, render JS p50 3-6 ms (baseline); `sim` 0,29-0,43 ms media (mondo) |
| Persona reale denigrata (Borrelli) e marchi reali fuori da `NOMI` | ui C1-C2, Agente A §4 | `NOMI.borrelli` `:670`, `BORR` `:4215`; "SISAL" in 12 righe (13 occorrenze), `conNomi(` solo 6 volte |
| Intro lunga e primo minuto affollato | ui §3/C11, Agente A §3 | Dissolvenza a `t>18.2` (`:626`); Agente A, foto `media-01-primo-minuto.png` |
| Personaggi: niente GLTF con scheletro per la folla (protagonista possibile come P3-9) | mondo §5, Agente A §6 | 156 persone in 34 InstancedMesh fisse (`:2493-2494`) |
| Arredo come punto d'ingresso più sicuro per asset | mondo §5, Agente A §6 | `inst(geo,...)` `:1871-1873` |
| `sim` e `render` nello stesso `try` | core C8, Agente B | `frame` `:3944-3945` |
| Le fette sono la decisione **0001**, non la 0004 | core C11, Agente B | `tools/fette.cjs:1` cita la 0001; `docs/decisioni/0004` è "nomi propri" |

---

## 3. Contraddizioni risolte

| # | Affermazione iniziale | Chi | Verifica | Versione valida | Etichetta |
|---|---|---|---|---|---|
| R1 | Intro di 15 s | core C13 | Agente B: il 15 viene dal commento `:504`; la dissolvenza finisce a `t>18.2…19` (`:626`) | **circa 19 s** (come ui §3 e Agente A) | FATTO VERIFICATO |
| R2 | `serialize` ogni 10 s può dare micro-scatti | core C7 | Agente B: 1.642 byte, 0,04-0,06 ms a inizio partita | **Smentito a inizio partita**; dopo una partita lunga resta DA MISURARE | FATTO VERIFICATO + DA MISURARE |
| R3 | Alta automatica = PR 1.7 senza PBR | render C2 | Agente B: `:3809` rimette il PR precedente (`const pr=PR;…;PR=pr`) e lo alza piano solo sopra 57 fps (`:3810`) | **Alta automatica parte con il PR di Media**; `HQ` resta 0 (confermato) | FATTO VERIFICATO |
| R4 | `shGuard` costoso | render C6 | Agente B: 0,08 ms su Media, 0,84 ms su Alta (671 oggetti), ogni 120 fotogrammi | **Non è un problema** oggi | FATTO VERIFICATO |
| R5 | Chiamate vicine al limite di 250 | mondo C9 (da SCHEDA §9) | Agente B: `tests/prestazioni.cjs:13` ha limiti 400 chiamate e 1 M triangoli, ma **non è in `tests/stabili.txt`**; Alta arriva a 1,42-1,43 M triangoli | **Nessuna soglia ferma oggi le regressioni**; il "250" non è un limite applicato | FATTO VERIFICATO |
| R6 | Liste separate dei veicoli: cicli 20 volte più corti | mondo C3/O1 | Agente B: vero per il ciclo, non per il fotogramma (`sim` p50 0,4-1,2 ms) | **Priorità bassa** | FATTO VERIFICATO |
| R7 | Chiamate su Alta che oscillano di circa 70 per un motivo ignoto | baseline (IPOTESI) | Agente B: periodo 3 (`245/253/9`, `245/253/9`, `336/344/9`); causa `sunUpdate` `:3341`, `frameN%3===0 … sun2.shadow.needsUpdate=true` | **Causa trovata: cascata d'ombra lontana 1024² ogni 3 fotogrammi, +91 chiamate** | FATTO VERIFICATO |
| R8 | `warmUp`+`txSync` 0,5-1,1 s | baseline | Agente B: con `file://` `txLoad` restituisce null (`:962`), quindi `txFit`, `txGain` (`:966`) e PMREM di `cielo.jpg` (`:984`) non girano | **Valore sottostimato**; sul telefono DA MISURARE | FATTO VERIFICATO + DA MISURARE |
| R9 | p95/p99 su 120 fotogrammi | baseline | Agente B: con 120 campioni il p99 è il secondo valore più alto | **Statisticamente debole**: servono almeno 1.000 fotogrammi | FATTO VERIFICATO |
| R10 | Fette = decisione 0004 | CLAUDE.md righe 10 e 33, audit mondo e render | core C11 + Agente B | **Decisione 0001** | FATTO VERIFICATO |
| R11 | Chiamate su Media/Alta: 232/258 (Agente A), 248/250-324 (baseline), 246/253-344 (Agente B) | A, baseline, B | Scene e fotogrammi diversi; l'oscillazione su Alta è R7 | **Media circa 246-248; Alta 250-344 a seconda del fotogramma** (entro ±3% tra baseline e B) | FATTO VERIFICATO |
| R12 | "20 prove nel controllo rapido" | `docs/SCHEDA-TECNICA.md` | `tests/stabili.txt`: 16 righe attive, 10 "veloce" | **10 veloce su 16**; il "15/15" del registro forse somma sintassi, build e prove | FATTO (conteggio) + IPOTESI (15/15) |
| R13 | Dimensioni del registro (986 KB / 846 KB) contro misure (1.019.498 / 875.967 B) | registro r.891, stato | `build.mjs` conta caratteri (`src.length`), non byte UTF-8 | **Le due serie non sono confrontabili 1:1** | FATTO VERIFICATO |
| R14 | Voci registrate in `audio/voci/` | CLAUDE.md | stato, core, ui, baseline: c'è solo `indice.json` = `[]` | **Nessuna voce registrata**: le 40 chiamate a `speak` usano la sintesi del dispositivo | FATTO VERIFICATO |
| R15 | Memoria del canvas MSAA su Alta: circa 40 MB (render C3) contro circa 44 MB (Agente B §5) | render, Agente B | Calcoli con ipotesi di viewport diverse | **Ordine di grandezza 40-44 MB**, resta un calcolo | IPOTESI, DA MISURARE |

---

## 4. Cosa ha aggiunto ciascun agente (non presente negli altri)

**Agente B (FATTO VERIFICATO salvo dove indicato):**
- **N1.** Circa 950 KB caricati sulla GPU a ogni fotogramma (Bassa 940,6 / Media 951,7 / Alta 949,1 KB). Causa: `updateRange` mai usato (0 occorrenze), quindi in r128 `updateBuffer` carica l'array intero (`three.module.js:12503`); `charRender` `:2631`, `vehRender` `:2357-2359`. Correzione: `instanceMatrix.updateRange.count=m.count*16` (RACCOMANDAZIONE). Il risparmio "circa 80%" è IPOTESI.
- **N2.** Picco periodico su Alta: vedi R7.
- **N3.** Disegno completo in pausa, nel telefono del gioco e nel menu: `frame` chiama `render(dt)` anche con `G.paused` (`:3945`); `phoneOpen` mette solo `G.paused=1` (`:5197`); sfocature `backdrop-filter` sopra il canvas (`:241-243`). Costo su batteria: IPOTESI.
- **N4.** Foto che arrivano dopo il boot: `txSync` senza `warmUp` (`:962`, `:983`), quindi programma nuovo a partita iniziata. Effetto: IPOTESI.
- **N5.** `warmUp` a 0 triangoli forse insufficiente su Metal: IPOTESI forte, DA MISURARE con la Timeline di Safari.
- **N6.** `perf` non distingue Risparmio energetico (rAF a 30) da sovraccarico; il "peggiore" del contatore (`:3805`) non è un p95/p99: IPOTESI sul comportamento iOS.
- **N7.** Vignetta di danno riscritta quasi a ogni fotogramma con hp<30 (`:3936`), animazione `#drk` infinita (`:128-129`).
- **N8.** 2.118 / 2.777 / 3.509 chiamate GL per fotogramma (B/M/A).
- **N9.** Piccole allocazioni per fotogramma (`interpOn` `:3875`, `radarDraw` `:3426-3428`, altre).
- **N10.** Safari non espone `EXT_disjoint_timer_query`: il tempo GPU si legge solo con Instruments.
- **N11.** Bassa paga il bersaglio RGBA16F del post senza bloom né FXAA (`:1062`, `:1064`, `:1075`). Spiegazione della "Bassa più lenta" (registro:433): IPOTESI.

**Agente A (Fable):**
- FATTO VERIFICATO sulle foto: a piedi il 55-65% dello schermo è pavimento; `CAM.pitch` = .18 (`:3305`).
- FATTO VERIFICATO (misura su `ND.NODES`): strada più stretta 9 m, solo 22 nodi su 1.052; la maggior parte 15-18 m; `RW=1.5` (`:1299`).
- FATTO VERIFICATO sulle foto: ombre blu su Alta, marrone quasi nero su Media alle 16:30.
- Voti (giudizio, non misura): grafica 4-6, esperienza 4-7, identità 7 per testi e suono, 4 per l'immagine.
- RACCOMANDAZIONE: direzione "Napoli a mezzogiorno d'estate, vista da un motorino", stessa palette su tutti i preset, atlante di facciate composto con `rng2`, primi 5 minuti con i sistemi esistenti (`cutStart`, `bubble`, `newOrder`, `chalStart`, `reward`).
- **Il giudizio di A sulla coerenza dei preset usa i fatti di render C1/C2:** per C2 vale la versione corretta R3.

**Baseline:** unica fonte per tempi di avvio (città 20→70% circa 0,8 s; "PRONTO" 1,65-2,49 s qui), heap JS stabile 132-136 MB, rapporto di raster 1 : 2,6 : 5,1 (solo confronto relativo, IPOTESI che indichi un limite di GPU).

**Mondo:** unica fonte per `astar` (media 0,08 ms, massimo 0,3 ms su 1.050 nodi) e per i rischi di `sp`/`sr` su `srnd` a gioco avviato (`:660`, `:2274`, `:2380`).

**Core:** unica fonte per `window.ND` (332 nomi unici, 118 non usati dalle prove, 4 doppi), salvataggio senza migrazione per versione (`serialize` `:3670` scrive `v:4`, unico controllo `d.v>=3`), `fette.cjs prova` = 53 fette identiche al byte.

**ui:** unica fonte per casinò aggirabile (`CAS.sess=0` in `resetRun` `:3764`), cura col background (`G.hp=Math.max(G.hp,40)` `:3690`), `initCloud` contro la decisione 0003 (`:3687`).

---

## 5. Proposte non verificabili oggi

Queste proposte restano IPOTESI o RACCOMANDAZIONI finché non c'è una misura. Nessun numero va citato come risultato.

| Proposta | Fonte | Perché non è verificabile ora | Come verificarla |
|---|---|---|---|
| fps dell'iPhone nelle tre qualità | tutti | Nessuna GPU vera qui | Procedura iPhone della baseline (contatore fps, qualità fisse, 6 scenari, 2 ripetizioni) |
| Guadagno di avvio con Three e font in linea | core O1, render, B | Tempo su rete mobile non misurato | Cronometro e Timeline Safari prima e dopo |
| Risparmio "circa 80%" degli upload con `updateRange` | B N1 | Stima | Ripetere `glcount.cjs` dopo la correzione |
| Memoria dei bersagli 45 MB (Media) / 155-165 MB (Alta) | B §5, render C4 | Calcolo con viewport ipotizzata 956x440 | Instruments, Allocations / Metal Resources |
| Rischio di chiusura per memoria (jetsam) su Alta | B §9, render C4 | Dipende dal dispositivo | Prova lunga su Alta con Instruments |
| Budget per preset (p95 ≤16,7 ms, upload ≤150 KB, avvio ≤6 s…) | B §10 | Obiettivi, non misure | Anello di 600 tempi in `perf`, `?bench=1`, `prestazioni.cjs` in `stabili.txt` |
| Collo di bottiglia GPU/fill-rate | baseline, B | SwiftShader rasterizza sulla CPU | Instruments, Metal System Trace |
| Scatti alla prima apparizione di un effetto su Metal | B N5 | Serve WebKit | Timeline Safari su pioggia, SSAO, notte |
| Versioni esatte dei cambi Three (r136-r165) | render, B §6 | In locale c'è solo la r128 | Migrazione a salti in un ramo, con foto di confronto |
| WebGPU con Safari 26 / iOS 26 | B §7 | Fatto esterno; richiede riscrittura in TSL | Solo pagina separata; procedere se il tempo GPU di Media scende di almeno il 20% |
| Costi in sessioni delle migliorie visive (0,5-4) | A §7-8 | Stime | Consuntivo dopo i primi lavori |
| Attesa di circa 35 s prima di muoversi, abbandono nei primi minuti | ui §3, A §3 | Tempi e comportamento non misurati | Cronometro dal tocco dell'icona al primo movimento |
| Asset GLTF per monumenti e veicoli | mondo §5, A §6 | Serve `GLTFLoader` r128 in linea; costo in chiamate DA MISURARE | Un monumento di prova con `k.info()` prima e dopo |
| Two `AudioContext` sovrapposti su iOS | ui C9 | Dipende dai tempi su iOS | Prova sul telefono |
| `document.write` bloccato su Chrome Android | B §8 | Dipende dalla rete | Diventa irrilevante con Three in linea |

---

## 6. Sintesi operativa (RACCOMANDAZIONE)

Ordine che tiene conto delle correzioni dell'Agente B e del rapporto resa/sforzo:

1. **Three r128 e font in linea dal `build.mjs`** (core O1, render C8, B §8). Usare un `<script data-raw>` saltato da terser. Aggiungere poi una prova offline alle "veloce".
2. **Correzioni piccole e misurabili qui:** `updateRange` (N1), niente disegno in pausa (N3), `try` separati per `sim` e `render` (core C8).
3. **Strumenti di misura prima del telefono:** anello p50/p95/p99 in `perf` (N6, N10), `prestazioni.cjs` in `stabili.txt` dopo 5 passaggi verdi (REGOLE C9), conteggio upload per fotogramma.
4. **Prova sull'iPhone** con la procedura della baseline, poi decidere su canvas senza MSAA (render C3), cascata spalmata (N2), Bassa senza bersaglio del post (N11).
5. **Taratura visiva senza asset** (documento 03 §7, punti 1-5): telecamera, luce unica tra preset, palette, asfalto, HUD del primo minuto. Da controllare con `tests/colori-riferimento.json`.
6. **Contenuti per gli store**, indipendenti dalla grafica: personaggio inventato al posto di Borrelli (si può fare subito), marchi fuori da `NOMI`, limite casinò salvato, `initCloud` escluso dalla build per gli store. Tono dello spaccio: decisione del capo.
7. **Dopo:** `VMAT` con `hqSwap` (render C1), `patch()` con contatore (render C7), divisione in fette (decisione 0001), migrazione di Three in un ramo.

Correzione documentale emersa (FATTO VERIFICATO): CLAUDE.md, righe 10 e 33, cita le fette come "decisione 0004"; il riferimento giusto è la **0001**. Va corretto in un lavoro a parte, con il lucchetto.

---

## 7. Verifica di completezza

Revisione critica dei documenti 00-05 contro i due mandati del capo (*Missione qualità AAA* e *Piano operativo*), con 10 affermazioni tecniche controllate con grep su `src/napoli-drive.html` a `96a54d1`. Non è stato toccato codice.

### 7.1 Affermazioni controllate nel codice
| # | Affermazione | Esito |
|---|---|---|
| 1 | Sorgente 1.019.498 B, 5.940 righe | confermata |
| 2 | 11 `onBeforeCompile`, 10 `ShaderChunk`, 2 `ShaderLib`, 0 `updateRange` | confermata |
| 3 | `sunUpdate` ridisegna la cascata con `frameN%3===0` (src:3341) | confermata |
| 4 | `antialias:true` sul renderer (src:699) | confermata |
| 5 | `CAM.pitch` .18 (src:3305), `RW=1.5` (src:1299) | confermata |
| 6 | Dissolvenza dell'intro a `t>18.2…19` (src:626) | confermata |
| 7 | `applyQuality` chiama `hqSwap` con `user\|\|!hq` (src:3799); auto scende sotto 28 fps (src:3808) | confermata |
| 8 | Borrelli 23 occorrenze; 40 `speak(`; `stabili.txt` 16 attive e 10 "veloce"; `prestazioni.cjs` fuori (limiti 400 / 1 M) | confermata |
| 9 | "27 occorrenze di `srnd(`" | **corretta**: 34 occorrenze in 27 righe (00 §4, 01 §4.4) |
| 10 | `try` di `sim`/`render` e `else render(dt)` a src:3946 | **corretta**: è src:3945 (00, 01, 02, 04, 05). Anche "SISAL in 11 righe" è **corretto** in 12 righe, 13 occorrenze (04 §2, 05 P2-3) |

### 7.2 Correzioni fatte nei documenti
- **Matrice di prova:** il mandato chiede 9 scenari, i documenti ne usavano 6. Aggiunta in 02 §2.1 la corrispondenza: 4 coperti, 2 parziali (guida non veloce, folla non forzata), 3 assenti (rotazione/riapertura, avvio caldo, sessione lunga con calo termico). Allineati 01 §8 e §10, 03 §9, 05 P0-3 e fase A.
- **Sistema P0-P3 a 10 campi:** mancava "alternative scartate e motivo". Aggiunta in 05 una tabella per P0-1…P1-9. Aggiunta una nota: P0-4 e P0-5 non sono bloccanti secondo la definizione del piano operativo (sono P1 di alto rendimento tenuti in testa).
- **Personaggi (mandato §7):** i documenti escludevano ogni scheletro GLTF. È vero solo per la folla in istanze. Corretti 01 §4.4, 03 §5, 04 §2 e 05 fase D; aggiunto P3-9 (protagonista come `SkinnedMesh` separata, costo DA MISURARE).
- **Veicoli (mandato §6):** P3-8 ora indica una prima selezione di veicoli e il legame con abitacolo e vetro.
- **Streaming (mandato §12) e risoluzione dinamica (§8):** prima assenti, ora P3-10 e P3-11, con la regola "prima l'attivazione per distanza".
- **Architettura, Three.js, Capacitor, store (mandato §9-11, §13):** aggiunto in 05 un rimando esplicito a decisioni 0001/0002 e a `docs/store/`.
- **Riferimenti incrociati sbagliati:** in 05 i "Fable N" non corrispondevano alla numerazione del 03 (per esempio arredo = n.8, non 9; notte = n.6, non 8); ora puntano a "03 §7 n.X". In 04 §6 il punto 5 citava i numeri 7 e 10 (monumenti e vicoli, che non sono "senza asset"); ora "03 §7, punti 1-5".
- **Posizionamento (05 §6):** "a 60 fps" era presentato come fatto. Ora è un obiettivo DA MISURARE (oggi Alta fa 24 fps sull'iPhone).

### 7.3 Gate del piano operativo
| Passaggio | Stato |
|---|---|
| Preparazione → Audit | superato (00: commit, ripristino, regole) |
| Audit → Baseline | superato (01) |
| Baseline → Valutazione | superato **solo per i limiti dichiarati**: nessuna misura su iPhone, Safari o WKWebView |
| Valutazione → Agenti | superato (03) |
| Agenti → Priorità | superato (04 §3: 15 contraddizioni risolte); il rapporto ui è incompleto (§1) |
| Priorità → Implementazione | **NON superato**: manca l'approvazione del capo sul piano 05 e sul primo intervento (passo 6 di Peppe + P0-3) |

Le fasi 6-9 del piano operativo (`06`-`09`) non sono state ancora scritte: è corretto, perché vengono dopo l'approvazione.

### 7.4 Resta DA MISURARE
- fps medi, 1% low e frame time p50/p95/p99 sull'iPhone 18 Pro Max, nei 9 scenari × 3 qualità, in Safari e poi in Capacitor (WKWebView).
- Tempo dal tocco a "PRONTO" e al primo movimento, a freddo e con cache calda; durata reale di `warmUp` con le webp caricate.
- Memoria GPU reale (bersagli + texture) con l'MSAA del canvas acceso e spento; margine dal jetsam.
- Sessione di 20 minuti: calo termico, heap, `serialize` a fine partita.
- Rotazione e ritorno dal background; scatti alla prima pioggia, notte e SSAO su Metal.
- Effetto reale di P0-4, P0-5, P1-4, P1-5 e P1-6 (oggi sono IPOTESI), costo di un monumento GLTF e di una `SkinnedMesh` per il protagonista.
- Android: nessuna misura e nessuna procedura scritta oltre alla decisione 0002.

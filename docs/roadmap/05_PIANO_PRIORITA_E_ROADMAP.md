# 05: Piano delle priorità e roadmap di Napoli Drive

Riferimento: ramo `claude/gracious-ptolemy-8wg18b`, HEAD `96a54d1` (03/12/2026). Fonti: `00_STATO_INIZIALE_E_REGOLE.md`, `01_AUDIT_TECNICO.md` (core, render, mondo, ui), `02_BASELINE_PRESTAZIONI.md`, `03_AUDIT_GRAFICA_ED_ESPERIENZA.md` (Agente A, Fable) e la revisione avversaria dell'Agente B. Le righe `src:NNNN` si riferiscono a `src/napoli-drive.html` a quel commit.

**Etichette usate:**
- **FATTO VERIFICATO:** letto nel codice o misurato.
- **IPOTESI:** deduzione non ancora provata.
- **RACCOMANDAZIONE:** scelta proposta.
- **DA MISURARE:** serve un numero che oggi non c'è.

**Regola sui numeri.** Tutte le misure di tempo vengono da Chromium headless con SwiftShader (niente GPU vera, CPU Xeon a 4 core). Servono solo per confrontare tra loro le qualità. Gli fps e la memoria sull'iPhone 18 Pro Max sono sempre DA MISURARE. L'unica prova reale sul telefono è `rapporti/prova-telefono-capo-2026-11-30.md`, ed è su un commit precedente.

**Correzioni dell'Agente B già applicate in questo piano:**
- L'intro dura circa **19 s** (dissolvenza a `t>18.2`, src:626), non 15.
- In automatico, "Alta" **non** parte a PR 1.7: rimette il PR di prima (src:3809) e lo alza piano piano solo sopra 57 fps (src:3810). Resta vero che `HQ` rimane 0 (src:3799).
- `shGuard` non è un problema: costa 0,08 ms su Media e 0,84 ms su Alta, una volta ogni 120 fotogrammi.
- `serialize` a inizio partita non è un problema: 1.642 byte in 0,04-0,06 ms. Dopo una partita lunga resta DA MISURARE.
- Liste separate per i veicoli parcheggiati (mondo C3): il guadagno è piccolo sul fotogramma, quindi la priorità è bassa.
- Limite delle chiamate: `tests/prestazioni.cjs:13` ha soglie di 400 chiamate e 1 M di triangoli, ma **non è in `tests/stabili.txt`**. Alta arriva già a 1,42-1,43 M di triangoli: oggi nessuna prova ferma le regressioni.
- La divisione in fette è la **decisione 0001**, non la 0004 (`tools/fette.cjs:1`). CLAUDE.md va corretto (core C11). In questo lavoro non lo tocco.

---

## 1. Interventi P0-P3

**Legenda delle priorità:**
- **P0:** blocca il gioco offline o gli store, è un rischio legale, oppure costa poche righe e rende molto.
- **P1:** salto visivo o di stabilità con rischio basso.
- **P2:** struttura e contenuti per crescere.
- **P3:** lavori grandi o sperimentali.

**Nota di allineamento con i mandati (verifica di completezza):** il piano operativo definisce P0 come *bloccante* (crash, perdita di dati, impossibile giocare o pubblicare). P0-1 (offline/store) e P0-2 (rischio legale) lo sono; P0-3 lo è per il metodo (senza misure nessun gate si chiude). **P0-4 e P0-5 non sono bloccanti:** per la definizione del mandato sono P1 di altissimo rendimento, tenuti in testa solo perché costano poche righe e liberano budget. Sforzo "piccolo" = basso, "medio" = medio, "grande" = alto.

### P0-1. Three.js e font dentro `index.html`
- **Problema (FATTO VERIFICATO):** Three r128 arriva da 3 CDN (src:641-643), i font da Google (src:13) e non c'è un service worker. Senza rete il gioco va in `fatal` (src:651). Il `<link>` dei font sta in `<body>` prima degli script e li blocca (core C2, confermato dall'Agente B).
- **Per il giocatore:** il gioco parte anche senza rete. L'avvio dovrebbe essere più rapido (IPOTESI).
- **Beneficio:** è il prerequisito per gli store (decisione 0001, punto 3) e per caricare un GLTF in futuro. Toglie la dipendenza da 4 domini esterni.
- **Sforzo:** piccolo. Si fa in `build.mjs`: un `<script data-raw>` con `node_modules/three/build/three.min.js` che il build non passa a terser, più i font woff2 (solo i pesi usati) in `@font-face` base64. Il sorgente resta com'è.
- **Rischio:** basso, è la stessa versione e le prove usano già il three locale (`tests/kit.cjs`). Attenzione: la regex del build `<script>([\s\S]*?)<\/script>` passerebbe terser anche su three, da cui il marcatore `data-raw`.
- **Impatto:**
  - CPU/GPU: nessuno.
  - Memoria: nessuno.
  - Caricamento (FATTO VERIFICATO): three.min.js pesa 603.445 B (148.737 B con gzip -9), quindi `index.html` passa da 875.967 B a circa 1,48 MB (circa 476 KB con gzip, somma approssimata).
  - Tempo di avvio sul telefono: DA MISURARE.
- **Dipendenze:** nessuna.
- **Verifica:**
  - nuova prova "veloce" con rete bloccata su `index` (core Q3): il gioco arriva al menu, `#errT` e `#mErr` vuoti;
  - `npm run check -- --veloce`;
  - cronometro da tocco a "PRONTO" su iPhone, prima e dopo.
- **Rollback:** `git revert` del commit, poi `npm run build`.
- **Perché P0:** è al punto 1 delle migliorie di CLAUDE.md, costa poco, abbassa un rischio certo e sblocca F (store).

### P0-2. Togliere subito le battute su una persona reale
- **Problema (FATTO VERIFICATO):** `NOMI.borrelli='Francesco Emilio Borrelli'` (src:670), risposte `BORR` con insulti (src:4215), la sfida "Scappa da Borrelli" (src:2959) e il post `borrelli.civico` (src:4999): 23 occorrenze in tutto.
- **Per il giocatore:** nessuna perdita, perché il personaggio resta con un nome inventato.
- **Beneficio:** toglie il rischio di diffamazione già oggi, sul link pubblico githack, ed è una causa certa di rifiuto in revisione (Apple 1.1.1, Google "persone reali").
- **Sforzo:** piccolo, si cambiano solo testi in `NOMI` e `BORR`.
- **Rischio:** basso. `tests/ciro-borrelli.cjs` potrebbe controllare le stringhe: DA VERIFICARE.
- **Impatto:** nessuno su CPU, GPU, memoria e caricamento.
- **Dipendenze:** **decisione del capo** sul nome nuovo e sul tono. È un'eccezione esplicita alla regola "nomi veri fino agli store", per un rischio legale.
- **Verifica:** `grep -c "Borrelli" src/napoli-drive.html` = 0 fuori dalla chiave interna, `ciro-borrelli` verde, `check --veloce`.
- **Rollback:** `git revert`.
- **Perché P0:** è un rischio legale attivo, non futuro.

### P0-3. Rete di misura: chiudere il passo 6 e dare al contatore p95/p99
- **Problema (FATTO VERIFICATO):**
  - Il passo 6 del prompt dei veicoli (Peppe: giro completo di prove, build e versione compressa, `docs/prompt/veicoli-comandi-camminata.md:228`) non è stato fatto, e manca la tabella prima/dopo (r.233-236).
  - Il contatore mostra solo "peggiore" ogni 0,5 s (src:3805), cioè il massimo su circa 30 fotogrammi.
  - `prestazioni.cjs` non è in `stabili.txt`.
- **Per il giocatore:** niente di visibile. Ogni lavoro successivo diventa dimostrabile con i numeri.
- **Beneficio:** senza questo passo nessun intervento P1 si può verificare sul telefono.
- **Sforzo:** piccolo o medio:
  - anello di 600 tempi in `perf` (src:3806) con p50/p95/p99 e conteggio dei fotogrammi sopra 33 ms e sopra 50 ms, in `ND.stats()` e nel contatore;
  - `prestazioni.cjs` in `stabili.txt`, dopo 5 passaggi verdi di fila (regola C9);
  - percorso `?bench=1` con i 6 scenari automatici della baseline (15 s ciascuno), più la procedura manuale per gli scenari 7-9 della matrice del mandato (rotazione e riapertura, avvio a freddo e successivo, sessione lunga 20 min), vedi 02 §2.1.
- **Rischio:** basso. Tocca `perf`, una zona di Pasquale.
- **Impatto:** CPU trascurabile (un array da 600 numeri), nulla sul resto.
- **Dipendenze:** il tag locale su `96a54d1` prima di iniziare (procedura di ripristino del documento 00).
- **Verifica:**
  - `ND.stats()` restituisce p50/p95/p99;
  - `prestazioni.cjs` verde 5/5;
  - prima misura sull'iPhone con la procedura del documento 02: 9 scenari della matrice × 3 qualità × 2 ripetizioni.
- **Rollback:** `git revert`. Le prove si possono togliere da `stabili.txt`.
- **Perché P0:** tutto il resto è "DA MISURARE" finché questo non esiste.

### P0-4. Caricare solo le istanze usate (`updateRange`), Agente B N1
- **Problema (FATTO VERIFICATO):**
  - Ogni fotogramma carica sulla GPU circa 950 KB: Bassa 940,6 KB, Media 951,7 KB, Alta 949,1 KB.
  - Di questi, su Media, circa 593 KB sono matrici delle istanze, 156 KB personaggi, 135 KB colori e 66 KB i `Points`.
  - Causa: r128 carica l'intero array quando `updateRange.count===-1` (three.module.js:12503) e il gioco non usa mai `updateRange`. `charRender` (src:2631) e `vehRender` (src:2357-2359) caricano tutta la capienza.
- **Per il giocatore:** possibile fluidità migliore e batteria che dura di più (IPOTESI).
- **Beneficio (IPOTESI):** circa 80% di caricamenti in meno, cioè circa 57 MB/s di copie evitate a 60 fps.
- **Sforzo:** piccolo, `m.instanceMatrix.updateRange.count=m.count*16` (e `*3` per i colori) prima di `needsUpdate`, in ogni sistema a istanze.
- **Rischio:** basso o medio. Se `count` è sbagliato spariscono delle istanze; si vede con le foto del kit.
- **Impatto:**
  - CPU e driver: meno copie.
  - GPU: invariata.
  - Memoria e caricamento: nessun effetto.
- **Dipendenze:** P0-3, per misurare prima e dopo.
- **Verifica:**
  - prova con il modello di `glcount.cjs`: byte per fotogramma ≤150 KB su Media e Alta e ≤100 KB su Bassa (budget dell'Agente B);
  - foto di confronto dei 6 scenari identiche;
  - `totonno-veicoli-*` verdi.
- **Rollback:** `git revert`.
- **Perché P0:** poche righe per il guadagno potenziale più grande trovato dagli audit.

### P0-5. Non disegnare la scena in pausa, nel telefono e nel menu (Agente B N3)
- **Problema (FATTO VERIFICATO):**
  - `frame` chiama `render(dt)` anche con `G.paused` (src:3945).
  - `phoneOpen` mette solo `G.paused=1` (src:5197).
  - Sopra il canvas girano `backdrop-filter: blur(22px) saturate(1.5)` e `blur(5px)` (src:241-243).
- **Per il giocatore:** il telefono è meno caldo e la batteria dura di più quando usa le app del gioco (IPOTESI).
- **Beneficio:** GPU quasi ferma per tutto il tempo passato nei menu.
- **Sforzo:** piccolo. In pausa si disegna 1 fotogramma e poi ci si ferma, oppure si scende a 10 fps.
- **Rischio:** basso. Va controllato il ritorno dalla pausa (`ciro-rientro.cjs`) e lo sfondo fermo sotto la sfocatura.
- **Impatto:**
  - GPU: molto meno lavoro in pausa.
  - CPU: meno lavoro.
  - Memoria e caricamento: nessun effetto.
- **Dipendenze:** nessuna.
- **Verifica:** contare le chiamate a `ren.render` in 60 fotogrammi con il telefono aperto (attese ≤6), poi `check --veloce` e `ciro-rientro`.
- **Rollback:** `git revert`.
- **Perché P0:** costo minimo, effetto certo sul consumo.

### P1-1. Telecamera e inquadratura (03 §7 n.1)
- **Problema (FATTO VERIFICATO, foto):** a piedi il 55-65% dello schermo è pavimento. `CAM.pitch` vale .18 (src:3305).
- **Per il giocatore:** vede i palazzi, il cielo e i panni stesi che oggi già esistono.
- **Beneficio:** il salto visivo più grande per costo, senza asset nuovi.
- **Sforzo:** circa 0,5 sessioni (IPOTESI).
- **Rischio:** basso. Più orizzonte vuol dire più oggetti nel campo visivo, quindi chiamate e triangoli DA MISURARE.
- **Impatto:**
  - GPU: possibile aumento di triangoli. Il budget di Media è ≤1,0 M e oggi siamo a 0,94 M nel caso peggiore.
  - CPU, memoria e caricamento: nessun effetto.
- **Dipendenze:** P0-3, perché `prestazioni.cjs` deve essere attiva come soglia.
- **Verifica:** foto prima/dopo nei 6 scenari, orizzonte a circa metà schermo a piedi, chiamate e triangoli entro i budget.
- **Rollback:** riportare `CAM.pitch` e la distanza ai valori precedenti, oppure `git revert`.
- **Perché P1:** rendimento visivo massimo con rischio basso, ma serve prima la soglia di P0-3.

### P1-2. Luce e palette uniche tra i preset, asfalto più calmo (03 §7 n.2-4)
- **Problema (FATTO VERIFICATO, foto):**
  - Su Alta l'ombra è blu elettrico (`alta-b-spacca-16.png`).
  - Su Media alle 16:30 è quasi nera (`media-b-quartieri-16.png`).
  - Il Palazzo Reale è rosso saturo.
  - L'asfalto pieno di toppe riempie circa metà dello schermo.
- **Per il giocatore:** un solo gioco riconoscibile, luce mediterranea, ombre che non sono mai nere.
- **Beneficio:** sparisce il difetto "due giochi diversi".
- **Sforzo:** circa 2 sessioni (IPOTESI). Si cambiano solo valori in `applyLight` (src:903-927), la LUT (`lutInit`/`lutMix`, src:1026-1030), i colori dei muri e la texture dell'asfalto.
- **Rischio:** basso. Se cambiano le texture procedurali attenzione al numero di chiamate a `srnd`: per le variazioni nuove si usa `rng2`.
- **Impatto:** nessuno su CPU, GPU, memoria e caricamento.
- **Dipendenze:** nessuna. Conviene farlo dopo P1-1 per tarare con l'inquadratura definitiva.
- **Verifica:** stessa foto, stesso punto e stessa ora nei 3 preset, confrontata con `tests/colori-riferimento.json` aggiornato, più conferma a occhio del capo sul telefono.
- **Rollback:** `git revert`.
- **Perché P1:** tocca la prima impressione e costa solo taratura.

### P1-3. Primo minuto: intro saltata e HUD pulito (03 §7 n.5, ui §3)
- **Problema (FATTO VERIFICATO):**
  - Caricamento, poi un'intro di circa 19 s (src:626), poi il menu.
  - Nel primo minuto lo schermo è affollato: obiettivo su tre righe, fumetto, "Nuovo ordine" sotto "Cantina di casa".
  - Il pedale `bGas`, Mira e NOS non vengono mai spiegati.
- **Per il giocatore:** gioca prima e capisce subito che cosa fare.
- **Beneficio:** meno abbandono nei primi minuti (IPOTESI).
- **Sforzo:** circa 1-1,5 sessioni:
  - flag in `nd_set` che salta l'intro dalla seconda volta;
  - intro saltabile quando `__splReady` è già pronto;
  - un solo messaggio alla volta;
  - consigli che avanzano con l'azione;
  - etichetta sul pedale.
- **Rischio:** basso.
- **Impatto:**
  - Tempo percepito: fino a circa 19 s in meno dalla seconda partita.
  - CPU, GPU e memoria: nessun effetto.
- **Dipendenze:** nessuna.
- **Verifica:** con il kit, alla seconda apertura il menu arriva senza intro, l'HUD del primo minuto non ha sovrapposizioni (foto) e `check --veloce` passa.
- **Rollback:** `git revert`.
- **Perché P1:** effetto certo sull'esperienza a costo basso.

### P1-4. Canvas senza MSAA quando c'è il post, Bassa senza post (render C3, Agente B N11)
- **Problema:**
  - FATTO VERIFICATO: `antialias:true` (src:699), ma con `PP.on` il canvas riceve solo il quad finale (src:1075).
  - FATTO VERIFICATO: Bassa disegna in un bersaglio RGBA16F e fa il composito senza bloom né FXAA (src:1062-1064).
- **Per il giocatore:** meno rischio che iOS chiuda la pagina per memoria. Forse Bassa più fluida (IPOTESI: potrebbe spiegare in parte la "Bassa più lenta", registro:433).
- **Beneficio (IPOTESI, calcolo):** circa 28 MB in meno su Media e circa 44 MB su Alta.
- **Sforzo:** piccolo o medio. Il renderer va creato con `antialias:false` quando WebGL2 e i float ci sono (con una sonda), tenendo `true` come ripiego; su Bassa si disegna diretto sul canvas.
- **Rischio:** medio. Se il post si spegne a partita in corso si resta senza AA. Le protezioni `PP_COMP0` e `ppGuard` (src:1005, 1045) non vanno toccate.
- **Impatto:**
  - Memoria GPU: meno.
  - GPU: meno banda.
  - CPU e caricamento: nessun effetto.
- **Dipendenze:** P0-3 e una misura con Instruments (Allocations / Metal Resources) su una build Capacitor con `isInspectable`.
- **Verifica:** memoria prima/dopo sull'iPhone, foto confrontate, `rete-sicurezza index` verde.
- **Rollback:** `git revert`.
- **Perché P1:** la memoria di Alta stimata (circa 155-165 MB di bersagli, IPOTESI) è il rischio principale nella WKWebView.

### P1-5. Ombra lontana spalmata su più fotogrammi su Alta (Agente B N2)
- **Problema (FATTO VERIFICATO):** `sunUpdate` (src:3341) ridisegna l'ombra della cascata da 1024² un fotogramma su tre: +91 chiamate in quel fotogramma (sequenza misurata 245/245/336).
- **Per il giocatore:** ritmo dei fotogrammi più regolare su Alta.
- **Beneficio:** si taglia il picco che governa il p95.
- **Sforzo:** medio. Metà degli oggetti per fotogramma tramite i layer, oppure ogni 6 fotogrammi a telecamera quasi ferma.
- **Rischio:** medio, possibili ombre lontane in ritardo di un fotogramma.
- **Impatto:**
  - GPU: picco ridotto.
  - CPU: meno chiamate nel fotogramma pesante.
  - Memoria e caricamento: nessun effetto.
- **Dipendenze:** P0-3.
- **Verifica:** chiamate per fotogramma su 12 fotogrammi con oscillazione ≤ circa 50, peggiore fotogramma entro ≤300 chiamate (budget Alta), p95 prima/dopo sull'iPhone.
- **Rollback:** `git revert`.
- **Perché P1:** Alta oggi fa 24 fps sull'iPhone (prova del 30/11, su un commit precedente).

### P1-6. Qualità coerente: `VMAT` segue `hqSwap`, `autoQ` non toglie `HQ` (render C1, C5, Agente B N6)
- **Problema (FATTO VERIFICATO):**
  - `VMAT` si crea solo a src:2261 e `hqMorph` (src:946) scorre solo `LAMS`. Passando da Alta a Media i veicoli restano Physical, il materiale più costoso.
  - Quando la qualità automatica scende sotto 28 fps chiama `hqSwap(0,false)` (src:3799, 953): schermo nero più `warmUp` proprio quando il telefono è già in difficoltà.
  - IPOTESI: in Risparmio energetico (rAF a 30) `perf` abbassa il PR fino a 0,75 senza nessun guadagno.
- **Per il giocatore:** niente scatti al cambio di qualità e veicoli coerenti con il preset scelto.
- **Sforzo:** medio.
- **Rischio:** medio. Le InstancedMesh condividono `VMAT` e `iRM`, e `VMAT` va aggiunto a `warmUp`.
- **Impatto:**
  - GPU: meno costo dopo che la qualità scende.
  - CPU, memoria e caricamento: nessun effetto.
- **Dipendenze:** P0-3.
- **Verifica:**
  - prova Playwright: dopo `applyQuality` da 2 a 1 il tipo di `VMAT` è Standard o Lambert;
  - con `SET.q==='auto'` nessun `hqSwap` in partita;
  - `PF.swapMs` prima/dopo.
- **Rollback:** `git revert`.
- **Perché P1:** sono difetti certi nella zona che decide gli fps del telefono.

### P1-7. Compilazioni tardive (Agente B N4, N5)
- **Problema:**
  - FATTO VERIFICATO nel codice: `txLoad` parte al 12% (src:5909) e la sua `.then` chiama `txSync()` (src:962) senza `warmUp`. Una webp che arriva tardi aggiunge `normalMap` all'asfalto (src:983), cioè un programma nuovo a partita già iniziata.
  - IPOTESI forte: `warmUp` con 0 triangoli non crea lo stato della pipeline su Metal.
- **Per il giocatore:** niente scatti alla prima pioggia, alla prima notte o al primo SSAO.
- **Sforzo:** piccolo o medio. Si aspettano le foto prima del 100%, oppure si chiama `warmUp` dietro il velo nero; per Metal si disegna 1 triangolo per materiale in un bersaglio 1x1.
- **Rischio:** basso o medio. Il caricamento si allunga dei millisecondi delle foto: DA MISURARE.
- **Impatto:** caricamento leggermente più lungo, meno scatti in gioco.
- **Dipendenze:** P0-3 e la Timeline di Safari.
- **Verifica:** `ren.info.programs.length` invariato dopo 60 s di gioco con texture servite in HTTP; nessun fotogramma oltre 50 ms alla prima pioggia nella Timeline.
- **Rollback:** `git revert`.
- **Perché P1:** gli scatti si vedono, e il codice di oggi li rende possibili.

### P1-8. Patch agli shader con contatore (render C7)
- **Problema (FATTO VERIFICATO):** 11 `onBeforeCompile`, 10 patch a `T.ShaderChunk` e 2 a `ShaderLib` fatte con `String.replace`. Solo la cascata ha una guardia (src:881-891): le altre falliscono in silenzio.
- **Per il giocatore:** niente oggi. Domani gli effetti non spariscono senza avviso.
- **Beneficio:** è il prerequisito di tutta la fase E (migrazione di Three).
- **Sforzo:** medio. Una funzione `patch(src,cerca,metti,nome)` che conta i successi e scrive un avviso, più una prova Playwright.
- **Rischio:** basso.
- **Impatto:** nessuno a runtime (lavora solo in compilazione).
- **Dipendenze:** nessuna.
- **Verifica:** la prova fallisce se una patch ha 0 successi; oggi devono risultare tutte applicate.
- **Rollback:** `git revert`.
- **Perché P1:** costa poco, non cambia l'immagine e protegge il futuro.

### P1-9. `sim` e `render` in `try` separati (core C8)
- **Problema (FATTO VERIFICATO):** stanno nello stesso `try` (src:3945). Un errore che si ripete in `sim` blocca anche `render`, e il banner compare solo 3 volte (`errN<4`).
- **Per il giocatore:** con un errore lo schermo non si ferma.
- **Sforzo:** piccolo.
- **Rischio:** basso. Va mantenuto `finally interpOff()` (src:3876).
- **Impatto:** nessuno.
- **Dipendenze:** nessuna.
- **Verifica:** prova che inietta un errore in un `*Update` e controlla che il conteggio delle chiamate di disegno resti maggiore di 0.
- **Rollback:** `git revert`.
- **Perché P1:** è una rete di sicurezza, a costo minimo.

### P2: struttura, contenuti e vita urbana
| # | Intervento | Evidenza | Sforzo / rischio | Verifica |
|---|---|---|---|---|
| P2-1 | Fette con `tools/fette.cjs dividi` (M1, decisione 0001) | FATTO: 53 fette ricomposte identiche al byte (`fette.cjs prova`) | Medio / basso (resta una sola IIFE) | `check` con confronto al byte verde, hash di `PARKED` dopo `boot` invariato |
| P2-2 | Confini prima di tagliare: aggancio `v.route` al posto di `ciRoute` (mondo C6), `vstepPlayer` (C5), `rsp`/`rsr` su `rng2` (C1), `noRnd(buildCharRender2)` (C2) | FATTO: src:2375→5647, 2294-2314, 660, 2471 | Medio / medio (cambiano le sequenze a seme fisso) | `ciro-sterzo`, `ciro-sgommata`, `bug-traffico-fermo` verdi; hash della città invariato |
| P2-3 | `NOMI` completo e flag `STORE=1` (`LOGHI.gen=1`, niente `initCloud`, `ND` solo con `?nd=1`) | FATTO: SISAL 12 righe (13 occorrenze), Maradona 11, Telegram, Ratiopharm, Lorazepam fuori da `NOMI` (ui C2, C4, C7, C12; core C9) | Medio / medio | Script in `tools/` che segnala i marchi fuori da `NOMI`, più una prova che fallisce se ne trova |
| P2-4 | Arredo napoletano in istanze (`inst()`, src:1855-1873): tavolini, bancarelle, motorini in fila | 03 §7 n.8; mondo §5.1 | 1-2 sessioni / basso | Chiamate entro i budget, foto |
| P2-5 | Notte leggibile: più lampioni, ambiente minimo più alto, bordo del protagonista più tenue | 03 §7 n.6 | 1 sessione / basso | Foto di notte nei 3 preset |
| P2-6 | Monumenti: Castel dell'Ovo e Maschio Angioino, poi basilica e Galleria | 03 §7 n.7; `farReg` src:3828 | 1 sessione ciascuno / medio (triangoli) | Delta di chiamate e triangoli per monumento ≤ quanto concordato in P0-3 |
| P2-7 | Prima sessione di 5 minuti con sistemi esistenti (`cutStart`, `newOrder`, `chalStart`, `reward`) | 03 §8 | 2 sessioni / basso tecnico, alto di prodotto | Prova scriptata dei passi; decisione del capo sul tono |
| P2-8 | Salvataggio: `G_DEF` unico e `MIGRA[v]` (core C5); `CAS.sess` salvato (ui C5); niente cura col rientro (ui C8); `SK+'x'` in `saveDel` (C14) | FATTO: src:3764, 3778, 3690, 3683 | Medio / medio | `ciro-salvataggio` su v2/v3/v4, `ciro-rientro` |
| P2-9 | `popolazione` stabile (mondo C7) e contatore `MAT.mergeSkip` (C8) | FATTO: escluse da `stabili.txt`; src:1387-1392 | Piccolo / basso | 5 passaggi verdi di fila |
| P2-10 | Vignetta di danno come uniform e `#drk` fermo (Agente B N7) | FATTO: src:26, 3936, 128-129 | Piccolo / basso | Mutazioni del DOM in 60 fotogrammi con hp<30 |

### P3: lavori grandi o sperimentali
| # | Intervento | Perché più tardi |
|---|---|---|
| P3-1 | Libreria di facciate in atlante (03 §6, §7 n.9), composta con `rng2` | 3-4 sessioni più 1 di taratura (IPOTESI); serve prima P1-2 |
| P3-2 | Vicoli veri di 3-5 m ai Quartieri, alla Sanità e al centro | Tocca la generazione (`srnd`, `RW=1.5` src:1299, grafo e `validateGraph`): rischio più alto |
| P3-3 | Migrazione di Three a salti (r137, r150, r160+) in un ramo | Dipende da P0-1 e P1-8; vanno ritarati colori e luci (r152, r155) e rifatto `hqMorph` |
| P3-4 | WebGPU solo come prova separata | Senza `onBeforeCompile`, tutte le patch vanno riscritte in TSL |
| P3-5 | Texture compresse KTX2/Basis | Richiede `KTX2Loader` e il transcoder; meglio insieme alla migrazione |
| P3-6 | Voci registrate (`audio/voci/` vuota) e TTS nativo per Android | `speechSynthesis` assente nella WebView (ui C6) |
| P3-7 | Liste separate per veicoli in movimento e parcheggiati, griglia per gli agenti | Guadagno piccolo oggi (correzione dell'Agente B); utili solo se si alzano auto e passanti |
| P3-8 | Pezzi statici GLTF per personaggi e veicoli (senza scheletro); prima selezione di veicoli: Panda, Ape, T-Max/SH, auto del giocatore, carabinieri (03 §5 n.3), con abitacolo e vetro (registro r.890) | Serve P0-1 (niente rete) e il `GLTFLoader` r128 dentro il file; vincolo delle 34 InstancedMesh e degli attributi di `vehShader` |
| P3-9 | Protagonista (e 4-5 personaggi di storia) come `SkinnedMesh` GLTF separata, con animazioni miscelate (camminata, corsa, entrata/uscita dall'auto, posa di guida) | Serve P3-8 e una scena di prova: chiamate, ossa e memoria DA MISURARE; la folla resta in istanze |
| P3-10 | Attivazione per distanza prima dello streaming a celle | Oggi esistono già blocchi da 320 m (`CHUNKS`), `farReg` e `instCull`: si estende quello (edifici e passanti per distanza, miglioria 2 di CLAUDE.md). Lo streaming vero a celle si valuta solo se la memoria misurata su iPhone lo richiede (mandato §12) |
| P3-11 | Risoluzione dinamica controllata | Oggi `perf` già cambia il PR (src:3807-3810) ma confonde Risparmio e sovraccarico (N6): prima P0-3 e P1-6, poi si valuta con p95 e foto, solo se non rende l'immagine instabile |

---

### Campi mancanti del mandato: alternative scartate e test (aggiunta nella verifica di completezza)

Il mandato (§15) chiede 10 campi per proposta. Le schede P0/P1 qui sopra li hanno tutti tranne "alternative scartate e motivo"; i test necessari sono nella voce "Verifica". Per P2 e P3 il rollback è sempre `git revert` + `npm run build`.

| # | Alternativa scartata | Motivo |
|---|---|---|
| P0-1 | Service worker / PWA con cache | Non basta per lo store (Apple 2.5.2, decisione 0002) e il primo avvio resta online |
| P0-1 | Migrare subito a esbuild/Vite con moduli ES | Rischio alto; la decisione 0001 lo mette dopo le fette (P2-1) |
| P0-2 | Aspettare la versione per gli store | Il rischio legale c'è già oggi sul link pubblico |
| P0-3 | Misurare solo con il contatore attuale | Dà solo il "peggiore" su circa 30 fotogrammi, niente p95/p99 né 1% low |
| P0-4 | Dividere le istanze in liste ferme/in movimento | Più codice; `updateRange` ottiene gran parte del guadagno con poche righe |
| P0-5 | Abbassare solo il PR in pausa | Lascia comunque passate e post al lavoro |
| P1-1 | Nuovi asset per riempire l'inquadratura | Costano chiamate; oggi palazzi e panni esistono ma non si vedono |
| P1-2 | Texture PBR nuove per i muri | Il difetto è di luce e palette, non di materiale |
| P1-3 | Togliere l'intro del tutto | Al primo avvio ha valore di presentazione; si salta dalla seconda |
| P1-4 | Ridurre il PR su Alta | Toglie nitidezza a tutti; il MSAA del canvas è spreco puro |
| P1-5 | Togliere la cascata lontana | Perdita visiva su Alta; spalmarla tiene l'immagine |
| P1-6 | Togliere il passaggio automatico ad Alta | Perde i telefoni che reggono Alta; meglio correggere `VMAT` e `hqSwap` |
| P1-7 | Ricompilare tutto a ogni `txSync` | Scatti più lunghi; basta un `warmUp` dietro il velo |
| P1-8 | Riscrivere gli shader come `ShaderMaterial` propri | Molto lavoro e altro rischio; il contatore basta per la migrazione |
| P1-9 | Spegnere il banner degli errori | Nasconde il problema invece di proteggere il disegno |

**Temi del mandato coperti altrove o rinviati:**
- **Architettura (mandato §9):** strada scelta = decisione 0001 (fette → Three in linea → esbuild → moduli dalle foglie), non Vite subito. Vincoli da preservare: ordine di inizializzazione, `srnd`, `window.ND`, salvataggi, build al byte, offline.
- **Three.js (§10):** inventario API e rotture per versione in 01 §9; la "scena di compatibilità" chiesta dal mandato coincide con la prova di `patch()` (P1-8) più le foto del kit; WebGL1 non è un requisito (Safari e WKWebView hanno WebGL2).
- **Asset, CDN, Capacitor (§11):** P0-1, P3-5 (KTX2), P3-8; meshopt/Draco solo dopo i primi GLTF misurati. Capacitor: decisione 0002 e fase F; un test Safari non sostituisce la prova in WKWebView.
- **Store (§13):** la checklist esiste in `docs/store/` (`requisiti.md`, `privacy.md`, `crediti-e-licenze.md`, `stato-attuale.md`); in fase F va riletta contro il mandato, in particolare casinò e scommesse simulate, sostanze, classificazione per età e licenze dei font.

## 2. Tabella di valutazione (RACCOMANDAZIONE)

Scala da 1 a 5. Per impatto, riutilizzo e reversibilità 5 è meglio. Per costo di sviluppo, costo runtime e rischio 5 vuol dire più alto, quindi peggio. Sono valutazioni ragionate sugli audit, non misure.

| Intervento | Imp. visivo | Imp. ludico | Costo svil. | Costo runtime | Rischio | Riutilizzo | Reversib. |
|---|---|---|---|---|---|---|---|
| P0-1 Three e font in linea | 1 | 3 | 2 | 1 | 1 | 5 | 5 |
| P0-2 Persona reale | 1 | 1 | 1 | 1 | 1 | 2 | 5 |
| P0-3 Rete di misura | 1 | 1 | 2 | 1 | 1 | 5 | 5 |
| P0-4 `updateRange` | 1 | 2 | 1 | 1 | 2 | 4 | 5 |
| P0-5 Niente disegno in pausa | 1 | 2 | 1 | 1 | 1 | 3 | 5 |
| P1-1 Telecamera | 5 | 4 | 1 | 2 | 2 | 3 | 5 |
| P1-2 Luce e palette uniche | 5 | 2 | 2 | 1 | 1 | 4 | 5 |
| P1-3 Primo minuto | 2 | 5 | 2 | 1 | 1 | 3 | 5 |
| P1-4 Canvas senza MSAA | 1 | 2 | 2 | 1 | 3 | 3 | 4 |
| P1-5 Cascata spalmata | 1 | 2 | 3 | 1 | 3 | 2 | 5 |
| P1-6 `VMAT` e `autoQ` | 2 | 2 | 3 | 1 | 3 | 3 | 5 |
| P1-7 Compilazioni tardive | 1 | 3 | 2 | 1 | 2 | 3 | 5 |
| P1-8 `patch()` con contatore | 1 | 1 | 2 | 1 | 1 | 5 | 5 |
| P1-9 `try` separati | 1 | 2 | 1 | 1 | 1 | 2 | 5 |
| P2-1 Fette | 1 | 1 | 3 | 1 | 2 | 5 | 4 |
| P2-4 Arredo in istanze | 4 | 3 | 3 | 2 | 2 | 4 | 5 |
| P2-6 Monumenti | 5 | 3 | 3 | 3 | 3 | 2 | 5 |
| P2-7 Prima sessione | 3 | 5 | 3 | 1 | 2 | 2 | 5 |
| P3-1 Facciate in atlante | 5 | 2 | 4 | 2 | 2 | 5 | 4 |
| P3-2 Vicoli veri | 5 | 4 | 5 | 3 | 5 | 2 | 2 |
| P3-3 Migrazione di Three | 2 | 1 | 5 | 2 | 5 | 5 | 3 |
| P3-4 WebGPU (prova) | 1 | 1 | 5 | ? | 2 (isolata) | 2 | 5 |

---

## 3. Roadmap per fasi

### Fase A: conoscere (prima di cambiare)
1. Tag locale su `96a54d1`.
2. Chiudere il passo 6 di Peppe: giro di prove, build, versione compressa, tabella prima/dopo e conferma di `totonno-veicoli-livello` in `stabili.txt`.
3. P0-3: anello p95/p99, `?bench=1`, `prestazioni.cjs` stabile.
4. Prima misura vera sull'iPhone con la procedura del documento 02: 3 qualità, 9 scenari della matrice (02 §2.1), 2 ripetizioni, Web Inspector Timeline; anche in Capacitor (WKWebView) appena esiste il pacchetto.
5. Tempo per ogni passo di `bootAsync` (src:5907) con `performance.now()`.

**Uscita dalla fase:** una tabella DA MISURARE riempita con numeri del telefono.

### Fase B: fondamenta
- P0-1, P0-2, P0-4, P0-5, P1-8, P1-9.
- Correzione della documentazione: CLAUDE.md, fette = decisione 0001 (core C11).

**Uscita dalla fase:**
- avvio offline verde nelle prove "veloce";
- byte per fotogramma entro il budget;
- nessuna patch shader con 0 successi.

### Fase C: primo salto visivo
- P1-1 telecamera, P1-2 luce, palette e asfalto, P1-3 primo minuto, P2-5 notte.
- In parallelo, sulla parte tecnica: P1-4, P1-5, P1-6, P1-7, ognuno misurato con la rete della fase A.

**Uscita dalla fase:** le foto nei 3 preset hanno la stessa palette, e il capo approva sul telefono.

### Fase D: animazioni e vita urbana
- P2-4 arredo in istanze, P2-6 monumenti, P2-7 prima sessione di 5 minuti.
- Animazioni dei personaggi: si migliora l'andatura esistente (`gaitW`, src:2558; `GST`, src:2560-2565) e si aggiungono pezzi statici dentro le stesse 34 InstancedMesh. **Niente scheletro GLTF per la folla:** in r128 rompe le chiamate fisse (mondo §5.4). Il protagonista con scheletro è P3-9, solo dopo una prova di costo.
- P2-9 popolazione stabile, perché la vita urbana deve essere protetta da una prova.

**Uscita dalla fase:** chiamate e triangoli entro i budget dell'Agente B. Media ≤260 chiamate e ≤1,0 M triangoli (oggi 248 e 0,94 M).

### Fase E: modernizzazione del motore (percorso prudente)
1. P2-1 e P2-2: fette e confini.
2. P3-3: migrazione a salti in un ramo separato.
   - Primo salto r137: `mapTexelToLinear`, 2 usi.
   - Secondo salto r150: `samples:4` al posto di `WebGLMultisampleRenderTarget`, `vUv`→`vMapUv`.
   - Terzo salto r160+: moduli ES o bundle nel build, colorSpace, luci fisiche da ritarare, `addUpdateRange`.
   - Ogni salto si chiude con foto del kit uguali a quelle della fase C, il contatore di `patch()` tutto applicato e `check` verde.
3. P3-5: KTX2 dopo la migrazione.
4. **WebGPU: solo sperimentazione isolata** (P3-4), in una pagina separata, mai nel gioco.
   - Si fa dopo la migrazione WebGL.
   - Si prosegue solo se, sul telefono e con Instruments, il tempo GPU di Media scende di almeno il 20% con la stessa scena (criterio dell'Agente B).
   - IPOTESI da verificare: Safari 26 / iOS 26 attiva WebGPU sulla versione di iOS del capo.

**Uscita dalla fase:** il gioco gira sul Three recente con le stesse foto e gli stessi fps, misurati.

### Fase F: preparazione commerciale
- P2-3: `NOMI` completo e flag `STORE=1`.
- Messaggio "solo maggiorenni" e decisione del capo su sostanze e farmaci (ui C3).
- P2-8: salvataggio con migrazioni, più una copia con il plugin Preferences o Filesystem (localStorage di WKWebView, Agente B §9).
- P3-6: voci.
- Pacchetto Capacitor con `isInspectable` e misure con Instruments (Assuntina).
- P3-1 e P3-2 se il tempo lo permette.

**Uscita dalla fase:**
- nessun marchio reale fuori da `NOMI`;
- `initCloud` assente nella build per gli store;
- prova offline verde;
- memoria dei bersagli di disegno entro il budget (IPOTESI di partenza: Alta ≤110 MB, Media ≤45 MB).

---

## 4. Primi 10 interventi in ordine

| # | Intervento | Agente consigliato | Test di accettazione |
|---|---|---|---|
| 1 | Passo 6 dei veicoli e tag su `96a54d1` | Peppe (peppe-cacciatore-bug) | Voce di Peppe nel registro, `check` completo verde, tabella prima/dopo delle chiamate e dei triangoli, decisione su `totonno-veicoli-livello` |
| 2 | P0-3 rete di misura | Pasquale (pasquale-performance) | `ND.stats()` con p50/p95/p99 e i fotogrammi sopra 33 e 50 ms; `prestazioni.cjs` verde 5/5 ed entrata in `stabili.txt`; `?bench=1` completa i 6 scenari |
| 3 | P0-1 Three e font in linea | Rafele (rafele-architetto) per il build, verificato da Pasquale | Nuova prova "veloce" con rete bloccata: menu raggiunto, 0 errori; `index.html` circa 1,48 MB; cronometro di avvio sull'iPhone prima/dopo |
| 4 | P0-2 persona reale | Ciro (ciro-gameplay), dopo la decisione del capo | 0 occorrenze del nome reale nei testi visibili; `ciro-borrelli` verde |
| 5 | P0-4 `updateRange` | Totonno (totonno-grafica-motore) | Byte per fotogramma ≤150 KB su M e A, ≤100 KB su B; foto dei 6 scenari invariate; `totonno-veicoli-*` verdi |
| 6 | P0-5 niente disegno in pausa | Pasquale | ≤6 `ren.render` in 60 fotogrammi con il telefono del gioco aperto; `ciro-rientro` verde |
| 7 | P1-8 `patch()` con contatore | Totonno | La prova elenca tutte le patch con almeno 1 successo e fallisce se una è a 0 |
| 8 | P1-1 telecamera | Nunzia (nunzia-grafica-arte), con Carmela per l'HUD | Orizzonte a circa metà schermo a piedi nelle foto; chiamate e triangoli entro i budget di `prestazioni.cjs` |
| 9 | P1-2 luce, palette e asfalto unici | Totonno (luce e LUT) e Nunzia (colori e asfalto) | Stessa foto nei 3 preset con la stessa palette; `colori-riferimento.json` aggiornato; ok del capo sul telefono |
| 10 | P1-3 primo minuto | Carmela (carmela-interfaccia) | Alla seconda apertura niente intro; un messaggio alla volta nel primo minuto (foto); `check --veloce` verde |

**Regole per tutti e 10:**
- un commit per lavoro, con il nome dell'agente;
- lucchetto preso a lavoro già provato e tenuto meno di 10 minuti;
- voce nel registro con "Partito da", "Lucchetto", "Prove N/N";
- `npm run build` dopo ogni modifica al sorgente, mai `index.html` a mano.

---

## 5. Primo intervento consigliato

**RACCOMANDAZIONE: interventi 1 e 2 insieme, cioè chiudere il passo 6 dei veicoli e costruire la rete di misura (P0-3).**

**Motivi:**
- **FATTO VERIFICATO:** il lavoro sui veicoli è aperto. Manca il passo 6 previsto da `docs/prompt/veicoli-comandi-camminata.md:228`, e la regola "mai lavori a metà" chiede di chiuderlo prima di aprirne un altro.
- **FATTO VERIFICATO:** oggi non esiste un modo di provare sul telefono che un intervento migliora le cose. Il contatore dà solo "peggiore" (src:3805) e nessuna soglia blocca le regressioni di chiamate e triangoli, perché `prestazioni.cjs` è fuori da `stabili.txt`.
- **FATTO VERIFICATO:** l'unica prova sull'iPhone è del 30/11, su un commit precedente. Tutti i benefici di P0-4, P1-4, P1-5 e P1-6 sono IPOTESI finché non c'è questa misura.
- Costo piccolo, rischio basso e nessun effetto visibile sul gioco: dopo, ogni lavoro ha un "prima" e un "dopo" in numeri.

**Subito dopo:** P0-1 (Three e font in linea), che è il lavoro di massimo rendimento sul prodotto. P0-2 va fatto appena il capo sceglie il nome nuovo, in parallelo, perché tocca solo testi.

---

## 6. Posizionamento di Napoli Drive

Napoli Drive è un open world satirico in napoletano, da giocare sul telefono subito, senza installazioni e con un solo tocco.
Si guida e si cammina tra Napoli e Aversa, in una città che parla con dialetto, radio, tifo e battute.
Non punta al fotorealismo: punta su una Napoli stilizzata, solare e riconoscibile, con il motorino, il mare e i vicoli.
Punta a far girare su un telefono una città intera generata dal codice, senza modelli esterni: l'obiettivo dei 60 fps su Media va ancora dimostrato sull'iPhone (oggi Alta fa 24 fps, prova del 30/11; DA MISURARE).
Il primo impatto è la città e la sua gente; le attività più dure arrivano dopo, come scelta del giocatore.

# 00. Stato iniziale e regole: Napoli Drive

Rilevato il 03/12/2026 su HEAD `96a54d1`. Questo documento è il punto di partenza per la roadmap e non sostituisce `REGOLE.md`.

Ogni affermazione porta una di queste etichette:
- **FATTO VERIFICATO**: letto nel file o misurato. La fonte è indicata come `file:riga`.
- **IPOTESI**: deduzione non ancora provata.
- **RACCOMANDAZIONE**: proposta di lavoro.
- **DA MISURARE**: manca il numero, e non va inventato.

Le righe di `src/napoli-drive.html` (abbreviato in `src:`) valgono per `96a54d1`. Le misure locali sono state fatte con Chromium headless e SwiftShader, quindi senza una GPU vera: non dicono nulla sui tempi dell'iPhone.

---

## 1. Repository, ramo e commit

| Voce | Valore | Etichetta |
|---|---|---|
| Repository | `vincenzopellone10-ctrl/Napoli-Drive-` | FATTO VERIFICATO |
| Ramo | `claude/gracious-ptolemy-8wg18b` | FATTO VERIFICATO |
| HEAD | `96a54d1` (03/12/2026, 20:05 UTC) | FATTO VERIFICATO |
| Working tree | pulito: `git status --short` non stampa niente | FATTO VERIFICATO |
| Lucchetto | libero: `.claude/lock-napoli-drive` non esiste | FATTO VERIFICATO |

### 1.1 Confronto con `8ff569a`
FATTO VERIFICATO (`git log --oneline 8ff569a..HEAD`): ci sono 2 commit.

1. **`71f906e`**: aggiunge solo `docs/SCHEDA-TECNICA.md` (+147 righe).
2. **`96a54d1`** (Totonno, passo 5 dei veicoli): 37 file.
   - `src/napoli-drive.html`: 111 righe cambiate.
   - `index.html`: rigenerato.
   - `tests/stabili.txt`: +1 riga.
   - Nuova prova `tests/totonno-veicoli-livello.cjs`.
   - Registro dei lavori, log del lucchetto e foto in `rapporti/foto/`.

### 1.2 Stato dei lavori aperti
- **FATTO VERIFICATO: il passo 5 è chiuso** (`rapporti/registro-lavori.md:876-890`).
  - È partito da `8ff569a` e ha tenuto il lucchetto dalle 19:18 alle 19:20.
  - Prove: `check --veloce` 15/15, prova nuova 5/5 su Alta e 1/1 su Media.
  - Cose rimaste aperte (r.890): abitacolo e vetro trasparente per l'auto del giocatore, `buildVEnv` che segue l'ora del giorno, battistrada in rilievo vero. Nella voce c'è scritto: "Non provato su telefono vero."
- **FATTO VERIFICATO: il prompt dei veicoli non è finito.**
  - `docs/prompt/veicoli-comandi-camminata.md:228` prevede un passo 6: "Peppe: giro completo di prove, build e controllo della versione compressa". Nel registro non c'è nessuna voce di Peppe dopo r.876.
  - Non risulta fatta neanche la tabella delle misure prima e dopo (chiamate, ms, triangoli) chiesta a r.233-236.
  - Registro r.891: l'ingresso di `totonno-veicoli-livello.cjs` in `tests/stabili.txt` è ancora "da confermare da Peppe".
- **FATTO VERIFICATO: la scheda tecnica è leggermente indietro.** `docs/SCHEDA-TECNICA.md:3` si dichiara su "`8ff569a` più il passo 5 in corso", ma il passo 5 adesso è nel commit `96a54d1`.
- **FATTO VERIFICATO: ci sono lavori interrotti** in `lavori-in-corso/` (carmela, ciro, peppe), con dei `piano.md` aperti.
- **RACCOMANDAZIONE:** chiudere il passo 6 di Peppe prima di aprire nuovi lavori sui veicoli.

---

## 2. Avvio, build e prove

### 2.1 Avvio (FATTO VERIFICATO)
- Si apre `index.html` nel browser (`README.md:5`). Link giocabile: `https://rawcdn.githack.com/vincenzopellone10-ctrl/Napoli-Drive-/<commit>/index.html`.
- **Al primo avvio serve la rete:**
  - Three.js r128 arriva da cdnjs, con jsdelivr e unpkg di riserva tramite `document.write` (src:641-643).
  - I font arrivano da Google Fonts (src:12-13): Anton, Bangers, Barlow Condensed e Special Elite.
- Senza Three.js il gioco si ferma con `fatal` (src:648 e 651). Non ci sono service worker né manifest (grep vuoto).
- **Sequenza di avvio:** `bootAsync` (src:5907) esegue `ppInit`, poi le texture (12%), poi cielo e ambiente (20%), poi `buildCity`+`farReg` (70%), poi `buildEdges`/`buildDecals` (80%). Dopo chiama `boot()` (src:5914), `txSync` e `warmUp`. `window.ND` viene creato in src:5933.
- **Durata dell'intro:** circa **19 s**. La dissolvenza finisce a `t>18.2…19` (src:626), mentre il "15 s" del commento a src:504 è **smentito** dall'Agente B. Esiste un `setReady` di riserva a 20 s (src:633).
- **File locali:** aprendo il gioco da `file://`, le webp di `assets/textures` non si caricano, perché `txLoad` restituisce `null` (src:962).

### 2.2 Build (FATTO VERIFICATO)
- Comando: `npm install && npm run build`, che esegue `node build.mjs`.
- Cosa fa `build.mjs` (10 righe):
  - minifica ogni `<script>` in linea con terser (`passes:2`, mangle);
  - riduce il CSS con espressioni regolari;
  - toglie i commenti HTML, tranne quelli che iniziano con "Napoli";
  - scrive `index.html`.
- Dipendenze di sviluppo con versione esatta: `terser 5.36.0` e `three 0.128.0` (`package.json`). `node_modules` è presente.
- **FATTO VERIFICATO:** `build.mjs` misura con `src.length`, cioè in caratteri e non in byte UTF-8. Per questo il registro (r.891: "sorgente 986 KB, index 846 KB") non è confrontabile 1:1 con le misure in byte della §3.

### 2.3 Prove (FATTO VERIFICATO, `package.json`)
- **`npm test`**: lancia `tests/fumo.cjs` su `src` e su `index`.
- **`npm run check`**: lancia `tools/check.mjs` (55 righe), che fa quattro cose:
  1. controlla la sintassi di ogni script con `new Function`;
  2. lancia `tools/fette.cjs prova`;
  3. fa un build di prova in una copia e lo confronta byte per byte con `index.html` (righe 29-38);
  4. lancia le prove elencate in `tests/stabili.txt`.
- **`npm run check -- --veloce`**: lancia solo le righe di `stabili.txt` che iniziano con "veloce".
- **Kit delle prove** (`tests/kit.cjs`):
  - con il seme `ND_SEED` sostituisce `Math.random` con mulberry32 (r.81) e ferma l'orologio;
  - carica Three da `node_modules` e blocca la rete.
- **Prova "di rete":** `tests/rete-sicurezza.cjs` controlla che ogni `ND.nome` usato dalle prove esista nel gioco.
- **Prove fuori dal controllo:**
  - instabili, escluse in testa a `stabili.txt`: `ciro-popolazione`, `scommesse`, `ciro-scene index`;
  - di misura: `passanti.cjs` e `prestazioni.cjs`.
  - **FATTO VERIFICATO (Agente B):** `prestazioni.cjs:13` ha come limiti 400 chiamate e 1 M di triangoli, ma non è in `stabili.txt`. Oggi quindi nessuna soglia blocca le regressioni di chiamate e triangoli.

---

## 3. Sorgenti e file generati

| File | Tipo | Misura reale | Valore nella scheda (`SCHEDA-TECNICA.md:25`) |
|---|---|---|---|
| `src/napoli-drive.html` | **sorgente** (l'unico da modificare) | 1.019.498 B, 5.940 righe | 1,01 MB, 5.909 righe |
| `index.html` | **generato** (REGOLE B4, `REGOLE.md:47`), una sola riga | 875.967 B, 327.346 B con gzip -9 | 871 KB |
| `assets/textures/` | foto webp e `cielo.jpg` | 1.665.185 B in 21 file | 1,7 MB |
| `audio/voci/` | voci registrate | solo `indice.json` = `[]`, nessuna voce | non citato |
| `tests/*.cjs` | prove | 61 file, cioè 60 prove più `kit.cjs`, più `lucchetto-prova.sh` | 60 prove |
| `tests/stabili.txt` | elenco delle prove di controllo | 16 righe attive, 10 "veloce" | "20 nel controllo rapido" |
| Zone `// =====` nel sorgente | struttura | 51 intestazioni, più un preludio senza intestazione (src:645-940) | non citato |

Commento alle misure:
- **FATTO VERIFICATO:** il sorgente ha 31 righe in più rispetto alla scheda, e sono quelle del passo 5. `index.html` è cresciuto di circa 5 KB.
- **FATTO VERIFICATO:** la regola "voci registrate in `audio/voci/`" di CLAUDE.md oggi non ha effetto: tutte le 40 chiamate a `speak` usano la sintesi vocale del dispositivo.
- **IPOTESI:** il "20" della scheda non corrisponde alle 10 righe "veloce". Il "15/15" del registro probabilmente somma sintassi, fette, build e prove. È DA VERIFICARE leggendo il conteggio in `tools/check.mjs`.
- **FATTO VERIFICATO:** `tools/fette.cjs prova` divide oggi il file in 53 fette, e rimesse insieme sono identiche al byte.
- **FATTO VERIFICATO (correzione documentale):** CLAUDE.md (righe 10 e 33) dice che le fette sono la "decisione 0004". In realtà `docs/decisioni/0004` riguarda i nomi propri, mentre `tools/fette.cjs:1` cita la **0001**. La divisione in fette è quindi la decisione **0001**.

---

## 4. Regole in vigore

Le fonti sono `REGOLE.md` e `CLAUDE.md`, con le righe indicate.

| Regola | Contenuto | Fonte |
|---|---|---|
| Lucchetto (B1, B5) | Si usa solo `tools/lucchetto.sh esegui NOME '...'`. Lo si prende a lavoro già provato nello scratchpad e lo si tiene meno di 10 minuti. La patch si applica in un solo comando e viene rifiutata se le righe sono cambiate. Ogni presa e rilascio va in `rapporti/registro-lucchetto.log` | `REGOLE.md:36-56` |
| Sorgente unico (B4) | Si modifica solo `src/napoli-drive.html`; `index.html` si ottiene solo con il build | `REGOLE.md:47` |
| Prova minima (C3) | Sintassi, build, poi `npm test` oppure `check --veloce`. `#errT` e `#mErr` devono restare vuoti | `REGOLE.md:70` |
| Prove stabili (C9) | Una prova entra in `stabili.txt` solo dopo 5 passaggi verdi di fila | `REGOLE.md:90` |
| Rapporti (D2) | Corpo sotto 15.000 byte | `REGOLE.md` D2 |
| Registro (D5) | Ogni voce contiene "Partito da", "Lucchetto", "Prove N/N" e le parole del capo | `REGOLE.md:114` |
| Commit (G1) | Uno per lavoro, con il nome dell'agente, mai con il lucchetto preso. Li fa la sessione principale | `REGOLE.md:153-157`; CLAUDE.md |
| Generatore `srnd` | Non cambiare il numero di chiamate (oggi 34 occorrenze di `srnd(` in 27 righe). Per le variazioni nuove si usa `rng2` | src:659, src:805; CLAUDE.md |
| Nomi propri | Stanno nella tabella `NOMI` e restano veri fino alla versione per gli store | src:668; CLAUDE.md |
| Tolleranze | Budget di chiamate e programmi "pieno" (registro r.878 e r.890). Texture in memoria sotto 55 MB (scheda r.101: Media 44,5 MB, Alta 49,2 MB, stima `ndStats` delle sole immagini) | registro, `SCHEDA-TECNICA.md:101` |

Note sulle regole:
- **FATTO VERIFICATO (Agente B):** `sp`/`sr` (src:660) si appoggiano a `srnd` e vengono usati anche a gioco avviato (src:2274, 2380, 2529, 2546, 2565, 3233, 4350). La regola su `srnd` si può quindi violare anche senza scrivere `srnd(`.
- **FATTO VERIFICATO:** `buildCharRender` (src:2471) consuma `Math.random` 612 volte per non spostare la sequenza delle prove. Chi lo modifica deve tenerne conto.

---

## 5. Aree protette (da non toccare senza un piano scritto)

L'elenco è una RACCOMANDAZIONE; i motivi sono FATTO VERIFICATO nel codice.

| Area | Dove | Perché |
|---|---|---|
| Generatore `srnd`, `sp`/`sr` | src:659-660 | Cambiare il numero di chiamate cambia tutta la città e anche il mescolamento di `PARKED` in `boot()` (src:5915) |
| `NOMI` / `LOGHI` | src:668 / 683 | Regola sui nomi propri. Attenzione: alcuni marchi sono scritti a mano fuori dalla tabella (audit ui C2) |
| `QL`, `SET`, `autoQ`, `applyQuality`, `perf` | src:690-697, 3797, 3806 | Toccano le prestazioni su tutti i telefoni |
| `shGuard`, `ppGuard`, `PP_COMP0`, `hqMorph`, `hqSwap` | src:950, 1045, 1005, 945, 953 | Sono le protezioni contro lo schermo nero e gli shader che non compilano |
| Patch agli shader (`onBeforeCompile`, `ShaderChunk`) | 11 `onBeforeCompile`, 10 `ShaderChunk`, 2 `ShaderLib` (conteggio dell'Agente B) | Se la stringa cercata non c'è, falliscono in silenzio |
| `warmUp`, fisica a passi fissi, `interpOn`/`interpOff` | src:3819, 3873-3876, 3944 | Evitano le compilazioni in partita e gli scatti |
| Salvataggio (`SK`, `serialize`, `saveWrite`, `startGame`) | src:3669-3690, 3778 | Riguarda i salvataggi veri dei giocatori. Esiste solo il controllo `d.v>=3` e nessuna migrazione per versione |
| `window.ND` | src:5933 | È il contratto con le prove (`tests/rete-sicurezza.cjs`) |
| `index.html` | — | Si cambia solo con il build |
| Zone di altri agenti | per esempio il blocco `merc` di Nunzia, toccato dal passo 5 | Rischio di conflitti |
| `lavori-in-corso/` | carmela, ciro, peppe | Ci sono piani aperti |

---

## 6. Misure di partenza (sintesi)

FATTO VERIFICATO solo per l'ambiente locale: Chromium 158 headless, SwiftShader, Xeon con 4 core, 844x390 a DPR 1, seme 12345, aperto da `file://` (quindi senza le foto delle texture).

| Misura | Bassa | Media | Alta |
|---|---|---|---|
| Arrivo a "PRONTO" (ms) | 1651 / 1819 | 1804 / 1892 | 2349 / 2490 |
| Programmi shader | 43 | 48 | 55 |
| Chiamate di disegno, caso peggiore | 172 | 248 | 324 |
| Triangoli, caso peggiore | 0,39 M | 0,94 M | 1,43 M |
| Passate di disegno | 2 | 7 | 9 |
| Heap JS | 132-136 MB | 132-136 MB | 132-136 MB |

Cosa dicono i numeri:
- **FATTO VERIFICATO:** durante il gioco non nascono shader nuovi, perché `warmUp` li compila tutti all'avvio. Fa eccezione il caso N4 qui sotto.
- **FATTO VERIFICATO (Agente B):** su Alta le chiamate salgono di 91 un fotogramma ogni tre. È l'ombra a cascata lontana (`sunUpdate`, src:3341).
- **FATTO VERIFICATO (Agente B):** a ogni fotogramma si caricano sulla GPU circa 950 KB di dati delle istanze, perché non si usa `updateRange`.
- **FATTO VERIFICATO (Agente B):** in pausa il gioco continua a disegnare tutta la scena (src:3945).
- **FATTO VERIFICATO (Agente B):** se le texture arrivano dopo il `warmUp`, gli shader vengono ricompilati a partita iniziata. Il `.then` di `txLoad` chiama `txSync`, che a sua volta chiama `txSync2`, ma non `warmUp` (src:962, 983).
- **Correzioni dell'Agente B:**
  - `serialize` non causa micro-scatti a inizio partita (1.642 B, 0,04-0,06 ms). Dopo una partita lunga resta DA MISURARE.
  - Il costo di `shGuard` è di 0,08 ms su Media e 0,84 ms su Alta, ogni 120 fotogrammi: non è un problema.
  - In automatico "Alta" non parte con PR 1.7: rimette il PR precedente e lo alza solo sopra 57 fps (src:3809-3810). `HQ` resta 0.
- **DA MISURARE sull'iPhone:**
  - fps, p95 e p99 nelle tre qualità;
  - tempo di caricamento;
  - memoria GPU dei bersagli di disegno (stima per calcolo: circa 45 MB su Media e circa 155-165 MB su Alta, IPOTESI).

  L'unica prova reale è `rapporti/prova-telefono-capo-2026-11-30.md`, fatta su un commit precedente: Alta andava a 24 fps e Bassa era più lenta di Media.

---

## 7. Procedura di ripristino

- **FATTO VERIFICATO:** ogni commit è un punto di ripristino giocabile, all'indirizzo `https://rawcdn.githack.com/vincenzopellone10-ctrl/Napoli-Drive-/<commit>/index.html`.
  - `96a54d1`: stato attuale, passo 5 compreso.
  - `8ff569a`: prima del passo 5.
- **FATTO VERIFICATO:** il tag `prima-espansione-mappa` è un tag leggero e punta a `fc519f8` (Nunzia, personaggi), 19 commit prima di `8ff569a`. **Non va usato come ripristino recente:** si perderebbero pioggia, Mossa 2, veicoli nuovi, comandi e camminata.
- **RACCOMANDAZIONE, prima di un lavoro grande:**
  1. Creare un tag locale nuovo su `96a54d1` (per esempio `base-roadmap-2026-12-03`).
  2. Per annullare un lavoro usare `git revert <commit>`. Funziona perché G1 impone un commit per lavoro. Vanno però evitati i commit misti del 29/11 citati in `REGOLE.md:159`.
  3. Dopo ogni revert eseguire sempre `npm run build` e poi `npm run check`. Il controllo al byte di `check` conferma che `index.html` corrisponde al sorgente.
  4. Non usare mai `git reset --hard` sul ramo condiviso senza l'accordo del capo.

---

## 8. Correzioni da fare ai documenti esistenti

Sono RACCOMANDAZIONI piccole, da fare come lavoro separato:
- **CLAUDE.md righe 10 e 33:** sostituire "decisione 0004" con "decisione 0001" per le fette.
- **CLAUDE.md, voci registrate:** specificare che `audio/voci/` oggi è vuota.
- **`docs/SCHEDA-TECNICA.md:3` e `:25`:** aggiornare a `96a54d1` (5.940 righe, 875.967 B) e il numero di prove "veloce" (10).
- **Intro:** scrivere "circa 19 s" invece di "15 s" (src:504 è solo un commento).

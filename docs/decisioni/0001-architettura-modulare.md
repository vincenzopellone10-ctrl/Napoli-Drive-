# 0001 — Architettura modulare: dal file unico ai moduli, con Three.js e font nel pacchetto
- Data: 2026-11-30
- Stato: **proposta** (serve l'approvazione del capo, vedi "Decisioni per il capo")
- Autore: Rafele (rafele-architetto)
- Partito da: `b39955c`; misure ripetute su `6df1712` (commit di Carmela arrivato durante l'analisi)
- Collegata a: `docs/decisioni/0002-pacchetto-nativo.md` (Assuntina), `docs/store/requisiti.md`, `docs/store/stato-attuale.md`

## In breve
1. Il gioco è **una sola funzione JavaScript di 451 KB** con **908 nomi condivisi** e **73 coppie di sezioni che dipendono l'una dall'altra**: non si può trasformare in moduli in un colpo solo senza rischiare di rompere tutto.
2. Raccomando una strada **a 9 passi piccoli**: prima si divide il file in **fette** che il build rimette insieme **identiche al byte** (provato: 43 fette, script ricomposto identico al byte), poi si mettono **Three.js e i font dentro il pacchetto**, poi si passa a **esbuild** e si estraggono i moduli veri uno alla volta.
3. `index.html` resta **un file unico giocabile dal link** (circa 1,3 MB, circa 0,5 MB compresso), senza internet. Lo stesso build prepara anche la cartella per l'app degli store.

---

## Contesto

### Com'è fatto oggi `src/napoli-drive.html` (misure del 30/11 su `6df1712`)
| Cosa | Valore | Come l'ho misurato |
|---|---|---|
| Dimensione | 528 KB, 3451 righe (193 KB compresso con gzip) | `wc`, `gzip -9` |
| Righe lunghe | media 151 caratteri; 268 righe oltre 300, 37 oltre 500, la più lunga 1247 | `awk` |
| CSS | circa 27 KB in un solo `<style>` | `sed` sulle righe dello stile |
| HTML | circa 70 righe di `div` per HUD, menu e finestre | lettura |
| Script | 7 blocchi: errori (`window.__showErr`), intro di 15 s (`#spl`, 137 righe), 3 righe per caricare Three.js da 3 CDN diversi con `document.write`, e lo **script principale** (451 KB) | `grep '<script'` |
| Script principale | una funzione esterna (`'use strict'`, `fatal`, controllo di `THREE`) che contiene una funzione interna con **tutto il gioco** | analisi con `acorn` (script `rafele-dipendenze.cjs` nello scratchpad) |
| Nomi di primo livello nella funzione interna | **908**: 564 funzioni, 282 `const`, **60 `let`** (stato che cambia), 2 classi | `acorn` |
| Sezioni (`// ===== NOME =====`) | 42 intestazioni, 41 nomi diversi; alcune parti sono spezzate in due sezioni lontane (ANTONIO GREEN, MICHELE, CONSEGNE, MAJ NOTT, AUDIO e AUDIO EXTRA) | `grep` |
| Dipendenze tra sezioni | 501 coppie "la sezione A usa un nome della sezione B" su 1640 possibili; **73 coppie si usano a vicenda** (cicli) | `acorn` |
| Nomi usati ovunque | `G` in 40 sezioni, `P` 36, `hyp` 32, `rnd` 27, `AU` 26, `notify` 26, `CH` 22, `save` 16 | `acorn` |
| `let` cambiati da una sezione diversa da quella che li dichiara | 15: `QI` (da MENU, QUALITÀ, AVVIO), `HQ`, `Q`, `PR`, `saveWarn`, `zoneCur`, `FBX`, `glowPts`, `smokePts`, `OBJM`, `HL`, `CLIENT`, `LOOPC`, `drShown`, `acc` | `acorn` |
| Sezioni più grandi | MAPPA DI NAPOLI 99 KB (658 righe), "preludio" senza intestazione (utilità, qualità, renderer, texture, cielo, luci) 26 KB, PERSONAGGI 29 KB, VEICOLI 22 KB | script `rafele-sezioni` |
| Funzioni più lunghe | `phoneDraw` 11 KB, `buildCity` 8,9 KB, `buildProps` 8,4 KB, `buildCharRender` 6,4 KB, `dressCiv` 5,4 KB, `agScript` 5,3 KB; 18 funzioni oltre 3 KB | `acorn` |
| `window.ND` (porta per le prove) | 162 voci in una riga di `boot`; `BAR` e `drinkBuy` sono scritte due volte | lettura, avviso di esbuild |
| Caso | `Math.random` 150 volte, più `rnd`/`ri`/`pick`; la città usa invece un seme fisso (`srnd`) | `grep` |
| Temporizzatori ed eventi | 45 `setTimeout`, 3 `setInterval`, 44 `addEventListener` | `grep` |
| Dipendenze da internet | Three.js r128 da cdnjs, poi jsdelivr, poi unpkg (`document.write`); 4 famiglie di font da Google Fonts; `audio/voci/indice.json` letto con `fetch` | `grep https` |
| Three.js usato | 65 classi e costanti diverse (`T.Mesh`, `T.InstancedMesh`, `T.WebGLMultisampleRenderTarget`…) più `T.sRGBEncoding` | `grep` |

**Le parti e come dipendono tra loro.** In ordine nel file: preludio (utilità, impostazioni `SET`, `autoQ`, renderer, texture `make…`, cielo `buildSky`, luci `applyLight`, materiali `MAT`) → GRAFICA AVANZATA (`PP`) → MAPPA (`buildCity`, `buildProps`, collisioni, grafo stradale `NODES`) → VEICOLI → PERSONAGGI → STATO DI GIOCO (`G`, `P`) → gameplay (polizia, Michele, consegne, passanti…) → TELECAMERA, HUD, AUDIO, COMANDI, SALVATAGGIO, MENU, QUALITÀ, SIMULAZIONE (`sim`), RENDER → altre sezioni di gameplay e interfaccia aggiunte dopo (economia, telefono, SISAL, Hitman…) → AVVIO (`bootAsync`, `boot`, `window.ND`). Le sezioni "in basso" (AVVIO, MENU, SIMULAZIONE, COMANDI) usano fino a 40 altre sezioni; le più usate sono il preludio, STATO DI GIOCO e HUD (39, 39 e 33 sezioni). Non c'è un ordine a strati: anche il motore chiama il gameplay (per esempio `applyLight` legge `MAT` e `HQ`, `resize` controlla `typeof glowPts`).

**Perché funziona lo stesso.** Tutte le dichiarazioni stanno nella stessa funzione: le funzioni si vedono tutte fra loro e i `const` si usano solo dopo l'avvio (`bootAsync`). È comodo, ma vuol dire che **ogni sezione può toccare tutto** e nessuno strumento può dire chi dipende da chi.

### Come lo usano `build.mjs` e le prove
- `build.mjs` (13 righe) cerca i blocchi `<script>` con un'espressione regolare, li comprime con terser (2 passate, 3,5 s), comprime il CSS e l'HTML con altre espressioni regolari e scrive `index.html` (450 KB, 174 KB compresso). Gli script con attributi (quelli dei CDN) restano com'erano. Non controlla la sintassi e non lancia prove. Rifatto da `b39955c`: `index.html` uguale al byte a quello salvato.
- `tests/kit.cjs` apre il file con `file://`, serve Three.js da `node_modules/three` **intercettando l'indirizzo di cdnjs**, blocca font e tutto il resto della rete, aspetta `window.ND`.
- `npm test` lancia solo `tests/fumo.cjs` su `src` e su `index`: 12 controlli ciascuno, **29 s in tutto**, verde oggi. Gli altri 20 file di `tests/` (690 righe in tutto) si lanciano a mano.
- Le prove usano 81 voci diverse di `window.ND` (le più usate: `G` 86 volte, `P` 50, `sim` 34).
- `tests/battute.cjs` legge il testo di `src/napoli-drive.html` con espressioni regolari per trovare le battute.
- Il percorso `src/napoli-drive.html` è scritto 37 volte nelle istruzioni di 12 agenti e 7 volte tra prove, `README.md` e `REGOLE.md` (compreso il comando di controllo della sintassi).

### Cosa chiede la pubblicazione
Assuntina ha pubblicato alle 05:58 `docs/store/requisiti.md`, `docs/store/stato-attuale.md` e la decisione `0002-pacchetto-nativo.md` (proposta: **Capacitor 8**). Questa pagina ne tiene conto. Cosa chiede all'architettura (0002, "Conseguenze", e `stato-attuale.md` A1, A2, A4, B1, I5):
- nessun file scaricato da internet all'avvio (oggi senza rete il gioco non parte: "Il motore grafico non si è caricato", provato da Assuntina con `tests/assuntina-store.cjs`), e un controllo nel build che lo garantisca;
- una cartella `www/` con il gioco, Three.js, font, voci e licenze, con percorsi relativi (`webDir` di Capacitor);
- uno strato "piattaforma" unico, con salvataggio **asincrono** (Preferences o file nell'app, `localStorage` nel browser), voce, pausa, ripresa e tasto indietro; nessun'altra parte del codice usa `localStorage`, `speechSynthesis` o `window.claude`;
- salvataggi con numero di versione e migrazione da `localStorage` all'app al primo avvio;
- un'unica tabella dei nomi propri (marchi, squadre, persone, varietà) da cambiare in un colpo solo il giorno della versione per gli store;
- un numero di versione unico in `package.json`, usato da build, app, salvataggio e crediti.

---

## Opzioni valutate

### Opzione 1 — Restare a un file unico (con più disciplina)
- **Vantaggi:** costo zero; nessun cambio di abitudini; il build attuale funziona.
- **Svantaggi:** 10 agenti sullo stesso file da 528 KB, quindi un lucchetto per tutti e attese; i numeri di riga cambiano a ogni modifica; nessun confine tra le parti (908 nomi condivisi), quindi ogni modifica può rompere qualcosa lontano; gli errori indicano "riga 1, colonna 300000" di `index.html`; niente controlli automatici delle dipendenze.
- **Costi:** nessuno subito; crescenti dopo (ogni nuova funzione rende il file più difficile).
- **Rischi:** alto nel tempo. Il file è cresciuto da 437 KB (29/11 mattina) a 528 KB (30/11) in un giorno e mezzo. Three.js e i font si possono comunque mettere dentro con il build (passi 2 e 3 qui sotto), quindi questa opzione **non blocca** gli store, ma lascia il debito tecnico dove sta.

### Opzione 2 — "Fette" concatenate dal build, senza bundler
Il sorgente diventa più file: `src/index.html` (pagina), `src/stile.css`, piccoli script a parte e `src/gioco/NN-nome.js`, una fetta per sezione. Il build li rimette insieme **nello stesso ordine e nello stesso involucro**: il codice che arriva al browser è identico a oggi.
- **Vantaggi:** rischio quasi nullo, perché si può controllare che il risultato sia uguale al byte (prova fatta: 43 fette ricomposte identiche allo script di `6df1712`); ogni agente lavora sui suoi file, quindi meno scontri e diff più leggibili; gli errori di sintassi indicano il file giusto; è la base obbligata per tutte le altre opzioni.
- **Svantaggi:** le fette condividono ancora gli stessi 908 nomi: i confini sono solo "di cartella", non di codice. Bisogna aggiornare le istruzioni degli agenti, il kit e `tests/battute.cjs`.
- **Costi:** un pomeriggio di lavoro più circa un'ora in cui nessuno modifica il gioco.
- **Rischi:** bassi. L'unico vero rischio è di coordinamento: un agente che modifica il vecchio file durante il passaggio. Si evita con un'ora di fermo concordata e con il controllo "uguale al byte".

### Opzione 3 — ES modules con esbuild (dopo l'opzione 2) — **raccomandata**
Si aggiunge esbuild come unico strumento nuovo. Produce **un solo script classico (IIFE)** che funziona anche aprendo il file a mano (`file://`), dove i moduli ES del browser invece non partono. Poi, passo dopo passo, le fette diventano moduli veri con `import` ed `export`.
- **Vantaggi:**
  - veloce: il build con esbuild impiega **0,33 s** contro i 3,5 s di terser (prova nello scratchpad);
  - un solo pacchetto in più (esbuild, più il suo eseguibile per il sistema; nessun’altra dipendenza);
  - Three.js entra dal pacchetto npm `three@0.128.0` (già in `package.json`) con la versione esatta;
  - controlli al build: un `import` sbagliato ferma il build invece di diventare un errore sul telefono;
  - mappe del sorgente (sourcemap) per sapere in che file e riga è un errore;
  - si possono contare i nomi condivisi e i cicli che restano, e farli scendere a ogni passo.
- **Svantaggi:** la compressione di esbuild è un po' meno stretta di terser (401 contro 392 KB sul gioco, 156 contro 153 KB compressi: +2%); terser si può tenere solo per la versione finale. I benefici veri arrivano solo spostando il codice nei moduli, cioè con lavoro di refactoring.
- **Costi:** passo 4 mezza giornata; poi i moduli uno alla volta, in pacchetti da meno di 150 righe cambiate (regola B2), per settimane, in mezzo ai lavori normali.
- **Rischi:** medi ma controllati. I `let` cambiati da più sezioni (15) non si possono esportare così come sono (un `import` è in sola lettura): vanno prima raccolti in oggetti (per esempio `QI`, `Q`, `PR`, `HQ` dentro uno stato della qualità). Esportare "solo alcune parti di Three.js" senza controlli è pericoloso: nella prova, l'elenco fatto a mano dimenticava `sRGBEncoding` e i colori sono diventati più chiari **senza che la prova di fumo se ne accorgesse** (vedi "Problemi urgenti", punto 4).

### Opzione 4 — ES modules con Vite
- **Vantaggi:** server di sviluppo con ricarica istantanea, molti plugin, modelli pronti per Capacitor; dentro usa esbuild.
- **Svantaggi:** molte più dipendenze (Rollup e altre); per avere un `index.html` unico serve un plugin esterno (`vite-plugin-singlefile`); il server di sviluppo serve alle persone, mentre la squadra prova con Playwright e `file://`; più configurazione da capire per ogni agente.
- **Costi:** simili all'opzione 3 più la configurazione. **Rischi:** dipendere da un plugin per la cosa che ci importa di più (il file unico dal link).
- **Quando riconsiderarla:** se entrano sviluppatori umani che lavorano tutti i giorni al codice. Il passaggio da esbuild a Vite è semplice, perché il codice in moduli ES resta lo stesso.

### Opzione 5 — TypeScript
Utile più avanti, per le interfacce tra moduli (salvataggi, piattaforma). Si può iniziare senza cambiare linguaggio con commenti JSDoc e `// @ts-check` sui moduli nuovi. **Non ora:** prima i confini, poi i tipi.

### Opzione 6 — Riscrivere con un motore di gioco (Unity, Godot, PlayCanvas)
Scartata: vuol dire rifare 450 KB di gioco funzionante, perdere il lavoro della squadra e il link giocabile. Three.js va bene per gli store dentro Capacitor; il collo di bottiglia oggi è l'organizzazione, non il motore.

### Confronto rapido
| | Rischio subito | Costo | Benefici per la crescita | Pronto per gli store |
|---|---|---|---|---|
| 1. File unico | nessuno | 0 | nessuno | sì, con i passi 2–3 |
| 2. Fette | molto basso | basso | medi (meno scontri) | sì, con i passi 2–3 |
| 3. Fette + esbuild + moduli | basso, poi medio | medio, a rate | alti | sì |
| 4. Vite | medio | medio-alto | alti | sì, con un plugin |
| 6. Motore nuovo | altissimo | altissimo | incerti | da rifare |

---

## Decisione proposta
**Opzione 2 subito, poi opzione 3**, con Three.js e font dentro il pacchetto. Nessuna riscrittura: il codice si sposta, non si rifà. A ogni passo il gioco funziona, `npm test` e le altre prove restano verdi, e `index.html` resta un file unico giocabile dal link.

### Dove si vuole arrivare (struttura finale, indicativa)
```
src/
  index.html            pagina: HTML dell'HUD, dei menu e delle finestre
  stile.css
  avvio/                errori a schermo, intro, bootAsync
  motore/               renderer, qualità, post-processing, cielo e luci, materiali, texture
  mondo/                mappa, oggetti, collisioni, grafo stradale
  entita/               veicoli, personaggi
  gioco/                stato (G, P), polizia, Michele, consegne, economia, passanti, scene…
  interfaccia/          HUD, comandi, telefono, mappa grande, SISAL, menu
  audio/                audio, radio, voci
  dati/                 salvataggi (formato, versioni, migrazioni) e tabella unica dei nomi propri
  piattaforma/          web.js e capacitor.js: memoria, pausa e ripresa, audio, voce, cloud
  main.js               unico punto d'ingresso
assets/fonts/           font in woff2 con le licenze
tools/                  build, controlli, lucchetto
index.html              gioco per il link, un file unico (generato)
www/                    cartella per Capacitor, `webDir` della decisione 0002 (generata, non salvata in git)
```
Regola dei confini: `motore` non importa niente di `gioco` o `interfaccia`; `gioco` non tocca il DOM se non tramite `interfaccia`; solo `piattaforma` usa `localStorage`, `speechSynthesis`, `window.claude` e le API native.

---

## Piano di migrazione a passi piccoli
Per ogni passo: chi, cosa, come si prova, come si torna indietro. **Prova di ogni passo** = sintassi + build + `npm test` + le prove di `tests/` toccate dal passo + foto in 3 punti fissi (Quartieri, Plebiscito, Chiaia di notte) confrontate con quelle di prima. Ogni passo è un commit a sé, così si torna indietro con un solo `git revert`.

### Passo 0 — Rete di sicurezza (prima di spostare qualsiasi cosa)
- **Cosa:** (a) `npm run check` = controllo della sintassi + build + `npm test`, così nelle istruzioni degli agenti c'è un comando solo invece di una riga di codice copiata 12 volte; (b) nel kit, opzione `seed` che sostituisce `Math.random` con un generatore a seme fisso, così le prove danno sempre lo stesso risultato; (c) nella prova di fumo, controllo del colore medio dello schermo in 3 punti fissi (prende errori come quello di `sRGBEncoding`); (d) prova del "contratto" di `window.ND`: le 81 voci usate dalle prove devono esistere; (e) l'analisi delle dipendenze diventa `tools/architettura.mjs` e stampa i numeri (nomi condivisi, cicli), da riportare nel registro a ogni passo.
- **Chi:** Peppe (kit e prove) e Rafele (`check`, `architettura`).
- **Prova:** `npm run check` verde; una modifica rotta apposta in una copia viene trovata.
- **Rischio:** nessuno per il gioco: non si tocca `src/`.

### Passo 1 — Il file diventa fette (codice identico)
- **Cosa:** `src/napoli-drive.html` diventa `src/index.html` + `src/stile.css` + `src/avvio/errori.js` + `src/avvio/intro.js` + `src/gioco/00-preludio.js` … `src/gioco/42-avvio.js` (una fetta per sezione, con il nome della sezione), più l'involucro (`'use strict'`, `fatal`, controllo di `THREE`). `build.mjs` le rimette insieme; scrive anche `dist/dev.html` (non compresso) che il kit usa al posto di `src/napoli-drive.html`. Si aggiornano `tests/kit.cjs`, `tests/battute.cjs` (legge le fette), `README.md`, `REGOLE.md` e le istruzioni degli agenti (zone = file).
- **Prova decisiva:** lo script ricomposto è **identico al byte** a quello di prima e `index.html` pure (fatto nello scratchpad su `6df1712`: 43 fette, identico). Poi `npm test` e tutte le prove di `tests/`.
- **Condizione:** circa un'ora in cui nessuno modifica il gioco (decisione 4).
- **Rischio:** basso; si torna indietro con un `git revert`.

### Passo 2 — Three.js dentro il pacchetto
- **Cosa:** il build inserisce `node_modules/three/build/three.min.js` (versione esatta 0.128.0, già in `package.json`) prima del gioco; si tolgono le 3 righe dei CDN e i `document.write`. Il controllo `typeof THREE` e il messaggio di `fatal` restano, con un testo nuovo (non più "controlla la connessione"). Il kit non deve più intercettare cdnjs.
- **Controllo nuovo:** il build cerca `<script src="http`, `<link href="http` e `fetch('http` e si ferma se li trova.
- **Peso:** `index.html` da 464 KB a circa 1,05 MB (da 174 a circa 330 KB compresso). Misurato nella prova: 1046 KB, 330 KB compresso.
- **Prova:** fatta nello scratchpad con esbuild: `tests/fumo.cjs` su `bundle.html` 12/12, 0 errori, senza nessuna rete; foto al Plebiscito uguale a quella di `index.html` (stesse luci e colori; draw call 576 contro 588, triangoli 1,12 M contro 1,09 M: differenze dovute al traffico).
- **Rischio:** basso (stessa libreria, stessi byte). Il primo avvio non ha più bisogno di internet.

### Passo 3 — Font dentro il pacchetto
- **Cosa:** i font dai pacchetti npm `@fontsource` (versione 5.3.0, fissata), solo i pesi usati e solo l'alfabeto latino: Anton 400 (18,6 KB), Bangers 400 (23,5 KB), Barlow Condensed 500, 600, 700, 800 (88,6 KB), Special Elite 400 (53,3 KB), **184 KB in tutto** in woff2. Licenze: Anton, Bangers e Barlow con licenza SIL OFL 1.1, Special Elite con licenza Apache 2.0 (dai `package.json` dei pacchetti): si possono includere, con il testo delle licenze nei crediti. Nel CSS `@font-face` con `font-display: swap`; per `index.html` i font sono dentro il file (base64, circa 245 KB); per l'app sono file in `assets/fonts/`. Si tolgono i `preconnect` e il link a Google Fonts. Le scritte dell'intro disegnate sul canvas aspettano `document.fonts.load` (come oggi).
- **Perché:** niente internet; niente indirizzo IP del giocatore mandato a Google (in Europa è un problema di privacy: c'è una sentenza tedesca del 2022 contro i Google Fonts presi da internet; il dettaglio legale lo verifica Assuntina).
- **Prova:** foto del menu e dell'intro prima e dopo (le scritte devono avere lo stesso carattere), `tests/interfaccia.cjs`, con la rete bloccata dal kit.
- **Rischio:** basso; attenzione ai caratteri fuori dall'alfabeto latino base (’, à, ù sono inclusi nel sottoinsieme latino; le emoji usano i font del telefono).

### Passo 4 — esbuild al posto della concatenazione a mano
- **Cosa:** `src/main.js` importa Three.js e il gioco ricomposto; esbuild produce un solo script IIFE; `build.mjs` lo mette nella pagina. Due uscite: `index.html` (file unico per il link) e `www/` per Capacitor (pagina, Three.js nel pacchetto, font come file, `audio/voci/`, licenze, tutto con percorsi relativi). Il build **fallisce** se in `www/` o in `index.html` resta un indirizzo `http(s)://` caricato all'avvio (richiesta della 0002). `npm run dev` ricostruisce da solo a ogni salvataggio, con le mappe del sorgente. terser resta come ultima compressione solo per la versione da pubblicare.
- **Prova:** come nella prova nello scratchpad (fumo 12/12 con il gioco e Three.js in un solo pacchetto esbuild) più tutte le prove di `tests/`.
- **Rischio:** basso. Da qui le fette si possono trasformare in moduli una alla volta.

### Passo 5 — Salvataggi con versione e migrazioni (si può fare anche subito dopo il passo 0)
- **Cosa:** un modulo `dati/salvataggio.js` con: numero di versione del formato (`v`); una tabella di migrazioni `v4→v5→…` (oggi i ritocchi sono sparsi dentro `startGame`, per esempio `Skunk` → `Skunk Vesuvio` e `prem.id`); un controllo per i salvataggi **più nuovi** del gioco (oggi `saveOk` controlla solo che `v` sia un numero: un salvataggio di una versione futura verrebbe letto male); versione anche per `nd_set` (oggi non ce l'ha); `serialize` e caricamento scritti a partire da **un solo elenco di campi** (oggi ogni campo nuovo va aggiunto a mano in 3 punti: `serialize`, valori iniziali e caricamento di `startGame`).
- **Prova:** prove in Node senza browser (veloci): salvataggi v2, v3, v4, rotti, futuri; più `tests/ciro-salvataggio.cjs`.
- **Chi:** Ciro (zona SALVATAGGIO) con Rafele; revisione di Peppe.

### Passo 6 — Il livello "piattaforma" (insieme ad Assuntina, decisione 0002)
- **Cosa:** `piattaforma/web.js` e, più avanti, `piattaforma/capacitor.js`, scelti in base a `window.Capacitor`, con la stessa interfaccia: `leggi`/`scrivi` **asincroni** (`localStorage` nel browser; Preferences o Filesystem nell'app, perché su iPhone i dati di una pagina web possono essere cancellati), `quandoPausa`/`quandoRiprende`/`quandoIndietro`, sblocco dell'audio, `parla` (frasi registrate, poi `speechSynthesis`, poi plugin), cloud (`window.claude`, che fuori da claude.ai non esiste). Il gioco non usa più direttamente queste API (oggi `localStorage` compare in 9 punti).
- **Attenzione:** oggi `saveGet`, `loadData` e `menuInfo` leggono il salvataggio in modo sincrono. Con la lettura asincrona il menu deve aspettare il salvataggio prima di mostrare "Continua": va fatto in un passo a sé, con `tests/ciro-salvataggio.cjs` e `tests/fumo.cjs`, e con la migrazione da `localStorage` al primo avvio dell'app.
- **Chi:** Rafele con Assuntina (requisiti) e Ciro (audio e salvataggi).

### Passo 7 — Moduli veri, dalle foglie verso il centro
Ordine proposto, dal meno legato al più legato; un modulo per lavoro, meno di 150 righe cambiate:
1. `utilita.js` (`cl`, `lerp`, `rnd`, `ri`, `pick`, `sm`, `wrapA`, `hyp`, `srnd`…): non dipende da niente;
2. `motore/texture.js` (le funzioni `make…`, `cvs`, `tex`): dipende solo da Three.js e dal seme;
3. `audio/` (AUDIO, AUDIO EXTRA, VOCI): oggi due sezioni lontane;
4. `motore/qualita.js` con lo stato della qualità in un oggetto (risolve 4 dei 15 `let` cambiati da fuori: `QI`, `Q`, `PR`, `HQ`);
5. `motore/` resto (post-processing, cielo, luci, render);
6. `dati/nomi.js`: la tabella unica dei nomi propri chiesta dalla 0002 (i nomi restano quelli di oggi, per decisione del capo: si spostano, non si cambiano);
7. `mondo/`, `entita/`, poi `gioco/` e `interfaccia/`, riunendo le sezioni doppie (ANTONIO GREEN, MICHELE, CONSEGNE, MAJ NOTT).
`window.ND` resta com'è per le prove (diventa un modulo `avvio/ponte-prove.js` che lo costruisce). **Misura del progresso:** nomi nella funzione condivisa (908 → 0) e cicli tra sezioni (73 → 0), stampati da `tools/architettura.mjs`.

### Passo 8 — Pacchetto per gli store
Quando il capo approva la 0002: Capacitor usa `www/` come cartella del gioco; prove su telefoni veri. Il numero di versione unico (`version` di `package.json`) entra nel gioco dal build già al passo 4 e si mostra nelle impostazioni e nei crediti (oggi il gioco non ha un numero di versione).

---

## Come resta giocabile `index.html` dal link
- `index.html` resta nella radice del progetto, **un file solo con tutto dentro** (gioco, Three.js, font): si apre anche scaricato, senza internet. Peso stimato: circa 1,3 MB (circa 0,5 MB compresso: i font woff2 sono già compressi).
- Le frasi registrate (`audio/voci/`) restano file a parte: come oggi funzionano solo se il gioco è servito da un sito o dall'app, non da un file aperto a mano.
- `index.html` si genera solo con il build (regola B4); se si sceglie l'opzione B della decisione 2, il link deve puntare a un sito (per esempio GitHub Pages) che serve anche la cartella `assets/`.

---

## Problemi strutturali più urgenti (anche fuori dalla migrazione)
In ordine di urgenza.

1. **Il lucchetto fatto a mano si rompe.** Il 29/11, in un solo giorno: un `rm` dopo un `;` ha cancellato il lucchetto di Nunzia (15:37), un comando ha cancellato un file di prova e rifatto il build mentre il lucchetto era di Carmela (19:55), Salvatore ha tolto il lucchetto di Ciro e l'ha ricreato (20:16). La causa è comune: `mkdir` e `rm -rf` sono comandi separati e nessuno controlla **di chi** è il lucchetto prima di toglierlo.
   **Proposta, subito:** uno script `tools/lucchetto.sh` con quattro comandi:
   - `prendi NOME`: `mkdir` atomico, scrive nome e ora; se è occupato dice di chi è e da quanto, ed esce con errore;
   - `lascia NOME`: toglie il lucchetto **solo se è di NOME**, altrimenti si rifiuta;
   - `esegui NOME -- comando`: prende, esegue il comando e rilascia **sempre**, anche se il comando fallisce (con `trap`);
   - `stato`: dice chi lo tiene e da quanti minuti. Il lucchetto scaduto (più di 30 minuti) lo toglie solo `prendi … --forza`, che lo scrive nel registro.
   Con la regola B1 (modifica preparata prima) la modifica si applica come **patch** (`git apply`), non copiando un file intero: se nel frattempo qualcuno ha cambiato le stesse righe, la patch si rifiuta invece di cancellare il suo lavoro. Il sistema ha anche `flock`, che libera il lucchetto da solo se il processo muore: va bene per `esegui`, non per i lavori fatti in più comandi.
   **Più avanti (dopo il passo 1):** un ramo git per agente (`git worktree`), con i file divisi le modifiche si toccano raramente e git unisce da solo; il lucchetto serve solo per unire nel ramo principale, dopo `npm run check`. Decisione 3.
2. **Salvataggi senza vere versioni.** Vedi passo 5. Oggi: `v:4` scritto ma mai usato per migrare (c'è solo `d.v>=3` per la posizione); niente controllo dei salvataggi più nuovi; impostazioni `nd_set` senza versione; tre punti da tenere allineati a mano per ogni campo. Da fare prima dei capitoli di storia, che aggiungeranno molti dati.
3. **Dipendenze da internet all'avvio.** Three.js da 3 CDN con `document.write` (vecchio, e certi browser lo bloccano sulle reti lente) e font di Google. Vedi passi 2 e 3.
4. **Prove che non vedono i colori e prove a caso.**
   - `npm test` lancia solo la prova di fumo (29 s); gli altri 20 file di `tests/` si lanciano a mano: proposta `npm run test:tutto` e, per chi chiude un lavoro, la prova della sua zona.
   - La prova di fumo non si accorge se la grafica cambia: nella prova di esbuild con l'elenco di Three.js fatto a mano mancava `sRGBEncoding`, i colori erano sbagliati e il fumo era verde lo stesso (visto a occhio sulla foto al Plebiscito: pavimento molto più chiaro). Proposta: controllo del colore medio in punti fissi (passo 0).
   - Il caso (`Math.random`, 150 volte) rende alcune prove instabili: nel registro `ciro-scene.cjs` passa 4 volte su 5 e i numeri di `bug-traffico-fermo.cjs` "variano". Proposta: seme fisso nel kit (passo 0).
   - `tests/battute.cjs` legge il sorgente con espressioni regolari: si rompe se cambia la forma del codice, non solo il contenuto. Dopo il passo 7 le battute staranno in moduli di dati e si leggeranno con un `import`.
5. **`index.html` salvato in git e rifatto da tutti.** Ogni commit riscrive una riga gigante: i conflitti tra agenti sono sicuri e il diff non si legge. Proposta: si tiene (serve per il link), ma il build è deterministico e in caso di conflitto **si rifà, non si unisce a mano**; più avanti lo genera una GitHub Action che pubblica il link (decisione 2).
6. **Codice doppio e sezioni spezzate.** Due modi di leggere `localStorage` (`store.get/set/del` e `rawGet/rawOk/saveWrite`); sezioni dello stesso argomento divise in due punti lontani del file (ANTONIO GREEN, MICHELE, CONSEGNE, MAJ NOTT, AUDIO); `BAR` e `drinkBuy` due volte in `window.ND`. Si sistemano dentro il passo 7, non con una pulizia a parte.
7. **Funzioni enormi.** `phoneDraw` (11 KB), `buildCity` (8,9 KB), `buildProps` (8,4 KB): fanno molte cose diverse; vanno divise quando la loro sezione diventa modulo, con foto prima e dopo.
8. **Nessun numero di versione del gioco.** Serve agli store, ai salvataggi e alle segnalazioni di bug: uno solo, in `package.json`, messo nel gioco dal build (passo 4; anche Assuntina, 0002 punto 9).
9. **Three.js r128 (2021).** Aggiornarlo è utile ma rischioso (cambiano per esempio `sRGBEncoding` e i colori). Si fa solo dopo i passi 0–4, con le foto di controllo.

---

## Conseguenze
- **Più facile:** lavorare in tanti senza scontri; capire chi usa cosa; trovare gli errori per file; preparare il pacchetto per gli store; giocare senza internet.
- **Più difficile all'inizio:** le istruzioni degli agenti e le regole cambiano (percorsi, zone = cartelle, `npm run check`); serve un'ora di fermo per il passo 1.
- **Da verificare:** a ogni passo, prova di fumo, prove della zona e foto nei punti fissi, più `tests/assuntina-store.cjs` (che dal passo 3 deve dare "pronto" all'avvio senza internet); il peso di `index.html` (circa 1,3 MB) sui telefoni lenti alla prima apertura dal link.
- **Fuori da questa decisione:** il contenitore per gli store (Capacitor, decisione 0002 di Assuntina: questa pagina è compatibile con la sua proposta); il salvataggio nel cloud (0002, decisione 3); il passaggio a TypeScript; l'aggiornamento di Three.js.

## Decisioni per il capo
1. **Strada:** A) fette, poi esbuild e moduli, a passi piccoli (raccomandata); B) restare a un file unico e fare solo i passi 2 e 3 (Three.js e font nel pacchetto).
2. **Il link:** A) `index.html` con tutto dentro, circa 1,3 MB, si apre anche senza internet (raccomandata); B) `index.html` più una cartella di file, più leggero, ma il link deve essere un sito (per esempio GitHub Pages).
3. **Il lucchetto:** A) subito lo script `tools/lucchetto.sh`, e dopo il passo 1 un ramo git per agente (raccomandata); B) solo lo script.
4. **Quando fare il passo 1:** A) appena approvato, con un'ora in cui nessuno modifica il gioco, concordata con Gennaro (raccomandata); B) alla fine del giro di lavori in corso.

## Prove fatte per questa pagina (nello scratchpad, fuori dal gioco)
- Analisi con `acorn` del file a `b39955c` e a `6df1712` (script `rafele/rafele-dipendenze.cjs`).
- Build attuale rifatto in una copia leggera (regola F3): 3,5 s, `index.html` uguale al byte a quello salvato.
- Divisione in 43 fette e ricomposizione: identica al byte.
- Pacchetto con esbuild 0.24.0 (gioco + Three.js 0.128.0 da npm): 0,33 s, 1046 KB, 330 KB compresso; `fumo` 12/12, 0 errori, senza rete; foto al Plebiscito confrontata con `index.html`: uguale nei colori.
- Variante con solo le parti usate di Three.js: 981 KB, fumo verde **ma colori sbagliati** (manca `sRGBEncoding`): scartata, e da qui il punto 4 dei problemi urgenti.
- Compressione del solo gioco: esbuild 401 KB (156 KB compresso) in 89 ms; terser 392 KB (153 KB compresso) in 3,3 s.
- `npm test` sul progetto: verde, 29 s.
- Non verificato: avvio su un telefono vero; peso dei font su pagina reale; comportamento dentro Capacitor.

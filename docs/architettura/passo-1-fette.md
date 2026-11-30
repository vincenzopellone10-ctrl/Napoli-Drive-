# Passo 1 della 0001: il file diventa fette — ricetta per l'ora di fermo
- Autore: Rafele, 30/11/2026. Stato: **pronta, da eseguire a fine giro** (decisione 0003, punto 4B), in un'ora concordata da Gennaro.
- Strumento: `tools/fette.cjs` (già nel progetto; oggi si usa solo `prova`, che non scrive niente).

## In breve
1. `src/napoli-drive.html` diventa circa 50 file: `src/index.html` (la pagina, 8 KB), `src/stile.css`, `src/avvio/errori.js`, `src/avvio/intro.js`, le fette del gioco `src/gioco/NN-zona.js` (45 alle 16:00 del 30/11: una per zona `// ===== NOME =====`, più preludio e chiusura) e `src/fette.json` (l'ordine). Il codice non cambia di un byte.
2. **Prova generale fatta il 30/11** nello scratchpad (`rafele/stage5`, `rafele/stage6`): le fette rimesse insieme sono **identiche al byte** al file di oggi, e `index.html` costruito dalle fette è **identico al byte** a quello costruito dal file unico.
3. Ogni giorno `npm run check` rifà la prova (`fette: divisione senza perdite`): se qualcuno scrive un'intestazione di zona che la divisione non capisce, lo sappiamo prima dell'ora di fermo.

## Prima dell'ora di fermo (Gennaro e la sessione principale)
- Tutti gli agenti hanno applicato e salvato il loro lavoro; `git status --short` è vuoto; `tools/lucchetto.sh stato` dice "libero".
- Gli agenti buttano le loro copie di `src/napoli-drive.html` nello scratchpad: dopo il passo 1 le patch si fanno sulle fette (`tools/lucchetto.sh diff src/gioco/22-economia.js BASE MIO`, uguale a oggi).

## L'ora di fermo (Rafele esegue, Peppe controlla le prove)
Il lucchetto resta a Rafele per tutto il passo: è l'unica eccezione concordata alla regola B1 dei 10 minuti, e il log la segnerà con "ATTENZIONE".
1. `tools/lucchetto.sh prendi rafele && node tools/fette.cjs prova` → "IDENTICHE al byte".
2. Divisione: `node tools/fette.cjs dividi src.fette && git rm -q src/napoli-drive.html && mv src.fette/* src/ && rmdir src.fette`.
   Controllo: `git show HEAD:src/napoli-drive.html | cmp - <(node tools/fette.cjs unisci src)` → nessuna differenza.
3. `build.mjs`: la riga `const src=readFileSync('src/napoli-drive.html','utf8');` diventa
   `const {leggi}=createRequire(import.meta.url)('./tools/fette.cjs');` più `const src=leggi(process.cwd());` (con `import {createRequire} from 'node:module';`). Pronta e provata in `rafele/build-fette.mjs`. Poi `npm run build` e `git diff --quiet index.html` → `index.html` identico.
4. Chi legge il sorgente intero passa a `leggi()` di `tools/fette.cjs` (funziona prima e dopo):
   - `tools/check.mjs`: sintassi con `leggi()`; la copia leggera del build copia anche `tools/fette.cjs`;
   - `tools/lucchetto.sh`: una patch "tocca il gioco" se tocca qualcosa sotto `src/`; sintassi con `node tools/fette.cjs sintassi`;
   - `tools/nomi.mjs`: `leggi()` (la tabella `NOMI` sta in `src/gioco/00-preludio.js`);
   - `tests/kit.cjs`: `file:'src'` apre `dev.html` nella radice, scritto da `leggi()` solo se è cambiato (stessa cartella di `index.html`, così i percorsi di `audio/` restano uguali); `dev.html` va in `.gitignore`;
   - `tests/battute.cjs` e `tests/assuntina-pagine.cjs`: `leggi()`;
   - `tests/lucchetto-prova.sh` non cambia (usa una radice finta con il file unico, che `leggi()` accetta ancora).
5. Prove: `npm run check` pieno; `node tests/battute.cjs` e `git diff --quiet rapporti/battute-da-registrare.md` (stesso elenco di frasi); `node tests/rete-sicurezza.cjs` e `index` (colori uguali).
6. Registro, `tools/lucchetto.sh lascia rafele`, commit della sessione principale: "Rafele: passo 1 della 0001, il file diventa fette".
7. Subito dopo, a lucchetto libero: istruzioni dei 12 agenti, `README.md` e, per Marettiell, `REGOLE.md` (righe con `src/napoli-drive.html`; le zone diventano file con lo stesso nome). Lo prepara Rafele, lo applica la sessione principale.
- **Per tornare indietro:** `git revert` del commit del passo 1. Niente altro cambia.

## Zone e file (dalla prova del 30/11 su `8fbe764` più le modifiche della squadra)
Ogni zona di oggi diventa un file con lo stesso nome; il numero dice l'ordine. Le zone divise in due punti del file restano due file finché il passo 7 non le riunisce: MICHELE (07 e 24), CONSEGNE (08 e 23), ANTONIO GREEN (11 e 25), MAJ NOTT (12 e 40), AUDIO (15 e 31).
Le più grandi: `02-mappa-di-napoli.js` (99 KB, Salvatore), `04-personaggi.js` (29 KB), `00-preludio.js` (27 KB), `03-veicoli.js` (22 KB). L'elenco completo lo stampa `node tools/fette.cjs prova`.

## Dopo il passo 1
- Un ramo git per agente (`git worktree`), decisione 0003 punto 3A, seconda parte: con i file divisi due agenti toccano raramente lo stesso file e git unisce da solo. Il lucchetto resta solo per unire nel ramo principale, dopo `npm run check`. Lo scrivo come decisione a parte quando il passo 1 è fatto.
- Passi 2 e 3 (Three.js e font nel pacchetto): si possono fare subito dopo, un commit ciascuno.

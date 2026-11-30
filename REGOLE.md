# Le regole di produttività di Napoli Drive

Le scrive e le tiene aggiornate **Marettiell**. Valgono per **tutti** i 12 agenti (Giuann e Marettiell compresi) e per la sessione principale che fa i commit. Lo scopo è uno: lavorare al massimo con il minimo spreco (tempo, lavoro rifatto, prove inutili, risorse del telefono).
Ogni regola dice **cosa fare**, **chi** la rispetta e **come si controlla**. Tra parentesi il motivo, o l'episodio da cui nasce. Una regola che nessuno rispetta o che non serve più si cancella: niente regole morte.

---

## A. Organizzazione del lavoro

**A1. Un lavoro = una richiesta chiara e finita.** Chi lavora (tutti) fa solo quello che gli è stato chiesto, fino in fondo. Le idee in più vanno nel rapporto finale come proposta, non nel codice.
Controllo: Giuann confronta la richiesta con `git diff` e con la voce del registro.

**A2. Prima leggi, poi lavori.** Prima di ogni lavoro: `VISIONE.md`, questo file, le ultime 5 voci di `rapporti/registro-lavori.md`, `git log --oneline -10` e `git status --short` (per vedere il lavoro non ancora salvato degli altri).
Controllo: la voce del registro ha la riga "Partito da `<commit>`" (vedi D5).
*(30/11: sei voci senza "partito da": Nunzia 3, 4, 5 e Ciro 2, 3, 4.)*

**A3. Prima il lavoro che sblocca gli altri.** Gennaro mette in cima alla fila i lavori che servono a tutti. Oggi sono, in quest'ordine: `tools/lucchetto.sh` (regola B5), i commit per lavoro (regola G1) e le prove stabili (regola C9). Nessuna funzione nuova grande prima di questi tre.
Controllo: Marettiell guarda nel registro l'ordine dei lavori fatti.
*(Il kit di prova e il salvataggio A/B, le due priorità scritte qui il 29/11, sono fatti: tolti.)*

**A4. Niente doppio lavoro.** Se due lavori toccano la stessa funzione, li fa **una persona sola** e l'altra rivede.
Controllo: nel registro, un'unica voce con autore e revisore.
*(29/11: Pasquale cambia `charRender`, Nunzia lo riscrive un'ora dopo: un'ora persa.)*

**A5. Lavoro a prova di interruzione.** Un agente può essere fermato a metà (limite di utilizzo, errore, sessione chiusa). Tutti:
- dividono il lavoro in **passi da al massimo 30 minuti**; ogni passo si chiude per intero (applicato, provato, registro, lucchetto lasciato) prima di iniziare il successivo;
- tengono `scratchpad/NOME/piano.md` con i passi fatti e da fare, aggiornato a ogni passo;
- alla ripresa, prima di tutto: stato del lucchetto, `git status --short`, il proprio `piano.md`; si riparte da lì, non da capo.
Controllo: Giuann, se trova nel file modifiche senza voce nel registro né lucchetto, lo scrive nel rapporto con il nome dell'agente.
*(29/11: la squadra è stata fermata dal limite di utilizzo. Dopo il commit delle 15:32 il successivo arriva alle 19:52: il lavoro di Nunzia, Pasquale, Peppe e Salvatore è rimasto più di 4 ore nel file senza commit, ed è finito tutto insieme in `698810b`.)*

---

## B. Modifiche al codice

**B1. Il lucchetto si prende solo a lavoro pronto.** La modifica si scrive e si prova prima in una copia nello scratchpad. Poi si prende il lucchetto, si rileggono le righe, si applica **in un solo comando** (patch o script), si controlla (regola C3) e si rilascia. Obiettivo: **lucchetto tenuto meno di 10 minuti**, mai durante prove lunghe o attese.
Controllo: ore di presa e di rilascio nel registro (regola B5); Giuann segnala chi supera i 10 minuti.
*(Rispettata da tutti il 29–30/11: il lucchetto più lungo è stato di 8 minuti.)*

**B2. Modifiche piccole e mirate.** Niente riformattazioni, niente cambi di nome a funzioni usate altrove, niente spostamenti di blocchi interi. Una modifica che cambia più di ~150 righe va divisa in passi, ognuno provato.
Controllo: `git diff --stat` nella voce del registro.

**B3. Riferimenti al codice sempre con il nome della funzione.** Si scrive `src/napoli-drive.html:1849 (playerDrive)`, mai solo il numero di riga.
Controllo: Giuann e Marettiell nei rapporti.
*(Fatto bene da Giuann il 30/11: tutti i riferimenti controllati erano giusti.)*

**B4. `index.html` si tocca solo con `npm run build`, e si rigenera sempre.** Chi modifica `src/napoli-drive.html` lancia il build prima di rilasciare il lucchetto.
Controllo: Giuann rifà il build in una copia leggera (regola F3) e confronta i due file al byte.

**B5. Il lucchetto si usa solo con `tools/lucchetto.sh`.** Tutti, con il proprio nome corto al posto di NOME. Guida in testa allo script e in `rapporti/AVVISO-lucchetto.md`.
- **modo consigliato:** `tools/lucchetto.sh esegui NOME 'comandi'`: prende, esegue e lascia **sempre**, anche se un comando fallisce o viene interrotto; se il lucchetto è di un altro non esegue niente;
- **a mano**, solo se servono più comandi separati: `tools/lucchetto.sh prendi NOME && …` e alla fine `tools/lucchetto.sh lascia NOME`, che toglie solo il proprio lucchetto; ciò che modifica file sta sempre dopo `&&`;
- **patch:** `tools/lucchetto.sh diff` crea la patch dalla propria copia; `tools/lucchetto.sh applica NOME` la rifiuta se le righe sono cambiate e, se tocca il gioco, fa sintassi e build e la toglie se falliscono;
- nella voce del registro si scrive `Lucchetto: PRESA-NOME–RIL-NOME`: al rilascio lo script mette le ore vere; ogni presa, rilascio e liberazione va da sola in `rapporti/registro-lucchetto.log`;
- il lucchetto di un altro si toglie solo con `tools/lucchetto.sh libera NOME 'motivo'`: rifiuta prima dei 30 minuti e se il comando del proprietario è ancora in corso; la frase che stampa va copiata nella propria voce.
Controllo: Giuann confronta l'ora di rilascio (voce e `rapporti/registro-lucchetto.log`) con l'ora del commit che contiene la voce: il rilascio non può essere dopo il commit. Ogni lucchetto toccato senza permesso va dichiarato dall'autore; se lo scopre un altro, il voto scende.
*(29/11: tre lucchetti rotti: alle 15:37 un `rm` dopo un `;`; alle 19:55 un build e una cancellazione con il lucchetto di Carmela; alle 20:16 il lucchetto di Ciro tolto e ricreato, e l'autore non l'ha scritto. Tre ore di rilascio scritte prima del rilascio vero: Peppe "20:06" in un commit delle 20:04:55, Totonno "15:29" in uno delle 15:27:50, Salvatore "20:20" in uno delle 20:17:13.)*

---

## C. Prove

**C1. Un solo kit di prova: `tests/kit.cjs`.** Ogni prova nuova è un file corto in `tests/` che usa il kit. Le foto vanno nella cartella data con `ND_SHOTS` (la propria cartella dello scratchpad), mai in `/tmp`.
Controllo: ogni voce del registro dice quale script di `tests/` è stato lanciato.
*(30/11: le prove di Carmela e Assuntina hanno lasciato 41 foto in `/tmp`, cancellate da Giuann.)*

**C2. Un browser, tante prove.** Si apre il browser **una volta** per lavoro e dentro si fanno tutte le prove proprie (punti della mappa, foto, simulazione). Le prove di `tests/` già scritte si lanciano così come sono.
Controllo: negli script nuovi c'è un solo `kit.open`.

**C3. La prova minima prima di rilasciare il lucchetto (meno di 2 minuti).** Sintassi degli script; `npm run build`; `npm test` (fumo su src e index) oppure, quando esiste, `npm run check`; `#errT` e `#mErr` vuoti e nessun `pageerror`.
Controllo: la voce del registro riporta l'esito in una riga (per esempio "sintassi ok, build ok 450 KB, fumo 12/12 src e index").

**C4. Con `ND.sim` il gioco non si vede: attenzione a cosa si misura.** Per provare polizia, nascite e tutto ciò che dipende dallo schermo: `window.__offscreen=1` (il kit lo fa in `k.sim`) oppure `ND.render`/`k.render`.
Controllo: chi prova queste parti scrive nel registro quale delle due ha usato.

**C5. Nel browser di prova gli fps non contano: si misurano draw call e triangoli** con `ND.stats()`/`ND.drawFrame()` negli **stessi punti** (C7), prima e dopo. Gli fps veri si scrivono solo se misurati su un telefono vero, dicendo quale.
Controllo: ogni lavoro di Pasquale, Totonno o Nunzia riporta la tabella prima/dopo.

**C6. Gli strumenti di prova stanno nel gioco, non in copie del gioco.** Se serve qualcosa che `window.ND` non espone, lo si aggiunge una volta a `window.ND` (zona AVVIO, con lucchetto).
Controllo: nello scratchpad non compaiono copie intere del sorgente fatte solo per aggiungere una riga.

**C7. Punti di prova fissi.** Misure e foto si fanno nei 10 punti di `kit.POINTS`. Formati di schermo fissi: 844×390, 740×360, 1024×768 (tablet) e, finché il capo non decide solo l'orizzontale, 390×844.
Controllo: i nomi dei punti e dei formati nel registro coincidono con quelli del kit.
*(Il formato tablet 1024×768 era nella priorità 5 di Giuann del 29/11 e non l'ha mai provato nessuno: il 30/11 la notifica `#news` copre l'obiettivo anche lì.)*

**C8. Ogni bug corretto lascia una prova.** Chi corregge un bug aggiunge in `tests/` un controllo che lo fa scattare: così non torna.
Controllo: Giuann, per ogni bug chiuso, cerca il suo controllo in `tests/`.
*(30/11: l'asfalto blu di Totonno è corretto ma non ha la sua prova.)*

**C9. Prove stabili.** Una prova nuova o cambiata entra in `tests/` solo dopo **5 passaggi verdi di fila**, scritti nel registro ("5/5"). Se una prova fallisce a caso:
- l'autore scrive in prima riga `// INSTABILE dal GG/MM: motivo` e la sistema nel giro successivo, con il seme fisso del kit quando ci sarà;
- una soglia non si abbassa mai solo per far passare la prova: prima si scrivono minimo e mediana misurati in 10 giri, e si spiega perché per il giocatore il nuovo valore basta. Se il gioco è sotto l'obiettivo, si corregge il gioco.
Controllo: Giuann rilancia 3 volte ogni prova nuova o cambiata nel giro.
*(30/11: `ciro-popolazione` fallisce 7 volte su 14 (Giuann) e 4 su 10 (Marettiell), con una volta 0 passanti entro 50 m ai Quartieri; `scommesse` 2 su 8; `ciro-scene` su index 1 su 5. Erano instabili dal primo giorno.)*

---

## D. Rapporti e registro

**D1. Il registro si scrive subito, nel formato giusto e con la verità.** A fine lavoro, con il lucchetto. Ci vanno anche ciò che non è riuscito, le prove non fatte e gli incidenti con il lucchetto. Ognuno scrive solo nella propria voce, firmata.
Controllo: Giuann confronta ogni voce con `git diff` e rifà almeno una prova.
*(29/11: due paragrafi di Pasquale sono finiti, senza firma, in fondo alla voce di Ciro.)*

**D2. Prima il riassunto, e rapporti che si leggono dal telefono.** Ogni rapporto comincia con **"In breve"**: al massimo 3 righe, la cosa più importante prima. Il corpo dei rapporti di Giuann e Marettiell (tutto tranne gli allegati) sta sotto i **15.000 byte** (`wc -c`): i dettagli vanno in un "Allegato" in fondo. Tabelle al massimo di 3 colonne.
Controllo: Marettiell guarda l'inizio e il peso di ogni rapporto.
*(30/11: il rapporto di Giuann è di 32 KB e 426 righe, con tabelle a 4 colonne.)*

**D3. Ogni affermazione ha la sua prova.** Numeri con il punto dove sono stati misurati; bug con `file:riga (funzione)` e come riprodurli; ciò che non si è potuto provare si scrive come "non verificato". Una testimonianza vale una volta: un documento che la ricopia non è una seconda prova.
Controllo: Marettiell rifà a campione le misure dei rapporti.

**D4. Non si rifà quello che è già scritto.** Se una misura o una foto di un rapporto precedente è ancora valida (il codice di quella parte non è cambiato, si vede con `git log`), si cita invece di rifarla.
Controllo: il rapporto dice "ripreso dal rapporto del …" accanto al dato.

**D5. Formato fisso della voce del registro.** Oltre alle righe del modello in cima al registro, ogni voce ha: "Partito da `<commit>`", "Lucchetto: presa–rilascio" (regola B5), "Prove: script lanciati e N/N", e, se la richiesta viene dal capo, **le sue parole esatte tra virgolette** per testi, nomi e battute.
Controllo: Giuann segnala le voci incomplete.
*(30/11: Giuann ha dovuto chiedere se "Minchia" detta da Michele l'avesse chiesta il capo. L'aveva chiesta, ma il registro non lo diceva.)*

---

## E. Comunicazione con il capo

**E1. Italiano semplice, frasi corte, adatte al telefono.** Niente tabelle larghe nella risposta finale, niente gergo senza spiegazione, niente codice se non serve.
Controllo: Marettiell rilegge la risposta finale di ogni lavoro.

**E2. Le decisioni al capo, in fondo, a domande chiare.** Quando serve una scelta del capo, la si scrive come domanda a cui si risponde con sì/no o con una lettera: "A) … B) …".
Controllo: nessuna decisione del capo resta nascosta in mezzo al testo.
*(Fatto bene nelle decisioni 0001 e 0002.)*

**E3. Quello che deve fare il capo è una ricetta da telefono.** Dove toccare, quanto dura, cosa guardare, cosa scrivere di ritorno (per esempio: "Impostazioni → Contatore fps → Acceso; 2 minuti a piedi ai Quartieri; mandami fps medio e peggiore").
Controllo: Marettiell controlla che ogni richiesta al capo si possa fare in meno di 10 minuti senza computer.

---

## F. Uso delle risorse

**F1. Scratchpad ordinato.** Ogni agente lavora solo in `scratchpad/NOME/`, mai nella radice. A fine lavoro cancella tutto tranne ciò che il registro cita; al massimo 20 MB per agente. Gli script che servono di nuovo vanno in `tests/` o `tools/`.
Controllo: Giuann scrive nel rapporto `du -sh scratchpad/*` e chi supera il limite.
*(30/11: lo scratchpad pesa 197 MB, con 84 voci nella radice; `carmela/` ha 362 file e 103 MB; ci sono ancora `x1.js`, `p1.js`…`p9.js`, `func*.js` del 29/11 e una copia di Three.js da 28 MB che non serve più, perché ora Three.js è in `node_modules`.)*

**F2. Foto solo dove servono.** Una foto per ogni cosa da mostrare o confrontare, nei punti e formati fissi (C7). Si guardano davvero, e nel rapporto si dice cosa mostrano.
Controllo: ogni foto citata nel rapporto ha una frase che dice cosa si vede.

**F3. Copia leggera per il build di prova.** Chi deve solo verificare rifà il build in una copia con solo `src/`, `build.mjs`, `package.json` e un collegamento a `node_modules`.
Controllo: nessuna cartella `node_modules` copiata nello scratchpad.

**F4. Il telefono è il cliente.** Nessuna modifica può aggiungere draw call o triangoli nei punti fissi senza scriverlo nel registro con i numeri prima/dopo e il motivo.
Controllo: tabella della regola C5.

---

## G. Commit

**G1. Un commit per lavoro, solo a lucchetto libero.** Chi fa i commit (la sessione principale o Gennaro):
- fa un commit **subito dopo ogni rilascio del lucchetto e prima del successivo**, con dentro solo i file della voce del registro appena scritta;
- usa come titolo `Nome: cosa`, uguale al titolo della voce;
- non fa mai un commit mentre esiste `.claude/lock-napoli-drive`;
- se in un commit finisce per forza il lavoro di più agenti, il titolo li nomina tutti. "Lavoro in corso" senza nomi è vietato.
Controllo: Giuann apre 3 commit a caso con `git show --stat` e li confronta con le voci del registro.
*(Dal 29/11 alle 13:21 al 30/11 alle 06:00 ci sono 28 commit. 8 si chiamano "Lavoro in corso" e almeno 11 contengono il lavoro di un altro agente. Per esempio: la correzione di Peppe in `playerDrive` sta nel commit "Ciro"; il contatore fps di Pasquale in "Nunzia"; la piazza di Salvatore in "Carmela: radar"; l'audio di Ciro in "Salvatore". Due commit sono stati fatti mentre un agente teneva il lucchetto: `9a70034` e `569a899`. Così un `git revert` toglierebbe il lavoro sbagliato.)*

---

## Modifiche a questo file
- **29/11/2026**: prima versione (Marettiell). Nata dalla storia del progetto, dal primo rapporto di Giuann (`rapporti/consigli-2026-11-29.md`), da `VISIONE.md`, dalle istruzioni degli agenti e dall'ambiente di prova.
- **30/11/2026**: seconda versione (Marettiell), nata dal giro del 29–30/11 e da `rapporti/giuann-2026-11-30.md`:
  - **nuove regole:** A5 (lavoro a prova di interruzione), B5 (come si usa il lucchetto e come si scrive l'ora vera), C9 (prove stabili), D5 (formato fisso della voce, con le parole del capo), E3 (ricette da telefono per il capo), G1 (un commit per lavoro);
  - **riscritte:** A2 (anche `git status`), A3 (le nuove priorità: le vecchie sono fatte), B1 (applicare in un solo comando), C1 (il kit esiste; foto con `ND_SHOTS`, non in `/tmp`), C3 (`npm test` o `npm run check`), C7 (formati di schermo fissi, compreso il tablet), D1 (firmare e scrivere solo nella propria voce), D2 (limite di 15.000 byte e tabelle strette), D3 (una testimonianza vale una volta), F1 (cartella per agente e limite di 20 MB);
  - **tolte:** l'intestazione C1 su come costruire il kit (fatto) e gli episodi del 29/11 non più utili;
  - **da 8 a 12 agenti**, con la sessione principale per i commit.
- **30/11/2026**: B5 aggiornata da Rafele per `tools/lucchetto.sh` (decisione 0003, 3A), su richiesta della sessione principale: comandi dello script al posto di `mkdir`/`sed`/`rm` a mano; controllo anche su `rapporti/registro-lucchetto.log`. Episodi e controllo invariati. Da rivedere da Marettiell.

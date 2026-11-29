# Le regole di produttività di Napoli Drive

Le scrive e le tiene aggiornate **Marettiell**. Valgono per **tutti** gli agenti, Giuann e Marettiell compresi. Lo scopo è uno: lavorare al massimo con il minimo spreco (tempo, lavoro rifatto, prove inutili, risorse del telefono).
Ogni regola dice **cosa fare**, **chi** la rispetta e **come si controlla**. Tra parentesi il motivo, o l'episodio da cui nasce. Una regola che nessuno rispetta o che non serve più si cancella: niente regole morte.

---

## A. Organizzazione del lavoro

**A1. Un lavoro = una richiesta chiara e finita.** Chi lavora (tutti) fa solo quello che gli è stato chiesto, fino in fondo. Le idee in più vanno nel rapporto finale come proposta, non nel codice.
Controllo: Giuann confronta la richiesta con `git diff` e con la voce del registro.
*(Le aggiunte non chieste sono quelle che nessuno prova.)*

**A2. Prima leggi, poi lavori.** Prima di ogni lavoro: `VISIONE.md`, questo file, le ultime 5 voci di `rapporti/registro-lavori.md` e `git log --oneline -10`. Così sai cosa è cambiato e chi tocca cosa.
Controllo: nel registro, alla voce "Richiesta", si cita il commit da cui si è partiti (per esempio "partito da `e5e3302`").
*(Il file del gioco è uno solo e 8 agenti ci lavorano sopra: chi non sa cosa è cambiato rifà o rompe il lavoro di un altro.)*

**A3. Prima il lavoro che sblocca gli altri.** Gennaro mette in cima alla fila i lavori che servono a tutti: oggi sono il **kit di prova condiviso** (regola C1) e il **salvataggio sicuro**, prima di nuove funzioni grandi.
Controllo: Marettiell guarda nel registro l'ordine dei lavori fatti.
*(Giuann, priorità 4 del 29/11: senza test ognuno rompe cose che non vede.)*

**A4. Niente doppio lavoro.** Se due proposte toccano la stessa funzione (per esempio `buildProps` per Pasquale e Nunzia), le fa **una persona sola**, e l'altra rivede.
Controllo: nel registro, un'unica voce con autore e revisore.

---

## B. Modifiche al codice

**B1. Il lucchetto si prende solo a lavoro pronto.** La modifica si scrive e si prova prima in una copia nello scratchpad; poi si prende il lucchetto, si rileggono le righe, si applica, si controlla (sintassi + `npm run build` + avvio veloce, regola C3) e si rilascia. Obiettivo: **lucchetto tenuto meno di 10 minuti**.
Controllo: chi lavora scrive nel registro l'ora di presa e di rilascio (`date +%H:%M`); Giuann segnala chi supera i 10 minuti.
*(Con 8 agenti su un file solo, ogni minuto di lucchetto è un minuto in cui gli altri non possono modificare niente.)*

**B2. Modifiche piccole e mirate.** Niente riformattazioni, niente cambi di nome a funzioni usate altrove, niente spostamenti di blocchi interi. Una modifica che cambia più di ~150 righe va divisa in passi, ognuno provato.
Controllo: `git diff --stat` nella voce del registro.
*(Un diff enorme non si può rivedere e un bug dentro non si trova.)*

**B3. Riferimenti al codice sempre con il nome della funzione.** Si scrive `src/napoli-drive.html:1187 (inst)`, mai solo il numero di riga.
Controllo: Giuann e Marettiell nei rapporti.
*(Le righe si spostano a ogni modifica: il rapporto del 29/11 cita `:1187`, `:450`, `:2266`, che dopo il primo lavoro non saranno più giusti.)*

**B4. `index.html` si tocca solo con `npm run build`, e si rigenera sempre.** Chi modifica `src/napoli-drive.html` lancia il build prima di rilasciare il lucchetto.
Controllo: dopo il build, il controllo C3 gira anche su `index.html`; Giuann verifica che i due file siano allineati rifacendo il build in una copia (regola F3).

---

## C. Prove

**C1. Un solo kit di prova, condiviso e nel progetto.** Peppe crea `tests/kit.cjs` (estensione `.cjs`, perché `package.json` ha `"type":"module"`) con una funzione che fa le cose che oggi ogni script ripete: apre Chromium, serve Three.js in locale con `page.route`, blocca font e CDN, imposta `nd_set` (qualità, audio spento), aspetta `window.ND`, toglie la schermata iniziale, avvia `ND.startGame(null,'story')` e raccoglie gli errori (`pageerror`, `#errT`, `#mErr`). Ogni prova nuova è un file corto che usa il kit. Il kit va in `tests/`, non nello scratchpad.
Controllo: dopo la creazione del kit, ogni voce del registro dice quale script di `tests/` è stato lanciato.
*(Episodio del 29/11: Giuann ha scritto 6 script di prova, `giu1.js`…`giu6.js`, e le prime 6–8 righe di ognuno sono la stessa intestazione copiata; la sessione principale prima di lui ne aveva scritti altri 8 che aprono il browser allo stesso modo. Lo scratchpad si cancella e non è condiviso: quel lavoro è perso per il prossimo agente.)*

**C2. Un browser, tante prove.** Si apre il browser **una volta** per lavoro e dentro si fanno tutte le prove (punti della mappa, foto, simulazione), invece di un avvio per ogni prova. Ogni avvio del gioco costa 6 secondi o più nel browser di prova.
Controllo: negli script di `tests/` c'è un solo `chromium.launch`.
*(Il 29/11 i 6 script di Giuann sono stati lanciati separatamente: 6 avvii di browser e di gioco.)*

**C3. La prova minima prima di rilasciare il lucchetto (meno di 2 minuti).** Sintassi degli script; `npm run build`; avvio con il kit; 60 secondi di gioco con `ND.sim(1/60)`; `#errT` e `#mErr` vuoti e nessun `pageerror`.
Controllo: la voce del registro riporta l'esito in una riga (per esempio "sintassi ok, build ok 392 KB, 60 s sim, 0 errori").

**C4. Con `ND.sim` il gioco non si vede: attenzione a cosa si misura.** Con la sola simulazione la telecamera non si muove e `onScreen` sbaglia: la polizia non nasce. Per provare polizia, nascite e tutto ciò che dipende dallo schermo, impostare `window.__offscreen=1` o chiamare anche `ND.render`.
Controllo: chi prova queste parti scrive nel registro quale delle due ha usato.
*(Giuann, 29/11: 20 secondi con 2 stelle e 0 volanti; si rischiava di "correggere" un bug che non c'è.)*

**C5. Nel browser di prova gli fps non contano: si misurano draw call e triangoli.** La scheda grafica è finta (SwiftShader, circa 1–15 fps). Per le prestazioni si confrontano **draw call e triangoli** (`renderer.info`) negli **stessi punti** della mappa, prima e dopo la modifica. Gli fps veri si scrivono solo se misurati su un telefono vero, dicendo quale.
Controllo: ogni lavoro di Pasquale, Totonno o Nunzia riporta la tabella prima/dopo.
*(Il dato più utile del 29/11, 3,1 milioni di triangoli ovunque, viene da `renderer.info`, non dagli fps.)*

**C6. Gli strumenti di prova stanno nel gioco, non in copie del gioco.** Se per misurare serve qualcosa che `window.ND` non espone (per esempio la scena o il renderer), lo si chiede a Pasquale, che lo aggiunge **una volta** a `window.ND`.
Controllo: nello scratchpad non compaiono copie intere del sorgente fatte solo per aggiungere una riga.
*(Giuann ha copiato tutto il sorgente da 450 KB in `giu.html` solo per aggiungere `window.__S=scene;window.__R=ren`.)*

**C7. Punti di prova fissi.** Le misure e le foto si fanno sempre negli stessi punti, salvati nel kit: Quartieri Spagnoli, Via Toledo, Plebiscito, Castel dell'Ovo, Vomero, Chiaia di notte, Garibaldi, stadio, ingresso di Aversa, Frignano. Così prima e dopo si confrontano davvero.
Controllo: i nomi dei punti nel registro coincidono con quelli del kit.

**C8. Ogni bug corretto lascia una prova.** Chi corregge un bug (di solito Peppe) aggiunge in `tests/` un controllo che lo fa scattare: così non torna.
Controllo: Giuann, per ogni bug chiuso, cerca il suo controllo in `tests/`.

---

## D. Rapporti e registro

**D1. Il registro si scrive subito, nel formato giusto e con la verità.** A fine lavoro, con il lucchetto, nel formato di `rapporti/registro-lavori.md`. Ci vanno anche ciò che non è riuscito e le prove non fatte.
Controllo: Giuann confronta ogni voce con `git diff` e rifà almeno una prova.

**D2. Prima il riassunto.** Ogni rapporto (Giuann, Marettiell, agenti) comincia con **"In breve"**: al massimo 3 righe, la cosa più importante prima. Poi i dettagli.
Controllo: Marettiell guarda le prime righe di ogni rapporto.
*(Il rapporto di consiglio del 29/11 è lungo 21 KB e il riassunto in una frase sta solo in fondo: dal telefono il capo deve scorrere tutto per trovarlo.)*

**D3. Ogni affermazione ha la sua prova.** Numeri con il punto dove sono stati misurati; bug con `file:riga (funzione)` e come riprodurli; ciò che non si è potuto provare si scrive come "non verificato".
Controllo: Marettiell rifà a campione le misure dei rapporti.

**D4. Non si rifà quello che è già scritto.** Se una misura o una foto di un rapporto precedente è ancora valida (il codice di quella parte non è cambiato da allora, si vede con `git log`), si cita invece di rifarla.
Controllo: il rapporto dice "ripreso dal rapporto del …" accanto al dato.

---

## E. Comunicazione con il capo

**E1. Italiano semplice, frasi corte, adatte al telefono.** Niente tabelle larghe nella risposta finale, niente gergo senza spiegazione, niente codice se non serve.
Controllo: Marettiell rilegge la risposta finale di ogni lavoro.

**E2. Le decisioni al capo, in fondo, a domande chiare.** Quando serve una scelta del capo (marchi, persone reali, priorità), la si scrive come domanda a cui si risponde con sì/no o con una lettera: "A) … B) …".
Controllo: nessuna decisione del capo resta nascosta in mezzo al testo.

---

## F. Uso delle risorse

**F1. Pochi file temporanei, nominati bene, nello scratchpad.** Nomi che dicono chi e cosa (`giuann-foto-toledo.png`, non `x1.js`). Gli script che servono di nuovo vanno in `tests/` (regola C1), il resto si cancella a fine lavoro.
Controllo: a fine lavoro lo scratchpad non contiene file dell'agente senza motivo.
*(Il 29/11 lo scratchpad conteneva oltre 60 file, 47 MB, con nomi come `x1.js`, `p7.js`, `func5.js`: impossibile capire cosa riusare.)*

**F2. Foto solo dove servono.** Una foto per ogni cosa che si vuole mostrare o confrontare, nei punti fissi della regola C7. Si guardano davvero, e nel rapporto si dice cosa mostrano.
Controllo: ogni foto citata nel rapporto ha una frase che dice cosa si vede.

**F3. Copia leggera per il build di prova.** Chi deve solo verificare (Giuann, Marettiell) rifà il build in una copia che contiene solo `src/`, `build.mjs`, `package.json` e un collegamento a `node_modules`, mai una copia completa del progetto.
Controllo: nessuna cartella `node_modules` copiata nello scratchpad.
*(Fatto bene da Giuann il 29/11: la sua copia `bcopy` era di 856 KB con il collegamento a `node_modules`. Va ripetuto così.)*

**F4. Il telefono è il cliente.** Nessuna modifica può aggiungere draw call o triangoli nei punti fissi senza scriverlo nel registro con i numeri prima/dopo e il motivo.
Controllo: tabella della regola C5.

---

## Modifiche a questo file
- **29/11/2026** — Prima versione (Marettiell). Nata da: storia del progetto (10 commit, tutti della sessione principale; registro dei lavori ancora vuoto), primo rapporto di consiglio di Giuann (`rapporti/consigli-2026-11-29.md`: circa 13 minuti, 58 operazioni, 6 script di prova e una copia del gioco fuori dal progetto), `VISIONE.md`, istruzioni degli agenti e ambiente di prova (Chromium senza scheda grafica, Three.js servito in locale, `ND.sim`, file unico, lucchetto).

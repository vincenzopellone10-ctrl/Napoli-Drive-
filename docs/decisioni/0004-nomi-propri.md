# 0004 — Tabella unica dei nomi propri (marchi, persone, squadre)
- Data: 2026-11-30
- Stato: **principio accettato** dal capo (0003, punto 11: "tutti i nomi propri in un'unica tabella del codice; i nomi restano quelli di oggi fino alla versione per gli store"). **Proposta** solo il modo di collegarla (piano qui sotto).
- Autore: Rafele (rafele-architetto), dalla proposta di Assuntina (0002, punto 8)
- Partito da: `707bfbe` più le modifiche non salvate della squadra
- Coordinata con: Ciro (chat WhatsApp e missioni), Carmela (app WhatsApp e Instagram), Nunzia (Instagram), Assuntina (elenco in `docs/store/stato-attuale.md`, sezione G)

## In breve
1. Nel codice c'è ora **una tabella `NOMI`** con 42 nomi propri (persone, marchi, veicoli, calcio) e una funzione `conNomi`. **I nomi sono quelli di oggi**: il gioco non cambia.
2. Oggi questi nomi sono ancora scritti a mano **172 volte** nel codice (commenti esclusi): `node tools/nomi.mjs` le conta, per nome e per zona. Il piano li collega alla tabella **in 7 passi piccoli**, zona per zona, ognuno fatto dal responsabile della zona. Alla fine il numero deve essere **0**, e da lì `npm run check` impedisce di riscriverne.
3. **Subito, per tutti:** ogni testo **nuovo** con un nome proprio usa la tabella (`NOMI.michele` oppure `conNomi('… {michele} …')`). Vale soprattutto per le chat di Ciro e le app di Carmela e Nunzia, che si scrivono in questi giorni.

## Contesto
Per la versione degli store marchi e persone reali vanno cambiati o autorizzati (Apple 5.2.1, `docs/store/requisiti.md`). Se quel giorno i nomi sono sparsi in 172 punti di 27 zone, il cambio è lungo e rischioso: se ne dimentica uno e l'app viene respinta. Con una tabella il cambio è una modifica di poche righe, provata.

Tre cose rendono il lavoro meno banale di un "cerca e sostituisci":
- **Salvataggi.** La merce (varietà e oggetti: `Skunk Vesuvio`, `Dado Star`, `Rolex di plastica`…) è salvata **per nome** in `G.inv` e `G.dep`. Se si cambia il nome usato come chiave, i salvataggi vecchi perdono la merce. Regola: **la chiave resta il nome di oggi per sempre; si cambia solo il nome mostrato**. Così nessuna migrazione dei salvataggi.
- **Frasi registrate.** `vrecId` calcola il nome del file audio dal testo della frase; `tests/battute.cjs` legge le frasi dal sorgente con espressioni regolari. Una frase scritta come `'So’ {raffaeleSarno}…'` va espansa con `conNomi` **prima** di calcolare l'id: allora l'id resta identico a oggi. `battute.cjs` deve fare la stessa espansione (Ciro, passo N6).
- **HTML.** I nomi nell'HTML (menu, insegna SISAL, crediti) non vedono le variabili JavaScript: si scrive `<span data-nome="sisal">SISAL</span>` e all'avvio una riga riempie questi elementi dalla tabella.

## Opzioni valutate
- **A. Concatenazione** (`'Missione: cattura '+NOMI.micheleOrabona`). Chiara per i dati (nomi dei veicoli, insegne, etichette). Scomoda nelle battute in dialetto, che diventano pezzi di stringa.
- **B. Segnaposto** (`'So’ {raffaeleSarno}. Mo’…'`) risolti da `conNomi` nei punti dove il testo arriva al giocatore: `bubble`, `say2`/`speak`, `notify`, `news`, `dlg`, `panel` e le chat del telefono. Le battute restano leggibili per chi le scrive; anche i messaggi già salvati (chat) cambiano nome da soli quando cambia la tabella.
- **C. Lasciare tutto com'è e cambiare alla fine con cerca e sostituisci.** Costo zero oggi, rischio alto il giorno dell'invio (nomi dentro parole, nomi nei salvataggi, frasi registrate che non corrispondono più). Scartata dal capo.

**Raccomandazione: A per i dati, B per le frasi.** `conNomi` lascia intatti i testi senza `{` e le chiavi sconosciute, quindi si può aggiungere nei punti di uscita senza rischi.

## La tabella (già nel codice, `src/napoli-drive.html`, preludio, prima di "impostazioni e qualità")
- Persone: `michele`, `micheleOrabona`, `micheleOralota` (il nome in rubrica delle chat di Ciro), `rosaria`, `antonioGreen`, `raffaeleSarno`, `cristian` ("Cristian il Cuozzo"), `datony`, `vincenzoPellone` (crediti).
- Marchi: `sisal`, `grattaVinci`, `telegram`, `whatsapp`, `instagram` (anche su proposta di Assuntina), `scalapay`, `redbull`, `demon`, `jackCola`, `cocaCola`, `dadoStar`, `rolex`, `ferrari`, `dragonBall`, `anm`, `circumvesuviana`, `ratiopharm`, `lorazepam`.
- Veicoli: `fiat500`, `fiatPanda`, `alfaGiulia`, `apePiaggio`, `autobusAnm`, `volantePolizia`.
- Calcio: `serieA`, `champions`, `maradona`, `diegoMaradona`, `stadioMaradona`, `cristianoRonaldo`, `cr7`, `bellingham`, `realMadrid`. Le squadre restano nelle tabelle `SA` e `CLT` (zona CALCIO), che sono già tabelle: al passo N5 diventano `NOMI.squadre`.
- Non ci sono ancora: la **merce** (passo N3, con Ciro, perché tocca i salvataggi) e i luoghi privati con nome vero (per esempio il Maj Nott, se è un locale vero: da verificare con il capo e Assuntina). I nomi geografici (Napoli, Aversa, vie, piazze) non servono: si possono usare.
- `window.ND.NOMI` e `window.ND.conNomi` sono esposti per le prove.

## Piano di collegamento (ogni passo: meno di 150 righe, un lavoro, una voce del registro, `npm run check -- --veloce` verde, `node tools/nomi.mjs` prima e dopo nel registro)
| Passo | Cosa | Chi |
|---|---|---|
| N0 | Tabella, `conNomi`, `tools/nomi.mjs` (172 → 172). **Fatto il 30/11.** | Rafele |
| N1 | `conNomi` nei punti di uscita del testo (`bubble`, `say2`/`speak` prima di `vrecId`, `notify`, `news`, `dlg`, `panel`, chat del telefono); `data-nome` nell'HTML e riga di riempimento all'avvio. Prova: un testo con `{michele}` arriva come "Michele" in ognuno; frasi senza `{` identiche. | Carmela (interfaccia) e Ciro (voci) |
| N2 | Veicoli, insegne e mappa: nomi dei veicoli (`VEICOLI`), `makeLabelTex('ANM')`, insegna SISAL, "Stadio Maradona" nella mappa grande. Prova: foto delle insegne prima/dopo. | Salvatore e Nunzia |
| N3 | Merce: `NOMI.merce = {chiave di oggi: nome mostrato}` e una funzione `nomeMerce(k)` usata dove la merce si mostra (zaino, deposito, fornitori, Telegram). Le chiavi nei salvataggi **non cambiano**. Prova: `tests/ciro-salvataggio.cjs` e un salvataggio di oggi che si carica uguale. | Ciro |
| N4 | Persone nelle battute (Michele, Rosaria, Antonio Green, Sarno, Cristian, Datony), una zona per lavoro: MICHELE, ANTONIO GREEN, MAJ NOTT, INTURCHIATO, ECONOMIA, RICHIESTE. Con i segnaposto `{…}`. Prova: `tests/battute.cjs` dà **lo stesso elenco** (stessi id) di prima. | Ciro |
| N5 | Calcio: `SA` e `CLT` dentro `NOMI.squadre` (o lette da lì), giocatori e competizioni nelle frasi e nelle app. Le bollette salvate tengono i nomi delle squadre: restano leggibili. Prova: `tests/scommesse.cjs` (quando è stabile). | Ciro e Carmela |
| N6 | `voxClean` (le sigle `ANM`, `SISAL`, `CR7` lette per esteso) e `tests/battute.cjs` prendono i nomi dalla tabella. | Ciro |
| N7 | `npm run check` lancia `node tools/nomi.mjs --max 0`: da quel giorno un nome proprio scritto fuori dalla tabella fa fallire il controllo. | Rafele |

Ordine consigliato: N1 prima di tutto (senza N1 i segnaposto non si vedono), poi N3 e N4 insieme alle chat nuove di Ciro, poi gli altri. Il passo 1 della 0001 (file diviso in fette, a fine giro) **non cambia niente** di questo piano: la tabella va nella fetta del preludio.

## Conseguenze
- **Più facile:** la versione per gli store diventa "cambia i valori della tabella, lancia le prove, fai le foto". Lo stesso meccanismo serve per una futura traduzione in inglese dei nomi.
- **Più difficile:** chi scrive battute deve usare `{chiave}` per i nomi propri. Lo ricorda l'avviso e, dal passo N7, il controllo.
- **Da verificare a ogni passo:** id delle frasi registrate uguali (`tests/battute.cjs`), salvataggi di oggi che si caricano uguali, foto delle insegne.

## Domande per il capo
1. Il piano N1–N7 va bene così, un passo per volta dentro i lavori normali dei responsabili di zona? **A)** sì **B)** no, tutto in un lavoro solo a fine giro.
2. I nomi delle persone che usiamo per scherzo (per esempio "Michele Oralota" in rubrica) li consideriamo come le persone vere, cioè da cambiare o da autorizzare per gli store? **A)** sì **B)** no.

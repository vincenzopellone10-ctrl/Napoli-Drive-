# Napoli Drive: stato attuale rispetto agli store

- Autrice: Assuntina (assuntina-store). Controllo del 30/11/2026, partito da `b39955c` più le modifiche non salvate della squadra. **Aggiornato il 30/11/2026** (secondo lavoro, da `707bfbe`) con le scelte del capo della decisione 0003: righe B2, B4, B7, C4, E1, E5, H2, I3, I6, I8.
- Come ho controllato: lettura di `src/napoli-drive.html` (ricerche mirate), prova nel browser di prova con il kit (`tests/assuntina-store.cjs`: avvio, 30 s di `ND.sim`, rete, salvataggio, memoria, pausa e ripresa, schermo verticale, avvio senza internet). Il browser di prova non ha scheda grafica: i tempi non sono quelli di un telefono.
- I requisiti con le fonti sono in `docs/store/requisiti.md`; la scelta del pacchetto è in `docs/decisioni/0002-pacchetto-nativo.md`.
- I numeri di riga cambiano a ogni modifica: conta il nome della funzione o della zona (regola B3).

## In breve
- **4 cose bloccano oggi la pubblicazione:** il motore e i font scaricati da internet (senza rete il gioco non parte, provato), nessun pacchetto nativo, nessuna informativa privacy, nessun Mac per costruire l'app iPhone. In più, al momento dell'invio, i marchi e le persone reali (da cambiare alla fine, come ha deciso il capo).
- Punti forti: nessun dato personale raccolto, nessuna pubblicità, nessun permesso del telefono richiesto, salvataggio con copia di riserva, audio che riparte dopo una telefonata.
- I rischi più grandi da affrontare subito, nel codice: salvataggio solo in `localStorage`, voci sintetiche che **su Android non esistono dentro un'app**, gioco che riparte da solo quando torni nell'app, memoria sui telefoni economici.

Gravità: **bloccante** = lo store rifiuta o l'app non funziona; **alta** = rischio concreto di rifiuto o di recensioni pessime; **media** = da sistemare prima del lancio; **bassa** = rifinitura.

## A. Pacchetto e rete
| # | Punto | Stato | Gravità | Dove e prova | Chi |
|---|---|---|---|---|---|
| A1 | Three.js scaricato da 3 CDN (cdnjs, poi jsdelivr e unpkg con `document.write`) | **Non pronto** | **Bloccante** | `<script>` subito prima dello script principale (circa riga 481). Prova: con internet bloccato compare "Il motore grafico non si è caricato. Controlla la connessione" (`fatal`). Apple 2.5.2 chiede app autosufficienti. | Rafele (build), Pasquale |
| A2 | Font da Google Fonts (Anton, Bangers, Barlow Condensed, Special Elite) | **Non pronto** | Alta | `<link>` in testa al file (righe 12–13). All'avvio la pagina contatta `fonts.googleapis.com` (provato). Senza rete i titoli escono con font di riserva; in Europa manda l'IP a Google (GDPR). Le licenze (OFL e Apache) permettono di includerli. | Rafele, Carmela |
| A3 | Nessun pacchetto nativo (niente `capacitor.config`, `android/`, `ios/`) | **Non pronto** | **Bloccante** | Vedi decisione 0002. | Assuntina, dopo il via libera del capo |
| A4 | Uscita della build: un solo `index.html` | Parziale | Media | `build.mjs` produce `index.html` (454 KB). Per l'app serve una cartella (`www/`) con `index.html`, `three.min.js`, font, voci e licenze, tutto con percorsi relativi. | Rafele (decisione 0001) |
| A5 | Nessun'altra connessione a internet | **Pronto** | — | Unici host contattati all'avvio: `cdnjs.cloudflare.com` e `fonts.googleapis.com` (provato). Le voci registrate si leggono da `audio/voci/` in locale (`vrecPlay`, zona CONSEGNE/VOCI). | — |

## B. Dati, salvataggi e privacy
| # | Punto | Stato | Gravità | Dove e prova | Chi |
|---|---|---|---|---|---|
| B1 | Salvataggio solo in `localStorage` (due copie A/B, chiavi `napoliDrive2` e `napoliDrive2b`) | Parziale | Alta | SALVATAGGIO: `saveWrite`, `saveGet`; impostazioni in `nd_set` (`store`, zona utilità). Salvataggio dopo 30 s: 842 byte (provato). La documentazione di Capacitor avverte che il sistema operativo può cancellare `localStorage`: in app serve un salvataggio nativo (Preferences o file), con `localStorage` come riserva nel browser. | Ciro e Peppe (salvataggio), con lo strato "piattaforma" di Rafele |
| B2 | Salvataggio cloud con `window.claude` (`initCloud`, `cloudPush`) | **Non pronto** | Alta | SALVATAGGIO. Fuori da claude.ai `window.claude` non esiste (provato: `undefined`, nessun errore). **Deciso (0003, punto 7): salvataggi solo sul telefono** → va tolto dalla versione per gli store, altrimenti l'informativa ("nessun dato raccolto") non è vera. | Ciro, con lo strato piattaforma di Rafele |
| B3 | Dati personali raccolti | **Pronto** | — | Nessuna analisi, nessuna pubblicità, nessun identificativo, nessun login. Tolti i CDN, si può dichiarare "Nessun dato raccolto" su entrambi gli store. | — |
| B4 | Informativa privacy (pagina pubblica e link nel gioco) | **Bozza pronta** | **Bloccante** finché non è pubblicata | Testo in `privacy/index.html` (IT e EN, nessuna risorsa esterna) e `docs/store/privacy.md`. Mancano: nome ed email del capo, la pubblicazione su GitHub Pages (indirizzo da controllare dal telefono), il collegamento nel menu e nelle Impostazioni. | Capo (dati), Carmela (link), Rafele (copia nel pacchetto) |
| B5 | Permessi del telefono | **Pronto** | — | Nessun uso di posizione, fotocamera, microfono, contatti, notifiche, vibrazione (ricerca nel codice: 0). L'app Android avrà solo il permesso Internet di base (che potremmo anche togliere). | — |
| B6 | Account e cancellazione dell'account | **Pronto** | — | Nessun account: l'obbligo non si applica. | — |
| B7 | "Azzera salvataggio" non cancella tutto | Non pronto | Bassa | Il tasto dice "Tocca ancora per cancellare tutto", ma `saveDel` (SALVATAGGIO) e il gestore di `sReset` cancellano `napoliDrive2`, `napoliDrive2b` e `napoliDrive1`, non `napoliDrive2x` (copia rovinata) né `nd_set` (impostazioni). L'informativa per ora dice che "tutto" si cancella disinstallando. | Ciro |

## C. Audio e voce
| # | Punto | Stato | Gravità | Dove e prova | Chi |
|---|---|---|---|---|---|
| C1 | Voci con `speechSynthesis` (sintesi vocale del browser) | **Non pronto su Android** | Alta | VOCI: `VOX.ok`, `speak`, `voxLoad`. Nella WebView di Android `speechSynthesis` di solito **non esiste** (fonti di terzi, da provare): il gioco non si rompe (`VOX.ok` falso) ma resta muto di voci. Su iPhone funziona, con voci diverse da telefono a telefono. Soluzione: frasi registrate (il sistema `VREC` c'è già, 303 battute in `rapporti/battute-da-registrare.md`) più un plugin nativo di sintesi vocale come riserva. | Ciro (audio), Assuntina (plugin) |
| C2 | Audio dopo telefonate e uscite dall'app | Parziale | Media | AUDIO: `AU.wake`, `AU.sleep`; `tests/ciro-audio.cjs` 8/8. Lo stato "interrupted" di iOS non è provabile qui: da provare su un iPhone vero con TestFlight. | Ciro |
| C4 | Voci online nel browser del computer | Da sistemare | Bassa | `voxScore` (VOCI) premia le voci con "Google", "Natural", "Neural": su Chrome ed Edge per computer sono voci **online**, e il testo delle battute va ai server di Google o Microsoft con l'indirizzo IP. Scritto nell'informativa; meglio preferire le voci locali (`localService`). | Ciro |
| C3 | Interruttore silenzioso dell'iPhone | Da decidere | Bassa | Le linee guida Apple per i giochi vogliono che gli effetti rispettino l'interruttore silenzioso; la musica e le voci si possono far sentire comunque, impostandolo dal codice nativo. [NV] | Assuntina |

## D. Ciclo di vita dell'app (pausa e ripresa)
| # | Punto | Stato | Gravità | Dove e prova | Chi |
|---|---|---|---|---|---|
| D1 | Salva quando l'app va in secondo piano | **Pronto** | — | `pagehide` e `visibilitychange` chiamano `save(1)` (SALVATAGGIO). Provato. | — |
| D2 | Pausa al ritorno nell'app | **Non pronto** | Media | Provato: dopo `visibilitychange` (nascosto e poi visibile) il gioco riparte subito (`G.paused=0`, menu di pausa chiuso). Se torni nell'app in macchina a 100 all'ora, ti schianti prima di capire dove sei. Va aperto il menu di pausa quando l'app va in secondo piano (`pauseGame(1)`). | Ciro o Carmela |
| D3 | Tasto "indietro" di Android | **Non pronto** | Media | Nessuna gestione: in app chiuderebbe il gioco di colpo. Deve aprire la pausa o chiudere il pannello aperto (plugin App di Capacitor; con Android 16 cambia la gestione). | Assuntina, Carmela |
| D4 | Perdita del contesto grafico (`webglcontextlost`) | **Non pronto** | Media | AVVIO: mette in pausa e scrive "Grafica interrotta: ricarica la pagina". In un'app non c'è una pagina da ricaricare: serve un recupero automatico (ricarica con il salvataggio). Succede su telefoni con poca memoria. | Totonno, Peppe |
| D5 | iOS che chiude il processo della pagina in secondo piano | Da provare | Media | Al ritorno l'app ricarica da capo; il salvataggio di D1 limita il danno. Da provare su iPhone vero. | Peppe |
| D6 | Messaggi di errore che parlano di "connessione" e "pagina" | Non pronto | Bassa | `fatal`, `webglcontextlost`: testi da browser, da adattare all'app. | Carmela |

## E. Schermo, orientamento, notch
| # | Punto | Stato | Gravità | Dove e prova | Chi |
|---|---|---|---|---|---|
| E1 | Orientamento | **Deciso: orizzontale e verticale, a scelta** (0003, punto 8) | Media | Carmela rende l'orientamento un'opzione delle Impostazioni. Per gli store: avviso "gira il telefono" nel browser (Safari e WebView Android non bloccano la rotazione), plugin nativo nell'app, margini del notch su tutti i lati, `appCategory="game"` su Android. Tutto in `docs/store/orientamento.md`. | Carmela, Assuntina (pacchetto) |
| E2 | Notch e bordi sicuri | Parziale | Media | `viewport-fit=cover` e variabili `--st/--sb/--sl/--sr` con `env(safe-area-inset-*)` nel CSS. Mai provato su un notch vero; su Android il "bordo a bordo" è obbligatorio con target 35+ e la WebView deve ricevere i margini giusti. | Carmela, Assuntina |
| E3 | Schermo intero (barra di stato e barra di navigazione nascoste) | Non pronto | Bassa | Si imposta nel pacchetto nativo (modalità immersiva su Android, barra di stato nascosta su iOS). | Assuntina |
| E4 | Zoom, menu del tocco lungo, rimbalzo | **Pronto** | — | `user-scalable=no`, `touch-action:none`, `overscroll-behavior:none`, `contextmenu` bloccato. | — |
| E5 | iPad e tablet | Proposta: solo iPhone e telefoni | Media | Niente schermate iPad all'inizio, ma Apple chiede che le app iPhone girino anche su iPad (2.4.1): il formato 1024×768 (C7) va provato, e oggi `#news` lì copre l'obiettivo (Marettiell, 30/11). | Carmela |

## F. Prestazioni e memoria
| # | Punto | Stato | Gravità | Dove e prova | Chi |
|---|---|---|---|---|---|
| F1 | Memoria | Parziale | Alta | Qualità Media, Quartieri, dopo 30 s: 104–111 MB di JavaScript (due giri), 797 geometrie, 126 texture (stima 83 MB) (`ND.stats()`, browser di prova). Sui telefoni da 3 GB e sugli iPhone vecchi la WebView viene chiusa se supera i limiti (limite esatto [NV]). Servono un budget di memoria e una prova su telefono vero. | Pasquale |
| F2 | Scelta automatica della qualità | Parziale | Media | `autoQ` (QUALITÀ) usa `navigator.deviceMemory`, che su iPhone non esiste: ogni iPhone parte in Media. Va bene, ma serve una regolazione in base agli fps misurati nei primi secondi. | Pasquale |
| F3 | Draw call e triangoli | Parziale | Media | Dopo il lavoro di Pasquale: circa 388 draw call e 0,85 milioni di triangoli su Media (ripreso dal registro del 29/11, contatore fps). Obiettivo di Giuann: sotto 400 e sotto 1 milione anche ad Aversa e Frignano. | Pasquale |
| F4 | Avvio | Parziale | Media | Pronto in 8,8 s nel browser di prova (non è un telefono). Con il motore incluso nel pacchetto si toglie l'attesa del download. Da misurare su telefono. | Pasquale |
| F5 | Batteria e calore | Non pronto | Media | Nessun limite di fotogrammi (`frame`, RENDER): su schermi a 120 Hz il gioco prova a disegnare a 120 fps e scalda. Consiglio un'opzione "risparmio batteria" a 30 fps e un massimo di 60. | Pasquale |

## G. Contenuti, marchi e persone reali
Per decisione del capo (29/11/2026) **marchi e persone reali non si cambiano adesso**: si cambiano tutti insieme quando si prepara la versione per gli store. Qui sono solo elencati (conteggi con `grep` su `src/napoli-drive.html` del 30/11/2026).

| # | Punto | Stato | Gravità | Dettaglio | Chi |
|---|---|---|---|---|---|
| G1 | Classificazione per età | Da dichiarare | — | Attesa **18+** su App Store (droghe e scommesse simulate frequenti) e **PEGI 18** su Google Play. Il gioco non sarà visibile ai minori e chi ha il "tempo di utilizzo" o il controllo parentale non lo vedrà. | Assuntina |
| G2 | Droga come attività principale | Rischio | Alta | La prima missione dice "Porta 20 pz di Mousse al cliente" (visto nella foto). Varietà con nomi reali (Amnesia 6, Skunk 12, Charas 4, Dry 11, Ice-o-lator 4, Crumble 5), coltivazione (serra) e "hashish fatto in casa", canne a Michele e allo Scucciat. Apple 1.4.3 vieta di *incoraggiare* il consumo. Il gioco può restare com'è nello spirito (satira, niente istruzioni reali), ma consiglio nomi inventati e comici e nessuna ricompensa legata al "farsi". | Ciro, Gennaro (decisione del capo) |
| G3 | Farmaci reali | Rischio | Alta | "Ratiopharm" (10, azienda farmaceutica vera, pillole che fanno addormentare) e "Lorazepam" (1, farmaco su ricetta). Rischio di diffamazione e di "abuso di farmaci". | Ciro (alla fine) |
| G4 | Gioco d'azzardo simulato con marchi veri | Rischio | Alta | "SISAL" (9, concessionario reale di giochi e scommesse) e "Gratta e Vinci" (1, marchio delle lotterie nazionali). Uno store può leggerlo come pubblicità di un operatore reale. Le scommesse sono finte: va scritto nel gioco e nella nota al revisore. | Ciro (alla fine) |
| G5 | Altri marchi | Da cambiare alla fine | Bloccante all'invio | Telegram (10, nome dell'app di messaggi nel telefono del gioco), Scalapay (2), Red Bull/"Redbull" (4), Demon (5), "Jack e Cola" (1), Coca-Cola (1), Dado Star (3), Rolex (4), Ferrari (1), veicoli "Fiat 500", "Fiat Panda", "Alfa Giulia", "Ape Piaggio", "Autobus ANM" (ANM 5), "Volante Polizia" (livrea vera della Polizia di Stato), Circumvesuviana (2). | Alla fine |
| G6 | Calcio | Da cambiare alla fine | Alta all'invio | Squadre vere di Serie A e Champions League (tabelle `SA` e `CLT`), nomi "Serie A" (4) e "Champions League" (2), giocatori: Maradona (9), Cristiano Ronaldo/CR7 (5+2), Bellingham (1), "calzini del Real Madrid". I diritti d'immagine dei calciatori sono il rischio maggiore. | Alla fine |
| G7 | Persone reali | Da cambiare alla fine | Bloccante all'invio (senza consenso scritto) | Michele Orabona (9), Raffaele Sarno (7), Cristian "il Cuozzo"/"Lorazepam" (8), Antonio Green (13), Rosaria (19), Vincenzo Pellone (2, nei crediti va bene). Se restano: consenso scritto di ognuno. | Capo |
| G8 | Violenza | Da valutare | Media | 3 colpi e si muore, sangue (`BLOODS`), risse, armi (pistola, mitra, pompa). Accettabile per un 18+; da evitare violenza "prolungata o sadica" (su Apple renderebbe il gioco non pubblicabile). | Ciro |
| G9 | Linguaggio | Pronto | Bassa | Dialetto, niente bestemmie esplicite (controllati "Dio" e "Madonna": usi innocui). | — |

## H. Licenze e crediti
| # | Punto | Stato | Gravità | Dettaglio | Chi |
|---|---|---|---|---|---|
| H1 | Licenze compatibili | **Pronto** | — | Three.js MIT, font OFL 1.1 (Anton, Bangers, Barlow Condensed) e Apache 2.0 (Special Elite). Nessun dato OpenStreetMap usato. | — |
| H2 | Pagina "Crediti e licenze" nel gioco | **Testi pronti** | Media | `crediti/index.html` con i testi completi di MIT, OFL 1.1 e Apache 2.0 (`docs/store/crediti-e-licenze.md`). Manca il collegamento dal gioco e la copia nel pacchetto. | Carmela (link), Rafele (pacchetto) |
| H3 | Voci registrate di persone reali | Da preparare | Media | Prima di registrare le 303 battute: liberatoria scritta di chi presta la voce. | Capo |

## I. Scheda dello store, strumenti e prove
| # | Punto | Stato | Gravità | Dettaglio | Chi |
|---|---|---|---|---|---|
| I1 | Account Apple e Google | **Non pronto** | **Bloccante** | Vedi requisiti, sezione 1. | Capo |
| I2 | Mac con Xcode 26 per l'app iPhone | **Non pronto** | **Bloccante (solo iOS)** | Serve un Mac o un servizio cloud. | Capo |
| I3 | Icona, immagine in evidenza, schermate, descrizioni IT/EN | Parziale | Alta | Elenco di lavoro con misure e 8 scene in `docs/store/grafica-store.md`; testi IT/EN e nota per il revisore in `docs/store/descrizioni.md`. Le immagini si fanno solo con la versione con i nomi di fantasia. | Nunzia, Carmela, Assuntina |
| I4 | Nome dell'app e identificativo del pacchetto (es. `it.napolidrive.app`) | Da decidere | Media | Controllare che "Napoli Drive" sia libero sugli store e come marchio [NV]. L'identificativo non si cambia più dopo la prima pubblicazione. | Capo |
| I5 | Numero di versione unico | Non pronto | Bassa | Oggi non c'è. Serve una versione (in `package.json`) usata dall'app, dal salvataggio e dai crediti. | Rafele |
| I6 | Prove su telefoni veri | Non pronto | Alta | TestFlight per iPhone; su Google Play test interno e, con account personale, test chiuso con 12 tester per 14 giorni. Almeno: un Android economico (3–4 GB di RAM), un iPhone non recente. Prima prova del capo questa settimana nel browser del telefono: ricetta in `docs/store/prova-telefono.md`. | Peppe, Pasquale, capo |
| I7 | Prova automatica per gli store | **Pronto** | — | `tests/assuntina-store.cjs` (nuovo): rete, salvataggio, memoria, pausa e ripresa, verticale, avvio senza internet. Con `ND_STORE_STRICT=1` i punti non ancora pronti (A1, D2) diventano controlli falliti. | Assuntina |
| I8 | Modello economico B (a pagamento o con acquisti) | Da preparare | Alta all'invio | Nel codice non c'è niente e per ora non serve. Prima della prima vendita: stato di trader UE con indirizzo, telefono ed email pubblici, contratti e banca, commercialista, e (se si sceglie l'acquisto "Gioco completo") plugin acquisti con ripristino. Consiglio e domande al capo in `docs/store/modello-economico.md`. | Capo, Assuntina |

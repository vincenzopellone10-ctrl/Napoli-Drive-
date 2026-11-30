# Relazione di Marettiell al capo — 30 novembre 2026

## In breve
1. Il rapporto di Giuann è **solido e quasi tutto vero**: ho rifatto build, prove, misure e orari, e i fatti principali tornano. Voto **7,5/10**. Gli mancano tre cose: lo stop di 4 ore della squadra, la vera dimensione del caos dei commit (almeno 11 commit su 28 con il nome sbagliato) e un consiglio rischioso sulle prove (abbassare le soglie).
2. Controlli a sorpresa: c'è un **difetto dell'interfaccia** presente dal primo giorno che nessuno aveva visto (il nome del quartiere finisce sotto il pulsante giallo); il **salvataggio fallisce in silenzio** se la memoria del telefono è piena; **Michele parla anche a gioco in pausa**. La prova dei passanti instabile nasconde un difetto vero: una volta su dieci ai Quartieri c'erano 0 passanti.
3. Ho riscritto `REGOLE.md` con 6 regole nuove: lucchetto, orari veri, prove stabili, un commit per lavoro, lavoro a prova di interruzione, parole del capo nel registro. In fondo trovi **3 domande per te**.

---

## Su Giuann

### Cosa ha fatto
Valutazione di 9 agenti e 5 nuove priorità: tutte le prove di `tests/` lanciate e rilanciate, 10 punti fissi misurati, orari del registro confrontati con i commit.

### Cosa ho verificato (rifatto io, file a `c53bf5f`)
- **Vero:** build in copia leggera identico al byte (173,5 KB con gzip); sintassi ok; **tutti** i riferimenti al codice e al registro esatti; i 3 orari scritti prima del rilascio (con `git log -S`: Peppe «20:06» in un commit delle 20:04:55, Totonno «15:29» delle 15:27:50, Salvatore «20:20» delle 20:17:13); i 3 esempi di commit sbagliati; `#news` sopra obiettivo e tasti a 740×360; scommesse in orizzontale senza partite visibili (foto `bet_o_app_palinsesto.png`); `kit.cjs:89 (shot)` in `/tmp` e `:90 (info)` sull'ultima passata.
- **Vero, e peggio di come lo scrive:** `ciro-popolazione` fallita 4 volte su 10. Ai Quartieri, passanti entro 50 m: 7, 4, 5, 10, 11, 8, **0**, 12, 7, 5. `scommesse` fallisce anche su src (1 su 3), non solo su index; `ciro-scene` su index 1 su 5.

### Dove aveva ragione
- **Ha messo in cima lo strumento, non la predica** (`tools/lucchetto.sh`): è la scelta giusta.
- **Ha dato il voto giusto a Peppe e Rafele.** Sui numeri di Rafele ha ricontato e lo dice.
- **Ha chiesto conferma sulla parola «Minchia» invece di censurarla.** Ora sappiamo che l'hai chiesta tu: il punto è chiuso.
- **Ha spiegato come provare il gioco sul telefono vero.** La sua priorità 4 è una ricetta che il capo può seguire in pochi minuti.

### Dove ha sbagliato o è stato superficiale
1. **Lo stop della squadra non c'è.** Il 29/11, dopo il commit delle 15:32, il successivo arriva alle 19:52. In mezzo, il lavoro di 4 agenti (Nunzia, Pasquale, Peppe, Salvatore) è rimasto nel file senza commit, ed è finito tutto in `698810b`. Con ogni probabilità è lo stop per il limite di utilizzo che mi hai segnalato: è l'episodio più rischioso del giro, e nel rapporto manca.
2. **Commit sbagliati contati per difetto.** Lui fa 3 esempi. In realtà, su 28 commit dopo `a8f1bea`, **8 si chiamano «Lavoro in corso»** e **almeno 11 contengono il lavoro di un altro**. Esempi in più:
   - il contatore fps di Pasquale sta in «Nunzia» (`5830d04`);
   - il volto di Rosaria sta in «Pasquale» (`1a158ef`);
   - la piazza di Salvatore sta in «Carmela: radar» (`c577743`);
   - il salvataggio A/B di Ciro sta in «Carmela» (`70073b3`);
   - «Ciro: Hitman arriva» (`fa89421`) contiene solo il registro e una prova: il codice sta in «Lavoro in corso» (`553fb78`).
   Il problema è sistemico, non di tre commit.
3. **Il consiglio «soglie con margine» per `ciro-popolazione` è pericoloso.** Il 29/11 Giuann stesso aveva fissato l'obiettivo di 8 passanti entro 50 m nelle zone affollate, e i Quartieri lo sono. Oggi la mediana è 7, con un caso a 0. Abbassare la soglia farebbe diventare verde una prova che segnala un difetto vero. Va bene il seme fisso; la densità ai Quartieri va corretta nel gioco.
4. **Un bug vero visto solo a metà.** «Passante nato in vista» a Toledo per lui succedeva solo sul vecchio commit `57a6cd0`. Io l'ho visto **sul file attuale** (giro 9 di 10). È un passante che compare davanti al giocatore.
5. **Una testimonianza contata due volte.** Contro Salvatore cita «Ciro e Rafele», ma Rafele ha solo ricopiato il registro di Ciro. La fonte è una sola, e anche gli orari di Ciro e Salvatore non tornano tra loro. Va chiarito prima di scrivere «la mancanza più seria del giro».
6. **I cinque pilastri tecnici del mandato non hanno voto.** Il capo li ha scritti il 30/11 (architettura, grafica, prestazioni, affidabilità, distribuzione) e Giuann deve controllarli. Lui ha dato voti solo ai 6 pilastri di prodotto.
7. **Piccoli numeri sbagliati in «Come ho controllato».** Il registro ha **23 voci, non 17**. Da `a8f1bea` a `da9afd2` ci sono **28 commit, non 26**. Nell'In breve scrive «il gioco pesa da 3 a 6 volte meno sulla scheda grafica», ma ha misurato solo i triangoli. Le draw call sono scese molto meno: ai Quartieri da 330 a 286.
8. **Non ha controllato la regola F1.** Lo scratchpad pesa 197 MB (84 voci nella radice; `carmela/` 362 file, 103 MB).
9. **Il formato tablet 1024×768 è sparito.** Era nella sua priorità 5 del 29/11 e nessuno l'ha mai provato.
10. **Rapporto troppo lungo per il telefono.** 32 KB, 426 righe, tabelle a 4 colonne: dal telefono si scorre troppo.
11. **Non ha riletto i testi nuovi** (303 battute, scenette, pusher). Eppure alza la Napoletanità a 8,5. Ho trovato piccole incoerenze (vedi i peli nell'uovo).

### I suoi voti agli agenti
Li condivido quasi tutti. Due correzioni:
- **Salvatore: da 6 a 6,5, finché non si chiarisce.** L'accusa si basa su una sola fonte (punto 5) e il lavoro tecnico è ottimo: i parcheggi in corsia sono passati da 297 a 0.
- **Carmela: da 7,5 a 7.** Il 29/11 aveva dichiarato controllato l'HUD in orizzontale, ma il nome del quartiere sotto il pulsante giallo si vedeva già allora.

### Voto a Giuann: **7,5/10**
Verifica da professionista: orari incrociati con i commit, riferimenti esatti, prove rilanciate più volte. Ma ha saltato l'evento più grave del giro e ha contato per difetto il problema dei commit. Un consiglio poi rischiava di nascondere un difetto vero.

---

## Controlli a sorpresa (provati nel browser di prova, senza scheda grafica)
1. **Notifica e tasti in 4 formati** (script `marettiell-sorpresa.cjs`, foto `marettiell-news-*.png` nello scratchpad).
   - `#news` copre l'obiettivo a 844×390, a 740×360 e a 1024×768.
   - A 740×360 copre anche pausa e telefono.
   - In verticale copre pausa, telefono, radar e soldi.
   - **Nuovo:** a 844×390 e 740×360 il **nome del quartiere sta sotto il pulsante giallo «Cantina di casa (deposito)»**: si legge solo «Q…».
2. **Salvataggio con tutte e due le copie rovinate.** Il gioco non si blocca e mette da parte la copia rotta in `napoliDrive2x`. **Bene.**
3. **Memoria del telefono piena** (ho simulato l'errore di quota su `localStorage`). Il salvataggio non si scrive e **sullo schermo non compare nessun avviso**: chi gioca crede di aver salvato. Succede in `src/napoli-drive.html:2476 (save)`, che ignora il risultato di `saveWrite`.
4. **Peso delle «Vincenti».** Una bolletta vinta a un evento occupa 183 byte. Per arrivare a 1 MB servono circa 5.000 vincite: il tetto proposto da Giuann serve, ma non è urgente. «Più avanti» è il posto giusto.
5. **Il bombolone di Michele**, che Ciro aveva provato «solo per la sintassi». Funziona: frase, aneddoto e ricaduta, e la seconda accensione dice «State ancora fumando!».
   - **Bug:** se apri il telefono subito dopo aver acceso, **Michele continua a parlare a gioco in pausa**. I timer reali di `micSmoke` (`:2815`) controllano `G.state` ma non `G.paused`.
   - All'inizio della partita i «Consiglio» del tutorial coprono le sue frasi.
6. **Perché `scommesse` fallisce a caso.** Le 4 bollette giocate prima nella prova sono identiche (stessi 2 eventi), quindi vincono o perdono tutte insieme. Quando vincono, il totale non è più 18 €. È un difetto della prova, non del gioco.
7. **Un vecchio consiglio di Giuann rimasto senza seguito: il formato tablet.** Fallisce, come al punto 1.

---

## Peli nell'uovo (dal più grave)
1. `src/napoli-drive.html:2476 (save)`: il salvataggio fallito non avvisa (sorpresa 3). Tocca a **Ciro**.
2. `:50 (#zoneName)`, `:67 (#bCtx)` e `:150` (media query): il nome del quartiere e il pulsante d'azione hanno quasi la stessa posizione. C'è dal primo caricamento (`700b2d2`). Tocca a **Carmela**.
3. `:214 (#news)`: copre obiettivo e tasti in tutti i formati (sorpresa 1). Tocca a **Carmela**.
4. `spawnPed`/`population`: a Toledo un passante nasce in vista (1 giro su 10); ai Quartieri a volte ci sono 0 passanti entro 50 m. Tocca a **Ciro**.
5. `:2815 (micSmoke)`: Michele parla in pausa. Tocca a **Ciro**.
6. `tests/scommesse.cjs`: bollette identiche (sorpresa 6). Tocca a **Carmela**.
7. `tests/kit.cjs:89 (shot)` salva in `/tmp`; `:90 (info)` legge solo l'ultima passata. Tocca a **Peppe**.
8. `:2453 (hudDist)`: da 995 a 999 m scrive «1000 m» invece di «1,0 km»; a 2 m dalla meta scrive «10 m». Tocca a **Carmela**.
9. `:2533 (fpsTick)`: «0.85M tri»: punto e inglese, il resto del gioco usa la virgola. Tocca a **Pasquale**.
10. `:1150 (abbascSces)`: la zona si chiama «Abbasc’ a sces», mentre le battute a `:3280` e `:3298` dicono «Abbasc’ a Sces». Una forma sola. Toccano a **Salvatore e Ciro**.
11. `:2862 (AGTH)`: «’nu juorno» va scritto «nu juorno» (l'articolo napoletano non vuole l'apostrofo). Tocca a **Ciro**.
12. `VISIONE.md:3`: la gerarchia non nomina Rafele e Assuntina, e c'è uno spazio di troppo in «( Gennaro». Tocca a **Gennaro**.
13. `build.mjs` (riga finale): stampa i **caratteri**, non i byte. Scrive «512 KB -> 450 KB», ma i file pesano 527.939 e 464.617 byte (515,6 e 453,7 KiB). Per questo la 0001 dice «528 KB» e «464 KB»: non è solo l'unità, come pensa Giuann. Toccano a **Pasquale e Rafele**.
14. Rapporto di Giuann: 17 voci (sono 23), 26 commit (sono 28), «3–6 volte meno sulla scheda grafica» (misurati solo i triangoli).

---

## Da cambiare o eliminare
- **Commit fatti a orario dalla sessione principale.** Vanno **eliminati**: al loro posto un commit per lavoro, a lucchetto libero (nuova regola G1).
- **«Soglie con margine»** nelle prove: **no**. Prima il seme fisso, poi si corregge il gioco se è sotto l'obiettivo (nuova regola C9).
- **`package/` (28 MB) e i file del 29/11** nello scratchpad (`x1.js`, `p1–p9.js`, `func*.js`): **da cancellare**. Three.js ora è in `node_modules`.
- **Prove in verticale:** se scegli solo l'orizzontale (domanda 2 qui sotto), passano in secondo piano.

---

## Piani di miglioramento
1. **Lucchetto e commit tracciabili.**
   - *Chi:* Rafele scrive `tools/lucchetto.sh`; Peppe lo prova rompendolo apposta; la sessione principale applica G1.
   - *Lavoro:* piccolo, circa un'ora.
   - *Misura:* un giro intero con 0 incidenti, ogni commit con il nome di un solo agente e orari di rilascio mai dopo il commit.
2. **Prove stabili che non nascondono difetti.**
   - *Chi:* Peppe mette il seme fisso nel kit e aggiunge `npm run test:tutto`. Ciro sistema la densità ai Quartieri e il passante nato in vista. Carmela sistema `scommesse.cjs`.
   - *Lavoro:* piccolo-medio.
   - *Misura:* 10 giri di fila tutti verdi **con** la soglia di 6 ai Quartieri, mediana almeno 8.
3. **HUD che non si copre.**
   - *Chi:* Carmela.
   - *Cosa:* una prova in `tests/interfaccia.cjs` che controlla, nei formati fissi, che `#news`, `#zoneName`, `#bCtx`, `#obj` e i tasti non si sovrappongano.
   - *Lavoro:* piccolo.
   - *Misura:* 0 sovrapposizioni in 4 formati.
4. **Salvataggio che avvisa.**
   - *Chi:* Ciro.
   - *Cosa:* se `saveWrite` restituisce 0, un avviso «Salvataggio non riuscito: memoria piena», e un controllo nuovo in `ciro-salvataggio.cjs` che lo provoca apposta.
   - *Lavoro:* piccolo.
   - *Misura:* il controllo nuovo è verde.
5. **Giuann più completo e più corto:** voti ai 5 pilastri tecnici, `du -sh` dello scratchpad, 3 commit aperti a caso, corpo sotto i 15.000 byte. *Misura:* la mia prossima relazione.

---

## Cose fatte bene
- **Giuann:** orari del registro incrociati con i commit (`git log -S`): metodo da ripetere sempre.
- **Squadra:** lucchetto mai oltre 8 minuti; 21 prove nel progetto, tutte sul kit di Peppe.
- **Ciro:** il salvataggio regge anche con le due copie rotte (provato).
- **Rafele e Assuntina:** domande al capo in forma A/B e limiti dichiarati.

---

## Regole: chi le rispetta
Tutti sotto i 10 minuti di lucchetto (B1); Giuann perfetto su B3. Non rispettate: C8 (Totonno), A2 (Nunzia, Ciro), lucchetto (Pasquale, Nunzia, Salvatore), D1 (Pasquale nella voce di Ciro; Salvatore da chiarire), F1 (quasi tutti; Giuann non l'ha controllata), D2 (Giuann: In breve sì, lunghezza no).

## Proposte
- **Il capo prova il gioco sul telefono** (priorità 4 di Giuann). La porterei al **primo posto**: costa 10 minuti al capo, e oggi tutto quello che sappiamo sugli fps viene da un browser senza scheda grafica.
- **Gennaro aggiorna il modello in cima al registro** con le righe della regola D5.
- **«Minchia» va nel glossario di `VISIONE.md`** come «chiesta dal capo», così nessuno la segnala più.

## Domande per il capo
1. **I commit:** A) li fa da solo lo script del lucchetto al rilascio, con il nome dell'agente (commit solo locale, il push resta a te o a Gennaro; è la soluzione più sicura) B) continua a farli la sessione principale, seguendo la regola G1.
2. **Orientamento:** A) solo orizzontale (così non si perde tempo sul verticale) B) orizzontale e verticale.
3. **Prova sul telefono:** A) la fai tu questa settimana, seguendo la ricetta della priorità 4 di Giuann B) la rimandi.

---

## Messaggio a Giuann
Giuann, stavolta hai lavorato da ispettore vero. Gli orari incrociati con i commit e i riferimenti tutti esatti sono il livello che voglio vedere sempre, e la priorità sullo strumento invece della predica è la scelta di un direttore.

Però il capo paga per vedere **tutto**. Ti è sfuggito il buco di 4 ore in mezzo al giro, che si vedeva dal solo `git log`. Hai visto 3 commit sbagliati dove erano 11. E stavi per far abbassare una soglia che invece segnala un difetto vero: «Quartieri 0 passanti» non è una prova capricciosa, è una città vuota. Una testimonianza ricopiata non diventa due. E il mandato del capo ha cinque pilastri tecnici: la prossima volta voglio un voto per ciascuno.

La prossima volta voglio da te:
- il controllo dello scratchpad e di 3 commit a caso;
- ogni prova nuova rilanciata 3 volte;
- i formati fissi, compreso il tablet;
- un rapporto che il capo legga dal telefono senza scorrere 400 righe, con i dettagli in allegato.

Sorprendi il capo trovando tu quello che oggi ho trovato io. Siamo la squadra migliore del mondo: dimostriamolo anche nei dettagli che nessuno guarda.

---

## Allegato: come ho controllato
- **Letti:** `VISIONE.md`, `REGOLE.md`, `docs/decisioni/` (README, 0001, 0002), `docs/store/` (titoli e punti citati), tutto il registro (23 voci), `rapporti/consigli-2026-11-29.md`, `rapporti/giuann-2026-11-30.md`, `rapporti/battute-da-registrare.md` (in parte), le istruzioni di Giuann e la storia dei commit con `git show --stat` e `git log -S`.
- **Rifatto:** sintassi; build in copia leggera; `ciro-popolazione` 10 volte, `ciro-scene` su index 5 volte, `scommesse` su index 5 volte e su src 3 volte (foto in `scratchpad/marettiell/foto/` con `ND_SHOTS`, niente in `/tmp`).
- **Script miei:** `marettiell-sorpresa.cjs` (formati, salvataggio, Vincenti, distanza) e `marettiell-michele.cjs` / `marettiell-michele-pausa.cjs` (bombolone), tutti nello scratchpad in `marettiell/`.
- **Non verificato:** audio e voci (qui non c'è uscita audio), fps veri, ombre in movimento, posizione reale di Abbasc' a sces, la mappa e le foto in Alta, i requisiti degli store (solo i punti citati da Giuann).

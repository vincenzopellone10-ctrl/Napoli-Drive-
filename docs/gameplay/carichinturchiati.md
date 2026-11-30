# Carichinturchiati e WhatsApp — progetto di gameplay
- Autore: Ciro (ciro-gameplay). Data: 30/11/2026. Partito da `707bfbe`.
- Stato: progetto approvato dal capo nelle richieste del 30/11; si costruisce a passi (vedi "Passi").

## In breve
1. WhatsApp per gli amici (Telegram resta per fornitori e clienti): Datony, "Michele Oralota", L'Inturchiato, Cristian il Cuozzo. Scrivi quello che vuoi: ognuno risponde dal suo copione, senza ripetersi.
2. Cinque missioni "Carichinturchiati" si organizzano in chat con l'Inturchiato (Gioele). Ognuna ha un difetto suo: lui si inturchia.
3. La missione 1 porta un prodotto nuovo, le vape pen: costano poco, la voce si sparge e i clienti le chiedono sempre di più.

## 1. Contratto con Carmela (interfaccia di WhatsApp)
Carmela disegna, Ciro tiene dati e risposte. Tutto è in `window.ND`.
- `WAC`: elenco dei contatti `{id,n,av,sub}` (`n` è il nome salvato in rubrica, `sub` lo stato sotto il nome). Id: `datony`, `michele`, `intu`, `cristian`.
- `waList()` → `[{id,n,av,sub,last,ts,unread}]`, già in ordine (ultimo messaggio in alto). Solo i contatti sbloccati.
- `waMsgs(id)` → `[{f,t,h}]`: `f` 1 = scritto da me, 0 = dal personaggio; `t` testo; `h` ora di gioco (`G.gh`, si mostra con `hhmm(h)`).
- `waReply(id,testo)` → scrive il mio messaggio e prepara la risposta. Restituisce il testo della risposta. La risposta arriva dopo 0,9–2,2 s veri: intanto `WA.typing===id` ("sta scrivendo…"). Quando arriva chiama `WA.cb(id)` se Carmela l'ha impostata (per ridisegnare la chat). `waReply(id,t,1)` risponde subito (per le prove).
- `waActs(id)` → pulsanti da mostrare sopra la casella di testo: `[{t,fn,cls}]` (per esempio "🚚 Organizza Carichinturchiati 2"). Dopo `fn()` si ridisegna.
- `waRead(id)` → segna letta la chat (azzera i non letti di quel contatto). `waUnread()` → totale non letti (per il pallino sull'icona).
- Testo scritto dal giocatore: si taglia a 200 caratteri, nessun HTML (si mostra con `textContent`).
- Quando arriva un messaggio non richiesto durante il gioco: suono `AU.ping()` e fumetto "💬 Nome: testo" (come Telegram).

## 2. I copioni
Regola contro le ripetizioni: ogni contatto ricorda gli ultimi messaggi usati (`G.wa.r[id]`, al massimo il 60% del copione e non più di 30). Una frase torna solo dopo che sono uscite quasi tutte le altre.
Parole chiave: se nel testo ci sono parole del tema (per esempio "drink", "ruota", "carico"), la risposta viene dal gruppo giusto. Altrimenti da tutto il copione.
- **Datony** (amico, il personaggio vero arriva più avanti): 40+ battute sull'alcol e proposte di vedersi a bere drink dai nomi imbarazzanti (inventati: "’O Sciatore Muscio", "Sex on the Tangenziale"…). Di sera scrive lui per invitarti al Maj Nott.
- **Michele Oralota** (Michele Orabona salvato così): 60+ frasi in quattro gruppi: "sta a ruota", proposte impossibili, frasi che fanno incazzare, frasi "a lota". Ogni tanto scrive lui.
- **L'Inturchiato** (Gioele): 40+ frasi: vediamoci a Frignano, lavori da elettricista fatti mentre stava inturchiato, carichi importanti da fare insieme, frasi da inturchiato. Da lui si organizzano le missioni.
- **Cristian il Cuozzo**: la chat anche su WhatsApp (Ratiopharm, tatuaggi, Giugliano, "’mpustato e attiggiato"). La chat di Telegram resta com'è.

## 3. Le missioni Carichinturchiati
Si sbloccano una dopo l'altra. Quando una è pronta l'Inturchiato scrive su WhatsApp e nella sua chat compare il pulsante "Organizza". Si può anche scrivere "carico", "missione", "jamme": risponde con la proposta.
Una missione in corso non si salva: se esci a metà, al rientro la ritrovi da organizzare (niente stati rotti nei salvataggi).
Se fallisci, l'Inturchiato si scusa in chat e la missione torna disponibile dopo 2 ore di gioco (circa 1 minuto e 40 secondi veri).

| Missione | Si sblocca | Ricompensa |
|---|---|---|
| 1 ’O passaggio | 5 consegne | 9000 vape pen gratis, prodotto nuovo |
| 2 ’O navigatore | 1 fatta, 9 consegne | 1500 Frignano Kush a €2 (paghi €3000) |
| 3 ’A sagra | 2 fatta, 14 consegne | 3000 Amnesia a €1,50 (paghi €4500) |
| 4 ’O matrimonio | 3 fatta, 20 consegne | 300 Crumble a €10 (paghi €3000) |
| 5 ’O carico d’ ’a vita | 4 fatta, 26 consegne | 6000 vape pen + Inturchiato fornitore |

Prezzi di confronto (oggi nel gioco): Frignano Kush dal fornitore €3,20, al cliente €9; Amnesia da Iron €1,70–2,20, al cliente €10; Crumble da Smoke Gas €12,50, al cliente €30. Le missioni danno roba più a buon mercato in cambio di rischio, così c'è un motivo per farle e per spendere.

### Missione 1 — ’O passaggio (difficoltà 1)
- Chat: "Tengo n’amico, Ciccio ’o Svapo: 3000 vape pen 99% THC a 10 euro, ’e vennimmo a 50. Guido je, te vengo a piglià."
- Arriva lui con la sua Panda vicino a te. Sali (tasto Entra vicino alla sua macchina): **modalità passeggero**. Lui guida con l'AI, tu guardi (telecamera spostata sul lato del passeggero, si può girare col dito).
- Durante il viaggio "si inturchia": tre volte sbaglia strada di proposito (a un incrocio prende un'altra via, fa 150–250 m, se ne accorge e ricalcola). Parla di continuo. Tasto "Scendi": la missione salta.
- Meta a 700–1100 m da dove ti prende (il viaggio dura circa 2 minuti veri). Appuntamento alle "ore X": arrivate sempre in ritardo e lui dà la colpa al navigatore.
- Scena: Ciccio ’o Svapo e tre dei suoi a terra dopo una sparatoria, il furgone distrutto che fuma, sangue. Personaggio speciale che esiste solo qui. Lui: "Ciccio… Uh Maronna…". Poi: "Aspié… ’o furgone è chino… chiste nun so’ 3000… so’ 9000!"
- Scendi, vai al furgone, tasto "Carica le vape pen": +9000 "Vape pen" nello zaino, gratis. Dopo 25 s arriva una volante: una stella. Risali con lui e scappate (passeggero) per 200 m, poi ti lascia: missione completa.
- Il prodotto nuovo: "Vape pen" a €30 al cliente (come il Crumble, 1–4 pezzi a ordine). Più ne vendi, più si sparge la voce: dal 15% al 50% degli ordini chiedono vape pen (piena dopo 150 vendute). Compare un cliente premium nuovo, "’O Svapatore", che ne compra 100–400 a €26, pagando 24 ore prima.

### Missione 2 — ’O navigatore (difficoltà 2)
- Chat: "Stavota guide tu, accussì nun facimmo tardi. Passame a piglià a Frignano. Te porto addò ’o Biondo: 1500 Frignano Kush a 2 euro. Mannami 3000 euro."
- Paghi €3000 (banca e contanti), vai a Frignano con una macchina (in motorino non sale). Sale lui. Il GPS si spegne: "Navigatore: l'Inturchiato".
- Lui legge il navigatore del telefono e ti dice "fra 60 metri gira a destra". Ma si inturchia: si addormenta e salta tre svolte. Quando ve ne accorgete: "Uh! Era llà! Avive girà llà!" Tasto "Scetalo!" per svegliarlo (ti dice la svolta, ma in ritardo).
- Fatto incredibile: arrivate tardi, ’o Biondo se n'è andato e ha lasciato le scatole a un collega. Si ferma una volante per un controllo. L'Inturchiato, mezzo addormentato, crede che i poliziotti siano gli uomini del Biondo: carica le scatole sulla volante e ci sale pure lui, dietro. La volante parte.
- Insegui la volante senza farti notare (non avvicinarti sotto 12 m per più di 3 s, non perderla oltre 160 m). La volante si ferma al bar: "’o cafè è sacro". Hai 40 s: a piedi vai alla volante, tasto "Apri lo sportello": l'Inturchiato si sveglia ("Uè! Ma chisti so’ guardie overe?"), riprendete le scatole e scappate. Se un poliziotto ti vede entro 8 m: 2 stelle.
- Ricompensa: 1500 Frignano Kush nello zaino. Lui: "’A prossima vota guido je. No, aspié…"

### Missione 3 — ’A sagra (difficoltà 3)
- Chat: carico grosso durante la sagra della salsiccia a Frignano. Lui fa da palo. Paghi €4500.
- Vai a Frignano; lui ti dice "Sto ’e guardia". Si addormenta su una sedia di plastica: una banda rivale ("’E Cinghiale ’e Lago Patria") si porta via il furgone col carico.
- Insegui il furgone e fermalo (speronalo o spara alle gomme: quando ha meno di metà vita si ferma). Escono 3 uomini armati: vinci lo scontro. Carica la roba (3000 Amnesia) e portala al deposito (cantina, capannone o garage).

### Missione 4 — ’O matrimonio (difficoltà 4)
- Chat: l'hanno chiamato a fare le luci a un matrimonio ad Aversa; il carico (300 Crumble) è nascosto tra le bomboniere. Paghi €3000.
- Vai al matrimonio. Lui, inturchiato, collega i fili sbagliati: blackout in tutto il quartiere (luci spente intorno). Al buio prendi le bomboniere giuste (quelle col fiocco verde): hai 30 s.
- Torna la luce, uno degli invitati è un carabiniere: 3 stelle. Scappa e fai perdere le tracce. Lui scappa a piedi con la torta.

### Missione 5 — ’O carico d’ ’a vita (difficoltà 5)
- Chat: "Chist’è ’o carico d’ ’a vita: 6000 vape pen al Porto. Doppo, ’e vape pen t’’e vengo je, tutte ’e vote ca vuò."
- Vai al Porto con un furgone o una macchina. Due ondate di uomini di Iron (3 e poi 4). Poi 3 stelle e l'elicottero: porta il carico alla serra di Frignano senza farti arrestare.
- Ricompensa: 6000 vape pen e, per sempre, l'Inturchiato su Telegram come fornitore di vape pen (da 500 pezzi a €9, da 2000 a €7,50).

## 4. Dati salvati (pronti per la versione dei salvataggi di Rafele)
Tutto in due oggetti, ognuno con il suo numero di versione e una funzione che lo ripulisce al caricamento:
- `G.ci = {v:1, lv:0, at:0, fail:0, sold:0, rec:[]}`: `lv` missioni fatte (0–5), `at` ora di gioco in cui la prossima diventa disponibile, `fail` quante volte fallite, `sold` vape pen vendute (la "voce"), `rec` esiti `[{n,h,ok}]` (ultimi 10).
- `G.wa = {v:1, m:{id:[{f,t,h}]}, u:{id:n}, r:{id:[indici]}, nx:{id:ora}}`: messaggi (ultimi 40 per chat), non letti, frasi usate di recente, prossimo messaggio spontaneo.
- `ciNorm(d)` e `waNorm(d)` accettano dati vecchi o rotti e restituiscono un oggetto valido. Per migrare: si cambia solo dentro queste due funzioni.
- Non si salva: la missione in corso (`CI.cur`), il "sta scrivendo", la modalità passeggero. Si azzerano in `resetRun`.

## 5. Richieste ad altri
- **Salvatore (mappa):** per ora le mete sono punti su strada scelti dal codice (nodi a 700–1100 m, zone `frignano`, `aversa`, `porto`). Mi servono più avanti, con nome: la piazza della sagra a Frignano, un ristorante per matrimoni ad Aversa e una banchina al Porto con spazio per un furgone. Le leggo da `POI.ciSagra`, `POI.ciSposi`, `POI.ciPorto` se esistono (`{x,z}`), altrimenti uso i punti di zona.
- **Nunzia (grafica):** scatole di vape pen accanto al furgone (oggi c'è solo il furgone distrutto), l'aspetto di Ciccio ’o Svapo (oggi: camicia hawaiana e catena, con i colori di `dress`), la sedia di plastica della sagra, le bomboniere. Il gioco funziona già senza: sono abbellimenti.
- **Carmela (interfaccia):** le funzioni del punto 1; il tasto "Scetalo!" e "Apri lo sportello" passano dal tasto contestuale che esiste già (`CTX`). Nella modalità passeggero il joystick non guida.

## 6. Sterzo
Richiesta: "aumentare leggermente le curve, nel senso che gira leggermente di più". In `vstep` lo sterzo a bassa velocità (`V.steer`) e il limite di curva in velocità (`ymax`) crescono del 10% per tutti i veicoli. Il controllo: raggio di curva prima e dopo a 10 e 20 m/s, nessun testacoda in più.

## Passi
1. Questo progetto. 2. Bug di Giuann e Marettiell. 3. Passanti. 4. Sterzo. 5. WhatsApp. 6. Missione 1, passeggero e vape pen. 7. Missione 2. 8. Missioni 3–5. Ogni passo ha la sua voce nel registro.

# Prova sul telefono vero: la ricetta di 10 minuti

- Per il capo (decisione 0003, punto 14: "la fa questa settimana"). Scritta da Assuntina il 30/11/2026, partendo dalla priorità 4 di Giuann (`rapporti/giuann-2026-11-30.md`) e dalla regola E3 di `REGOLE.md`.
- Serve a sapere **quanto va fluido il gioco su un telefono vero**: finora tutte le misure vengono da un browser senza scheda grafica.
- Si fa dal browser del telefono (Safari su iPhone, Chrome su Android). L'app vera userà lo stesso motore del browser, quindi i numeri valgono anche per l'app, più o meno.

## Prima di cominciare (1 minuto)
- Batteria sopra il 50%, Wi-Fi acceso (oggi il gioco scarica il motore da internet), altre app chiuse.
- Segnati: **modello del telefono** e **percentuale di batteria**.
- Tieni a portata il cronometro del telefono.

## La prova (10 minuti)
1. **Avvio (1 min).** Fai partire il cronometro e apri il link del gioco. Fermalo quando vedi il menu con "Nuova partita". Segnati i **secondi**.
2. **Impostazioni (30 s).** Tocca **Impostazioni** → Grafica **Media** → Contatore fps **Acceso** → **Fatto**.
3. **Parti (10 s).** Tocca **Esplora la città** (niente missioni che interrompono). In basso al centro compare una scritta così: `45 fps · peggiore 60 ms · Media · 280 call · 0.80M tri`.
4. **A piedi ai Quartieri (2 min).** Con una partita nuova parti già lì; se hai un salvataggio ti ritrovi dove l'avevi lasciata: va bene lo stesso, ma scrivi il **nome della zona** (in alto a sinistra). Cammina tra i vicoli e gira la visuale. Ogni tanto guarda la scritta: segnati il numero di **fps di solito**, quello **più basso** che vedi e il **"peggiore" più alto** (in ms). Quando vedi il numero più basso, **fai uno screenshot**.
5. **In macchina (2 min).** Avvicinati a un'auto, tocca **Entra** e guida fino alla strada larga e dritta lì vicino (**Via Toledo**). Corri, frena, curva. Segnati gli stessi tre numeri e fai uno screenshot.
6. **Telefono e pausa (1 min).** Apri il telefono 📱 del gioco e chiudilo; tocca pausa e **Riprendi**. Si è bloccato qualcosa? Il gioco è tornato fluido?
7. **Esci e rientra (1 min).** In macchina, torna alla schermata Home del telefono, aspetta 20 secondi e rientra nel browser. Il gioco è **in pausa**, **riparte da solo** o **ricomincia da capo**? (Sappiamo già che oggi riparte da solo: serve per confermarlo.)
8. **Gira il telefono (1 min).** Mettilo in verticale per 20 secondi e poi di nuovo in orizzontale. Qualcosa resta coperto o tagliato (radar, soldi, pulsanti, nome della zona)? Il notch copre qualcosa?
9. **Grafica Alta e Bassa (1 min, se hai tempo).** Pausa → Impostazioni → **Alta**, 30 secondi di guida, segnati gli fps; poi **Bassa**, 30 secondi, segnati gli fps. Alla fine rimetti **Media**.
10. **Alla fine (30 s).** Il telefono è **freddo, tiepido o caldo**? Batteria: segnati la **percentuale**.

## Cosa mandare (copia, compila e manda)
```
Telefono: ______ (modello)   Browser: Safari / Chrome
Avvio: ___ secondi
A piedi, zona ______ (Media): di solito ___ fps, più basso ___ fps, peggiore ___ ms
Toledo in macchina (Media): di solito ___ fps, più basso ___ fps, peggiore ___ ms
Call e tri (leggili una volta): ___ call, ___ M tri
Alta: ___ fps   Bassa: ___ fps
Uscita e rientro: in pausa / riparte da solo / ricomincia da capo
Rotazione: tutto ok / coperto: ______
Caldo: freddo / tiepido / caldo   Batteria: da ___% a ___%
Problemi visti: ______
```
Più i due screenshot del punto 4 e 5.

## Se qualcosa va storto
- **"Il motore grafico non si è caricato":** manca internet. Controlla il Wi-Fi e ricarica la pagina.
- **Il gioco si chiude da solo o la pagina si ricarica:** scrivi **dopo quanti minuti** e **dove eri**. È l'informazione più preziosa di tutte (memoria).
- **Non trovi Via Toledo:** va bene qualsiasi strada larga, scrivi dove hai guidato.

## Cosa ne facciamo (per la squadra)
- **Obiettivo:** sopra **30 fps stabili su Media** (priorità 4 di Giuann). Se non ci si arriva: Pasquale guarda prima la Bassa e la scelta automatica della qualità (`autoQ`, zona QUALITÀ).
- Le misure vanno nel registro con **il modello del telefono** (regola C5); Pasquale le confronta con draw call e triangoli del kit negli stessi punti.
- Il punto 7 conferma o smentisce il problema D2 di `stato-attuale.md` (pausa al ritorno); il punto 8 serve a Carmela per l'opzione orizzontale/verticale.
- La memoria sui telefoni economici (`stato-attuale.md`, F1) resta aperta: dopo questa prova servirà anche un **Android economico** (3–4 GB di memoria), se qualcuno in famiglia o tra gli amici ce l'ha.

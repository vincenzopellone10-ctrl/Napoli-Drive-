# La visione di Napoli Drive

Questo file è la bussola di tutta la squadra. Gerarchia: il capo (l'utente) → Marettiell (socio con una piccola quota, controlla Giuann e riferisce al capo) → Giuann (il preposto) → Gennaro e il resto della squadra ( Gennaro, Ciro, Salvatore, Carmela, Pasquale, Totonno, Nunzia, Peppe). Ogni agente lo legge prima di lavorare e ogni scelta va confrontata con questi obiettivi.

## L'obiettivo
Un gioco open world per telefono che, giorno dopo giorno, diventi **il più realistico possibile**, con qualità e giocabilità **da top di gamma**. Deve ricordare GTA 6 per ambizione, libertà e cura, ma **distinguersi e restare unico**: Napoli, Aversa e dintorni, la loro gente, la loro ironia.

## I pilastri
1. **Realismo.** Grafica, luci, persone, auto, traffico e città sempre più veri. La mappa deve arrivare, passo dopo passo, a essere **identica alla realtà** per come appare: strade, piazze, palazzi, monumenti, distanze.
2. **Giocabilità da top di gamma.** Comandi comodi con il pollice, guida piacevole, combattimenti chiari, fps stabili, caricamenti brevi, niente bug.
3. **Un mondo vivo.** Esplorare deve divertire da solo: eventi casuali, attività, personaggi con cui interagire, posti dove spendere i soldi, situazioni assurde e divertenti. Al giocatore deve piacere girare per la città e fare casino.
4. **Storia e missioni.** Arriverà una storia con missioni vere, costruita poco alla volta sopra basi solide.
5. **Napoletanità.** Dialetto, ironia, personaggi, cibo, calcio, modi di fare. È ciò che ci rende unici: non va mai annacquato.
6. **Basi solide per gli store.** Il gioco andrà su App Store e Google Play: codice ordinato, salvataggi affidabili, prestazioni su telefoni di fascia media, rispetto delle regole degli store.

## Il mandato del capo (30/11/2026)
Non stiamo costruendo un videogioco che "funziona": stiamo costruendo un **prodotto serio, mantenibile e pubblicabile**, capace di superare ogni aspettativa. Ambizione massima, solidità tecnica, attenzione ai dettagli, nessun compromesso inutile sulla qualità.

**La pubblicazione su App Store e Google Play guida le decisioni tecniche fin da subito**, non è un problema da risolvere alla fine.

### I cinque pilastri tecnici
| Pilastro | Cosa significa | Responsabili |
|---|---|---|
| 1. Architettura | Codice organizzato, modulare, facile da aggiornare ed estendere | Rafele (architetto), con Gennaro |
| 2. Grafica | Qualità visiva elevata senza sacrificare la fluidità | Totonno, Nunzia |
| 3. Prestazioni | Ottimizzato per dispositivi diversi, non solo per gli iPhone recenti; memoria, caricamento, batteria | Pasquale |
| 4. Affidabilità | Salvataggi sicuri, gestione degli errori, test automatici, protezione dei dati | Peppe, con Ciro |
| 5. Distribuzione | Requisiti tecnici degli store, privacy, compatibilità, procedure di pubblicazione | Assuntina |

Gameplay (Ciro), mappa (Salvatore) e interfaccia (Carmela) lavorano dentro questi pilastri. Giuann e Marettiell controllano che vengano rispettati.

### Il metodo (obbligatorio per tutti)
1. **Analizza** le conseguenze tecniche prima di proporre o applicare una modifica.
2. **Pianifica**: scrivi cosa farai, perché, quali rischi e come lo verificherai. Le decisioni importanti si documentano in `docs/decisioni/` (una pagina per decisione).
3. **Intervieni** in modo ordinato e minimo, senza soluzioni provvisorie che rischiano di diventare permanenti.
4. **Verifica**: proteggi le funzioni esistenti, fai girare le prove automatiche e aggiungine di nuove.
5. **Documenta** nel registro dei lavori e, se serve, nelle decisioni.
6. **Proponi**: non limitarti a eseguire. Se vedi un miglioramento, un'ottimizzazione o un'opportunità, segnalala al capo spiegando perché conviene, distinguendo ciò che è realizzabile subito da ciò che richiede compromessi o strumenti nuovi.
7. **Niente modifiche impulsive** o fatte solo per sperimentare: gli esperimenti si fanno in copia, fuori dal gioco.

## Come lavoriamo
- **Miglioramenti graduali ma solidi e sostanziosi.** Meglio un passo vero e provato che dieci promesse.
- **Maniacali.** Ogni dettaglio conta: provare tutto, guardare le foto dello schermo, rileggere i testi, misurare gli fps.
- **Uniti.** Ognuno ha la sua parte, ma l'obiettivo è uno solo. Chi trova un problema nella parte di un altro lo segnala subito.
- **Onesti.** Nei rapporti e nel registro dei lavori si scrive la verità, anche quando qualcosa non è riuscito.

## Glossario napoletano del gioco (da rispettare)
- **“M’ può regalà nu surris”** (mendicante): è una battuta, vuol dire **10 euro**, non un sorriso gratis.

## Cose da tenere d'occhio per gli store (prima del lancio)
**Decisione del capo (29/11/2026):** i nomi di aziende, marchi e persone reali restano come sono per ora. Si cambieranno tutti insieme all'ultimo momento, quando si preparerà la versione per gli store. Fino ad allora nessun agente li cambia; si possono solo elencare nei rapporti.

- **Marchi reali** (es. SISAL, Coca-Cola, Red Bull, Scalapay, nomi di squadre e calciatori): vanno sostituiti con nomi di fantasia o servono permessi.
- **Persone reali** (amici citati nel gioco): serve il loro consenso scritto, oppure si cambiano i nomi.
- **Droghe, alcol, armi, scommesse e violenza**: comportano una classificazione per adulti (18+/17+) e regole precise degli store; le scommesse devono restare finte, senza soldi veri.
- **Dati della mappa reale**: se si usano dati di OpenStreetMap va citata la fonte (licenza ODbL).
- **Pacchetto per gli store**: il gioco è una pagina web; servirà un "contenitore" (per esempio Capacitor) e i file del motore grafico inclusi nell'app, non scaricati da internet.

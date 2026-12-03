# 07 — Test sull'iPhone e validazione (procedura per il capo)

**In breve.** Con la rete di misura (P0-3) il gioco sa misurarsi da solo. Aprendo il link con `?bench=1` parte un percorso fisso di 5 scene, due minuti in tutto. Alla fine compare una tabella da fotografare e un pulsante "Copia risultati". Nessun dato va in rete e il tuo salvataggio non viene toccato. Senza `?bench=1` il gioco è identico a prima.

Etichette: **FATTO VERIFICATO** (provato qui, in Chromium senza scheda grafica), **DA MISURARE** (solo sull'iPhone).

## A. Prima di cominciare (1 minuto)
1. Telefono in **orizzontale**, batteria sopra il 50% (meglio 80%), **Risparmio energetico spento** (con il risparmio iOS blocca il gioco a 30 fps e i numeri non valgono).
2. Telefono non caldo: non farlo subito dopo una lunga partita o una ricarica.
3. Chiudi le altre app e le altre schede di Safari. Luminosità media.
4. Serve la rete **solo per aprire il link** (Three.js e i font arrivano ancora da CDN): dopo il "PRONTO" la misura non usa la rete.

## B. La misura (circa 3 minuti, comprese le attese)
1. Apri in Safari il link del commit con in fondo `?bench=1`:
   `https://rawcdn.githack.com/vincenzopellone10-ctrl/Napoli-Drive-/<commit>/index.html?bench=1`
   - la qualità è quella scelta in Impostazioni (con "Auto" parte da Media sui telefoni); per forzarla aggiungi `&q=0` (Bassa), `&q=1` (Media) o `&q=2` (Alta). Esempio: `...index.html?bench=1&q=2`.
   - In alternativa, dal gioco: Impostazioni → "Misura prestazioni" → "Avvia la misura".
2. Aspetta la scritta "PRONTO". Compare la schermata "Misura prestazioni". **Cronometra** (facoltativo) i secondi dal tocco sul link a questa schermata: è il tempo di avvio.
3. Tocca **"Avvia la misura"** e poi **non toccare più lo schermo** per circa 2 minuti. In alto a sinistra una scritta dice a che scena sei ("Misura 3/5 · Pioggia · 12 s"). Le scene sono: Giorno (Via Toledo), Notte (Chiaia), Pioggia (Via Toledo), Traffico (Garibaldi), Guida (in auto sul lungomare, guidata dal gioco). Ogni scena dura 4 s di assestamento (non contati) più 20 s di misura.
4. Alla fine compare "Misura finita" con la tabella. Fai **uno screenshot** (tasto laterale + tasto volume su).
5. Tocca **"Copia risultati"** (diventa "Copiato"), apri Note o il messaggio a Claude e incolla: il testo contiene la tabella e una riga JSON con gli stessi numeri.
6. Tocca "Chiudi e ricarica" per tornare al gioco normale: la tua partita è com'era (il salvataggio non viene scritto durante la misura).

## C. Cosa guardare nella tabella
| Colonna | Cosa vuol dire | Obiettivo (RACCOMANDAZIONE) |
|---|---|---|
| fps | fotogrammi al secondo medi | Media almeno 55, Alta almeno 55 su un iPhone recente |
| p50 / p95 / p99 | millisecondi del fotogramma tipico, del 5% e dell'1% peggiori | p95 sotto 20 ms, p99 sotto 33 ms |
| 1%low | fps medi dell'1% di fotogrammi peggiori: dice se "a scatti" | almeno 40 |
| >33 / >50 | quanti fotogrammi hanno superato 33 ms e 50 ms (scatti visibili) | pochi: 0 è l'ideale |
| call, M tri | chiamate di disegno e milioni di triangoli a fotogramma | confrontali con la baseline |
| prog, tex | programmi shader e texture in memoria | fissi: se salgono nella scena, c'è una compilazione tardiva |
| sim, rend | millisecondi di CPU per logica e per invio del disegno (la GPU lavora dopo) | sim sotto 3, rend sotto 8 |

Nota: sugli iPhone con schermo a 120 Hz Safari può arrivare a 120 fps: non è un errore.

## C2. Contatore a schermo (misura a mano)
Impostazioni → "Contatore fps" Acceso: in basso al centro, due volte al secondo, compaiono fps, p95 e p99 degli ultimi 600 fotogrammi (circa 10 s), fotogrammi oltre 33 ms, peggiore, qualità, chiamate e M tri. Serve per guardare una situazione precisa (per esempio la pioggia che inizia) senza il percorso fisso.

## D. Per confrontare prima e dopo un lavoro
1. Fai la misura B **2 volte** per ognuna delle 3 qualità (`&q=0`, `&q=1`, `&q=2`): 6 misure, circa 20 minuti con le pause per far raffreddare il telefono (2-3 minuti tra una e l'altra).
2. Scrivi per ogni misura: qualità, tempo di avvio, e se il telefono era caldo.
3. Dopo il lavoro, ripeti con **lo stesso link nuovo** e le stesse condizioni. Due misure della stessa qualità e dello stesso link devono dare fps entro circa 5%: se differiscono di più, il telefono era caldo o c'era un'altra app.
4. Incolla i risultati a Claude: i numeri vanno nel registro dei lavori e nel documento 02.

## E. Prove a mano che la misura non copre (scenari 7-9 del documento 02)
- **Rotazione e riapertura:** in gioco ruota il telefono da orizzontale a verticale e di nuovo; poi manda Safari in secondo piano per 30 secondi e riaprilo. Annota: il gioco riparte? Si vede un fotogramma nero o un blocco?
- **Avvio a freddo e successivo:** chiudi Safari del tutto, riapri il link e cronometra fino al "PRONTO"; poi chiudi la scheda e riaprila (seconda apertura, con la cache): è più veloce?
- **Sessione lunga:** 20 minuti di gioco a Media, poi a Alta, con il Contatore fps acceso; annota fps e se il telefono si scalda ogni 5 minuti.

## F. Limiti (da dire sempre)
- Le misure fatte qui in Chromium usano una scheda grafica **software** (SwiftShader): gli fps di Chromium sono molto più bassi di un telefono vero e servono solo a confrontare prima e dopo. Sono valide qui le chiamate di disegno, i triangoli, i programmi e le texture.
- Sull'iPhone gli ms di "rend" misurano solo l'invio dei comandi alla GPU. Il tempo vero del fotogramma è p50/p95/p99, che include la GPU perché Safari fa avanzare il fotogramma solo quando la scheda ha finito.
- Il percorso usa un seme fisso e cinque posizioni fisse, ma il traffico e i pedoni dipendono anche dal tempo reale: due misure possono differire di qualche punto.

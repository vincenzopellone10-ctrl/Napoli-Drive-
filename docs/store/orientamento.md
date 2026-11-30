# Schermo orizzontale e verticale: cosa serve per gli store

- Autrice: Assuntina (assuntina-store), 30/11/2026. Per **Carmela**, che rende l'orientamento una scelta nelle Impostazioni (decisione 0003, punto 8: **"orizzontale e verticale, a scelta del giocatore"**), e per chi farà il pacchetto Capacitor.
- Legenda delle fonti come in `requisiti.md`: [V] verificato il 30/11/2026, [R] solo da ricerca, [NV] non verificato.

## In breve
- **Nel browser il gioco non può bloccare la rotazione** su iPhone (Safari) e nemmeno nella WebView di Android: serve un **avviso "gira il telefono"** quando la posizione non è quella scelta. **Nell'app** il blocco lo fa un plugin nativo di Capacitor.
- Il **notch** cambia lato quando giri il telefono: l'HUD deve usare sempre i margini di sicurezza (`--st`, `--sb`, `--sl`, `--sr`), su tutti e quattro i lati.
- **iPad:** all'inizio l'app sarà solo per iPhone, ma Apple chiede che le app iPhone girino anche su iPad: il gioco va provato anche nel formato tablet 1024×768.

## 1. La scelta nelle Impostazioni (proposta)
- Tre valori: **Orizzontale** (consigliato come iniziale: è un gioco di guida e le schermate per gli store saranno in orizzontale), **Verticale**, **Automatico** (segue il telefono).
- Si salva con le altre impostazioni (`nd_set`), come grafica e audio.
- Cambiare orientamento **non deve far ripartire niente**: stessa partita, stessa posizione, solo l'HUD che si risistema.

## 2. Come si blocca la rotazione
| Dove | Cosa funziona | Fonte |
|---|---|---|
| Safari su iPhone | `screen.orientation.lock()` **non c'è**: il gioco non può bloccare. Si mostra un avviso a tutto schermo "Gira il telefono" finché la posizione non è quella scelta (in "Automatico" niente avviso). | [V] dati di compatibilità di MDN (`mdn/browser-compat-data`, `api/ScreenOrientation.json`: Safari e Safari iOS "non supportato") |
| Chrome su Android | `lock()` funziona, di solito solo a **schermo intero**; se fallisce, stesso avviso di iPhone. | [V] stessi dati (Chrome Android: sì, dalla 38); schermo intero: [NV] |
| WebView di Android (l'app) | `lock()` **non c'è**: nell'app serve il plugin nativo. | [V] stessi dati (WebView Android: "non supportato") |
| App iPhone e Android (Capacitor) | Plugin `@capacitor/screen-orientation`: `lock({orientation:'landscape'})`, `lock({orientation:'portrait'})`, `unlock()` per "Automatico". Il gioco lo chiama tramite lo **strato piattaforma** di Rafele (decisione 0002, punto 2), non direttamente. | [NV] pagina di Capacitor non raggiungibile da qui |

Nel pacchetto (lavoro mio, quando si fa):
- **iPhone:** nell'`Info.plist` le posizioni permesse sono verticale, orizzontale a sinistra e a destra (niente "sottosopra") [NV].
- **Android:** `android:appCategory="game"`, così sui tablet e sui pieghevoli con Android 16 il blocco dell'orientamento viene rispettato (per le altre app viene ignorato sugli schermi da 600 dp in su) [V: https://developer.android.com/about/versions/16/behavior-changes-16, già in `requisiti.md`].

## 3. Notch, Dynamic Island e barre di sistema
- **Il notch cambia lato:** in orizzontale sta a sinistra o a destra secondo come giri il telefono; in verticale sta in alto. La barretta per tornare alla Home sta sempre in basso. Quindi: **radar, soldi, pulsanti, joystick e nome della zona** devono stare dentro `env(safe-area-inset-*)` (le variabili `--st/--sb/--sl/--sr` ci sono già nel CSS) e la prova va fatta **girando il telefono da tutte e due le parti**.
- **Android:** con target Android 16 il "bordo a bordo" è obbligatorio [V: pagina Android 16 sopra]. Nel pacchetto va controllato che la WebView riceva davvero i margini (`env(safe-area-inset-*)` diversi da zero) e che il gioco possa usare la zona accanto al notch in orizzontale [NV: impostazioni di Capacitor 8 da provare sul telefono].
- **iPhone, gesti di sistema:** con i joystick in basso è facile tornare alla Home per sbaglio. Nell'app si può chiedere a iOS di non reagire al primo tocco sul bordo (impostazione nativa del pacchetto) [NV]. Lo provo io quando c'è il pacchetto.
- **Barra di stato:** nascosta in tutte e due le posizioni (plugin `@capacitor/status-bar` nell'app) [NV].

## 4. iPad e tablet
- Proposta (decisione 0002): all'inizio **solo iPhone** e telefoni Android, niente schermate iPad.
- Ma Apple: *"iPhone apps should run on iPad whenever possible"* [V: linee guida 2.4.1]. Il revisore può aprire l'app su un iPad, dove gira in una finestra con le proporzioni di un iPhone [NV]. Quindi **il gioco non deve rompersi su schermi 4:3**: è il formato fisso **1024×768** della regola C7, che finora nessuno ha provato (Giuann e Marettiell, 30/11).
- Android: su tablet e pieghevoli la finestra può cambiare misura (schermo diviso, apertura del pieghevole): il gioco deve reggere un `resize` in qualsiasi momento.

## 5. Le prove da fare (Carmela, con il kit)
1. Nei formati fissi della regola C7 (844×390, 740×360, 1024×768, 390×844): nessuna sovrapposizione tra `#news`, `#zoneName`, `#bCtx`, `#obj`, radar e tasti (è il piano 3 di Marettiell).
2. **Rotazione a partita in corso:** da 844×390 a 390×844 e ritorno, a piedi e in macchina: nessun errore, stessa posizione, HUD a posto, nessun `#errT`/`#mErr`.
3. **Margini finti del notch:** simulare `--sl`/`--sr` di 47 px (orizzontale) e `--st` di 59 px (verticale) e controllare che niente finisca sotto [NV: valori tipici di un iPhone con Dynamic Island, da confermare sul telefono vero].
4. Con l'opzione su "Orizzontale" e il telefono in verticale nel browser: compare l'avviso, e sparisce quando giri.
5. Sul telefono vero: il punto 8 della ricetta `docs/store/prova-telefono.md`.

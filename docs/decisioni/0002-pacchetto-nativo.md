# 0002 — Pacchetto nativo per App Store e Google Play
- Data: 30/11/2026
- Stato: accettata il 30/11/2026 con le risposte A, A, A per ora, B, B, sì (vedi 0003)
- Autore: Assuntina (assuntina-store), pilastro Distribuzione
- Collegata a: `docs/decisioni/0001-architettura-modulare.md` (Rafele), `docs/store/requisiti.md`, `docs/store/stato-attuale.md`

## Contesto
Napoli Drive è una pagina web: un solo file HTML con JavaScript, Three.js r128 scaricato da internet (cdnjs, jsdelivr, unpkg) e font da Google Fonts. Il capo vuole pubblicarlo su App Store e Google Play, e la pubblicazione deve guidare le scelte tecniche fin da ora (`VISIONE.md`, "Il mandato del capo").

Gli store non accettano una pagina web così com'è. Serve un "contenitore" nativo che:
- includa nel pacchetto tutto ciò che serve (motore, font, voci): Apple vieta di scaricare codice che cambia l'app (regola 2.5.2) e senza rete oggi il gioco non parte (provato con `tests/assuntina-store.cjs`);
- dia accesso alle funzioni del telefono che il browser non ha o gestisce male: salvataggio sicuro, sintesi vocale su Android, tasto indietro, pausa e ripresa, schermo intero, orientamento;
- si costruisca con gli strumenti richiesti oggi: Xcode 26 con l'SDK di iOS 26 (Apple, dal 28/04/2026) e target Android 16, API 36 (Google, dal 31/08/2026).

Va deciso adesso perché la scelta cambia il modo in cui Rafele organizza il codice e la build (decisione 0001): cartella di uscita, caricamento del motore, salvataggio asincrono, uno strato "piattaforma".

## Opzioni valutate

### A. Capacitor 8 (Ionic), una sola base per iPhone e Android — **consigliata**
Il gioco gira in una WebView di sistema (WKWebView su iPhone, Android System WebView su Android) caricata **dai file dentro l'app**, con plugin nativi chiamabili da JavaScript.
- **Vantaggi:** stesso codice per browser, iPhone e Android; i file del gioco restano HTML/JS (nessuna riscrittura); motore e font dentro l'app, quindi funziona senza rete; plugin ufficiali per salvataggio (Preferences, Filesystem), ciclo di vita e tasto indietro (App), barra di stato, schermata di avvio, vibrazione; plugin della comunità per la sintesi vocale. Progetti Xcode e Android Studio veri: si può aggiungere codice nativo quando serve (per esempio Game Center, salvataggi su iCloud o Google Play Games). Molto usato e aggiornato (versione 8 allineata a Xcode 26 e API 36).
- **Svantaggi:** prestazioni della WebView (WebGL va bene, ma su Android dipende dalla versione di Chrome/WebView del telefono); sui telefoni economici il collo di bottiglia resta la nostra scena, non Capacitor. Serve Node 22, Android Studio e un Mac con Xcode 26 per iOS. Minimi: iOS 15 e Android 7.0 (API 24) [R, da verificare su capacitorjs.com, non raggiungibile da questa sessione].
- **Costi:** Capacitor è gratuito (MIT). Costi veri: account (99 USD/anno Apple, 25 USD una volta Google), Mac o servizio cloud con Mac, telefoni di prova.
- **Rischi:** (1) memoria: la WebView di iOS viene chiusa se la pagina usa troppa memoria (limite esatto non documentato); (2) differenze tra WebView Android di marche diverse; (3) `speechSynthesis` di solito assente nella WebView Android (serve plugin o voci registrate); (4) Apple 4.2 ("non un sito impacchettato"): rischio basso, perché è un gioco 3D completo che funziona senza rete.

### B. Apache Cordova
Il predecessore di Capacitor, stessa idea (WebView più plugin).
- **Vantaggi:** maturo, molti plugin storici.
- **Svantaggi:** aggiornamenti più lenti ai requisiti nuovi degli store (target API, Xcode), molti plugin abbandonati, progetti nativi generati e meno controllabili.
- **Costi:** gratuito. **Rischi:** restare indietro con i requisiti annuali di Apple e Google. **Non consigliato:** non dà niente in più di Capacitor.

### C. TWA (Trusted Web Activity) solo per Android, più un'altra soluzione per iPhone
L'app Android apre il gioco **ospitato su un sito** dentro Chrome a schermo intero (strumenti Bubblewrap o PWABuilder).
- **Vantaggi:** il pacchetto Android è minimo; si usa Chrome vero (sintesi vocale e WebGL del browser); il gioco si aggiorna sul sito senza passare dalla revisione.
- **Svantaggi:** **solo Android**: per iPhone servirebbe comunque Capacitor (due strade da mantenere). Serve un sito HTTPS sempre acceso, con manifest, service worker e collegamento verificato al dominio (Digital Asset Links). Il primo avvio richiede internet, salvo cache del service worker. Funziona solo se sul telefono c'è Chrome (o un browser compatibile). Il sito che ospita il gioco vede l'indirizzo IP dei giocatori: va scritto nell'informativa.
- **Costi:** dominio e hosting (anche gratuito, per esempio GitHub Pages), ma lavoro doppio con iOS.
- **Rischi:** aggiornamenti fuori dalla revisione possono far nascere problemi di classificazione; dipendenza dalla rete. **Non consigliata come strada principale.** Può servire più avanti per una **demo web** pubblica (PWA), non per lo store.

### D. Tauri 2 (mobile)
Contenitore con WebView di sistema e parte nativa in Rust.
- **Vantaggi:** pacchetti piccoli, sicurezza curata.
- **Svantaggi:** supporto mobile giovane, pochi plugin per giochi, serve Rust: in squadra nessuno lo usa.
- **Costi:** gratuito. **Rischi:** strumenti meno collaudati sugli store. **Non consigliato oggi.**

### E. Riscrivere il gioco in un motore nativo (Unity, Godot, Unreal) o con React Native
- **Vantaggi:** prestazioni migliori sui telefoni economici, strumenti per gli store maturi.
- **Svantaggi:** riscrittura completa (oltre 3.400 righe compatte, mappa, personaggi, sistemi di gioco): mesi di lavoro, e si perde la prova rapida nel browser con il kit.
- **Costi:** altissimi in tempo. **Rischi:** fermare tutto il resto. **Non consigliata**, salvo che le prove su telefoni veri mostrino che la WebView non regge (vedi "Conseguenze").

## Decisione (proposta)
**Opzione A: Capacitor 8** per iPhone e Android, con il gioco **tutto dentro l'app** e nessuna connessione necessaria. Il gioco continua a funzionare anche nel browser, così le prove con il kit non cambiano.

Configurazione di partenza proposta (da fare dopo il via libera del capo):
- `webDir`: la cartella prodotta dalla build (per esempio `www/`, decisione 0001), con `index.html`, `three.min.js` preso da `node_modules/three` (versione esatta 0.128.0), font `.woff2` con le loro licenze, `audio/voci/` e la pagina delle licenze.
- iOS: minimo iOS 15, solo iPhone all'inizio (niente iPad), solo orizzontale se il capo lo approva, barra di stato nascosta, manifesto della privacy con i motivi d'uso di UserDefaults.
- Android: `minSdk 24`, `targetSdk 36`, `android:appCategory="game"` (così il blocco dell'orientamento vale anche sui tablet con Android 16), modalità immersiva, tasto indietro gestito dal gioco, niente plugin con librerie native non allineate a 16 KB.
- Plugin: `@capacitor/app` (pausa, ripresa, tasto indietro), `@capacitor/preferences` o `@capacitor/filesystem` (salvataggi), `@capacitor/status-bar`, `@capacitor/splash-screen`, `@capacitor/screen-orientation` se serve; un plugin di sintesi vocale solo come riserva delle voci registrate.

## Conseguenze

### Cosa deve preparare la squadra fin da ora (anche prima del via libera, perché serve comunque e migliora il gioco anche nel browser)
1. **Build con uscita in una cartella e niente internet** (Rafele con Pasquale, decisione 0001): Three.js incluso come file locale o come modulo importato; via i tre `<script>` dai CDN e il `document.write`; font scaricati una volta e inclusi; un controllo nella build che fallisce se in `www/` compare un indirizzo `http(s)://` caricato all'avvio.
2. **Strato "piattaforma" unico** (Rafele progetta, ognuno lo usa nella sua zona): poche funzioni con lo stesso nome nel browser e nell'app, scelte in base a `window.Capacitor`:
   - salvataggio: `leggi(chiave)` e `scrivi(chiave, valore)` **asincroni**, con `localStorage` nel browser e Preferences o file nell'app. Il salvataggio va letto prima di mostrare "Continua" nel menu;
   - voce: `parla(testo)` con frasi registrate, poi `speechSynthesis`, poi plugin nativo;
   - ciclo di vita: `quandoPausa`, `quandoRiprende`, `quandoIndietro`;
   - informazioni sul dispositivo per la qualità automatica.
   Nessun'altra parte del codice deve chiamare direttamente `localStorage`, `speechSynthesis` o `window.claude`.
3. **Salvataggio**: tenere le due copie A/B di oggi (Ciro e Peppe), aggiungere un numero di versione del formato e una prova che passi da browser ad app (migrazione da `localStorage` al primo avvio). `window.claude` va tolto dalla versione per gli store (decisione del capo, vedi sotto).
4. **Pausa e ripresa**: quando l'app va in secondo piano aprire il menu di pausa; tasto indietro di Android = pausa o chiusura del pannello aperto; recupero automatico dopo `webglcontextlost`.
5. **Voci registrate prima di tutto** (Ciro, capo): il sistema `VREC` esiste già; su Android, senza voci registrate o plugin, il gioco è muto.
6. **Budget di memoria e prove su telefoni veri** (Pasquale): obiettivo proposto su qualità Media, da confermare con le misure: memoria JavaScript sotto 150 MB, texture sotto 100 MB, nessuna chiusura in 30 minuti di gioco su un Android da 3–4 GB e su un iPhone non recente. Limite di fotogrammi a 60 e opzione "risparmio batteria" a 30.
7. **Pagine nel menu**: "Privacy" e "Crediti e licenze" (Carmela per la grafica, Assuntina per i testi).
8. **Nomi sostituibili in un colpo solo**: per la decisione del capo i marchi e le persone reali si cambiano alla fine. Per non rischiare quel giorno, propongo a Rafele di raccogliere i nomi propri (marchi, squadre, calciatori, persone, varietà) in **un'unica tabella** nel codice, così il cambio finale è una modifica di una tabella e non di 150 righe sparse. I nomi restano quelli di oggi finché il capo non decide.
9. **Un numero di versione unico** (in `package.json`) usato dalla build, dall'app (numero di versione e di build), dal salvataggio e dai crediti.

### Cosa diventa più facile
- Prove su telefoni veri con TestFlight e test interni di Google Play.
- Salvataggi sicuri, voci su Android, tasto indietro, schermo intero.
- Avvio più veloce (niente download del motore) e funzionamento senza rete.

### Cosa diventa più difficile
- La build ha un passo in più (`npx cap sync`) e due progetti nativi da tenere aggiornati ogni anno (Xcode nuovo ad aprile, target Android nuovo ad agosto).
- Il salvataggio diventa asincrono: va cambiato con attenzione e con le prove.
- Per iOS serve un Mac (o un servizio cloud).

### Cosa va verificato
- Su un Android economico vero: fps, memoria e calore nella WebView. Se la WebView non regge nemmeno su Bassa dopo le ottimizzazioni di Pasquale, si riapre la decisione (opzione E o un motore grafico più nuovo).
- Su un iPhone vero: audio dopo una telefonata, interruttore silenzioso, ritorno dall'app dopo molto tempo, notch.
- I minimi di Capacitor 8 (iOS 15, API 24) e i plugin di sintesi vocale, sulla documentazione ufficiale (oggi verificati solo tramite ricerca).

### Decisioni che spettano al capo
1. Pacchetto: **A)** Capacitor per iPhone e Android (consigliato) **B)** prima solo Android con TWA, iPhone dopo.
2. Account: **A)** a nome tuo, persona fisica (più semplice; su Google serve il test con 12 tester per 14 giorni; su Apple compare il tuo nome) **B)** a nome di una società (serve il D-U-N-S e un sito; niente test dei 12 tester su Google secondo fonti di terzi).
3. Salvataggio su cloud: **A)** solo sul telefono per il lancio (più semplice, "nessun dato raccolto") **B)** cloud con iCloud e Google Play Games (più lavoro e dichiarazioni sulla privacy).
4. Orientamento: **A)** solo orizzontale (consigliato per un gioco di guida) **B)** orizzontale e verticale.
5. Guadagni: **A)** gioco gratuito senza pubblicità né acquisti al lancio (su Apple UE probabilmente non serve pubblicare indirizzo e telefono) **B)** a pagamento o con acquisti in-app (serve lo stato di "trader" con indirizzo e telefono pubblici nell'UE, e gli acquisti solo tramite Apple e Google).

## Aggiornamento dopo le risposte del capo (30/11/2026, Assuntina)
Le risposte sono nella decisione 0003. Cosa cambia rispetto alla configurazione proposta sopra:
- **Orientamento B** (orizzontale e verticale a scelta): su iOS si permettono verticale e orizzontale (non "solo orizzontale"); nell'app la scelta del giocatore si applica con il plugin `@capacitor/screen-orientation`, che diventa **necessario**; su Android resta `android:appCategory="game"`. Dettagli: `docs/store/orientamento.md`.
- **iPad:** resta "solo iPhone all'inizio", ma il gioco va provato su 1024×768, perché Apple chiede che le app iPhone girino anche su iPad (linee guida 2.4.1).
- **Salvataggi A** (solo sul telefono): nessun plugin cloud; `initCloud` e `window.claude` fuori dalla versione per gli store; informativa in `privacy/index.html` con "nessun dato raccolto".
- **Account A** (persona fisica): su Google Play test chiuso con 12 tester per 14 giorni; sull'App Store compare il nome del capo.
- **Modello economico B:** serve lo stato di trader UE e, se si sceglie l'acquisto "Gioco completo", un plugin acquisti senza servizi di terzi. Consiglio e domande in `docs/store/modello-economico.md`.

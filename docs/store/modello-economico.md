# Modello economico di Napoli Drive (scelta B del capo)

- Autrice: Assuntina (assuntina-store), pilastro Distribuzione. Prima versione: 30/11/2026.
- Nasce dalla decisione del capo `docs/decisioni/0003-scelte-del-capo-2026-11-30.md`, punto 9: **"gioco a pagamento o con acquisti"**.
- Legenda delle fonti: **[V]** verificato sulla pagina ufficiale il 30/11/2026; **[R]** solo da risultati di ricerca o fonti di terzi, perché la pagina ufficiale non è raggiungibile da questa sessione (`support.google.com`, `play.google.com`, `android-developers.googleblog.com`, `ec.europa.eu` sono bloccati); **[NV]** non verificato.
- Da riverificare prima di attivare le vendite: commissioni e regole sono cambiate tre volte nel 2026.

## In breve
- **Consiglio per il lancio: gioco gratis da scaricare, con un solo acquisto "Gioco completo"** (una volta sola, per sempre, ripristinabile). Niente valuta da comprare, niente pubblicità, niente acquisti a sorpresa (loot box). Così le scommesse restano finte per davvero: **nessun acquisto dà mai soldi del gioco**.
- In tutti e due i casi (a pagamento o con acquisti) il capo diventa **"trader"** nell'Unione europea: **indirizzo, telefono ed email compaiono nella scheda** dello store. Su Apple si può usare una casella postale con un documento che lo provi.
- Prima della prima vendita servono: contratto "app a pagamento" firmato, conto in banca, modulo fiscale americano (W-8BEN), e **un commercialista** per le tasse in Italia. L'IVA sulle vendite in Europa la versano Apple e Google.

---

## 1. Le strade possibili

### A. Gioco a pagamento (si paga prima di scaricare)
- **Come funziona:** prezzo fisso nello store (per esempio 4,99 €), nessun acquisto dentro il gioco.
- **Pro:** zero codice in più; nessun rischio di "comprare scommesse"; la dichiarazione privacy resta semplicissima; i giocatori sanno subito quanto spendono.
- **Contro:**
  - sui telefoni pochissimi comprano un gioco sconosciuto senza provarlo, e per di più 18+ e in dialetto: il pubblico è già piccolo;
  - su Google Play, con l'account personale, servono **12 tester per 14 giorni in un test chiuso**, e nei test chiusi **i tester devono comprare l'app** (gratis solo nel test interno) [R: support.google.com/googleplay/android-developer/answer/9845334, letto dai risultati di ricerca]. Si possono usare codici promozionali, ma è lavoro in più;
  - se poi si vuole passare a "gratis con acquisti", chi aveva già pagato va riconosciuto, e su Android non è semplice [NV].

### B. Gratis con acquisti nell'app
Due modi molto diversi:
- **B1. "Gioco completo" (consigliato).** Si scarica gratis una parte vera e completa del gioco; con **un solo acquisto non consumabile** si sblocca tutto il resto, per sempre e su tutti i telefoni dello stesso account. Apple lo prevede in modo esplicito: *"unlocking a full version"* tramite acquisto in-app [V: linee guida 3.1.1, https://developer.apple.com/app-store/review/guidelines/, pagina aggiornata il 16/10/2026].
- **B2. Oggetti o valuta da comprare (sconsigliato).** Pacchetti di euro del gioco, armi, macchine, vestiti a pagamento.
  - **No alla valuta**: nel gioco i soldi servono anche per scommettere (SISAL, cavalli, calcio virtuale, gratta e vinci). Vendere soldi del gioco vuol dire, di fatto, **vendere crediti per le scommesse**. Anche se le vincite non si possono incassare, diventa un "casinò sociale": classificazione più pesante, revisione più severa, possibili problemi di legge in alcuni paesi, e le nuove regole europee in arrivo (sezione 2.6).
  - Oggetti solo estetici (vestiti, colori) sarebbero possibili, ma oggi il gioco non è costruito per quello, e ogni acquisto in più va provato e mantenuto.

### C. Tutte e due (a pagamento più acquisti)
- Esempio: gioco a 4,99 € e poi un'espansione a pagamento.
- **Contro:** chi ha già pagato e si vede chiedere altri soldi lascia recensioni pessime. Si può valutare **più avanti**, per un'espansione vera (per esempio una zona nuova), mai al lancio.

### Attenzione: su Google Play la scelta "gratis" non si torna indietro
Un'app pubblicata gratis **non può più diventare a pagamento**: servirebbe un'app nuova con un identificativo nuovo. Il contrario (da pagamento a gratis) è permesso [R: support.google.com/googleplay/android-developer/answer/6334373, dai risultati di ricerca]. Su Apple il prezzo si cambia quando si vuole. **Va deciso prima del primo caricamento su Google Play**, anche solo per i test [NV: non ho trovato se vale già dal test interno; nel dubbio, decidere prima].

---

## 2. Obblighi (valgono per A, B e C)

### 2.1 Pagamenti solo tramite Apple e Google
- **Apple:** tutto ciò che sblocca funzioni o contenuti passa dall'acquisto in-app di Apple; vietati codici, chiavi di licenza o pagamenti propri [V: 3.1.1]. Serve un **modo per ripristinare** gli acquisti (pulsante "Ripristina acquisti") [V: 3.1.1, *"restore mechanism"*]. Gli acquisti devono essere **completi, visibili e provabili dal revisore** [V: 2.1(b)].
- **Apple, niente "demo":** *"Demos, betas, and trial versions of your app don't belong on the App Store"* [V: 2.2]. La parte gratis va presentata come gioco vero (per esempio "Napoli"), mai come "demo" o "prova".
- **Google:** i contenuti digitali si vendono solo con Google Play Billing [R: norme sui pagamenti di Google Play]. Libreria Play Billing **versione 8 o successiva**: la 7 non è più accettata per app nuove dal 31/08/2026 (proroga fino al 01/11/2026) [V: https://developer.android.com/google/play/billing/deprecation-faq]. Ogni acquisto va **confermato entro 3 giorni**, altrimenti Google lo rimborsa da solo e toglie lo sblocco [V: https://developer.android.com/google/play/billing/integrate].
- **Niente server nostro:** Google *consiglia molto* un server per verificare gli acquisti [V: pagina Billing sopra]. Per un acquisto unico da pochi euro, la verifica sul telefono con le funzioni di Apple (StoreKit 2) e di Google basta [NV: scelta da confermare con Rafele]; ci evita un server, costi e dati personali.
- **Plugin per Capacitor:** scegliere un plugin di acquisti **senza servizi di terzi** che raccolgono dati (per esempio niente RevenueCat, che manda i dati degli acquisti ai suoi server) [NV: plugin da scegliere e provare].

### 2.2 Dati del venditore pubblici nell'Unione europea (Digital Services Act)
- **Apple** [V: https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements]:
  - ognuno valuta se è "trader"; contano i ricavi da app a pagamento o acquisti in-app. Un hobbista senza intenzione di guadagnare *"may not be considered a trader"*;
  - per una persona fisica trader compaiono sulla scheda UE: **"Address or P.O. Box", telefono ed email**. Telefono ed email vengono verificati con un codice; per l'indirizzo serve un documento. Per una **casella postale** serve una prova che è tua (*"a receipt or bill"*);
  - chi non è trader: Apple avvisa i clienti UE che le tutele dei consumatori non si applicano ai contratti con lui.
  - Con la scelta B il capo **è trader**: va dichiarato prima di vendere.
- **Google** [R: blog di terzi, non confermato sulla pagina ufficiale]: tutti gli sviluppatori devono dichiarare lo stato di trader **entro il 01/02/2027**; per i trader con account personale **telefono e indirizzo pubblici dal 01/03/2027**. Non è chiaro se si possa usare un indirizzo diverso da casa. La pagina ufficiale dei contatti chiede, per gli account personali, nome, email e telefono verificati e un indirizzo [R: support.google.com/googleplay/android-developer/answer/10840893].
- **Proposta:** per non pubblicare l'indirizzo di casa, una **casella postale** o un **indirizzo di domiciliazione** (servizio a pagamento) e un **numero di telefono dedicato** al gioco.

### 2.3 Contratti, banca, commissioni e tasse
- **Apple, prima di vendere:** il titolare dell'account firma il **Paid Apps Agreement** (*"To sell your apps on the App Store or offer In-App Purchases, the Account Holder must sign the Paid Apps Agreement"*) [V: https://developer.apple.com/help/app-store-connect/manage-agreements/sign-and-update-agreements]; poi compila il **modulo fiscale degli Stati Uniti**, obbligatorio per tutti (*"All developers must complete a US tax form"*; fuori dagli USA di solito il **W-8BEN**, scelto con domande guidate) [V: https://developer.apple.com/help/app-store-connect/provide-tax-information/tax-forms-overview] e inserisce il conto in banca [R].
- **IVA: la versano Apple e Google.**
  - Apple vende in Italia e in Europa come **commissionario** (Apple Distribution International, Irlanda) e **riscuote e versa le tasse** sulle vendite ai clienti in Italia e negli altri paesi UE [V: Apple Developer Program License Agreement, Schedule 2, sezione 1 e Allegati A e B, versione del 29/10/2026, https://developer.apple.com/support/terms/apple-developer-program-license-agreement/].
  - Google riscuote e versa l'IVA sulle vendite ai clienti dell'UE [R: support.google.com/googleplay/android-developer/answer/138000].
  - I prezzi che si vedono nello store sono **IVA compresa**: a noi arriva il prezzo senza IVA, meno la commissione.
- **Commissioni Apple nell'UE dal 01/10/2026:** **26%** sugli acquisti in-app; **15%** per chi è iscritto allo **Small Business Program** [V: https://developer.apple.com/support/dma-and-apps-in-the-eu/]. Per il prezzo di un'app a pagamento la pagina non dà una percentuale separata [NV]. Fuori dall'UE: 15% con lo Small Business Program [V: https://developer.apple.com/app-store/small-business-program/].
- **Small Business Program:** sotto 1 milione di dollari l'anno; vale anche per chi è nuovo; **bisogna iscriversi** (non è automatico) dopo aver firmato il Paid Apps Agreement [V: pagina sopra].
- **Commissioni Google:** dal 30/06/2026 in Europa la commissione di servizio parte dal **10%** sul primo milione di dollari l'anno, con regole diverse per programmi, installazioni nuove e vecchie [R: blog Android Developers e pagina 112622, letti dai risultati di ricerca; le fonti non sono d'accordo]. Da ricontrollare nella Play Console prima di fissare il prezzo.
- **Tasse in Italia sul guadagno** [NV]: i soldi che arrivano da Apple e Google sono un reddito del capo. Se le vendite sono continue, probabilmente serve la **partita IVA** (per esempio il regime forfettario). **Serve un commercialista prima della prima vendita.** Non ho trovato una fonte ufficiale dell'Agenzia delle Entrate su questo caso: non è un consiglio fiscale.

### 2.4 Dichiarazioni negli store
- **Etichetta privacy (Apple) e "Sicurezza dei dati" (Google):** il pagamento si fa fuori dal gioco e noi non vediamo i dati di pagamento: *"it is not collected and does not need to be disclosed"* [V: https://developer.apple.com/app-store/app-privacy-details/]. Se lo sblocco resta solo sul telefono, possiamo restare a **"Nessun dato raccolto"** [V per Apple: i dati trattati solo sul dispositivo non sono "raccolti"; Google: [R] stesso principio].
- **Classificazione:** nel questionario Apple e in quello IARC (Google) si dichiarano gli **acquisti nell'app**. In Europa PEGI aggiunge l'avviso "Acquisti nel gioco" [R]. **Mai acquisti casuali (loot box):** in Brasile renderebbero l'app 18+ [V: https://developer.apple.com/news/?id=f5zj08ey], in Europa PEGI 16 o più [R] e la proposta europea li vieta ai minori (2.6).
- **Nota per il revisore** (Apple e Google): "Le scommesse sono finte; nessun acquisto dà soldi del gioco; le vincite non si possono incassare né scambiare."

### 2.5 Rimborsi
- **Apple** decide i rimborsi: il cliente può chiedere di annullare **entro 90 giorni** dal download, e quando Apple rimborsa, **la somma viene tolta a noi** [V: Schedule 2, sezione 6.3, versione del 29/10/2026]. Noi non possiamo rimborsare direttamente.
- **Google:** entro 48 ore il cliente chiede a Google; dopo, decide lo sviluppatore. Lo sviluppatore può rimborsare dalla Play Console (Gestione ordini); i rimborsi si tolgono dai pagamenti successivi [R: support.google.com/googleplay/android-developer/answer/2741495 e /googleplay/answer/2479637]. Serve una **regola di rimborso scritta** (proposta: "rimborso entro 14 giorni se il gioco non funziona sul tuo telefono").
- **Nel gioco:** se un acquisto viene rimborsato, il gioco toglie lo sblocco al successivo avvio con internet; **senza internet il gioco resta sbloccato** (meglio un rimborso furbo che un cliente onesto bloccato) [proposta, NV].

### 2.6 Minori e un gioco 18+
- Il gioco sarà **18+ (Apple) e PEGI 18 (Google)** (vedi `requisiti.md`, sezione 3).
- **Apple ferma da sola i download 18+** in Australia, Brasile e Singapore se l'età non è confermata (dal 24/02/2026) [V: https://developer.apple.com/news/?id=f5zj08ey].
- **Texas** (nuovi account dal 01/01/2026): verifica dell'età e consenso dei genitori per download, **acquisti** e cambi importanti dell'app dei minori, con API Apple per l'età [V: https://developer.apple.com/news/?id=2ezb6jhj, del 04/11/2025]; la legge è stata sospesa da un giudice a dicembre 2025 e di nuovo applicata da giugno 2026 [R: notizie Apple del 2025-2026 lette dai risultati di ricerca]. **Utah** (06/05/2026) e **Louisiana** (01/07/2026): fasce d'età condivise con l'app e permesso dei genitori per gli aggiornamenti importanti [V: https://developer.apple.com/news/?id=f5zj08ey, del 24/02/2026]. Google ha le sue API dell'età (Age Signals) [V: https://developer.android.com/newsletter/play-monthly/2026/content/january].
- **Unione europea:** l'11/11/2026 la Commissione ha proposto il **Digital Fairness Act** (COM(2026) 1100): prezzo in euro accanto a ogni valuta virtuale, loot box vietate ai minori, valute virtuali spente per i minori senza il permesso dei genitori. È **solo una proposta**, non ancora legge [R: comunicato IP/26/2407 e testo della proposta, letti dai risultati di ricerca].
- **Regole nostre, da subito:** niente offerte "a tempo" che mettono fretta, niente pulsanti ingannevoli, prezzo sempre in euro e ben visibile, nessun acquisto ripetibile, nessun premio a sorpresa.

### 2.7 Le scommesse restano finte, sempre
- Apple vieta di usare acquisti in-app per comprare crediti legati a **giochi con soldi veri** [V: 5.3.3]; Google vieta che un gioco d'azzardo simulato rimandi a scommesse vere [R: pagina 9877032, già in `requisiti.md`].
- **Regola per la squadra (Ciro per le regole del gioco, Rafele per la piattaforma):**
  1. nessun acquisto aggiunge soldi del gioco (`G.money` o la banca), bollette, gratta e vinci, quote migliori o vincite;
  2. le vincite delle scommesse non si convertono mai in nulla fuori dal gioco e non si scambiano tra giocatori;
  3. nessun collegamento a siti o app di scommesse vere; il marchio SISAL si cambia nella versione per gli store (tabella unica dei nomi, decisione 0003 punto 11);
  4. una prova automatica, quando ci saranno gli acquisti, che controlla che lo sblocco non tocchi soldi e scommesse.

---

## 3. Raccomandazione per il lancio

**B1: gratis da scaricare, con un solo acquisto "Gioco completo".**

Cosa resta gratis e cosa si sblocca lo decidono il capo e Gennaro con Ciro. Una proposta, solo per dare l'idea: gratis Napoli e le prime missioni; con l'acquisto Aversa, Frignano, il Maj Nott e tutto il resto. La parte gratis deve divertire da sola (regola Apple 2.2).

**Pro**
- Chiunque lo prova senza rischio: è il modo per farlo girare con il passaparola, a Napoli e fuori.
- Un solo prodotto da configurare, provare e mantenere sui due store.
- Nessuna valuta in vendita: le scommesse restano finte per davvero e le nuove regole europee sulle valute virtuali quasi non ci toccano.
- Su Google Play il test dei 12 tester per 14 giorni è gratis per i tester, e con i "tester con licenza" provano anche l'acquisto senza pagare [R].
- Si resta a "Nessun dato raccolto" se lo sblocco resta sul telefono.

**Contro**
- Lavoro tecnico in più: plugin acquisti in Capacitor, pulsante "Ripristina acquisti", sblocco che funziona anche senza internet, rimborsi, prove con gli account di prova di Apple (sandbox) e Google.
- Bisogna disegnare bene il confine tra gratis e completo (lavoro di Gennaro e Ciro).
- Su Google Play la scelta "gratis" è definitiva (vedi sopra).
- Come per A: stato di trader, contratti, banca e commercialista.

**Prezzo:** lo decide il capo. Per un gioco premium sul telefono i prezzi più comuni stanno tra 2,99 e 6,99 € [NV: stima, non una fonte]. Apple e Google mostrano già i prezzi IVA compresa in ogni paese.

**Quando:** l'acquisto si aggiunge **dopo** il pacchetto Capacitor e le prove su telefoni veri (decisione 0002), non prima. Fino ad allora nel codice non si cambia niente.

## 4. Domande per il capo
1. Modello al lancio: **A)** gratis con un solo acquisto "Gioco completo" (consigliato) **B)** a pagamento, senza acquisti **C)** a pagamento più espansioni.
2. Indirizzo pubblico nell'UE: **A)** casella postale o domiciliazione (consigliato) **B)** indirizzo di casa.
3. Paesi al lancio: **A)** solo Italia (o Italia e UE) all'inizio, così le leggi su età e acquisti di altri paesi (USA, Brasile, Australia) si affrontano dopo (consigliato) **B)** tutto il mondo da subito.

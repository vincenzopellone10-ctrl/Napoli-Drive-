# Requisiti per pubblicare Napoli Drive su App Store e Google Play

- Autrice: Assuntina (assuntina-store), pilastro Distribuzione
- Prima versione: 30/11/2026. Aggiornata il 30/11/2026 (secondo lavoro) dopo le scelte del capo (`docs/decisioni/0003-scelte-del-capo-2026-11-30.md`). Da riverificare prima di ogni invio agli store: le regole cambiano spesso.
- Legenda delle fonti: **[V]** verificato sulla pagina ufficiale il 30/11/2026; **[R]** verificato solo con risultati di ricerca o fonti di terzi, perché la pagina ufficiale non era raggiungibile da qui (`support.google.com` e `capacitorjs.com` sono bloccati dalla rete di questa sessione); **[NV]** non verificato, da controllare.

## In breve
- Servono due account: Apple **99 USD l'anno** (prezzo in euro mostrato all'iscrizione) e Google Play **25 USD una volta sola**. Per costruire l'app iPhone serve un **Mac** (o un Mac in affitto nel cloud).
- Il gioco va chiuso in un'app vera (consigliato Capacitor, vedi `docs/decisioni/0002-pacchetto-nativo.md`) con **tutto dentro**: motore Three.js, font e voci, senza scaricare niente da internet.
- Per i contenuti (droga come attività principale, scommesse simulate frequenti, armi, alcol) la classificazione attesa è **18+ su App Store** e **PEGI 18 su Google Play**. Servono informativa privacy, icone, schermate e descrizioni, e i test su telefoni veri (TestFlight; su Google Play, con un account personale, 12 tester per 14 giorni).
- **Scelte del capo (0003):** Capacitor, account a suo nome, salvataggi solo sul telefono, schermo orizzontale e verticale, gioco a pagamento o con acquisti. Documenti collegati in questa cartella: `modello-economico.md` (soldi, trader, tasse, rimborsi, minori), `privacy.md` (con la pagina `privacy/index.html`), `crediti-e-licenze.md` (con `crediti/index.html`), `grafica-store.md` (icone e schermate), `descrizioni.md` (testi IT/EN), `orientamento.md` (rotazione, notch, iPad), `prova-telefono.md` (ricetta per il telefono vero).

---

## 1. Account sviluppatore

### App Store (Apple Developer Program)
| Requisito | Dettaglio | Fonte |
|---|---|---|
| Costo | 99 USD l'anno, in valuta locale dove disponibile (in Italia storicamente 99 €/anno: **[NV]** per il 2026). Si rinnova ogni anno; se scade, l'app sparisce dallo store. | [V] https://developer.apple.com/support/enrollment/ |
| Persona fisica | Come venditore compare il **nome legale** del titolare (niente soprannomi o nomi di fantasia). Carta di credito intestata a sé, altrimenti chiedono un documento. | [V] stessa pagina |
| Organizzazione (società) | Serve un'entità legale, il **numero D-U-N-S** (gratuito nella maggior parte dei paesi), email con il dominio della società e un sito pubblico funzionante. Al posto del nome della persona compare il nome della società. | [V] stessa pagina |
| UE: stato di "trader" (Digital Services Act) | Va dichiarato se si è "trader" (attività commerciale). Se sì, sull'App Store UE compaiono **indirizzo (o casella postale, con un documento che lo provi), telefono ed email**, verificati. Dal 17/02/2025 le app senza questa dichiarazione sono tolte dall'App Store UE. Con il modello B scelto dal capo (a pagamento o con acquisti) **si è trader**: dettagli in `modello-economico.md`, 2.2. | [V] https://developer.apple.com/news/upcoming-requirements/ ; [V] https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements (riletta il 30/11/2026) |

### Google Play (Play Console)
| Requisito | Dettaglio | Fonte |
|---|---|---|
| Costo | 25 USD una tantum (per account, non per app). | [R] https://support.google.com/googleplay/android-developer/answer/6112435 (letto dai risultati di ricerca) |
| Verifica dell'identità | Documento d'identità e carta di credito con il nome legale. | [R] stessa pagina |
| Account personale: test obbligatorio | Gli account personali creati dopo il 13/11/2023 devono fare un **test chiuso con almeno 12 tester iscritti senza interruzioni per 14 giorni** prima di poter chiedere la pubblicazione. | [R] https://support.google.com/googleplay/android-developer/answer/14151465 |
| Account organizzazione | Secondo fonti di terzi è esente dal test dei 12 tester, ma richiede il D-U-N-S (anche 30 giorni per ottenerlo). | [R] blog di terzi, **[NV]** sulla pagina ufficiale |

---

## 2. Pacchetto nativo e versioni minime

| Requisito | App Store | Google Play | Fonte |
|---|---|---|---|
| Strumenti per costruire | **Xcode 26 o successivo** con l'SDK di iOS 26 (obbligatorio dal 28/04/2026). Xcode gira solo su macOS: serve un Mac o un servizio cloud con Mac. | Android Studio; formato **AAB** (Android App Bundle) firmato. | [V] https://developer.apple.com/news/upcoming-requirements/ ; AAB: [NV] |
| Versione minima di sistema | Dal 09/09/2026 le app devono richiedere almeno iOS 13. Con Capacitor 8 il minimo è **iOS 15**. | Con Capacitor 8 il minimo è **Android 7.0 (API 24)**. | [V] Apple come sopra; Capacitor: [R] https://capacitorjs.com/docs/updating/8-0 |
| Versione "target" | — | Dal **31/08/2026** nuove app e aggiornamenti devono avere come target **Android 16 (API 36)**; proroga possibile fino al 01/11/2026. | [V] https://developer.android.com/google/play/requirements/target-sdk |
| Codice scaricato da internet | Vietato scaricare o eseguire codice che cambia le funzioni dell'app (regola 2.5.2): l'app deve essere **autosufficiente**. Three.js da CDN va quindi incluso nel pacchetto. | Il motore incluso serve anche per funzionare senza rete. | [V] https://developer.apple.com/app-store/review/guidelines/ (2.5.2) |
| "Non un sito impacchettato" | Regola 4.2: l'app deve essere più di un sito web impacchettato. Un gioco 3D completo e offline la rispetta; un'app che carica una pagina da internet rischia il rifiuto. | — | [V] linee guida Apple, 4.2 |
| Manifesto della privacy | Obbligatorio dal 01/05/2024 dichiarare i motivi d'uso di certe API (per esempio UserDefaults, usato dal salvataggio Preferences di Capacitor). | — | [V] https://developer.apple.com/news/upcoming-requirements/ |
| Pagine di memoria da 16 KB | — | Le app con target Android 15+ devono supportare pagine da 16 KB; dal **01/02/2027** gli aggiornamenti che non le supportano sono bloccati. Riguarda solo il codice nativo (.so): Capacitor puro non ne ha, ma ogni plugin nativo va controllato. | [V] https://developer.android.com/guide/practices/page-sizes |
| Schermo intero e bordi | — | Con target Android 16 non si può più disattivare il "bordo a bordo" (edge-to-edge): il gioco deve rispettare notch e barre di sistema. | [V] https://developer.android.com/about/versions/16/behavior-changes-16 |
| Orientamento a scelta del giocatore (0003, punto 8) | Nel browser e nella WebView di Android `screen.orientation.lock()` non esiste: nell'app il blocco si fa con un plugin nativo, nel browser con un avviso "gira il telefono". Dettagli e prove: `orientamento.md`. | Idem. | [V] dati di compatibilità di MDN (`mdn/browser-compat-data`), 30/11/2026 |
| Orientamento su tablet | Se l'app supporta iPad servono schermate iPad e deve funzionare bene su iPad. Anche un'app solo iPhone deve girare su iPad *"whenever possible"* (2.4.1). | Con target Android 16, sugli schermi grandi (≥ 600 dp) il blocco dell'orientamento viene **ignorato**, **tranne per i giochi** che dichiarano `android:appCategory="game"`. | [V] pagina Android 16 sopra; Apple: [V] pagina delle schermate (sez. 4) |
| Tasto "indietro" | — | Con target Android 16 è attiva l'animazione "indietro predittiva" e `onBackPressed` non viene più chiamato: il gioco deve gestire il tasto indietro (per esempio aprire la pausa) con le API nuove. | [V] pagina Android 16 sopra |
| Crittografia (export) | Dichiarazione di conformità all'esportazione: un gioco che usa solo HTTPS di sistema di norma è esente (`ITSAppUsesNonExemptEncryption = NO`). | — | [NV] |

---

## 3. Contenuti e classificazione per età

### App Store (nuovo sistema 4+, 9+, 13+, 16+, 18+; questionario obbligatorio aggiornato entro il 31/01/2026)
Dalla tabella ufficiale delle classificazioni:
| Contenuto | Poco frequente | Frequente | Napoli Drive |
|---|---|---|---|
| Alcol, tabacco, droghe (uso o riferimenti) | 13+ | **18+** | Frequente (consegne, coltivazione, canne, sbronze) |
| Gioco d'azzardo simulato | 13+ | **18+** | Frequente (SISAL: scommesse, cavalli, gratta e vinci) |
| Violenza realistica | 13+ | 18+ | Probabilmente "poco frequente" o cartoonesca (personaggi a blocchi, sangue): da valutare |
| Armi | 9+ | 13+ | Frequente |
| Volgarità e umorismo crudo | 9+ | 13+ | Frequente |
| Violenza grafica prolungata o sadica | **non classificabile = non pubblicabile** | | Da evitare sempre |

**Risultato atteso: 18+.** Fonti: [V] https://developer.apple.com/help/app-store-connect/reference/age-ratings ; [V] https://developer.apple.com/news/upcoming-requirements/ (31/01/2026). Nota: in Australia anche il gioco d'azzardo simulato "poco frequente" vale R 18+.

Regole di revisione Apple da rispettare [V] https://developer.apple.com/app-store/review/guidelines/:
- **1.4.3**: vietate le app che *incoraggiano* il consumo di droghe illegali, tabacco o alcol in eccesso. Il gioco può parlarne (esistono precedenti come giochi di coltivazione e GTA Chinatown Wars), ma non deve glorificarlo né dare istruzioni reali.
- **1.1.2**: vietate rappresentazioni realistiche di persone uccise, mutilate o torturate.
- **5.3.3 e 5.3.4**: niente soldi veri. Le scommesse devono restare **finte**, senza acquisti per comprare crediti di gioco d'azzardo.
- **5.2.1**: niente marchi, opere protette o nomi di terzi senza permesso (vedi `stato-attuale.md`, sezione G).
- **3.1.1**: se un giorno si vende qualcosa dentro il gioco (valuta, livelli, contenuti premium), si usa solo l'acquisto in-app di Apple. Con il modello B: un solo acquisto "Gioco completo", mai valuta né acquisti casuali (`modello-economico.md`).

### Google Play (questionario IARC, che dà PEGI in Europa e USK in Germania)
| Requisito | Dettaglio | Fonte |
|---|---|---|
| Classificazione | Questionario IARC obbligatorio nella Play Console. In Europa: gioco d'azzardo simulato = **PEGI 18** (dal 2020); riferimenti a droghe = almeno PEGI 16, PEGI 18 se il consumo è glorificato. | [R] analisi Osborne Clarke (05/2026), pegi.info; **[NV]** sul testo dei criteri PEGI |
| Nuovi criteri PEGI 2026 | Da giugno 2026 gli acquisti casuali a pagamento (loot box) danno PEGI 16. Non ci riguarda finché non si vende niente. | [R] stesse fonti |
| Droghe | Vietato facilitare la vendita reale di droghe o marijuana; vietato rappresentare o incoraggiare il consumo **da parte di minori**. Nella **scheda dello store** (icona, schermate, testo) niente uso illecito di droghe: deve essere adatta a tutti. | [R] https://support.google.com/googleplay/android-developer/answer/9878810 (dai risultati di ricerca) |
| Gioco d'azzardo | Soldi veri solo con licenza; un gioco simulato non deve rimandare a casinò o scommesse reali. | [R] https://support.google.com/googleplay/android-developer/answer/9877032 |

---

## 4. Icone, schermate e testi della scheda

### App Store
| Cosa | Dettaglio | Fonte |
|---|---|---|
| Schermate iPhone | Almeno 1, al massimo 10, per "iPhone con Dynamic Island". In orizzontale **2556×1179** o **2622×1206** px (in verticale le stesse misure girate). JPEG o PNG senza trasparenza. | [V] https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications |
| Schermate iPad | Solo se l'app supporta iPad: 2752×2064 o 2732×2048 px. | [V] stessa pagina |
| Icona | 1024×1024 px senza trasparenza. | [NV] |
| Testi | Nome (max 30 caratteri), sottotitolo, descrizione, parole chiave, URL di supporto, **URL dell'informativa privacy**. | Privacy: [V] linee guida 5.1.1; il resto [NV] |
| Video di anteprima | Facoltativo. | [NV] |

### Google Play
| Cosa | Dettaglio | Fonte |
|---|---|---|
| Icona | 512×512 px, PNG a 32 bit con trasparenza, max 1024 KB. | [R] https://support.google.com/googleplay/android-developer/answer/9866151 |
| Immagine in evidenza | **Obbligatoria**: 1024×500 px, JPEG o PNG a 24 bit senza trasparenza. | [R] stessa pagina |
| Schermate | Fino a 8 per tipo di dispositivo; il minimo varia secondo le fonti (2 o 4): **[NV]**. | [R] stessa pagina |
| Testi | Nome (max 30 caratteri), descrizione breve (max 80), descrizione completa (max 4000). | [NV] |

Attenzione per entrambi: le schermate e l'icona **non devono mostrare droga consumata**, marchi reali o persone reali. Scegliere guida, città, inseguimenti, personaggi comici. Apple chiede metadati adatti a tutti (4+) anche per un gioco 18+ [V: linee guida 2.3.8]. Elenco di lavoro: `grafica-store.md`; testi: `descrizioni.md`.

---

## 5. Privacy e dichiarazioni sui dati
| Requisito | App Store | Google Play | Fonte |
|---|---|---|---|
| Informativa privacy | **Obbligatoria per tutte le app**: link nella scheda e **dentro l'app**, facile da trovare. Deve dire quali dati si raccolgono, come e perché. | Obbligatoria (link nella Play Console e nell'app). | Apple: [V] linee guida 5.1.1; Google: [R] |
| Dichiarazione sui dati | "Etichetta privacy" in App Store Connect. Se il gioco non manda dati fuori dal telefono si può dichiarare **"Nessun dato raccolto"**. | Modulo **"Sicurezza dei dati"** obbligatorio per pubblicare; i dati che restano sul telefono non contano come "raccolti". | Apple: [NV] sulla pagina; Google: [R] https://support.google.com/googleplay/android-developer/answer/10787469 |
| Condivisione con terzi | Va dichiarato e chiesto il consenso per ogni dato mandato a terzi, **anche a servizi di intelligenza artificiale** (5.1.2). | Idem nel modulo. | [V] linee guida 5.1.2 |
| Accesso con account | Se un giorno si aggiunge un login con Google o Facebook, va offerto anche un accesso equivalente che rispetti la privacy (4.8), e la cancellazione dell'account dall'app. | — | [V] linee guida 4.8; cancellazione account: [NV] |
| GDPR (UE) | I font di Google caricati da internet mandano l'indirizzo IP a Google: da evitare includendo i font nel pacchetto. | idem | [NV] (indicazione basata sulla giurisprudenza tedesca del 2022) |
| Testo pronto | Bozza dell'informativa per un gioco che salva solo sul telefono: `privacy.md` e la pagina pubblica `privacy/index.html` (mancano nome ed email del capo). | idem | — |

---

## 6. Licenze di terze parti (cosa va citato nei crediti dell'app)
| Componente | Licenza | Obbligo | Fonte |
|---|---|---|---|
| Three.js r128 (0.128.0) | MIT | Includere il testo della licenza e il copyright nei crediti o in un file "Licenze" dentro l'app. | [V] `node_modules/three/LICENSE` |
| Font Anton, Bangers, Barlow Condensed | SIL Open Font License 1.1 | Si possono includere nell'app; il testo della licenza va distribuito con i font. | [V] https://github.com/google/fonts (cartelle `ofl/anton`, `ofl/bangers`, `ofl/barlowcondensed`) |
| Font Special Elite | Apache 2.0 | Includere la licenza. | [V] https://github.com/google/fonts (`apache/specialelite`) |
| Capacitor e plugin ufficiali | MIT | Includere la licenza. | [NV] |
| terser | BSD | Solo strumento di sviluppo, non finisce nell'app: nessun obbligo nell'app. | [NV] |
| Dati di OpenStreetMap | ODbL | Oggi **non usati** (nessuna traccia nel codice). Se si useranno: "© OpenStreetMap contributors" nei crediti. | VISIONE.md |
| Voci registrate (`audio/voci/`) | — | Per ogni voce di persona reale serve una **liberatoria scritta** (consenso all'uso della voce in un prodotto commerciale). | [NV] |
| Pagina pronta | — | `crediti/index.html` con i testi completi di MIT, OFL 1.1 e Apache 2.0; dettagli in `crediti-e-licenze.md`. | [V] testi presi dagli originali il 30/11/2026 |

---

## 7. Test interni prima della pubblicazione
| Cosa | App Store | Google Play | Fonte |
|---|---|---|---|
| Test su telefoni veri | **TestFlight**: test interni (membri del team) e test esterni (fino a migliaia di persone, la prima build esterna passa una revisione breve). | Test interno (fino a 100 persone, subito), test chiuso, test aperto. Con account personale: **12 tester per 14 giorni** prima della produzione. | Apple: [NV]; Google: [R] pagina 14151465 |
| Revisione | Revisione umana di ogni versione; con contenuti per adulti conviene una **nota per il revisore** che spiega il tono comico e che le scommesse sono finte. | Revisione automatica e umana; i primi invii di un account nuovo possono richiedere giorni. | [NV] |

---

## 8. Riepilogo dei costi (stima)
| Voce | Costo | Note |
|---|---|---|
| Apple Developer Program | 99 USD/anno | [V] |
| Google Play Console | 25 USD una volta | [R] |
| Mac per costruire l'app iPhone | da 0 € (Mac di un amico, servizio cloud con minuti gratuiti) a circa 700 € (Mac mini) | Prezzi e minuti gratuiti dei servizi cloud: [NV] |
| Telefoni di prova | un Android economico (150–200 €) e un iPhone usato non recente (150–250 €) | Stima, [NV] |
| Informativa privacy | 0 € (pagina su GitHub Pages) | Testo da scrivere con cura; una revisione legale è consigliata ma facoltativa |
| Revisione legale di marchi e persone reali | facoltativa, prezzo variabile | Solo se si tengono nomi reali |

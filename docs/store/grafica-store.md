# Icone, immagini e schermate da produrre per gli store

- Autrice: Assuntina (assuntina-store). Prima versione: 30/11/2026.
- Vale con le scelte del capo della decisione 0003: Capacitor, **orizzontale e verticale** a scelta del giocatore (punto 8), gioco 18+.
- Legenda delle fonti come in `requisiti.md`: [V] verificato il 30/11/2026, [R] solo da ricerca (le pagine di aiuto di Google non sono raggiungibili da qui), [NV] non verificato.

## In breve
- Da produrre: **1 icona** (da cui si ricavano tutte le misure), **1 immagine in evidenza** per Google Play, **6–8 schermate** in orizzontale (più, facoltative, 3–4 in verticale), e la **schermata di avvio**. Video facoltativo, dopo.
- Le schermate si fanno **solo con la versione per gli store** (nomi di fantasia al posto di marchi e persone reali, tabella unica di Rafele): per legge di Apple devono andare bene **per tutte le età**, anche se il gioco è 18+.
- Chi: Nunzia (icona, immagini), Carmela (testi sulle schermate, schermata di avvio), Assuntina (misure, controllo finale), il capo (approva).

---

## 1. Regole che valgono per tutto
- **Adatte a tutti (4+), anche se il gioco è 18+.** Apple: *"make sure your app and in-app purchase icons, screenshots, and previews adhere to a 4+ age rating even if your app is rated higher"*; per esempio niente *"gun pointed at a specific character"* [V: linee guida 2.3.8, https://developer.apple.com/app-store/review/guidelines/]. Google: nella scheda niente uso di droghe [R: già in `requisiti.md`, sezione 3].
- **Quindi mai nelle immagini:** droga, canne, piantine, "pezzi", bevute e vomito, armi puntate su persone, sangue, SISAL e scommesse, marchi veri (Telegram, Red Bull, Coca-Cola, Rolex, Ferrari, Fiat, ANM, Polizia di Stato), nomi e volti di persone vere, calciatori e squadre vere.
- **Sì:** guida per Napoli, panorami (golfo, Vesuvio, Castel dell'Ovo, Plebiscito, Toledo, Aversa), inseguimenti con la polizia **di fantasia**, personaggi comici, il telefono del gioco con app di fantasia, la notte con le luci, il barbiere, i negozi.
- **Le schermate mostrano il gioco vero**, non solo il titolo o la schermata di avvio [V: 2.3.3]. Si possono aggiungere scritte sopra (per esempio "Guida per tutta Napoli").
- **Niente prezzi, "gratis", "n. 1"** o nomi di altri giochi (GTA compreso) in nome, sottotitolo, schermate [V: 2.3.7].
- **Sempre senza trasparenza** (tranne l'icona di Google), JPEG o PNG.

## 2. App Store (Apple)
| Cosa | Misure e regole | Fonte |
|---|---|---|
| Icona | **1024×1024 px**, PNG, quadrata, **senza trasparenza** e senza angoli arrotondati (li mette il sistema). Con Xcode 26 si può fare a livelli con Icon Composer; varianti scura, chiara e colorata facoltative. | [NV]: la pagina ufficiale "App icons" non si legge da qui |
| Schermate iPhone | Da **1 a 10**. Formato "iPhone con Dynamic Island": in orizzontale **2556×1179** o **2622×1206** px (in verticale le stesse misure girate). | [V] https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications (verificata il 30/11/2026, primo lavoro) |
| Schermate iPad | **Solo se l'app è anche per iPad**: 2752×2064 o 2732×2048 px. All'inizio proponiamo **solo iPhone**: niente schermate iPad. | [V] stessa pagina |
| Video di anteprima | Facoltativo. Da fare dopo il lancio. | [NV] |
| Schermata di avvio | La fa l'app (Capacitor, plugin Splash Screen): sfondo scuro `#0b0912` e logo al centro, che funzioni **in orizzontale e in verticale**. | [NV] |

## 3. Google Play
| Cosa | Misure e regole | Fonte |
|---|---|---|
| Icona | **512×512 px**, PNG a 32 bit (trasparenza permessa), massimo 1024 KB. Google aggiunge da solo angoli e ombra: niente bordi già arrotondati. | [R] support.google.com/googleplay/android-developer/answer/9866151 |
| Immagine in evidenza | **Obbligatoria**: **1024×500 px**, JPEG o PNG a 24 bit senza trasparenza. Il centro deve restare leggibile anche tagliato. | [R] stessa pagina |
| Schermate telefono | Da 2 a 8. Per i giochi conviene **almeno 3 in orizzontale 16:9, 1920×1080** o più (servono per essere messi in evidenza). | [R] stessa pagina e guide di terzi del 2026 (le fonti non sono d'accordo sul minimo: 2 o 4) |
| Schermate tablet | Facoltative; se il gioco funziona bene sui tablet, 16:9 tra 1080 e 7680 px. | [R] |
| Icona adattiva (dentro l'app) | Primo piano e sfondo separati, 108×108 dp con la parte importante nei 66 dp centrali. La crea Android Studio dall'icona. | [NV] |

## 4. Cosa produrre (elenco di lavoro)
| N. | Cosa | Chi |
|---|---|---|
| 1 | **Icona** 1024×1024 (da cui si ricavano la 512 di Google e quelle dell'app). Idea: un'auto o un motorino di fronte con il Vesuvio dietro, colori del gioco (giallo `#ffc24a` su notte `#0b0912`), **senza scritte** (a 60 px non si leggono). | Nunzia, capo approva |
| 2 | **Immagine in evidenza** 1024×500: panorama del golfo al tramonto con un'auto in corsa e il titolo "Napoli Drive". | Nunzia, Carmela |
| 3 | **Schermata di avvio** (logo su sfondo scuro, per orizzontale e verticale). | Carmela |
| 4 | **8 schermate in orizzontale** in due misure: 2556×1179 (Apple) e 1920×1080 (Google). Scene nella tabella sotto. | Nunzia (scena), Carmela (scritte) |
| 5 | **3–4 schermate in verticale** (facoltative), 1179×2556, per mostrare che si gioca anche così. | Carmela |
| 6 | **Video** di 15–30 s (facoltativo, dopo il lancio). | — |

### Le 8 scene proposte (nei punti fissi del kit, `tests/kit.cjs`, regola C7)
| N. | Scena | Scritta proposta |
|---|---|---|
| 1 | Via Toledo, in macchina, di giorno (`toledo`) | "Guida per tutta Napoli" |
| 2 | Plebiscito al tramonto (`plebiscito`) | "La città vera, strada per strada" |
| 3 | Inseguimento con la polizia di fantasia (`quartieri`) | "Scappa nei vicoli" |
| 4 | Castel dell'Ovo e il golfo (`castelovo`) | "Il mare, il Vesuvio, il sole" |
| 5 | Chiaia di notte, luci e bloom (`chiaia`) | "Napoli di notte" |
| 6 | Arco dell'Annunziata, ingresso di Aversa (`aversa`) | "Fino ad Aversa e Frignano" |
| 7 | Un personaggio comico in un dialogo (testo in dialetto, senza droga né marchi) | "Gente che parla come mangia" |
| 8 | Barbiere o negozio di vestiti | "Fatti bello, poi fatti vedere" |

## 5. Come si fanno le schermate
- **Meglio dal telefono vero** (iPhone recente per 2556×1179) con la qualità **Alta**: il browser di prova non ha scheda grafica e le immagini escono diverse e più lente. In alternativa, dal browser di prova con il kit a dimensione esatta (`k.open({w,h,q:2})` e `k.shot`), controllando colori e ombre.
- Nascondere il contatore fps e le notifiche; HUD pulito (meno pulsanti possibile).
- **Prima** si attiva la versione con i nomi di fantasia (tabella unica dei nomi, Rafele, decisione 0003 punto 11). Le schermate fatte oggi non vanno bene per gli store.
- Ogni schermata si controlla con l'elenco del punto 1 (droga, armi, marchi, persone). La controlla Assuntina prima di caricarla.

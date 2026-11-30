# Crediti e licenze

- Autrice: Assuntina (assuntina-store). Prima versione: 30/11/2026, partita da `707bfbe`.
- Pagina pronta: `crediti/index.html` (italiano con titoli anche in inglese, nessuna risorsa esterna, 21 KB). Contiene i **testi completi** delle licenze, presi dagli originali: `node_modules/three/LICENSE` e i file `OFL.txt` e `LICENSE.txt` del repository ufficiale `google/fonts` (scaricati il 30/11/2026 da raw.githubusercontent.com).
- Lo script che la rigenera è nello scratchpad (`assuntina/tools/crediti.py`); se servirà di nuovo (per esempio quando si aggiunge Capacitor) propongo di spostarlo in `tools/` (regola F1).

## In breve
- Oggi nel gioco ci sono **un motore** (Three.js, licenza MIT) e **quattro caratteri** (Anton, Bangers, Barlow Condensed con licenza OFL 1.1; Special Elite con licenza Apache 2.0). Tutte permettono di usarli in un gioco a pagamento, a patto di **distribuire il testo della licenza e il copyright**: la pagina serve a questo.
- Manca il collegamento dal gioco (Carmela, voce "Crediti e licenze" nel menu e nelle Impostazioni) e la copia della pagina nel pacchetto (Rafele, cartella `www/`).

## 1. Cosa c'è nel gioco e cosa chiede ogni licenza
| Componente | Licenza e copyright | Cosa dobbiamo fare |
|---|---|---|
| three.js r128 (0.128.0) | MIT, "Copyright © 2010-2021 three.js authors" | Copyright e testo della licenza in tutte le copie: fatto nella pagina. Il file `node_modules/three/build/three.min.js` comincia con il commento `@license … SPDX-License-Identifier: MIT` (controllato): se la build lo ricomprime o lo unisce al gioco (esbuild, decisione 0001), quel commento va tenuto. |
| Anton (Vernon Adams) | OFL 1.1, "Copyright 2020 The Anton Project Authors" | Testo della licenza insieme ai caratteri: nella pagina e, quando i font entrano nel pacchetto, un `OFL.txt` accanto ai file. Non si possono vendere i font da soli (nel gioco va bene). |
| Bangers (Vernon Adams) | OFL 1.1, "Copyright 2010 The Bangers Project Authors" | Come sopra. |
| Barlow Condensed (Jeremy Tribby) | OFL 1.1, "Copyright 2017 The Barlow Project Authors" | Come sopra. |
| Special Elite (Astigmatic) | Apache 2.0, "Copyright (c) 2010 by Brian J. Bonislawsky DBA Astigmatic (AOETI)" | Copia della licenza Apache: fatto. Nessun file NOTICE nel repository ufficiale. |

Fonti: [V] `node_modules/three/LICENSE`; [V] https://github.com/google/fonts, cartelle `ofl/anton`, `ofl/bangers`, `ofl/barlowcondensed`, `apache/specialelite` (file di licenza e `METADATA.pb`), letti il 30/11/2026.

**Buona notizia per Rafele e Pasquale:** nessuno dei tre font OFL ha un "Reserved Font Name" (controllato nelle righe di copyright). Quindi si possono **ridurre ai soli caratteri usati e convertire in woff2** senza cambiare il loro nome.

**Quali font si usano davvero** (ricerca nel sorgente, 30/11/2026): Bangers (`--display`), Barlow Condensed (`--ui`, pesi 500–800), Anton e Special Elite nella schermata iniziale (`#gT`, `#gS`, `#gL` e la locandina disegnata in `fitFont`). Servono tutti e quattro.

## 2. Cosa non serve citare
- **terser** (compressione nella build) e **Playwright/Chromium** (prove): strumenti di lavoro, non finiscono nel gioco.
- **Musica, suoni, texture, modelli:** generati dal codice del gioco, nessun file di terzi.
- **Mappe:** nessun dato di OpenStreetMap o di altri. Se un giorno si usano: "© OpenStreetMap contributors" (licenza ODbL) nella pagina.

## 3. Da aggiungere quando arriveranno
| Quando | Cosa aggiungere alla pagina |
|---|---|
| Pacchetto Capacitor (decisione 0002) | Capacitor e i plugin usati (licenza MIT [NV]: da leggere nei loro `LICENSE` al momento) |
| Plugin per gli acquisti (modello B1) | La sua licenza; scegliere un plugin senza servizi di terzi (`modello-economico.md`, 2.1) |
| Voci registrate (`audio/voci/`) | Il nome di chi presta la voce, se vuole; serve comunque la liberatoria scritta (stato-attuale H3) |
| Musica o suoni presi da fuori | Autore e licenza di ogni file; meglio solo licenze che permettono l'uso commerciale |

## 4. Come si collega al gioco (per Carmela e Rafele)
- Voce **"Crediti e licenze"** nel menu iniziale (accanto a "Da un'idea sballata di Vincenzo Pellone", `#mCredit`) e nelle **Impostazioni**, insieme a "Privacy".
- Aprire la pagina **dentro il gioco** (pannello con `iframe`, tasto "Chiudi" da almeno 44 px), con l'indirizzo completo `crediti/index.html`: funziona anche senza rete e non chiude la partita.
- Rafele: nella build copiare `crediti/` e `privacy/` nella cartella del pacchetto, e far fallire la build se mancano.

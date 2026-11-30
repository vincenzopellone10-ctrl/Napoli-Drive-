# Informativa sulla privacy: bozza, istruzioni e dichiarazioni per gli store

- Autrice: Assuntina (assuntina-store). Prima versione: 30/11/2026.
- Vale per la scelta del capo "salvataggi solo sul telefono" (decisione 0003, punto 7) e per il modello B (punto 9), finché non ci sono acquisti.
- Pagina pubblica: `privacy/index.html` (italiano e inglese, nessuna risorsa esterna). **Il testo valido è quello della pagina**: qui sotto c'è la stessa versione italiana con le note. Chi cambia uno dei due cambia anche l'altro.
- Legenda delle fonti come in `requisiti.md`: [V] verificato il 30/11/2026, [R] solo da ricerca, [NV] non verificato.

## In breve
- Il gioco **non raccoglie dati**: niente account, pubblicità, statistiche, tracciamento; salvataggi e impostazioni restano sul telefono. Negli store si dichiara **"Nessun dato raccolto"**.
- Prima di usarla il capo deve scrivere **nome e cognome** e un'**email di contatto** (meglio una dedicata al gioco) al posto delle parentesi quadre, poi togliere il riquadro rosso "BOZZA".
- L'indirizzo da mettere negli store sarà `…/privacy/` sul sito GitHub Pages del progetto, appena la pagina arriva sul ramo pubblicato.

## 1. Perché serve e cosa deve dire
- **Apple, regola 5.1.1(i)** [V: https://developer.apple.com/app-store/review/guidelines/]: *"All apps must include a link to their privacy policy in the App Store Connect metadata field and within the app in an easily accessible manner."* L'informativa deve dire quali dati si raccolgono e come, con chi si condividono, per quanto si tengono e come chiederne la cancellazione.
- **Apple, scheda dell'app** [V: https://developer.apple.com/app-store/app-privacy-details/]: l'indirizzo dell'informativa è obbligatorio (*"Privacy Policy (Required): The URL to your publicly accessible privacy policy"*).
- **Google Play:** obbligatoria per tutte le app, link nella Play Console e nell'app [R: già in `requisiti.md`, sezione 5].
- **GDPR:** il gioco non tratta dati personali; li tratta solo se qualcuno ci scrive un'email. Per questo l'informativa nomina il titolare e un contatto. Una revisione di un legale è consigliata ma non obbligatoria [NV].

## 2. Dove si pubblica e come si collega al gioco
- **Sul sito:** `privacy/index.html` nella radice del repository. GitHub Pages è attivo sul repository (`has_pages: true` dall'API di GitHub, 30/11/2026), ma da qui non ho potuto vedere da quale ramo e cartella pubblica [NV]. Se pubblica la radice di `main`, l'indirizzo sarà `https://vincenzopellone10-ctrl.github.io/Napoli-Drive-/privacy/`. **Va aperto dal telefono e controllato dopo il passaggio su `main`**, prima di scriverlo negli store.
- **Nell'app:** la stessa pagina va copiata nel pacchetto (cartella `www/` della decisione 0001, compito di Rafele nella build) e aperta **dal gioco senza internet**:
  - nel menu iniziale e nelle Impostazioni, due voci: "Privacy" e "Crediti e licenze" (Carmela);
  - consiglio: aprirla dentro un pannello del gioco (per esempio un `iframe` in un `.ov` con il tasto "Chiudi"), così la partita non si chiude. Indirizzo **completo** `privacy/index.html`, non solo `privacy/`: dentro Capacitor una cartella senza nome del file potrebbe aprire di nuovo il gioco [NV, da provare].
- La pagina usa solo caratteri di sistema e nessun file esterno: si legge anche senza rete e non manda l'indirizzo IP a nessuno.

## 3. Cosa dichiarare negli store (oggi)
| Store | Domanda | Risposta |
|---|---|---|
| Apple (Privacy dell'app) | Dati raccolti? | **No: "Data Not Collected"**. I dati trattati solo sul telefono non sono "raccolti" [V: pagina app-privacy-details] |
| Apple | Tracciamento? | No (nessun identificativo, nessuna pubblicità) |
| Google (Sicurezza dei dati) | Raccogli o condividi dati? | **No** a tutte e due [R: i dati che restano sul telefono non contano, pagina 10787469] |
| Google | Crittografia e cancellazione | Non si applicano: nessun dato raccolto [R] |

**Manifesto della privacy di Apple** (file `PrivacyInfo.xcprivacy` nel pacchetto iOS): oggi va dichiarato l'uso di `UserDefaults` se usiamo il plugin Preferences di Capacitor, con il motivo "dati della sola app" [V: requisito dal 01/05/2024, già in `requisiti.md`; codice del motivo da scegliere al momento del pacchetto, NV].

## 4. Cosa ho controllato nel codice (30/11/2026, partita da `707bfbe`)
- **Connessioni a internet:** solo Three.js da CDN (cdnjs, jsdelivr, unpkg), Google Fonts e le voci registrate lette dalla cartella locale `audio/voci/` (`vrecPlay`, `fetch` di `indice.json`). Nessuna statistica, pubblicità o server nostro (ricerca di `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket` nel sorgente).
- **Permessi:** nessuno (niente posizione, fotocamera, microfono, contatti, notifiche, vibrazione). `navigator` si usa solo in `autoQ` (QUALITÀ) per scegliere la qualità sul telefono: i valori non escono dal telefono.
- **Salvataggi nel browser (`localStorage`):** `napoliDrive2` e `napoliDrive2b` (partita e copia), `napoliDrive2x` (copia rovinata messa da parte), `napoliDrive1` (formato vecchio), `nd_set` (impostazioni).
- **Cloud di claude.ai (`initCloud`, `window.claude`):** esiste solo dentro claude.ai; fuori non fa niente (provato il 30/11). **Va tolto dalla versione per gli store** (stato-attuale B2), altrimenti l'informativa non sarebbe più vera.
- **Voci:** `voxScore` (zona VOCI) preferisce le voci con "Google", "Natural", "Neural". Sui computer, con Chrome ed Edge, queste voci sono **online**: il testo delle battute va ai server di Google o Microsoft insieme all'indirizzo IP. Non sono dati personali del giocatore, ma va scritto (punto 7 della pagina). Proposta a Ciro nel registro: preferire le voci locali (`localService`).
- **"Azzera salvataggio"** (`saveDel` in SALVATAGGIO) cancella `napoliDrive2`, `napoliDrive2b` e `napoliDrive1`, **non** `napoliDrive2x` né `nd_set`, anche se il tasto dice "Tocca ancora per cancellare tutto". Per questo la pagina dice che "tutto" si cancella disinstallando. Proposta a Ciro nel registro.

## 5. Cosa cambierebbe l'informativa (da aggiornare prima della versione)
- Acquisti nell'app (modello B1, `modello-economico.md`): dire che il pagamento è di Apple o Google e che il gioco riceve solo la conferma; nelle dichiarazioni, rivedere "Cronologia acquisti" [NV].
- Salvataggi sul cloud (iCloud, Google Play Games): dati collegati all'utente, da dichiarare.
- Statistiche, segnalazione degli arresti anomali (crash), pubblicità: da dichiarare e, per la pubblicità, consenso.
- Voci registrate di persone reali: non riguardano i dati dei giocatori, ma serve la liberatoria (stato-attuale H3).
- Backup Android: se nel pacchetto si lascia `android:allowBackup="true"` (consigliato, così i salvataggi passano al telefono nuovo), il punto 4 della pagina resta vero [NV: comportamento della WebView da provare].

## 6. Il testo (versione italiana, uguale alla pagina)

**Napoli Drive — Informativa sulla privacy.** Ultimo aggiornamento: 30 novembre 2026.

**In breve:** Napoli Drive non raccoglie dati personali. Non ci sono account, pubblicità, statistiche o tracciamento. I tuoi salvataggi restano sul tuo telefono e noi non li vediamo.

1. **Chi siamo.** Napoli Drive è un gioco sviluppato da [NOME E COGNOME DEL TITOLARE] («noi»), che è anche titolare del trattamento per i pochi casi descritti qui sotto. Contatto: [EMAIL DI CONTATTO].
2. **Quali dati raccoglie il gioco.** Nessuno. Il gioco non chiede nome, email, numero di telefono, posizione, contatti, foto, microfono o fotocamera, e non usa identificativi pubblicitari. Non contiene strumenti di analisi, di pubblicità o di tracciamento, nostri o di altre aziende.
3. **Cosa resta sul tuo telefono.** Per farti riprendere la partita, il gioco salva sul telefono, nello spazio riservato all'app: i progressi della partita (soldi del gioco, oggetti, missioni, scommesse e vincite finte, statistiche) e le impostazioni (grafica, audio, voci, contatore fps, orientamento dello schermo). Questi dati non lasciano il telefono e non arrivano a noi. Le scommesse del gioco sono finte: non usano soldi veri e le vincite non si possono incassare né scambiare.
4. **Backup del telefono.** Se sul telefono è attivo il backup automatico (iCloud su iPhone, backup di Google su Android), il sistema può includere i salvataggi del gioco nel backup, così li ritrovi su un telefono nuovo. Il backup lo gestiscono Apple o Google secondo le loro regole sulla privacy; noi non vi abbiamo accesso. Puoi disattivarlo dalle impostazioni del telefono.
5. **Internet e acquisti.** L'app funziona senza internet e non si collega a nostri server. Al momento il gioco non contiene acquisti. Se li aggiungeremo, il pagamento avverrà solo tramite App Store o Google Play: noi non riceveremo i tuoi dati di pagamento, e il gioco riceverà solo la conferma dell'acquisto, che resterà sul telefono. Prima di quella versione aggiorneremo questa pagina.
6. **Voci dei personaggi.** Le voci sintetiche usano la sintesi vocale del sistema. Se sul telefono hai scelto voci «online», il testo delle battute del gioco (non i tuoi dati) passa dal servizio vocale del produttore del sistema. Puoi spegnere le voci: Impostazioni → Voci dei personaggi → Spente.
7. **Se giochi dal browser.** Il sito è ospitato da GitHub (GitHub Pages), che registra l'indirizzo IP di chi lo visita per motivi di sicurezza [V: documentazione di GitHub Pages, file `what-is-github-pages.md` del repository `github/docs`, letto il 30/11/2026]. Per ora la pagina scarica il motore grafico (Three.js) da servizi esterni (cdnjs di Cloudflare e, in riserva, jsDelivr o unpkg) e i caratteri da Google Fonts: questi servizi ricevono l'indirizzo IP del tuo dispositivo. Nella versione per gli store tutto è già dentro l'app. In alcuni browser per computer (per esempio Chrome o Edge) le voci migliori sono online: il testo delle battute viene mandato al servizio vocale del browser. I salvataggi restano nella memoria del browser del tuo dispositivo.
8. **Minori.** Il gioco è per adulti (18+ e PEGI 18) e non è rivolto ai minori. Non raccogliamo dati di nessuno, quindi neanche di minori.
9. **Per quanto tempo e come cancellare.** Salvataggi e impostazioni restano sul telefono finché non li cancelli. I progressi della partita si cancellano dal gioco con Impostazioni → «Azzera salvataggio»; per cancellare tutto, impostazioni comprese, disinstalla l'app (e, se vuoi, cancella il backup del telefono).
10. **Se ci scrivi.** Se ci mandi un'email, useremo il tuo indirizzo e il messaggio solo per risponderti (nostro legittimo interesse a rispondere a chi ci scrive) e li cancelleremo entro 12 mesi dall'ultima risposta.
11. **I tuoi diritti.** In base al Regolamento europeo sulla protezione dei dati (GDPR) puoi chiederci accesso, rettifica, cancellazione, limitazione, portabilità e opposizione scrivendo a [EMAIL DI CONTATTO]. Puoi anche presentare un reclamo al Garante per la protezione dei dati personali (www.garanteprivacy.it). Poiché il gioco non ci manda dati, di solito non abbiamo nessun dato tuo.
12. **Modifiche.** Se il gioco cambierà (per esempio salvataggi sul cloud o acquisti), aggiorneremo questa pagina prima della nuova versione e cambieremo la data in alto.

## 7. Domande per il capo
1. Email di contatto: **A)** un indirizzo nuovo solo per il gioco (consigliato: finisce pubblico negli store) **B)** il tuo indirizzo di sempre.
2. Nome nell'informativa: **A)** il tuo nome e cognome, come nell'account sviluppatore (decisione 0003, punto 6) **B)** aspettare una società (allora va cambiato anche l'account).

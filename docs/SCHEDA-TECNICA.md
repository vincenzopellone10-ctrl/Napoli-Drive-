# Napoli Drive: scheda tecnica e grafica

Fotografia dello scheletro del gioco al 04/12/2026 (commit `8ff569a` più il passo 5 sui veicoli, in corso). Serve per analizzare le basi e pianificare evoluzioni più grandi.

---

## 1. Identità del progetto
- **Genere:** open world 3D in terza persona, stile GTA, ambientato tra Napoli e Aversa (Frignano, Bagnoli, Gianturco, Ponticelli, Casoria). Guida, consegne, missioni, combattimento, economia e satira napoletana.
- **Piattaforma:** web mobile, con riferimento iPhone 18 Pro Max su Safari. Funziona anche su computer con tastiera e controller.
- **Distribuzione prevista:** App Store e Google Play tramite Capacitor (decisione 0002). I nomi e i loghi veri restano fino alla pubblicazione; dopo si cambiano dalle tabelle `NOMI` e `LOGHI`.
- **Link giocabile:** `https://rawcdn.githack.com/vincenzopellone10-ctrl/Napoli-Drive-/<commit>/index.html`.

## 2. Stack tecnologico
| Voce | Scelta |
|---|---|
| Linguaggio | JavaScript (ES2020) in un unico file HTML |
| Motore 3D | Three.js r128 (0.128.0), alias `T`, da CDN (cdnjs, poi jsdelivr e unpkg come riserva) |
| Grafica | WebGL2, con WebGL1 come riserva (l'SSAO richiede WebGL2) |
| Interfaccia | DOM, CSS, SVG e Canvas 2D, senza framework |
| Audio | Web Audio, tutto sintetizzato; voci con la sintesi vocale del dispositivo più quelle registrate in `audio/voci/` |
| Build | `build.mjs` con terser 5.36.0: da `src/napoli-drive.html` produce `index.html` |
| Prove | Playwright e Chromium; kit `tests/kit.cjs` con seme fisso `ND_SEED` |
| Strumenti | `tools/lucchetto.sh` (lucchetto per le modifiche), `tools/check.mjs` (`npm run check -- --veloce`), `tools/fette.cjs` (divisione in parti, pronta), `tools/nomi.mjs` |

**Dimensioni:** sorgente 1,01 MB su 5.909 righe; `index.html` 871 KB; texture in `assets/textures` 1,7 MB; 60 prove automatiche, di cui 20 nel controllo rapido.

## 3. Architettura del codice
Tutto il gioco sta in `src/napoli-drive.html`, diviso in zone da commenti `// ===== NOME =====`. Le principali:

| Area | Zone |
|---|---|
| Motore | GRAFICA AVANZATA, QUALITÀ, RENDER, SIMULAZIONE, TELECAMERA, AVVIO |
| Mondo | MAPPA DI NAPOLI, METEO: PIOGGIA, FERMATE DEI BUS |
| Attori | VEICOLI, PERSONAGGI, POLIZIA E RICERCATO, PASSANTI |
| Gioco | CONSEGNE, ECONOMIA, MISSIONI (Carichinturchiati), SFIDE LAMPO, SUCCO (pugni, consumabili, bagagliai, combo), COLPI E MORTE |
| Personaggi speciali | Michele Orabona, Antonio Green, Borrelli, 'O Chiù Scucciat, l'Inturchiato, i pusher, Hitman |
| Luoghi | Maj Nott, Farmacie, Negozi, Concessionarie, Garage, Officina, Barbiere, SISAL |
| Interfaccia | HUD, COMANDI, MENU, TELEFONO (WhatsApp, Instagram, Sisal Casinò, Gratta e vinci, Calcolatrice), MAPPA GRANDE |
| Sistema | AUDIO, SALVATAGGIO |

- **Oggetto per le prove:** `window.ND` espone circa 100 funzioni e variabili; una prova controlla che non spariscano (`tests/rete-sicurezza.cjs`).
- **Ciclo di gioco:** `frame(now)` chiama `sim(dt)` a passo fisso di 1/60 s con interpolazione (`interpOn`/`interpOff`), poi `render()`, che aggiorna HUD, aloni, decalcomanie, oggetti visibili e audio, e alla fine chiama `ppRender()`.
- **Avvio:** `bootAsync`, poi `warmUp`, che precompila tutti gli shader, anche quelli di Alta e SSAO, per evitare scatti a partita iniziata.
- **Casualità:** `srnd` genera la città e il numero delle sue chiamate non deve cambiare; per tutto il resto si usano `rng2` e `URND`/`noRnd`.
- **Salvataggio:** in `localStorage` (`serialize` e `loadData`), con valori predefiniti per i salvataggi vecchi e `safeSpot` per le posizioni non valide.

## 4. Mondo e mappa
- **Estensione:** circa 49,5 km², raddoppiata. Le strade sono larghe il 50% in più (vicoli 9 m, strade 13,5 m, Toledo 24 m), con due corsie per senso sulle strade da 21 m in su.
- **Zone:** centro storico, Quartieri, Toledo, Plebiscito, Chiaia, lungomare, Vomero, Capodimonte, Bagnoli, Gianturco, Ponticelli, Casoria, Aversa con Parco Pozzi, Frignano e la campagna.
- **Edifici:** generati con altezze diverse, cornicioni, zoccoli, portoni ad arco, insegne e piani terra con vetrine. Tetti vivi: comignoli, antenne, parabole, panni stesi, serbatoi.
- **Monumenti:** tabella `HERO` con Maschio Angioino, Plebiscito con San Francesco di Paola, Palazzo Reale, Castel dell'Ovo, Sant'Elmo, Arco dell'Annunziata e Castello di Aversa.
- **Arredo urbano:** in istanze, con tombini, paletti, cassonetti, panchine, palme a più piani incrociati e strisce consumate.
- **Sfondo:** Vesuvio a due cime, colline, golfo con barche e mare con onde.
- **Navigazione:** grafo `NODES`/`EDGES`, pathfinding `astar`, radar e mappa grande.
- **Meteo:** pioggia automatica (17% di giorno, 32% di sera e di notte) o scelta nelle impostazioni, con asfalto bagnato e pozzanghere. Ciclo giorno e notte in `applyLight`.

## 5. Veicoli
- **Tipi:** tabella `VT` con velocità, accelerazione, sterzo, presa, vita, ingombri, colori di serie, finitura e profilo audio. Ci sono auto, moto, scooter, Ape, bus, ambulanza, polizia, taxi, bici e monopattino, più **Honda Transalp 750, Yamaha T-Max e Mercedes Classe C AMG**.
- **Grafica:**
  - carrozzeria procedurale con `vLoft`, profili `VSP`, dettagli `vDet` e forme delle due ruote `twoGeo`;
  - una mesh istanziata per tipo; sagome semplici da lontano (`VNEAR`);
  - materiali PBR con clearcoat su Alta, vetri scuri riflettenti, fari e stop emissivi, loghi nella tabella `LOGHI`.
- **Fisica:** in `vstep`, con sterzo che si ammorbidisce in velocità, rollio e beccheggio a molla (solo visivi), presa ridotta sul bagnato, derapata, burnout, NOS e urti tra veicoli.
- **Traffico:** generato da `spawnTraffic`; motorini, bici e monopattini hanno sempre il pilota; IA a corsie.
- **Officina:** vernice (metallizzata, opaca, perlata), neon sotto la scocca, NOS, salvati per ogni veicolo.

## 6. Personaggi
- **Corpo:** pezzi rigidi uniti in poche geometrie condivise (`charGeo`/`charLod`): busto rastremato, testa con mascella e naso, arti a capsula, mani e scarpe. Atlante di stoffe e pelle (`makeFab`); oltre 30 m i dettagli piccoli non si disegnano.
- **Animazione:** procedurale (`charRender`, `gaitW`), con il passo legato alla velocità e il piede fermo a terra.
  - Passanti: 4 stili.
  - Giocatore: 4 stili scelti nelle impostazioni (gangster, rilassata, sportiva, furtiva).
  - Movimenti: accovacciata e salto con un solo tasto.
- **Vestiti e accessori:** tabella `CLOTH` con 38 capi in fasce di prezzo, più tagli di capelli, barbe e colori (`HAIRS`, `BEARDS`, `HCOL`).
- **Pedoni:** IA (`pedAI`) che attraversa sulle strisce dopo aver guardato, scappa dai veicoli ed evita gli ostacoli; densità per quartiere (`CROWD`).

## 7. Pipeline grafica
| Elemento | Dettaglio |
|---|---|
| Renderer | `setPixelRatio` per preset; colori sRGB; tone mapping ACES Filmic; ombre PCFSoft |
| Luci | sole (`DirectionalLight`) con ombre a cascata su Alta (vicina 2048, lontana 1024 con texel snapping); `HemisphereLight`; faro del giocatore (`SpotLight`); luci finte (aloni `makeGlow`/`glowUpdate`, coni di luce `buildCones`, pozze di luce dei lampioni) |
| Materiali | Lambert su Bassa e Media, MeshStandard e Physical su Alta (`LAM()`, `hqSwap`); mappe normal e roughness su Alta; `scene.environment` dal cielo (PMREM) |
| Shader personalizzati | foschia esponenziale e altimetrica colorata dal sole, stoffe (`fabSh`), pietre (`stoneSh`), asfalto bagnato e usurato (`roadSh`), luce di contorno (`rimSh`), veicoli (`vehShader`) |
| Post-processing | `ppInit`/`ppRender`: un passaggio finale unico `PP_COMP` con FXAA o MSAA 4x più nitidezza, SSAO a mezza risoluzione (solo Alta), bloom Kawase in 5 passaggi con soglia 1,45 di giorno e 1,25 di notte, raggi del sole, ACES, LUT per ora del giorno, vignetta in velocità, aberrazione cromatica (Alta), grana |
| Protezioni | `shGuard`: se un materiale non compila diventa semplice; `PP_COMP0` è la copia di riserva dello shader finale; se si rompono entrambi, effetti finali spenti, quindi niente schermo nero |
| Effetti | pool fisso di 224 particelle (`WFX`/`FIRES`): fuoco, fumo, scintille, fumo delle gomme, polvere, schizzi della pioggia; decalcomanie per sangue e segni delle gomme; gocce della pioggia in istanze |
| Reattività | scossa dello schermo, micro-pausa sui colpi, segno del colpo andato a segno, scritte che salgono (`juiceFx`), vibrazione |

## 8. Preset di qualità (`QL`, `applyQuality`, `autoQ`)
| | Bassa | Media | Alta |
|---|---|---|---|
| Risoluzione (pixelRatio) | 0,7 | 1,35 | 1,7 |
| Ombre | no | 1024 | 2048 + cascata 1024 |
| Materiali | Lambert | Lambert + rilievo leggero sull'asfalto | PBR, clearcoat, normal e roughness |
| Post-processing | essenziale | FXAA, bloom, LUT, vignetta | MSAA 4x, nitidezza, SSAO, raggi del sole, aberrazione cromatica |
| Passanti e auto | 30 / 10 | 60 / 18 | 96 / 24 |
| Pioggia | solo audio e luce | 800 gocce, pozzanghere | 1500 gocce, cerchi nelle pozze |

## 9. Numeri di riferimento (browser di prova, senza scheda grafica)
- **Chiamate di disegno:** Media circa 205–215; Alta circa 216–235. Con la pioggia e i veicoli nuovi vicini, Alta arriva a circa 249, sul **limite di 250**.
- **Programmi (shader):** Bassa 43, Media 48, Alta 55.
- **Texture in memoria:** Media 44,5 MB, Alta 49,2 MB, sotto il limite di 55.
- **Triangoli:** 0,4–0,9 milioni per fotogramma.
- **Processore:** il 99° percentile della simulazione è sotto 2,2 ms.
- **iPhone reale:** l'ultima misura è vecchia, di prima di molte ottimizzazioni (Media circa 60 fps). **Va rifatta.**

## 10. Controlli
- **Touch:**
  - joystick, Spara, Mira (a interruttore), Corri, Salta (un tocco accovacciata, due tocchi salto);
  - in auto: pedale dell'acceleratore analogico, freno a mano a leva (con sgommata), clacson, NOS, Scendi.
- **Controller DualSense:** tasti con i simboli PlayStation, vibrazione, ruota delle armi su L1.
- **Tastiera:** comandi completi per le prove.
- **Schermo:** orientamento a scelta (automatico, orizzontale, verticale); interfaccia adattata a 390×844, 844×390 e 932×430.

## 11. Sistemi di gioco
- **Lavoro e soldi:** consegne con fornitori su Telegram, clienti premium, deposito e zaino.
- **Pericoli:** polizia con stelle; 9 armi con mira, granate e molotov; pugni e K.O.
- **Svaghi:** sigarette e joint; bagagliai con jackpot raro; sfide lampo, combo e barra Frenesia.
- **Missioni:** Carichinturchiati 1–5.
- **Telefono:** WhatsApp con risposte dei personaggi; Instagram con 105 contenuti che escono piano piano; Sisal Scommesse e Casinò con roulette (solo soldi del gioco); calcio simulato in diretta.
- **Città:** negozi di vestiti, barbiere, armerie, concessionarie, officina, farmacie, Maj Nott.

## 12. Regole di sviluppo in vigore
- Si modifica solo `src/napoli-drive.html`, con il lucchetto; poi `npm run build`. `index.html` non si tocca mai a mano.
- Dopo ogni passo il controllo rapido deve essere verde. Le tolleranze delle prove non si abbassano mai.
- Un commit per ogni lavoro finito, con il nome dell'agente; li fa la sessione principale.
- Prima di salvare, `git diff` per non annullare le righe degli altri.
- Agenti: Opus per architettura e compiti complessi, Sonnet per gli esecutivi, Fable e Ultracode solo dove servono davvero.

## 13. Limiti attuali (dove si blocca la crescita)
1. **Un unico file da 1 MB:** si legge tutto all'avvio e non si carica a pezzi. Più agenti sullo stesso file portano a conflitti; la divisione in parti è pronta (`tools/fette.cjs`).
2. **Three.js e caratteri da CDN:** il caricamento dura circa 13 s ed è necessaria la rete; per gli store vanno messi dentro il gioco.
3. **Chiamate di disegno al limite su Alta (circa 249):** ogni effetto nuovo deve togliere qualcosa altrove.
4. **Three.js r128 è vecchio (2021):** niente WebGPU, niente texture compresse KTX2 integrate, niente ombre a cascata native.
5. **Modelli tutti procedurali:** realismo limitato dalla geometria da codice; non ci sono modelli GLTF fatti da artisti.
6. **Animazioni senza scheletro:** pezzi rigidi animati dal codice; niente motion capture né blending di clip.
7. **Mancano misure reali su iPhone** dopo gli ultimi giri (fps, memoria, temperatura).
8. **Salvataggio solo sul telefono:** niente cloud.

## 14. Strade per evoluzioni più grandi
1. **Dividere il file in moduli** con un bundler (esbuild o Vite), mantenendo `index.html` unico come uscita; Three.js e caratteri dentro il pacchetto.
2. **Aggiornare Three.js** a una versione recente, con WebGPURenderer e ripiego su WebGL2, texture KTX2/Basis e `CSM` per le ombre: è un salto di qualità e di prestazioni, ma va pianificato come migrazione, a passi e con le prove.
3. **Modelli GLTF compressi** (Draco o meshopt) per veicoli e monumenti principali, solo quelli in primo piano, con livelli di dettaglio.
4. **Personaggi con scheletro** (`SkinnedMesh`) e clip di animazione miscelate (camminata, corsa, salto, accovacciata, guida, colpi).
5. **Streaming del mondo a celle:** caricare e scaricare i quartieri secondo la distanza, per una mappa ancora più grande senza consumare memoria.
6. **Illuminazione:** light probe o irradiance volume per i vicoli, riflessi in screen space solo su Alta, luci a grappoli (clustered) per i lampioni veri.
7. **Pacchetto nativo con Capacitor:** salvataggio sul cloud, notifiche, vibrazione nativa, misure fps sul dispositivo.
8. **Strumenti:** un banco di prova delle prestazioni su iPhone che salvi fps e memoria a ogni commit; profili per quartiere.

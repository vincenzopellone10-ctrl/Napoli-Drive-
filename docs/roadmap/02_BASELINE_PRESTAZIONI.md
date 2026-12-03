# 02 — Baseline delle prestazioni (commit 96a54d1)

**In breve.** Questi numeri sono stati misurati su Chromium senza scheda grafica (SwiftShader), non sull'iPhone. Mostrano tre cose:
- la logica JS costa poco (sim p50 da 0,4 a 1,2 ms);
- passate e risoluzione crescono molto da Bassa ad Alta;
- ci sono quattro sprechi concreti: circa 950 KB caricati sulla GPU a ogni fotogramma, la cascata d'ombra su Alta ogni 3 fotogrammi, il disegno completo anche in pausa e le compilazioni tardive.

Fps, tempi di caricamento e memoria sul telefono restano **DA MISURARE** con la procedura del §8.

Etichette usate: **FATTO VERIFICATO**, **IPOTESI**, **RACCOMANDAZIONE**, **DA MISURARE**. I riferimenti `src:N` indicano le righe di `src/napoli-drive.html` al commit 96a54d1.

---

## 1. Ambiente di misura (FATTO VERIFICATO)

| Voce | Valore |
|---|---|
| Browser | Chromium headless 158.0.8127.36 (Playwright) |
| WebGL | WebGL 2 su "ANGLE (Vulkan 1.3.0, SwiftShader Device (Subzero))": raster **software**, senza GPU |
| CPU / RAM | Xeon a 2,3 GHz con 4 core, 15 GB |
| Viewport | 844x390, DPR 1 |
| Seme | `ND_SEED=12345`, orologio fermo (come `tests/kit.cjs`) |
| File misurato | `index.html` versionato in HEAD, aperto con `file://` |
| Assenti | Safari/WebKit, WKWebView, Metal, iPhone |

Gli ms di raster servono **solo a confrontare** le qualità tra loro e non indicano gli fps del telefono (regola C5 in `tests/kit.cjs:36`).

## 2. Metodo e script

Gli script stanno nello scratchpad e il progetto non è stato toccato. Cartella: `/tmp/claude-0/-home-user-Napoli-Drive-/942f74cc-604b-510e-8b77-60daf252b4be/scratchpad/audit/`

- **`baseline.cjs`** apre la pagina con `kit.open({file:'index',q,seed,init})`. Lo script di init registra:
  - DOMContentLoaded;
  - le tappe di `#gL` (20/70/80/100%) con un MutationObserver;
  - l'istante in cui viene assegnato `window.ND` (setter a fine `boot()`, src:5933);
  - la fine del primo compito dopo il boot (MessageChannel).
- **Per ogni scenario:**
  1. preparazione, 4 s di sim e 3 render;
  2. `k.info()` (= `ND.drawFrame`, src:3811-3831: chiamate e triangoli di tutte le passate);
  3. 120 fotogrammi in cui si cronometrano separatamente `ND.sim(1/60)`, `ND.render(1/60)` (JS, compreso `ppRender`) e `gl.readPixels(1x1)`, che obbliga ad aspettare il raster.
  - `gl.finish()` è stato scartato perché in Chromium restituisce 0 ms.
- **Memoria:**
  - heap JS letto via CDP con `HeapProfiler.collectGarbage` seguito da `Performance.getMetrics` (JSHeapUsedSize);
  - texture e geometrie da `ren.info.memory`;
  - programmi da `ren.info.programs.length`.
- **Esecuzione:** `runall.sh` fa 2 ripetizioni per ciascuna qualità 0/1/2, in tutto 17 min 32 s. `tabella.cjs` produce la tabella. I JSON sono in `out/q{0,1,2}-r{1,2}.json`. Errori: **0 su 6 giri**.
- **Verifica avversaria (Agente B):** `audit/b/casc.cjs` (chiamate per fotogramma, DOM, `serialize`, `shGuard`), `audit/b/glcount.cjs` (chiamate GL e byte caricati per fotogramma) e `audit/b/glsub.cjs` (a chi appartengono i byte).

**Scenari**

| # | Scenario | Note |
|---|---|---|
| 1 | Via Toledo alle 12 | — |
| 2 | Toledo alle 22 | notte |
| 3 | Toledo alle 22 con `ND.rain(1)` | pioggia |
| 4 | Bagnoli alle 12, in sedan | telecamera alta. Il kit non ha un punto per Capodimonte |
| 5 | Guida per 20 s di gioco (1200 passi, 1 render ogni 10) | auto sport, `IN.thr=1`, `IN.jy=1`. 164-191 m percorsi, 8-10 m/s: **non** è alta velocità |
| 6 | Plebiscito alle 12 | zona registrata "Pizzofalcone". Densità naturale `Q.peds` (src:691) |

### 2.1 Matrice dei 9 scenari del mandato (aggiunta nella verifica di completezza)

Il mandato (§4.4) chiede 9 scenari su Bassa, Media e Alta. Questa baseline ne copre 6, e due solo in parte. Corrispondenza:

| Mandato | Scenario qui | Copertura |
|---|---|---|
| 1. Centro storico di giorno | 1 Toledo 12 | misurato (Chromium) |
| 2. Centro storico di notte | 2 Toledo 22 | misurato (Chromium) |
| 3. Pioggia intensa e traffico | 3 Toledo 22 + `ND.rain(1)` | misurato; pozzanghere e traffico non forzati |
| 4. Zona periferica, visuale ampia | 4 Bagnoli | misurato |
| 5. Guida veloce, molti veicoli | 5 Guida 20 s | **parziale**: 8-10 m/s, non è alta velocità |
| 6. Area affollata | 6 Plebiscito | **parziale**: densità naturale, non forzata |
| 7. Rotazione e riapertura | — | **NON misurato**: DA MISURARE sul telefono (verticale→orizzontale, app in background 30 s e ritorno; `oriLock` src:3654, `visibilitychange`) |
| 8. Avvio a freddo e successivo | solo avvio a freddo (§3.1) | **parziale**: avvio con cache calda DA MISURARE (seconda apertura dal link, poi Capacitor) |
| 9. Sessione lunga | — | **NON misurato**: 20 min su Media e Alta, annotando fps ogni 5 min, temperatura, calo termico, heap e `ren.info.memory` |

Mancano anche, per tutti gli scenari: fps medi e **1% low** (il kit misura solo p50/p95/p99 su 120 fotogrammi), orientamento verticale, versione iOS e temperatura iniziale. Vanno registrati nella procedura iPhone (§9.2).

## 3. Baseline misurata (FATTO VERIFICATO, solo su questo ambiente)

### 3.1 Avvio (ms dall'inizio della navigazione; ripetizioni r1/r2)

| Misura | Bassa | Media | Alta |
|---|---|---|---|
| Fine città (70%) | 972 / 1059 | 1025 / 1068 | 1104 / 1167 |
| 100% "PRONTO" (fine del `warmUp` sincrono) | 1651 / 1819 | 1804 / 1892 | 2349 / 2490 |
| `warmUp` + `txSync` sincrono | 516 / 582 | 553 / 657 | 984 / 1122 |
| Pagina libera (fine del primo compito dopo il boot) | 4128 / 4340 | 4477 / 4786 | 9751 / 9532 |
| `startGame` | 63 / 51 | 52 / 63 | 68 / 64 |
| Primo fotogramma di gioco (sim + render + raster) | 35 / 14 | 33 / 38 | 36 / 42 |
| Programmi shader dopo il `warmUp` | 43 | 48 | 55 |
| Heap JS nel menu | 132 MB | 133 MB | 133 MB |

- Costruire la città (dal 20% al 70%) prende circa 0,8 s.
- In tutti gli scenari i programmi restano uguali a quelli del menu: il `warmUp` (src:3819) compila tutto in anticipo.
- IPOTESI: il buco tra "PRONTO" e "pagina libera" (circa 2,5 s su Bassa e Media, circa 7,2 s su Alta) viene dal raster e dalla compilazione pigra di SwiftShader. Non vale per l'iPhone (DA MISURARE).
- **Correzione dell'Agente B:** il `warmUp` di 0,5-1,1 s è **sottostimato**. Con `file://`, `txLoad` restituisce null (src:962), quindi in questa misura non girano `txFit`, `txGain` (`getImageData` sul thread principale, src:966) e il PMREM di `cielo.jpg` (src:984).

### 3.2 Scenari (p50/p95/p99 in ms su 120 fotogrammi; r1 ; r2)

| Sc | Q | chiamate | M tri | passate | sim | render JS | raster p50 |
|---|---|---|---|---|---|---|---|
| 1 Toledo 12 | B | 172/172 | 0,39 | 2 | 0.5/1.5/1.9 ; 0.4/1.0/1.5 | 4.0/6.3/7.3 ; 3.0/5.2/6.5 | 74 ; 74 |
| 1 | M | 248/248 | 0,94 | 7 | 0.8/2.0/3.2 ; 0.7/1.7/2.9 | 5.0/8.0/11.6 ; 4.8/6.8/11.4 | 207 ; 207 |
| 1 | A | 250/321 | 1,05/1,42 | 9 | 1.2/2.4/4.8 ; 1.0/2.1/3.5 | 6.0/10.7/14.5 ; 5.8/9.1/10.5 | 390 ; 374 |
| 2 Notte 22 | B | 147/144 | 0,31/0,30 | 2 | 0.5/1.5/1.8 ; 0.4/1.1/1.3 | 3.8/5.8/9.8 ; 2.8/4.1/4.8 | 65 ; 63 |
| 2 | M | 233/233 | 0,72 | 7 | 0.7/1.5/2.1 ; 0.7/1.4/1.8 | 4.9/7.4/8.0 ; 4.8/8.1/8.6 | 176 ; 177 |
| 2 | A | 322/241 | 1,40/1,00 | 9 | 1.1/2.1/2.7 ; 1.2/2.2/2.5 | 6.2/8.9/10.6 ; 5.9/9.9/11.5 | 394 ; 390 |
| 3 Pioggia notte | B | 134/134 | 0,29 | 2 | 0.6/1.3/2.2 ; 0.5/1.3/1.6 | 3.8/6.0/6.3 ; 3.1/5.2/5.8 | 63 ; 61 |
| 3 | M | 210/210 | 0,68 | 7 | 0.7/1.4/1.9 ; 0.7/1.3/1.5 | 4.6/6.8/7.9 ; 5.0/7.5/8.5 | 174 ; 175 |
| 3 | A | 236/236 | 0,94 | 9 | 1.0/2.2/3.0 ; 1.0/1.8/2.2 | 5.8/13.9/15.9 ; 6.0/8.9/10.1 | 388 ; 391 |
| 4 Bagnoli auto | B | 93/105 | 0,25/0,28 | 2 | 0.6/1.3/1.5 ; 0.4/1.2/1.5 | 3.4/5.2/6.1 ; 2.7/4.3/5.3 | 65 ; 66 |
| 4 | M | 153/153 | 0,62 | 7 | 0.8/1.5/1.8 ; 0.8/1.8/2.5 | 4.0/6.2/6.5 ; 4.2/6.4/7.2 | 175 ; 176 |
| 4 | A | 157/202 | 0,69/0,96 | 9 | 0.9/1.6/2.2 ; 0.9/2.1/3.3 | 4.9/7.7/8.6 ; 4.7/7.7/10.3 | 328 ; 331 |
| 5 Guida 20 s | B | 171/142 | 0,39/0,33 | 2 | 0.26/0.60/0.70 ; 0.24/0.52/0.62 | 4.0/6.4/8.1 ; 3.4/5.2/5.8 | 71 ; 70 |
| 5 | M | 247/247 | 0,94 | 7 | 0.52/1.07/1.31 ; 0.48/0.89/1.09 | 5.5/9.4/11.4 ; 5.1/7.5/8.1 | 202 ; 195 |
| 5 | A | 324/265 | 1,43/1,31 | 9 | 0.56/1.02/1.19 ; 0.57/1.00/1.22 | 5.8/9.7/11.5 ; 5.7/9.3/11.4 | 357 ; 358 |
| 6 Plebiscito 12 | B | 113/113 | 0,28 | 2 | 0.6/1.3/1.4 ; 0.6/1.2/1.7 | 3.3/5.6/6.4 ; 2.9/4.9/7.0 | 78 ; 74 |
| 6 | M | 179/179 | 0,73 | 7 | 0.9/1.4/1.9 ; 0.8/1.4/2.2 | 4.3/6.1/6.8 ; 3.9/5.9/7.2 | 181 ; 180 |
| 6 | A | 185/248 | 0,83/1,15 | 9 | 0.9/1.8/2.0 ; 0.9/1.8/2.2 | 4.8/7.2/11.3 ; 4.6/7.4/10.6 | 340 ; 341 |

Valori fissi per qualità (B/M/A), uguali in tutti gli scenari:

| Voce | Bassa | Media | Alta |
|---|---|---|---|
| Programmi | 43 | 48 | 55 |
| Geometrie | 588-589 | 579 | 591 |
| Texture | 140 | 148 | 165 |
| Stima `texMB` | 31,9 | 44,3-44,5 | 49,2 |
| Personaggi attivi | 36-43 | 63-72 | 85-104 |
| Veicoli | 352-356 | 361-364 | 363-371 |
| Heap JS | 134,1-134,8 MB | 134,8-135,4 MB | 135,3-136,1 MB |

- `texMB` viene da `ndStats` (src:3816): è una stima RGBA delle immagini, **non** memoria GPU misurata.
- Nello scenario 5, "sim" è la media dei 10 passi che precedono ogni render.

### 3.3 Pesi (FATTO VERIFICATO)

| File | Byte |
|---|---|
| `index.html` | 875.967 B (327.346 B con gzip -9) |
| `src/napoli-drive.html` | 1.019.498 B |
| `assets/textures` | 1.665.185 B in 21 file. I più grandi: asfalto_col 313 KB, asfalto_nrm 264 KB, asfalto_rgh 216 KB |
| `audio/` | solo `voci/indice.json` = `[]` |
| `three.min.js` r128 (oggi da CDN, src:641-643) | 603.445 B (148.737 B con gzip -9; misura dell'Agente B) |

- IPOTESI (somma approssimata): con Three dentro il file, `index.html` arriverebbe a circa 1,48 MB, cioè circa 476 KB con gzip.

### 3.4 Misure aggiuntive dell'Agente B (FATTO VERIFICATO, stesso ambiente)

- **Byte caricati sulla GPU per fotogramma (`bufferSubData`):** Bassa 940,6 KB, Media 951,7 KB, Alta 949,1 KB, in circa 100 chiamate.
  - Ripartizione su Media: matrici delle istanze non personaggi circa 593 KB, personaggi 156 KB, colori delle istanze 135 KB, Points di aloni e fumo circa 66 KB.
- **Chiamate WebGL per fotogramma:** 2.118 / 2.777 / 3.509 (B/M/A).
  - `vertexAttribPointer` 532/781/897, `bindBuffer` 473/617/688. Su Alta `activeTexture` arriva a 398.
- **Chiamate fotogramma per fotogramma (Toledo):**
  - Media sempre 240/246/7;
  - Alta `245/253/9`, `245/253/9`, `336/344/9`, con periodo 3.
- **`shGuard`:** 0,08 ms su Media e 0,84 ms su Alta (671 oggetti), una volta ogni 120 fotogrammi. Non è un problema: questo **smentisce** render C6.
- **`serialize`** a inizio partita: 1.642 byte in 0,04-0,06 ms. Questo **smentisce** core C7 per l'inizio della partita; dopo una partita lunga resta DA MISURARE.
- **Mutazioni del DOM:** 26 in 60 fotogrammi con hp=20 (`hudMoney`, src:3352). Impatto basso.

## 4. Variabilità (FATTO VERIFICATO)

- **Bassa e Media:** chiamate identiche tra r1 e r2, p50 entro ±1 ms.
- **Alta:** chiamate ±25% (250 contro 321), p95 con pioggia 13,9 contro 8,9 ms. La causa è stata trovata dall'Agente B: in `sunUpdate`, src:3341, `if(frameN%3===0…)sun2.shadow.needsUpdate=true` ridisegna la cascata lontana da 1024² ogni 3 fotogrammi, con +91 chiamate. Il registro (riga 887) lo sapeva già. Il campione di r1 o r2 cade quindi su un fotogramma "leggero" o "pesante".
- **Limite statistico (Agente B):** con 120 campioni il p99 è il secondo valore più alto. Per un p99 stabile servono almeno 1.000 fotogrammi (RACCOMANDAZIONE: 2 ripetizioni da 600 o più).

## 5. Limiti di questa baseline

1. **Niente GPU vera** (SwiftShader), niente Safari/WebKit, WKWebView o Metal, **nessun iPhone in questa sessione**: i tempi assoluti non si trasferiscono al telefono.
2. **Texture mancanti:** con `file://`, `txLoad()` restituisce null (src:962). Mancano quindi le webp col/nrm/rgh e `cielo.jpg` di Media e Alta: texture, memoria e `warmUp` sono sottostimati. La variante HTTP (`audit/http-tex.cjs`) è stata scritta ma non eseguita, perché l'avvio del server locale è stato bloccato dai permessi (DA MISURARE).
3. **Ciclo di misura parziale:** chiama `ND.sim`/`ND.render` senza `perf()` (src:3806), quindi senza `instCull` incrementale e senza interpolazione (src:3944-3948). Nello scenario 5 le istanze dell'arredo non vengono ricompattate.
4. **Orologio fermo:** i timer reali, gli fps e `autoQ` (src:3806-3810) qui non sono significativi.
5. **Guida (scenario 5)** a 8-10 m/s: gli urti frenano l'auto e manca un pilota automatico sulle strade.
6. **Ombre non contate come passate:** si disegnano dentro `ren.render` (src:3813). Il conteggio delle passate 2/7/9 è confermato: Bassa = scena + composito; Media aggiunge 3+2 passate di bloom (src:1066-1067); Alta aggiunge 2 passate di SSAO (src:1057-1058).
7. **Memoria GPU non misurata:** `ndStats` conta solo le immagini, non i bersagli di disegno (§6.3).

## 6. Colli di bottiglia

### 6.1 Cosa dicono i numeri
- FATTO VERIFICATO: la parte JS della CPU è piccola. sim p50 0,4-1,2 ms, render JS p50 3-6 ms, p99 fino a 15,9 ms (Alta con pioggia, r1). Sommati stanno sotto i 16,7 ms su questa CPU desktop.
- IPOTESI: sull'iPhone il limite è GPU o fill-rate (passate di post, risoluzione, ombre). Lo indica il raster Bassa:Media:Alta ≈ 1 : 2,6 : 5,1, che cresce con le passate (2/7/9) e con il PR (0,7/1,35/1,7, src:691). Su SwiftShader il raster gira sulla CPU, quindi il rapporto vale **solo** come confronto (Agente B). DA MISURARE con Instruments.
- FATTO VERIFICATO: casi peggiori misurati: Bassa 172 chiamate e 0,39 M triangoli; Media 248 e 0,94 M; Alta 324 e 1,43 M.

### 6.2 Difetti concreti (dall'Agente B)

| # | Fatto | Evidenza | Conseguenza | Etichetta |
|---|---|---|---|---|
| N1 | circa 950 KB caricati sulla GPU a ogni fotogramma | in r128 `updateBuffer` carica tutto l'array se `updateRange.count===-1` (three.module.js:12503). Il gioco usa `updateRange` 0 volte. `charRender` (src:2631) e `vehRender` (src:2357-2359) caricano tutta la capienza | circa 57 MB/s a 60 fps | fatto VERIFICATO, costo IPOTESI |
| N2 | cascata d'ombra ogni 3 fotogrammi su Alta | src:3341 | ritmo dei fotogrammi irregolare, p95 governato dal fotogramma pesante | VERIFICATO |
| N3 | scena 3D disegnata anche in pausa, nel telefono e nel menu | `frame` → `else render(dt)` (src:3945). `phoneOpen` mette solo `G.paused=1` (src:5197). Sopra ci sono `backdrop-filter: blur(22px)` (src:241-243) | GPU e batteria sprecate | fatto VERIFICATO, costo IPOTESI |
| N4 | foto arrivate dopo il `warmUp`: compilazione a metà partita | `txLoad` al 12% (src:5909); la `.then` chiama `txSync` ma non `warmUp` (src:962). `normalMap` su asfalto con `needsUpdate` (src:983) | scatto con rete lenta | codice VERIFICATO, effetto IPOTESI |
| N5 | `warmUp` con 0 triangoli | in r128 `renderBufferDirect` esce con `drawCount===0` senza disegnare | su Metal la pipeline potrebbe crearsi al primo disegno vero, con scatti alla prima pioggia, SSAO o notte | IPOTESI forte, DA MISURARE |
| N6 | `perf` non distingue un limite di fps da un sovraccarico | src:3807; "peggiore" = massimo su circa 30 fotogrammi (src:3805) | in Risparmio energetico (rAF a 30) abbassa il PR fino a 0,75 senza guadagno | IPOTESI |
| N7 | strati DOM a schermo intero | `#vig` con `box-shadow` riscritto quando hp<30 (src:3936); `#drk` con animazione infinita (src:128-129) | ridisegni del DOM sopra il WebGL | fatto VERIFICATO, costo IPOTESI |
| N11 | Bassa paga il post senza usarlo | bersaglio RGBA16F + composito (src:1062, 1075) con `U.fx=0` (src:1064), più il canvas MSAA | può spiegare in parte la "Bassa più lenta di Media" (registro:433) | fatto VERIFICATO, causa IPOTESI |
| render C3 | `antialias:true` sul canvas anche con il post | src:699, 1075: sul canvas arriva solo il quad finale | memoria e banda sprecate | codice VERIFICATO |
| render C5 | il calo automatico da Alta fa `hqSwap` | src:3799, 953: due rAF + `warmUp` | scatto proprio quando il telefono è in difficoltà | VERIFICATO |

**Versioni corrette** (l'Agente B ha smentito o corretto queste affermazioni):
- **"Alta automatica = PR 1.7 senza PBR"** è smentito in parte. src:3809 rimette il PR precedente, e il PR sale piano piano solo sopra 57 fps (src:3810). `HQ` resta 0 (src:3799).
- **"Cicli sui veicoli circa 20 volte più corti"** (mondo C3): vale per il ciclo, non per il fotogramma. Priorità bassa.
- **"Chiamate vicine al limite di 250"** (mondo C9): `tests/prestazioni.cjs:13` ha come limiti 400 chiamate e 1 M di triangoli, ma **non è** in `tests/stabili.txt`, e Alta arriva già a 1,42-1,43 M di triangoli. Oggi nessuna soglia blocca le regressioni.

### 6.3 Memoria dei bersagli di disegno (IPOTESI: è un calcolo)
Ipotesi di partenza: viewport CSS 956x440 (DA VERIFICARE sull'iPhone 18 Pro Max) e PR da `QL`.
- **Media** (circa 0,77 Mpx): `PP.rt` circa 8 MB + canvas MSAA 4x circa 28 MB + ombra 1024² circa 6-8 MB + bloom circa 1 MB = **circa 45 MB**.
- **Alta** (circa 1,22 Mpx): `PP.rt` MSAA RGBA16F + profondità + `DepthTexture` circa 73 MB + canvas MSAA circa 44 MB + ombra 2048² circa 25-34 MB + cascata circa 6-8 MB + AO circa 5 MB = **circa 155-165 MB**, più le texture (`texMB` 49 MB, foto escluse).
- Togliere `antialias` dal canvas vale circa 28 MB su Media e circa 44 MB su Alta. L'MSAA "memoryless" di Metal può ridurre questi valori (DA MISURARE con Instruments).

## 7. Budget proposti per preset (RACCOMANDAZIONE, da validare sul telefono)

| Metrica | Alta, 60 fps | Media, 60 fps | Bassa/Risparmio, 30 fps | Oggi (Chromium SW) |
|---|---|---|---|---|
| Fotogramma p50 / p95 / p99 | ≤14 / ≤16,7 / ≤22 ms | ≤14 / ≤16,7 / ≤22 ms | ≤28 / ≤33,3 / ≤45 ms | non misurabile qui |
| Fotogrammi oltre 50 ms | 0 al minuto, dopo i primi 10 s | 0 al minuto | ≤1 al minuto | DA MISURARE |
| JS (sim + render) p95 | ≤6 ms | ≤5 ms | ≤8 ms | circa 9-16 / 7-10 / 6-8 ms (somma dei p95, desktop) |
| Chiamate, fotogramma peggiore (cascata compresa) | ≤300 | ≤260 | ≤180 | 344 / 248 / 172 |
| Triangoli, ombre comprese | ≤1,2 M | ≤1,0 M | ≤0,45 M | 1,43 / 0,94 / 0,39 M |
| Buffer caricati per fotogramma | ≤150 KB | ≤150 KB | ≤100 KB | 949 / 952 / 941 KB |
| Memoria dei bersagli (calcolo) | ≤110 MB | ≤45 MB | ≤20 MB | circa 160 / circa 45 / DA CALCOLARE |
| Heap JS | ≤150 MB | ≤150 MB | ≤150 MB | 136 / 135 / 135 MB |
| Avvio fino a "PRONTO" (iPhone, 4G, Three in linea) | ≤6 s | ≤5 s | ≤5 s | DA MISURARE |

- FATTO (prova del 30/11, `rapporti/prova-telefono-capo-2026-11-30.md:18`, su un commit precedente): Alta gira a 24 fps sull'iPhone. Il budget di Alta a 60 fps richiede almeno N1, N2, canvas senza MSAA e PR o SSAO ridotti. Va misurato dopo ogni passo.
- RACCOMANDAZIONE: il Risparmio va fatto come limitatore a 30 fps esplicito, non lasciato ad `autoQ` (N6).
- **Strumenti per far rispettare i budget (RACCOMANDAZIONE):**
  1. un anello di 600 tempi di fotogramma in `perf`, con p50/p95/p99 e il conteggio oltre 33 e 50 ms, in `ND.stats()` e nel contatore;
  2. `?bench=1`, che ripete i 6 scenari per 15 s ciascuno;
  3. `tests/prestazioni.cjs` (chiamate e triangoli per q 0/1/2) dentro `tests/stabili.txt`;
  4. una prova sui byte caricati per fotogramma (modello `audit/b/glcount.cjs`).

## 8. Differenze Chromium / Safari / Capacitor

| Aspetto | Chromium (questa misura) | Safari iOS | Capacitor (WKWebView) | Etichetta |
|---|---|---|---|---|
| Raster | SwiftShader su CPU | GPU Apple via ANGLE/Metal | come Safari | VERIFICATO (Chromium) / IPOTESI |
| Compilazione shader | eseguita nel `warmUp` | possibile creazione della pipeline al primo disegno vero (N5) | come Safari | IPOTESI |
| Tempo GPU dalla pagina | — | `EXT_disjoint_timer_query` non esposto | serve Instruments (Metal System Trace) con `isInspectable` (iOS 16.4+) | IPOTESI |
| Texture webp | non caricate (`file://`, src:962) | caricate (githack, HTTPS) | caricate: origine `capacitor://localhost`, non `file:` | VERIFICATO / IPOTESI |
| rAF | non limitato (orologio fermo nelle prove) | 60/120 Hz; 30 in Risparmio energetico | 60 Hz senza configurazione ProMotion; 30 in Risparmio | IPOTESI |
| Memoria | nessun limite rilevante | jetsam: chiude la pagina | jetsam simile; circa 160 MB di bersagli su Alta è il rischio principale | IPOTESI |
| Rete | bloccata dal kit, Three da `node_modules` | Three e font da CDN: senza rete `fatal` (src:651) | serve Three in linea | VERIFICATO |
| `localStorage` | stabile | stabile | iOS può ripulirlo con poco spazio: copia con Preferences o Filesystem | IPOTESI |
| Audio | non misurato | segue l'interruttore del silenzioso; `navigator.audioSession` non usato (0 occorrenze) | uguale | VERIFICATO (0 occorrenze) / IPOTESI |
| Validazione delle chiamate GL | ANGLE/Vulkan | ANGLE/Metal: 2.100-3.500 chiamate per fotogramma passano la validazione | uguale | conteggio VERIFICATO, costo DA MISURARE |

## 9. Procedura ripetibile

### 9.1 Qui (Chromium)
```
cd /tmp/claude-0/-home-user-Napoli-Drive-/942f74cc-604b-510e-8b77-60daf252b4be/scratchpad/audit && ./runall.sh && node tabella.cjs
# un solo giro:
ND_SEED=12345 node baseline.cjs <q> <rep> 120 1,2,3,4,5,6
```
RACCOMANDAZIONE: prima di ridurre la baseline a 600 fotogrammi, copiare gli script in `tools/` o `tests/`, perché lo scratchpad può essere cancellato, e farli girare in HTTP locale così che le texture vengano caricate.

### 9.2 Su iPhone (RACCOMANDAZIONE)
1. Apri in Safari il link githack del commit: `https://rawcdn.githack.com/vincenzopellone10-ctrl/Napoli-Drive-/<commit>/index.html`. Annota il tempo dal tocco alla scritta "PRONTO" (cronometro, oppure Web Inspector › Timeline › Page Load).
2. Impostazioni del gioco: "Contatore fps" su Acceso (src:3752; mostra fps, peggiore, qualità, chiamate e M tri, src:3805). Imposta la qualità fissa Bassa, poi Media, poi Alta, **mai Auto**.
3. Per ogni qualità, i 6 scenari del §2 (poi gli scenari 7-9 del §2.1, a mano): Toledo 12, Toledo 22, Toledo 22 con pioggia, Bagnoli in auto, 20 s di guida su Toledo/Marina, Plebiscito davanti al colonnato. Per ogni scenario:
   - resta fermo 15 s e annota fps, "peggiore" e chiamate ogni 5 s;
   - rifai tutto 2 volte, con batteria sopra l'80% e telefono freddo, annotando il calo termico;
   - Risparmio energetico **spento**.
4. Mac › Safari › Sviluppo › [iPhone] › Web Inspector › Timeline (JavaScript & Events, Rendering Frames, CPU): registra 10 s per scenario ed esporta. Guarda la durata dei frame, quanti superano 16,7 ms e la ripartizione JS/layout/paint. In console leggi `ND.stats()` e `ND.ren.info` per confrontare con il §3.
5. Controlli specifici:
   - fotogrammi lunghi alla prima apparizione di pioggia, notte e SSAO (N5);
   - fps con il telefono del gioco aperto (N3);
   - ritmo dei fotogrammi su Alta (N2).
6. Memoria e GPU: build Capacitor con `isInspectable`, Xcode Instruments (Metal System Trace, Allocations / Metal Resources), Alta con l'MSAA del canvas attivo e spento.
7. Confronta con l'unica prova reale, che è vecchia: `rapporti/prova-telefono-capo-2026-11-30.md:11-31` (Plebiscito 250 chiamate e 34 ms, Partenope 173 chiamate e 17 ms, Bassa più lenta di Media, Alta 24 fps).

Limite della procedura: il contatore mostra solo "peggiore" ogni 0,5 s, senza p95/p99 (N6/N10). Finché manca l'anello del §7, i percentili sul telefono si ricavano solo dalla Timeline di Safari.

## 10. Da misurare (nessun numero inventato)
- fps, p95/p99 e frame oltre 50 ms sull'iPhone per le 3 qualità; durata di `warmUp` e di `hqSwap` (`PF.swapMs`).
- Avvio reale per passo di `bootAsync` (src:5907), con Three da CDN e con Three in linea.
- Memoria GPU reale (bersagli + texture) e margine dal jetsam.
- Costo per fotogramma di `vehRender`, `lightsRender`, `glowUpdate` e `instCull`, che `ND` non espone.
- Baseline Chromium con le texture caricate (HTTP locale) e con 600 o più fotogrammi per scenario.
- `serialize` dopo una partita lunga; pressione sul GC dovuta alle allocazioni per fotogramma (N9).
- Scenari 7-9 della matrice (§2.1): rotazione e riapertura, avvio con cache calda, sessione di 20 min con calo termico; fps medi e 1% low; orientamento verticale.

# Veicoli riconoscibili, Fase 1: audit e selezione

Autore: Totonno (grafica e motore), 17/12/2026. Partito da `f919d9d`. Nessuna modifica al gioco.
Mandato: "Salto grafico: veicoli riconoscibili", sezione 11 (prima consegna).

Etichette usate: **FATTO VERIFICATO** (l'ho visto nel codice o misurato), **IPOTESI** (deduzione da confermare), **RACCOMANDAZIONE** (la mia proposta), **DA MISURARE** (serve una misura che ancora non c'è).

Non ripeto le analisi già scritte, le richiamo soltanto:
- `docs/roadmap/03_AUDIT_GRAFICA_ED_ESPERIENZA.md` (voto 6 ai veicoli, "la Panda sembra un piccolo fuoristrada", vetri neri opachi);
- `docs/roadmap/05_PIANO_PRIORITA_E_ROADMAP.md` P3-8 (GLTF statici, prima selezione: Panda, Ape, T-Max/SH, carabinieri);
- `docs/SCHEDA-TECNICA.md` §5 e §7.

**Strumento nuovo:** `tools/foto-veicoli.cjs`. Fa le foto e le misure, con una scena e un seme fissi, e si riusa uguale per il "dopo":
- `node tools/foto-veicoli.cjs foto`: le 20 foto "prima";
- `node tools/foto-veicoli.cjs foto dopo panda`: solo la Panda, per il confronto;
- `node tools/foto-veicoli.cjs misure 0|1|2`: triangoli, memoria, chiamate e frequenza nel traffico.

---

## 0. In breve

1. **FATTO VERIFICATO.** I tipi di veicolo sono 19, ma le carrozzerie davvero diverse sono **15**. Berlina, Taxi e Volante sono **lo stesso modello**: cambiano solo una striscia e un cassone sul tetto. Ambulanza e Furgone sono lo stesso modello. **Motorino e Scooter 300 sono la stessa geometria**, rimpicciolita del 3%: è il mezzo a due ruote più diffuso del gioco.
2. **FATTO VERIFICATO.** Nel gioco non c'è nessun modello 3D esterno: niente GLB o GLTF nel repo, e nemmeno il loader nel gioco. Tutto si genera con il codice (`vLoft`, `vDet`, `twoGeo`). Su Poly Haven (CC0) non c'è **nessun veicolo** usabile.
3. **FATTO VERIFICATO.** Dalle foto, i difetti che rendono i veicoli "giocattolo" sono quattro:
   - vetri opachi blu-neri senza interni (solo la Mercedes ha sagome dipinte);
   - carrozzerie a facce piatte, con spigoli e pochi segmenti;
   - frontali e retro fatti di rettangoli uguali per tutti (fari a scatola, griglia a barra, targa);
   - le stesse ruote per tutte le auto, con la stessa larghezza di gomma, dalla Panda all'autobus.
4. **FATTO VERIFICATO.** Da lontano (oltre `VNEAR`) **tutte le auto diventano la stessa sagoma di berlina** stirata. Le 340 auto parcheggiate di tutta la mappa si disegnano sempre come sagome, a qualsiasi distanza.
5. **RACCOMANDAZIONE.** Approccio **ibrido a 3 livelli di dettaglio**:
   - vicino: un modello nuovo, fatto da noi con una catena di lavoro fuori dal gioco, con licenza pulita;
   - medio: l'attuale procedurale, rifatto con le proporzioni giuste;
   - lontano: 6 sagome di famiglia invece di 3.
   Tutto resta nello stesso materiale e nelle stesse istanze.
   **Primo gruppo:** Panda, la famiglia berlina (Giulia, Taxi, Volante), Furgone con Ambulanza, Motorino e Scooter (da dividere in due modelli veri).
   **Prototipo della Fase 2:** la **Fiat Panda**.

---

## 1. Inventario

### 1.1 Come sono costruiti (comune a tutti), FATTO VERIFICATO
- **Dati:** `VT` (`src/napoli-drive.html:2026`) contiene misure, ruote `wh`, posizione dei fari `lf`/`lr`, colori `cols` e profilo `prof` (usato per collisioni e audio). La forma vera sta in `VSP` (`:2117`). `vehGeo` (`:2134`) costruisce la carrozzeria con `vLoft` (sezioni lungo il profilo) e `vDet` (paraurti, fari, targhe, specchietti, maniglie). Le due ruote usano `twoGeo` (`:2192`).
- **Materiale:** **una sola** mesh per tipo, con un solo materiale `VMAT` per tutti (`vmatMake`, `:2302`). Le parti (vernice, vetro, plastica, cromo, gomma, fari, interni) sono "classi" nei colori per vertice (`VCL`, `:2055`), con ruvidezza, metallo e trasparente nell'attributo `vm`. Il tipo di materiale dipende dalla qualità:

  | Qualità | Materiale | Programmi del gioco |
  |---|---|---|
  | Alta | `MeshPhysicalMaterial` con clearcoat | 56 |
  | Media | `MeshStandardMaterial` | 49 |
  | Bassa | `MeshStandardMaterial` (la scheda tecnica dice Lambert: non è così) | 44 |

- **Shader:** `vehShader` (`:2291`) aggiunge vernice opaca e perlata, sporco in basso, bagnato e gocce (Alta), ammaccature e graffi G5 (`iDm`, `iDs`) e battistrada disegnato.
- **Ruote:** una sola geometria per tutti i quattro ruote (`wheelGeo`, 5 razze), più una multirazza (`wheels2`) per Mercedes e Transalp. Su Alta sono **284 triangoli per ruota**, con larghezza fissa `.24` per tutti (`vehRender`, `:2409`). Il colore del cerchio cambia per tipo (`WHC`).
- **Fari:** `VR.lf`/`VR.lr` sono quadrati istanziati (`lampGeo`), accesi o spenti da `lightsRender`.
- **Livelli di dettaglio:** due soli. Vicino c'è la mesh del tipo. Oltre `VNEAR` = 75/95/110 m (B/M/A), misurato come |dx|+|dz|, ci sono **3 sagome condivise** (`LODB`, `lodGeo`: berlina, furgone, due ruote) di 148/132/76 triangoli.
- **Istanze per tipo:** `boot` (`:6387`): base più parcheggiati più 4. Un veicolo vicino di un tipo nuovo aggiunge **4 mesh**: carrozzeria, ruote, fari, fanali (5 per Volante e Ambulanza con la barra, 2 per bici e monopattino). Gli altri veicoli dello stesso tipo costano 0 chiamate.

### 1.2 Tabella dei tipi (misure con `tools/foto-veicoli.cjs misure`, seme 4242)

Legenda delle colonne:
- **Tri A / M e B:** triangoli della carrozzeria, Alta / Media e Bassa (Bassa uguale a Media), più 4 ruote da 284 (A) o 218 (M e B).
- **KB:** memoria della geometria della carrozzeria su Alta.
- **Parch.:** auto parcheggiate su tutta la mappa (340 in tutto).
- **Traffico:** media dei veicoli in traffico entro 150 m, campionati ogni 5 s per 120 s, nei tre punti Toledo / Garibaldi / Aversa. Ho fatto due giri: i valori sono intervalli tra i due giri.
- **Modello:** "proprio" = carrozzeria diversa da tutte le altre.

| Nome interno | Nome nel gioco | Categoria | Modello | Tri A | Tri M e B | KB | Parch. | Traffico T / G / A |
|---|---|---|---|---|---|---|---|---|
| `panda` | Fiat Panda | utilitaria | proprio | 1458 | 1038 | 222 | **96** | 3,4–3,7 / 3,0–5,4 / 2,4–3,9 |
| `c500` | Fiat 500 | utilitaria | proprio | 1278 | 1086 | 195 | **49–61** | 2,1–4,8 / 3,8–4,6 / 1,0–2,9 |
| `sedan` | Alfa Giulia | berlina | proprio | 1602 | 1218 | 244 | 47 | 1,8–2,5 / 2,5–4,3 / 2,4–5,4 |
| `taxi` | Taxi | servizio | **= sedan** + cassonetto | 1578 | 1194 | 240 | 0 | 1,1–4,0 / 0,7–2,1 / 1,9–5,0 |
| `pol` | Volante Polizia | servizio | **= sedan** + striscia e barra | 1566 | 1182 | 239 | 0 | inseguimenti |
| `merc` | Mercedes Classe C AMG | berlina sportiva | proprio (rifatto 03/12) | 1960 | 1504 | 299 | 0 | 0,2–0,3 / 1,5–2,5 / 0,7–2,3 |
| `suv` | SUV Nero | SUV | proprio | 1578 | 1158 | 240 | 0 | 0,4–0,5 / 0,04–1,2 / 0,6–1,3 |
| `sport` | Supercar | sportiva | proprio | 1506 | 1134 | 229 | 0 | rara (0–0,4) |
| `van` | Furgone | servizio | proprio | 1530 | 1062 | 233 | 39 | 0,04–0,08 / 0,1–2,1 / 0,04–2,1 |
| `amb` | Ambulanza | servizio | **= van** + strisce e barra | 1542 | 1074 | 235 | 0 | chiamate di soccorso |
| `bus` | Autobus ANM | servizio | proprio | 1530 | 1206 | 233 | 0 | alle fermate (non campionato) |
| `ape` | Ape Piaggio | commerciale | proprio | 714 | 630 | 109 | 0 | **1,3–4,1** / 0–0,3 / 1,0–4,2 |
| `moto` | Motorino | scooter | **generico condiviso** | 558 | 522 | 85 | **62–72** | **4,0–5,8** / 2,3–3,5 / 1,7–3,3 |
| `scoot` | Scooter 300 | scooter | **= moto** (×1,03) | 558 | 522 | 85 | 2 | 1,6–2,8 / 1,3–3,4 / 0,6–4,3 |
| `tmax` | Yamaha T-Max | maxi scooter | proprio (Nunzia 04/12) | 524 | 524 | 80 | 0 | 0,2–1,0 / 0,5–1,7 / 1,0–1,8 |
| `enduro` | Honda Transalp 750 | moto | proprio (Nunzia 04/12) | 804 | 740 | 122 | 0 | 0,1–0,9 / 0–1,0 / 0,04–1,0 |
| `msport` | Moto sportiva | moto | proprio (loft) | 858 | 786 | 131 | 0 | rara |
| `bici` | Bicicletta | bici | proprio | 216 | 216 | 33 | 22 | 0–0,5 |
| `mono` | Monopattino elettrico | micromobilità | proprio | 120 | 120 | 18 | 11–12 | 0–0,9 |

Totali e note sulle misure:
- **FATTO VERIFICATO:** 19 tipi e 15 carrozzerie diverse. Con le varianti di colore, i casi "stesso modello, solo colore o accessori" sono tre: Giulia/Taxi/Volante, Furgone/Ambulanza e Motorino/Scooter 300.
- **FATTO VERIFICATO:** la geometria di tutte le carrozzerie occupa circa **3,3 MB** su Alta (52 byte per vertice, senza indici).
- **FATTO VERIFICATO, misurato sulla scena:** entro `VNEAR` si disegnano **25–29 veicoli**, per 44–56 mila triangoli nel passaggio principale. Le **sagome lontane** disegnate sono **sempre 344–347**, cioè tutte le auto parcheggiate della mappa più il traffico lontano, per circa 43 mila triangoli. Non hanno un limite di distanza e proiettano ombra.
- **IPOTESI, da calcolo:** con le due cascate d'ombra di Alta e `frustumCulled=false`, le sagome lontane costano circa 130 mila triangoli per fotogramma su circa 1 milione. **DA MISURARE** su iPhone con `ND.stats`.
- **FATTO VERIFICATO:** un'auto vicina costa la carrozzeria più 4 ruote da 284 triangoli, quindi le **ruote sono circa il 40%** dei triangoli di un'auto.
- **FATTO VERIFICATO:** prima auto vicina di un tipo nuovo, chiamate in più (media di 4 fotogrammi): Alta circa +6,5/+8, Media circa +5/+7, Bassa circa +2/+4. Su Alta la misura oscilla con la cascata lontana delle ombre: per questo lo strumento conta anche le mesh visibili (+4).
- **Frequenza, in sintesi.** La forma più vista in città è **la Panda** (96 parcheggiate, 3–5 in traffico). Seguono:
  - **la forma Motorino/Scooter** (64–74 parcheggiati, 3–9 in traffico sommando i due tipi);
  - la **famiglia berlina** Giulia, Taxi e Volante (47 parcheggiate, 3–10 in traffico);
  - la Fiat 500 (49–61 parcheggiate, 1–5 in traffico);
  - il Furgone (39 parcheggiati);
  - l'Ape nei vicoli di Toledo e di Aversa (fino a 4).

### 1.3 Altri materiali, ombre, luci e animazioni (FATTO VERIFICATO)
- **Ombre:**
  - carrozzeria, ruote e sagome lontane proiettano ombra; le ruote multirazza no;
  - le macchie a terra (`BLOB`) sono già sotto i veicoli.
- **Riflessi:** mappa d'ambiente dedicata `buildVEnv`, con cielo e palazzi disegnati, a bassa risoluzione e senza riflessi reali della scena.
- **Fari:** di notte sono quadrati emissivi più coni finti (`buildCones`). Su Media e Alta i fari sono esagoni più una striscia diurna, gli stop si accendono in frenata e ci sono le frecce.
- **Interni:** solo la Mercedes ha sedili e plancia **dipinti sul vetro** (classi `I`, `J`). Gli altri non hanno niente.
- **Animazioni:** ruote che girano e sterzano; rollio e beccheggio visivi; pilota sui due ruote (`charRender`, posa `rp`). Porte e cofani non si aprono.
- **Danni G5:** ammaccature, graffi e vetri crepati nello shader, per zona e per istanza (`iDm`), più fari rotti (`hlb`). Si basano sugli assi locali e sul riquadro (`iDs`) di ogni mesh: **un modello nuovo deve tenere gli stessi attributi** (`position`, `normal`, `color`, `vm`, `iRM`, `iDm`, `iDs`).

---

## 2. Difetti visivi per categoria (giudicati dalle foto, `rapporti/foto/veicoli-prima-*.png`)

**Comuni a tutti (FATTO VERIFICATO dalle foto):**
- **Vetri:** pannelli pieni blu-scuri, specchiati in modo uniforme, senza trasparenza e senza interni. Da 10 m l'auto sembra un modellino. È il difetto più visibile.
- **Superfici a facce:** si vedono gli spigoli tra le sezioni del loft, su tetto, cofano e fiancate (2–4 sezioni in più). Il cofano e il baule sono piani inclinati e mancano la "spalla" e la linea di cintura scolpita (fa eccezione la Mercedes).
- **Frontale e retro "a kit":** stesso schema per tutti, cioè scatola nera della griglia, due blocchi dei fari, targa bianca e paraurti a parallelepipedo. Solo la Mercedes ha una griglia sua.
- **Ruote:** stesso cerchio a 5 razze e stessa larghezza di gomma su Panda, Giulia, SUV, Furgone e Autobus. La gomma dell'autobus è sottile come quella di un'utilitaria. Le ruote non riempiono i passaruota in modo credibile: la luce tra gomma e arco cambia, ma la si nota.
- **Materiali:** la vernice è buona (clearcoat, opaca e perlata). Mancano gomma con spalla, fanali con vetro, plastiche grezze dei paraurti delle utilitarie e cromature sottili. Senza texture i dettagli piccoli (scritte, griglie a nido d'ape, fari con parabola) non sono possibili.
- **Da lontano** (`veicoli-prima-distanze.png`): oltre `VNEAR` Panda, 500, SUV e Supercar diventano la stessa berlina stirata. Il furgone diventa una scatola.

| Categoria | Cosa la rende generica (dalle foto) | Cosa manca | Cosa si riusa |
|---|---|---|---|
| **Utilitarie** (Panda, 500) | La **Panda sembra un fuoristrada anni '80**: alta, squadrata, con le barre sul tetto. La **500 sembra una compatta qualsiasi**: profilo a due volumi e coda tronca, senza le rotondità, i fari tondi e il "muso a baffo" che la fanno riconoscere | Fari con forma propria (Panda: verticali squadrati; 500: tondi), paraurti grezzi a contrasto, finestrini con gli angoli arrotondati, montante C della Panda col vetro piccolo, tetto della 500 a bolla | Misure di `VT`, collisioni, audio, colori, shader dei danni |
| **Berline** (Giulia, Taxi, Volante; Mercedes) | La **Giulia è una berlina anni '80** a tre volumi con spigoli e coda alta, non un'Alfa moderna. Taxi e Volante sono la stessa auto con un cassone o una striscia sopra. La Mercedes ha un frontale riconoscibile, ma corpo e vetri restano a facce | Coda corta e alta con lunotto filante, scudetto a V con prese basse (Giulia), barra luci realistica (Volante), insegna taxi vera, livree in stile Polizia di Stato e Taxi Napoli (bianco) | Profilo coupé e fianchi scolpiti della Mercedes (`VSP.merc.sc`) come base del metodo |
| **SUV** | Scatola nera con i finestrini a righe, simile alla Panda ingrandita | Fiancate muscolose, passaruota in plastica, cofano alto e piatto, fanali sottili, gomme alte | Proporzioni di `VT.suv` |
| **Sportiva** | Cuneo anni '80 con spigoli; si capisce "sportiva" ma non "moderna" | Prese d'aria, fari sottili, diffusore, cerchi grandi con gomma ribassata | |
| **Furgone e Ambulanza** | Scatola bianca con un cofano corto: si capisce "furgone", ma senza identità. Il frontale si brucia al sole (bianco puro più bloom, `veicoli-prima-distanze.png`) | Montanti e porta scorrevole, maniglie, specchi grandi a braccio, paraurti grezzo, ruote a cerchio in lamiera. Ambulanza: livrea a scacchi retroriflettenti, barra vera, porte posteriori a vetri | Profilo `VSP.van`; tarare il bianco (albedo sotto 0,8) |
| **Autobus ANM** | Scatola arancione con una fascia di vetri: legge come bus, ma non come bus urbano moderno | Porte a soffietto, vetri con montanti sottili, parabrezza curvo, display di linea luminoso, ruote larghe | Fermate e IA già pronte |
| **Ape** | Leggibile come Ape, ma la cabina è squadrata | Cabina arrotondata con un solo faro centrale, manubrio da scooter, cassone con sponde | Il modello è economico (714 triangoli): margine grande |
| **Motorino e Scooter 300** | **Lo stesso modello per due tipi.** Scocca posteriore a parallelepipedo, scudo piatto, manubrio a "T" di tubi quadrati, specchietti a palette. Dal davanti è una lastra. È il mezzo più presente nei vicoli di Napoli e quello che si legge peggio | Scudo curvo, pedana piatta, ruote alte (tipo SH) o piccole (tipo Vespa e Liberty), sella imbottita, bauletto, faro sul manubrio, scarico, forcella e ammortizzatore visibili | Il T-Max (Nunzia) mostra già il metodo buono: lastre con le normali "gonfie" (`slab`) |
| **T-Max e Transalp** | Riconoscibili per silhouette (fatti bene il 04/12). Restano spigolosi da vicino | Rifinitura delle carene, fari | Bene come riferimento per le due ruote |
| **Bici e monopattino** | Leggibili e adeguati alla loro importanza | (bassa priorità) | |

---

## 3. Foto "prima"

Tutte in `rapporti/foto/`, qualità Alta, ore 12:00, senza pioggia, alla piazza del Plebiscito, telecamera fov 35 con angoli fissi, seme 4242, browser di prova SwiftShader (le immagini sono fedeli, i tempi no). Sono 20 file in tutto.

- **15 schede 2×2** (frontale, laterale, 3/4 anteriore, 3/4 posteriore): `veicoli-prima-{panda,c500,sedan,taxi,pol,suv,sport,merc,van,amb,ape,bus,moto,scoot,tmax}.png`.
- **2 file di confronto alla stessa scala:** `veicoli-prima-fila-auto.png` (8 auto, di fianco e di 3/4 a 8,5 m) e `veicoli-prima-fila-due-ruote.png` (7 due ruote a 4,6 m).
- **2 foto nel traffico vero** dopo 40 s: `veicoli-prima-traffico-toledo.png` e `veicoli-prima-traffico-garibaldi.png`.
- **1 foto delle distanze:** `veicoli-prima-distanze.png`, con Panda, Berlina, Furgone e Motorino a 12, 40 e 85 m.

Commento (FATTO VERIFICATO, guardandole):
- **`fila-auto`:** alla stessa scala le sagome di fianco si distinguono, cioè 500, Panda, Giulia, Mercedes, Supercar, SUV, Furgone e Ape. **Il problema non è la sagoma generale, è l'identità.** Panda e SUV hanno lo stesso linguaggio (scatola con barre e finestrini a righe), la Giulia e la Mercedes sono due berline simili, e la 500 non è una 500.
- **`fila-due-ruote`:** **Motorino e Scooter 300 sono identici**, cambia solo il colore. La moto sportiva è una carena "a vasca" senza forcella né serbatoio leggibili. T-Max e Transalp sono i migliori.
- **Schede `panda`, `sedan`, `pol`:** frontale piatto con fari rettangolari e griglia a barra. Il Volante è la Giulia anni '80 con una striscia bianca: non sembra una volante italiana di oggi.
- **`traffico-garibaldi`:** il Taxi da dietro (in primo piano) è una scatola bianca con due fanali rossi e un blocchetto giallo. Più indietro, Ape, berline e SUV si confondono in "scatole scure".
- **`distanze`:** a 85 m in diagonale (oltre `VNEAR`) la Panda bianca e la berlina rossa hanno **la stessa sagoma**. Il furgone a 12 m ha il frontale bruciato dal sole.
- **Non fatte in questa fase:** notte, pioggia e movimento. Lo strumento è pronto per aggiungerle (`G.tod`, `ND.rain`); le aggiungo nella Fase 2 per il confronto prima/dopo del prototipo.

---

## 4. Strategia degli asset

### 4.1 Cosa esiste davvero (verifiche del 17/12)

| Fonte | Verifica | Esito |
|---|---|---|
| Repo del gioco | `find` di glb, gltf, obj, fbx; grep `GLTFLoader` nel sorgente | **FATTO VERIFICATO:** nessun modello 3D e nessun loader nel gioco. Nel progetto ci sono soltanto `GLTFLoader.js` r128 (96 KB), `meshopt_decoder.js` (22 KB) e Draco in `node_modules/three/examples` (non usati). **r128 non ha `KTX2Loader`**, solo `BasisTextureLoader`. |
| Poly Haven (CC0, `api.polyhaven.com/assets?t=models`) | Ricerca di car, vehicle, bike, scooter, van, bus, truck, wheel nei 522 modelli | **FATTO VERIFICATO:** **nessun veicolo guidabile.** Ci sono solo `covered_car` (auto sotto un telo, 12,6k poligoni, GLTF da 2,2 MB a 1k e 129 MB a 8k), `rusted_wheel_rim_01/02` e `old_tyre`. CC0 (`authors: MP`). Nessuno serve come veicolo del traffico. |
| GitHub (es. `KhronosGroup/glTF-Sample-Assets`) | API | **Non verificabile dalla sandbox** (accesso a quel repository negato). |
| Kenney "Car Kit", Quaternius "Cars" | Non raggiungibili dalla sandbox | **IPOTESI:** sono CC0, ma in stile low-poly cartoon, quindi **meno realistici** di quello che abbiamo già. Non servono al fotorealismo. |
| Sketchfab (CC-BY e altre) | Non raggiungibile | **IPOTESI:** qualità molto variabile e spesso modelli copiati di auto vere, con provenienza incerta. Il mandato vieta i modelli di licenza incerta. Costo di verifica alto, uno per uno. |
| Negozi a pagamento (TurboSquid, CGTrader) | Non raggiungibili | **IPOTESI:** modelli di auto vere da 50 a 300 € l'uno, quasi sempre da 50k a 500k triangoli, da ridurre a mano. Le licenze "royalty free" di solito **escludono i marchi e il design delle auto vere**: problema per gli store. |
| Pipeline nostra con Blender da script | `pip index versions bpy` | **FATTO VERIFICATO:** `bpy` (Blender come modulo Python) è nel registro PyPI, versione 5.3.1. **DA VERIFICARE:** che si installi e funzioni con Python 3.13 nella sandbox. Anche `gltfpack` (MIT, npm 1.3.0) e `@gltf-transform/cli` (MIT, 4.5.1) sono disponibili. |

### 4.2 Le tre strade a confronto

| | A. GLB esterni | B. Procedurale migliorato (solo codice nel gioco) | C. **Ibrido a 3 livelli, modelli vicini fatti da noi** |
|---|---|---|---|
| Salto visivo | Massimo **solo se** si trova o si compra un modello buono; oggi non ce n'è nessuno di licenza pulita verificato | Medio-alto. Il limite si vede già sulla Mercedes: frontale riconoscibile, corpo ancora a facce | **Alto:** superfici lisce (suddivisione), smussi e scolpiture fatte con strumenti 3D veri, interni e vetri; vicino nessun compromesso |
| Licenza e provenienza | Rischio alto (marchi, design, provenienza) | Nessun rischio | Nessun rischio: i modelli sono nostri, con forme "ispirate" (vedi domanda 1) |
| Coerenza con il gioco | Bassa: ogni modello ha scala, assi, materiali e texture suoi; bisogna rimappare il materiale unico, il colore per istanza e gli attributi dei danni | Totale | Totale: lo script esporta **direttamente nel nostro formato** (`color`, `vm`, assi, `iDs`), stesso `VMAT` e stesse istanze |
| Tempo per veicolo | 0,5–1 giorno di ottimizzazione e verifica, più l'acquisto | 1–2 giorni di codice per veicolo, con risultato incerto | 1–1,5 giorni per il primo (catena da costruire), poi circa 0,5–1 giorno |
| Peso e caricamento | 200–600 KB per auto (GLB con meshopt e texture), più il loader (circa 45 KB minificato) | 0 byte; tempo di generazione all'avvio, **DA MISURARE** (oggi `buildVehicleRender` per 19 tipi) | Circa 40–80 KB per veicolo e tre livelli in un formato compatto nostro (int16 e indici), con un decodificatore di circa 1 KB **senza GLTFLoader**; 8 veicoli fanno circa 0,5 MB nel file |
| Livelli di dettaglio | Da fare a mano | Già 2 | 3 livelli dallo stesso sorgente (riduzione automatica) |
| Bassa e Media | Da gestire a parte | Naturale | Naturale: Bassa usa il livello medio, Media il vicino ridotto |

**RACCOMANDAZIONE: la strada C (ibrido).** Il motivo non è che costa meno: è l'unica che dà insieme il salto visivo, una licenza pulita per gli store e la compatibilità totale con istanze, danni, colori e qualità. La strada A oggi non ha candidati verificati. La B ha un limite che abbiamo già toccato con la Mercedes.

Come si fa, con un passo di prova prima di partire (30–60 minuti, all'inizio della Fase 2):
1. Installare `bpy` nello scratchpad, modellare da script una scocca di prova (gabbia, suddivisione, smussi), ridurla in 3 livelli ed esportarla.
2. **Se `bpy` non funziona**, la catena di riserva è in Node: suddivisione Catmull-Clark della gabbia di `vLoft`, più la riduzione con `meshoptimizer` (npm). Risultato un po' più povero, ma sempre nostro. La scelta si scrive in `docs/decisioni/`, perché è una decisione di architettura (Rafele).
3. L'uscita è un file dati compatto nel gioco, un blocco per veicolo con i livelli 0, 1 e 2. Il gioco lo decodifica in `BufferGeometry` con gli stessi attributi di oggi.

Domanda al capo (domanda 3): **un artista 3D esterno pagato** darebbe il risultato migliore in assoluto, a circa 150–400 € per veicolo pronto per il gioco con i livelli di dettaglio (IPOTESI di prezzo). La catena C accetta anche i suoi modelli: lo script li converte nel nostro formato.

---

## 5. Standard visivo e budget

### 5.1 Lista di controllo per ogni veicolo (misurabile)
1. **Misure vere:** lunghezza, larghezza, altezza, passo, carreggiata e diametro della ruota entro ±3% del riferimento reale. Il controllo è automatico (come `totonno-veicoli-livello` sulla Mercedes).
2. **Sagoma:** nella foto `fila-*` (stessa scala), la sagoma nera di fianco e di 3/4 si distingue da tutte le altre della stessa categoria. Ogni veicolo ha **almeno 3 tratti suoi**: per esempio, per la Panda, vetrino sul montante C, fari verticali e protezioni grezze.
3. **Superfici:** niente spigoli visibili sulle parti curve; tra facce vicine di cofano, tetto e fiancate l'angolo resta sotto 15°. Smussi sugli spigoli veri.
4. **Frontale:** fari con forma propria e almeno 2 elementi interni (parabola e luce diurna), mascherina specifica, prese d'aria, paraurti con volumi separati, targa con cornice.
5. **Retro:** fanali con forma propria, portellone o baule con la linea di apertura, paraurti, scarico se c'è.
6. **Fiancata:** linea di cintura, montanti A, B e C, porte con fughe, maniglie, specchietti con calotta e braccio, passaruota con luce gomma-arco sotto i 4 cm.
7. **Ruote:** cerchio specifico per categoria (lamiera per i furgoni, lega per le auto, razze per le moto), **larghezza della gomma per tipo**, spalla visibile.
8. **Vetri:**
   - **Alta:** trasparenti e riflettenti, con l'interno visibile (sedili, volante, plancia, poggiatesta), entro 30 m;
   - **Media:** opachi, ma con l'interno dipinto (come la Mercedes);
   - **Bassa:** come oggi.
9. **Materiali:** almeno 7 classi distinte e riconoscibili in foto: vernice, vetro, plastica grezza, plastica lucida, cromo, gomma, fari e fanali. Bianco con albedo al massimo 0,8 (niente frontali bruciati).
10. **Due ruote:** telaio, forcella, ammortizzatore, sella, manubrio con comandi, ruote della misura giusta, scarico, fari e carene, con il pilota in posa (`rp`).
11. **Compatibilità:** stessi attributi per danni G5, fari (`lp`), frecce, collisioni (`prof`), garage e salvataggio. Le prove `totonno-danni`, `totonno-veicoli-*` e `nunzia-veicoli-nuovi` restano verdi, senza abbassare le soglie.
12. **Cambio di livello:** nessuno "scatto" visibile nel video a 30 km/h: cambio di livello a distanza fissa, con un margine di 5 m.

### 5.2 Budget per livello di dettaglio (RACCOMANDAZIONE, da confermare con Pasquale)

| | Bassa | Media | Alta |
|---|---|---|---|
| **Livello 0 (vicino)** | nessuno | ≤ 18 m: auto 2,5–3,5k triangoli, due ruote 1,5–2k | ≤ 30 m: auto 4,5–6k (interni compresi), due ruote 2–3,5k, vetro separato ≤ 400 |
| Ruota livello 0 | — | 220 | 400 (spalla e battistrada) |
| Quanti livello 0 insieme | 0 | ≤ 4 | ≤ 8 (i più vicini) |
| **Livello 1 (medio)** | fino a `VNEAR` 75 m: circa 1–1,5k (come oggi) | 18–95 m: 1–1,5k | 30–110 m: 1,2–1,6k, ruote 150 |
| **Livello 2 (lontano)** | 6 sagome di famiglia da 120–250 triangoli, **fino a 250 m, senza ombra** | idem, fino a 300 m | idem, fino a 350 m (nebbia) |
| Chiamate in più per i veicoli, rispetto a oggi | **≤ 0** | **≤ +5** | **≤ +10** (dentro le 250 della regola) |
| Programmi | +0 | +0 | **+1** (vetro trasparente) |
| Texture in più | 0 | atlante 512×256, circa 0,7 MB | atlante 1024×512 (fari, griglie, scritte delle gomme, interni), circa 2,8 MB con le mipmap; resta sotto il tetto di 55 MB (oggi 49,2) |
| Geometria in memoria | come oggi (circa 3,3 MB) | ≤ +3 MB | ≤ +6 MB (geometria **con indici**) |

Da dove si recupera il margine, così il conto resta pari:
- le sagome lontane oltre la nebbia non si disegnano più e non fanno ombra: oggi sono 345 sempre accese;
- il livello 1 oltre 40 m non fa ombra, perché sotto c'è già la macchia `BLOB`;
- le ruote del livello 1 passano da 284 a 150 triangoli.

---

## 6. Primo gruppo da migliorare (RACCOMANDAZIONE)

| Ordine | Veicolo | Perché (frequenza e impatto) | Cosa lo renderà riconoscibile |
|---|---|---|---|
| **1, prototipo della Fase 2** | **Fiat Panda** (utilitaria) | La più vista: 96 parcheggiate su 340, 3–5 in traffico. È anche l'auto accanto al giocatore alla partenza (`:4213`). Oggi "sembra un fuoristrada" (audit 03 e foto) | Squadrata, con i finestrini dagli angoli arrotondati ("squircle"); vetrino nel montante C; fari verticali; protezioni grezze nere su paraurti e fiancate; barre longitudinali sottili; vetri trasparenti con l'interno |
| 2 | **Famiglia berlina:** Alfa Giulia, Taxi, **Volante Polizia** (mezzo di servizio) | Un solo modello serve 3 tipi: 47 parcheggiate, 3–10 in traffico, e **tutti gli inseguimenti** | Coda corta e alta, scudetto a V e prese basse, fari sottili; Volante con livrea stile Polizia di Stato e barra luci vera; Taxi bianco con l'insegna. Base: il metodo della Mercedes (fianchi scolpiti) |
| 3 | **Furgone e Ambulanza** (mezzo di servizio) | 39 parcheggiati, fino a 2 in traffico; l'ambulanza si vede nei momenti importanti | Porta scorrevole, specchi a braccio, cerchi in lamiera, bianco senza bruciature; ambulanza con livrea retroriflettente e porte a vetri |
| 4 | **Motorino e Scooter 300** (da **dividere in due modelli veri**) | La forma a due ruote più presente: 64–74 parcheggiati, 3–9 in traffico; oggi due tipi con la stessa geometria | Motorino: ruote piccole e scudo stretto (tipo Liberty o Vespa, vedi domanda 4). Scooter 300: ruote alte, pedana piatta, bauletto (tipo SH) |
| poi | Fiat 500, Ape, Autobus | 500: molto frequente e iconica, ma richiede una forma nuova da zero. Ape: frequente nei vicoli. Bus: grande ma raro | |

**Perché il prototipo è la Panda e non il motorino.** Un'auto mette alla prova **tutta** la catena:
- vetro trasparente con l'interno;
- 3 livelli di dettaglio;
- ruote per tipo;
- fari;
- danni G5;
- carrozzeria liscia.

Una volta valida sulla Panda, la catena si applica alle altre. Il motorino richiede un metodo diverso (tubi e carene, già avviato da Nunzia sul T-Max): va fatto subito dopo, per secondo, con Nunzia.

---

## 7. Impatto stimato e piano di prova sull'iPhone

### 7.1 Impatto (stima, DA MISURARE dopo il prototipo)

| Voce | Oggi (Alta) | Con il primo gruppo (Alta) | Note |
|---|---|---|---|
| Triangoli dei veicoli, passaggio principale | circa 44–56k vicini più 43k lontani | circa 70–90k vicini (8 di livello 0) più circa 15k lontani (taglio a 350 m) | Con le ombre, sul fotogramma: da circa 0,3 M a circa 0,3–0,35 M, su circa 1 M in tutto |
| Chiamate | 225–281 (iPhone) | +6/+10 al massimo | Il vetro è separato solo sul livello 0 dei tipi vicini |
| Programmi | 56 | 57 | Bassa e Media +0 |
| Texture | 49,2 MB | circa 52 MB | Togliere anche i 219 KB di normali e ruvidezza di tufo e piperno mai usati (piano mosse, 3.1) |
| Geometria | circa 3,3 MB | circa 6–9 MB | Con indici |
| Peso del file | 1,80 MB (`index.html`) | +0,3–0,5 MB (8 veicoli, 3 livelli) | Il caricamento cresce di circa +0,1–0,2 s di download e decodifica (**DA MISURARE**) |
| CPU (`vehRender`) | in `rend` 2,7–3 ms | +0,1–0,2 ms per la scelta del livello | Nessun ciclo nuovo per veicolo, solo un confronto di distanza |

### 7.2 Piano di prova sull'iPhone (per ogni consegna)
1. **Prima e dopo con `?bench=1&q=2`, poi `q=1` e `q=0`:** le 5 scene di sempre, più la scena **"Traffico"** con almeno 8 veicoli entro 30 m. Si confrontano fps, p95, p99, 1% low, chiamate (massimo), triangoli, programmi e `rend`.
   Soglia: Alta ≥ 58 fps di media e 1% low non peggiore di 5 fps rispetto al 17/12. Media e Bassa a 60.
2. **Memoria:** texture (`ND.stats`) ≤ 55 MB su Alta. Nessuna chiusura della scheda Safari dopo 10 minuti di guida.
3. **Visivo:** le foto `tools/foto-veicoli.cjs foto dopo …` (identiche al "prima"), più 3 foto fatte dal capo sul telefono: Panda ferma da vicino al sole, traffico a Toledo, notte sotto la pioggia.
4. **Funzioni:** salire e scendere, guida, urto frontale e laterale (danni G5 e fari rotti), frecce, garage (compra, salva, ricarica), polizia (inseguimento), cambio di qualità a partita in corso.
5. **Caricamento:** tempo dall'apertura al menu, con e senza rete (gioco offline).

### 7.3 Fase 2, passi proposti (ognuno al massimo di 30 minuti, regola A5)
0. Prova di `bpy` e scelta della catena (decisione con Rafele).
1. Scocca della Panda di livello 0 (proporzioni, finestrini, montante C).
2. Frontale e retro.
3. Vetro e interno.
4. Ruote per tipo.
5. Livelli 1 e 2, più il taglio delle sagome lontane.
6. Prove e foto "dopo".
7. Prova sull'iPhone del capo e **attesa del suo giudizio prima di estendere** (mandato, §7).

---

## 8. Domande per il capo (scelte artistiche)

1. **Forme delle auto vere o "ispirate"?** I nomi e i loghi si cambiano per gli store dalle tabelle `NOMI` e `LOGHI`, ma **la forma di un'auto vera può essere protetta come disegno**.
   - **a)** Forme fedeli adesso, e prima degli store le rendiamo generiche (doppio lavoro).
   - **b) (consigliata)** Forme "ispirate", stile GTA, da subito: riconoscibili al primo sguardo ("è una Panda"), ma non copie esatte. Un solo lavoro, nessun rischio.
   - **c)** Forme fedeli e licenza dalle case (costosa e lenta).
2. **Quale Panda?**
   - **a) (consigliata)** La Panda di oggi, dal 2012.
   - **b)** La Panda vecchia "squadrata" (141), molto napoletana.
   - **c)** Tutte e due, come modelli distinti: più varietà in strada, un modello in più da fare.
3. **Artista 3D esterno?**
   - **a) (consigliata per ora)** No: catena nostra, prima il prototipo.
   - **b)** Sì, a pagamento, per i 4–6 veicoli più visti, dopo il prototipo.
4. **Motorino:** quale identità per il mezzo più napoletano?
   - **a)** Tipo SH, ruote alte.
   - **b)** Tipo Vespa.
   - **c)** Tipo Liberty.
   - **d) (consigliata)** Motorino = Liberty o Vespa (piccolo) e Scooter 300 = SH (grande), così diventano davvero due modelli.
5. **Usura delle auto in strada:**
   - **a)** Pulite.
   - **b) (consigliata)** "Vissute" ma credibili: polvere, qualche graffio e qualche botta già sulle parcheggiate, con poche auto rovinate.
   - **c)** Molto rovinate.

---

## Proposte e rischi notati (anche fuori dalla mia zona)
- **Pasquale:** le **345 sagome lontane** si disegnano sempre, su tutta la mappa e anche nelle ombre (`vehRender`, `:2409`; `mk(lodGeo…,1,1)` in `buildVehicleRender`). Un taglio a distanza (nebbia) e niente ombra possono togliere circa 100k triangoli per fotogramma su Alta (stima) **subito**, prima della Fase 2. È un intervento piccolo e misurabile.
- **Scheda tecnica (Rafele/Gennaro):** su Bassa i veicoli usano `MeshStandardMaterial`, non Lambert (`vmatMake`: Lambert solo senza mappa d'ambiente). Va corretto il documento o il codice (costo su Bassa **DA MISURARE**).
- **Nunzia:** Motorino e Scooter 300 hanno la stessa geometria (ramo generico di `twoGeo`): conviene decidere insieme chi fa le due ruote del primo gruppo (regola A4, una persona sola e l'altra rivede).
- **Rischio:** la catena con Blender è una dipendenza nuova, solo per lo sviluppo e fuori dal gioco. Va approvata da Rafele e scritta in `docs/decisioni/`. Il gioco resta senza dipendenze nuove.
- **Rischio:** il vetro trasparente su Alta aggiunge l'ordinamento dei trasparenti. Va provato con pioggia, aloni e bloom (piano mosse, rischio dello "shGuard sui materiali nuovi").

## Decisioni del capo (17/12/2026)
- Forme: **copie fedeli** dei modelli veri (non "ispirate"). I nomi restano veri in `NOMI` fino alla versione per gli store; prima della pubblicazione andrà rivalutato il rischio su forme e marchi.
- Panda: **tutte e due**, la Panda di oggi (dal 2012) e la Panda 141 squadrata.
- Due ruote: **SH, Vespa e Liberty**, tutti e tre come modelli separati, con colorazioni diverse.
- Usura: le auto **variano** tra pulite, vissute e molto rovinate (distribuzione con `rng2`).

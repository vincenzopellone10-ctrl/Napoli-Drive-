# Strade e mappa, Fase A: audit e diagnosi (Salvatore, 17/12/2026)

**In breve.** Solo lettura e foto: nessuna riga di `src/` né di `index.html` è cambiata. La "grande superficie nera" della schermata del capo non è ancora stata vista (la schermata non è arrivata): ho trovato **due cause verificate** che producono grandi superfici scure o sbagliate accanto alle strade (ombre quasi nere su Media e di notte; terreno-asfalto che copre il prato su Alta nel browser di prova) e le descrivo qui, con le prove. Le strade sono già più larghe del vero (corsie da 6-7,5 m contro 3-3,75 m reali): il problema è la **leggibilità** (corsie, marciapiedi, raccordi), non la larghezza. Per allargare senza spostare la città si usa il "costruisci e annulla" già presente nel codice (sezione 4).

Etichette: **FATTO** = letto nel codice o misurato (con dove). **IPOTESI** = deduzione non provata. **DA MISURARE** = manca il numero.

Stato Git: ramo `claude/gracious-ptolemy-8wg18b`; sono partito da `f919d9d`, ora HEAD è `b99826d`. Nel file `src/napoli-drive.html` ci sono modifiche non salvate di altri agenti (Peppe e Carmela hanno avuto il lucchetto mentre lavoravo): le foto e le misure fotografano quello stato. I numeri di riga sono approssimati (il file cambia mentre lavoro): vale il nome della funzione. Browser di prova: Chromium con SwiftShader (niente scheda grafica): le immagini sono fedeli, gli fps no.

File nuovi miei: questo documento, `tools/foto-strade.cjs`, 15 foto `rapporti/foto/strade-prima-*.png`, 4 riepiloghi `rapporti/misure/strade-prima*-neri.json`.

---

## 0. Le foto e come rifarle

Comando: `node tools/foto-strade.cjs foto [prefisso] [qualità]` (stessa ora 12:00, sole, niente pioggia, seme fisso, HUD nascosto). Ogni file ha a sinistra la vista dall'alto (60 m) e a destra quella a altezza auto (1,5 m). Variabili: `ND_ORA`, `ND_PIOGGIA`, `ND_SOLO=toledo,aversa`. `scan` fa la scansione a mattonelle di tutta la rete (337 mattonelle, circa 5 minuti); `misure` stampa la rete. Lo script conta i pixel "quasi neri" (canale più alto sotto 30/255) sotto l'orizzonte e li proietta sul terreno per dare x,z.

| File | Cosa mostra |
|---|---|
| `strade-prima-toledo`, `-quartieri`, `-plebiscito`, `-garibaldi`, `-corso-umberto`, `-incrocio-fuori`, `-piazza-bagnoli`, `-tangenziale`, `-aversa`, `-campagna` | i 10 punti richiesti, Alta, mezzogiorno |
| `strade-prima-raccordo-qs-toledo`, `-raccordo-corso-porto` | cucitura tra due quartieri |
| `strade-prima-ombre-media-plebiscito` | Media, ore 16: ombre quasi nere |
| `strade-prima-notte-alta-toledo`, `-notte-media-quartieri` | ore 22: terreno nero fuori dai lampioni |

Cosa si vede (guardate una per una):
- **Toledo, Quartieri, incrocio di Fuorigrotta (mezzogiorno, Alta):** strada pulita, basolato credibile, nessuna superficie nera. Le ombre dei palazzi sono blu scuro, non nere.
- **Piazza Bagnoli, vista auto:** l'asfalto sembra "ghiaccio" bianco-azzurro (riflesso del cielo + rilievo): è il "riflesso plastico" del mandato. FATTO (foto); causa IPOTESI (rugosità `roughness:.58` e mappa ambiente su Alta, vedi 3.9).
- **Garibaldi:** la piazza è un'enorme lastra grigio chiaro piatta e le strisce e le zebre dell'incrocio si vedono *sopra* la lastra (FATTO, foto): la piattaforma `platF` della piazza copre le strade e `marksDistrict` disegna lo stesso le strisce.
- **Tangenziale e campagna (Alta):** attorno alla strada c'è una pianura grigia "di asfalto" invece del prato (sezione 2.2). Qui sta il candidato più forte per una "grande superficie" scura accanto alla strada.
- **Aversa (arco):** prato verde corretto, strada a tratti senza segnaletica e senza marciapiede.
- **Raccordi:** tra Quartieri e Toledo e tra Corso e Porto le due maglie si incontrano senza cordoli né raccordi: strade che finiscono nel vuoto di basolato/asfalto.

---

## 1. Mappa dei file e delle funzioni (`src/napoli-drive.html`, zona MAPPA DI NAPOLI)

**Come nasce una strada oggi.** Due strade dello stesso mondo, due modi:
- **Quartieri a griglia (`district(D)`, ~riga 1379):** ogni quartiere ha una griglia ruotata con le linee di mezzeria `xl`/`zl` e le larghezze `wx`/`wz` (moltiplicate per `RW=1,5`). La carreggiata è il **vuoto tra due celle**: una cella va da un lato di una strada al lato dell'altra. Su ogni cella `cellStd` costruisce: la piattaforma-marciapiede (`platF`, alta 0,15 m con cordolo bianco di 0,34 m), l'isolato (`genBlock` e `lots` → `building`), i lampioni (`lampsF`), gli alberi (`treesF`), le auto parcheggiate (`parkF`/`parkSlot`) e l'anello pedonale (`loopF`).
- **Strade a percorso libero (`arterial(A)`, ~1442):** poligonale `pts`, larghezza `w` (anche questa ×1,5 salvo `fix`), un quadrato di asfalto per tratto più un ventaglio a 8 spicchi nei giunti, strisce di margine se `w>=18`, mezzeria tratteggiata, lampioni `lamps`, alberi `trees`, guardrail `rail` (costruiti dopo, in `railsBuild`, con varco a ogni incrocio `railGap`). **Nessun marciapiede e nessun cordolo.**

| Cosa | Dove (funzione) | Note |
|---|---|---|
| Confini del mondo | `WB={x0:-4300,x1:4800,z0:-4540,z1:900}`, `COAST`, `onLand` | 9,1 × 5,44 km = 49,6 km², terra 43,4 km² (misura su griglia 50 m) |
| Grafo | `addNode`, `link`, `astar`, `nearNode`, `stitchGraph`, `validateGraph` | 1052 nodi (1050 nel grafo principale), 1790 archi, 147 km di strade |
| Cuciture | `stitchGraph` (~1560) | collega nodi di quartieri diversi entro 58-84 m con larghezza `min(…,12)`; nessuna geometria propria |
| Larghezza arco | `EW`, `edgeW`; `roadHit` (~4266) | `edgeW` = carreggiata intera |
| Terreno | `terrainH`, `groundY`, `RAMPS`, `VOM`, `PLAT` | le rampe sono solo nella fascia `w/2+2` attorno all'asse |
| Terreno base | `buildGround` (~1922): mesh `land` con la texture asfalto, y=0 | tutto ciò che non è coperto da un quadrato prato/asfalto/basolato è **asfalto** |
| Prato e campi | `countryside` (~1915), `campagnaNuova`; `GEO.grass` y=0,008; `GEO.field` y=0,03 | il prato più grande è **un solo quadrato 10.000 × 4.000 m** |
| Colline | `hills`, `hillMesh` | mesh a quota -0,3 / 0 fuori dalle strade |
| Marciapiedi | `platF` (+ `GEO.curb`); `furnPlat` per tombini, paletti, cassonetti, panchine | assenti sulle `arterial` e nei quartieri `vic` (Quartieri) |
| Strisce | `marksDistrict`, e dentro `arterial` (`GEO.mark`, 40.352 triangoli) | zebre in `ZEBRA`, usate da `pedAI` |
| Isolati e edifici | `genBlock`, `lots`, `building`, `STY` | un mesh per cella da 320 m (`chunkB`), visibile entro `fog.far+420` |
| Collisioni | `OB` (palazzi, guardrail, colline), `NB` (non-costruibile), `OC` (cerchi: lampioni, alberi), hash `HOB/HNB/HOC/HPL` da 20 m, `solidAt` | `roadSweep` toglie lampioni/alberi caduti sulla carreggiata e accorcia i palazzi che entrano fino a 4 m |
| Parcheggi | `parkF`, `parkSlot`, `parkOK`, `parkFix`, `PARKED`, `PKD` | 340 parcheggiati; il traffico si ferma a 2,4 m dal centro corsia |
| Traffico | `spawnTraffic`, `nodesNear`, `pickNext`, `laneOff`, `VICE`, `VSMALL` | corsie a `w/4+0,3` (sotto 21 m) o due corsie per senso (da 21 m) |
| Pedoni | `LOOPS` (anelli a 1,4 m dal palazzo), `ZEBRA`, `pedAI`, `footSafe`, `safeSpot` | nessun anello lungo le `arterial` |
| Negozi e missioni | `poiSelect`, `poiExtra`, `SHOPZ`, `STOPS`, `ENTS`, `ZSPEC` | i punti sono calcolati dal bordo dell'isolato (`BLOCKS[...].b`) |
| Radar e mappa grande | `buildEdges`, `radarBg`, `radarDraw`, `bigMapBuild`, `BM` | linee a spessore per fasce (8/11/14/18 px); `BM` = `WB` ±40 m |
| Nomi dei luoghi | `ZSPEC`, `zoneAt` | 22 quartieri + monumenti |
| Asfalto | `makeGround('asph')`, `roadSh`, `roadShP` (pioggia, toppe) | `am` (asfalto dei quartieri) e `land` (terreno) sono materiali diversi |

**Allineamento oggi.** Tutto deriva dalle stesse tabelle `xl/zl/wx/wz/side` dei quartieri: nodi del grafo, `EW`, caselle `NB`, piattaforme, lampioni, zebre, anelli pedonali, auto parcheggiate e le coordinate dei negozi (`face(B)` usa il bordo `b[3]` dell'isolato). Sono scritti a mano e **non derivati** solo tre pezzi: le strisce (`marksDistrict`), le larghezze delle linee del radar e `laneOff` (che legge `edgeW`).

---

## 2. Misure attuali

### 2.1 Larghezze e proporzioni (FATTO: `ND.EDGES()` e `ND.ARTS`, seme 1)

Lunghezza della rete per larghezza di carreggiata (totale 147,0 km, ogni "#" ≈ 2 km):

```
  9 m  #                     1,2 km   (Quartieri)
 10,5  ###                   6,4
 12    ###                   6,6
 13,5  #############        26,8
 15    ##########################  54,7   (37%)
 18    ################     31,4
 21    #####                 9,8
 24    ###                   5,9
 27    ##                    4,2
```

La più stretta è 9 m (1,2 km, 22 nodi): **non esistono vicoli sotto i 9 m**. Arterie (`ARTS`): Lungomare 21, Galleria Laziale 18, Corso Vittorio e Salvator Rosa 15, Tangenziale 24, Asse Mediano 27, Aversa 21/15, Lago Patria e Frignano 15, Argine 21, SS162 21, Via Coroglio 15, campagna sterrata 10,5 (strade dei campi 10,5 per 4 km).

**Rapporto con i veicoli** (`VT`: larghezza × lunghezza): Panda 1,66×3,7; Fiat 500 1,6×3,4; Giulia/Taxi/Volante 1,84×4,6; furgone e ambulanza 2×5; SUV 1,98×4,8; Supercar 1,95×4,5; Mercedes C 1,9×4,84; bus 2,5×11; Ape 1,36×2,9; scooter 0,7×1,95; motorino 0,66×1,9.

Larghezza della corsia (`laneOff`): sotto 21 m una corsia per senso larga metà strada; da 21 m due corsie per senso.

| Strada | Corsia | Corsia / Panda | Corsia reale |
|---|---|---|---|
| 9 m (vicolo) | 4,5 m | 2,7 | 3 m |
| 13,5 m | 6,75 m | 4,1 | 3-3,25 m |
| 15 m | 7,5 m | 4,5 | 3,25 m |
| 18 m | 9 m | 5,4 | 3,5 m |
| 24 m (2+2) | 6 m | 3,6 | 3,5 m |
| 27 m (2+2) | 6,75 m | 4,1 | 3,75 m |

Conclusione FATTO: **ogni corsia è larga circa il doppio del vero**. Una strada da 15 m è, per la guida, una strada a 4 corsie vere disegnata con 1 corsia per senso. Il traffico ha tutta la larghezza per "ballare" e la mezzeria tratteggiata da sola non dice dove stare. Toledo oggi è 24 m di carreggiata + 2,4 m di marciapiede per lato ≈ 29 m da facciata a facciata, con palazzi di 4-6 piani. IPOTESI: la sensazione di "strada stretta e piatta" che il capo può avere viene da inquadratura e prospettiva (`CAM.pitch` .18, documento 03) e dalla mancanza di segni di corsia, non dalla larghezza. Il documento `docs/roadmap/03` diceva anzi "strade troppo larghe".

Marciapiedi: `side` 2,2-3 m per lato nei quartieri normali; **0,5 m ai Quartieri Spagnoli** (isolato quasi sul bordo strada, nessuna piattaforma); **zero** sulle arterie.

### 2.2 Dimensioni, densità, zone (FATTO: griglia da 50 m su `WB`)

- Mondo 9,1 × 5,44 km, terra 43,4 km². **Quartieri costruiti: 4,3 km² (10% della terra)**; altri 8,2 km² a meno di 100 m da una strada; **30,9 km² (71%) sono campagna, colline e sfondo** senza strade.
- Densità delle strade nei quartieri: da 18 a 31 km/km² (Corso Umberto 47: tre sole file di celle). Isolati di 60-80 m, tutti rettangolari.
- Zone **complete** (monumenti, piazza, negozi, fermate): Centro Storico, Aversa (9 luoghi con nome), Vomero, Fuorigrotta, Chiaia.
- Zone **incomplete**: Centro Direzionale (0 luoghi, 0 lampioni), Mergellina (2 edifici), Pizzofalcone, Sanità e Vasto e Gianturco (negozi e ATM ma nessun luogo con nome), Garibaldi (6 edifici), Toledo (un solo isolato più la galleria).
- Zone **ripetitive**: Fuorigrotta (103 edifici, 760 lampioni), Gianturco, Porto, Ponticelli, Casoria, Bagnoli: griglie quasi identiche con stile `fuori`/`est`/`porto`/`bagnoli`.
- **Cuciture:** 235 archi collegano maglie diverse (16,8 km, ma questa cifra include le arterie che finiscono in un nodo di quartiere: i raccordi veri sono quelli corti, sotto 84 m, circa 200). Hanno larghezza ≤12 m e nessuna geometria: si guida sul terreno-asfalto di base.
- Pesi oggi (Alta, `ND.stats`, SwiftShader): 366 chiamate di disegno in tutti i passaggi (167 della scena), 957.610 triangoli (478.789 della scena), **54,8 MB di texture** (il limite del progetto è 55: margine 0,2 MB), 85 mesh di edifici = 387.386 triangoli. L'asfalto di tutte le strade è **1.098 triangoli**, le strisce 40.352, i prati 168 vertici.

---

## 3. Diagnosi dei difetti

Gravità: A alta, M media, B bassa. Rischio = di rompere altro.

### 3.1 Terreno-asfalto che copre il prato (Alta, countryside) — FATTO nel browser di prova
- **Osservato:** su Alta a 844×480, in campagna (Tangenziale, "campagna", Aversa-campagna) il prato scompare e resta una pianura grigia di asfalto con le toppe fino a circa 100 m; il prato si vede solo lontano, con un bordo "a gradini" (foto `strade-prima-tangenziale`, `-campagna`). Su Media e a 422×240 il prato c'è.
- **Causa (dipendenza verificata con prove A/B a parità di telecamera; meccanismo IPOTESI):** il prato (`GEO.grass`, y=0,008, `polygonOffset` -1/3 e -1) e il campo (y=0,03) stanno quasi allo stesso piano del terreno `land` (y=0, texture asfalto). IPOTESI sul meccanismo: il prato è un solo quadrato da 10 km e `land` è un poligono lungo la costa, due triangolazioni diverse, e la profondità interpolata dei due piani differisce più dello scarto di 8 mm. Il fatto misurato è questo: **abbassando `land` di 3 cm: prato visibile 6%; di 6 cm: 82%; di 15 cm: 82%** (Alta); la stessa prova su Media non cambia (82% sempre). Alzare il prato di 12 cm e alzare `near` da 0,3 a 1 **non** bastano (2-3% verde). Nascondere `land` fa apparire il prato.
- **Non so (IPOTESI):** se sull'iPhone succede lo stesso (dipende dalla GPU e dalla risoluzione; a 422×240 non succede nemmeno nel browser di prova). **DA MISURARE** sul telefono con la foto allo stesso punto (sezione 7).
- **Perché conta:** è la più grande superficie sbagliata del gioco (30 km² di campagna) e di sera/notte diventa quasi nera; è il candidato principale per "grande superficie scura accanto alla strada" in campagna e ad Aversa.
- **Soluzione:** abbassare `land` di 6-8 cm (e `hillMesh` di conseguenza) con `groundY` che resta 0 (il piede sta a 0): una sola costante in `buildGround` (`land.position.y=-.07`). In più, spezzare i quadrati giganti del prato in mattonelle da 500 m. Rischio: basso (le auto non vedono 7 cm; controllare i bordi sul mare e il Vomero a quota 34).
- Gravità A, rischio basso.

### 3.2 Ombre quasi nere su Media e terreno nero di notte — FATTO
- **Osservato:** su Media alle 16 i pixel quasi neri nella metà bassa dell'immagine sono il 28% a Plebiscito (10,4% dall'alto), il 32% ai Quartieri, il 36% a Toledo; su **Alta alla stessa ora 0,12% / 0,06% / 0,13%** (nello stesso ordine). Di notte a Toledo: 49% su Alta, 83% su Media; Quartieri 54% e 86%; Piazza Bagnoli 75% su Media (foto `strade-prima-ombre-media-plebiscito`, `-notte-*`). Su Media sono grandi aree nere con il bordo preciso del palazzo accanto al marciapiede.
- **Causa verificata:** Plebiscito, Media, ore 16: 10,39% di neri; con `castShadow=false` sul sole **0,98%**; su Alta 0,64% con o senza ombre. L'asfalto medio ha colore (69,69,73) (misurato sulla texture), cioè albedo lineare circa 0,06; in ombra riceve solo `HemisphereLight` (0,78 alle 16) e dopo ACES e LUT scende sotto 30/255. Alta ha in più la mappa ambiente (`scene.environment`). Di notte fuori dai coni dei lampioni il terreno è nero anche su Alta (docs/roadmap/03 lo diceva già).
- **Soluzione (non mia):** luce di riempimento nel terreno in ombra su Media (`hemi.groundColor`, o un'ambiente costante dentro `LAM`), albedo del terreno meno scura (+25%), pozze di luce più larghe di notte. Il lavoro è di Totonno (luce) e Nunzia (texture). Rischio medio: cambia l'aspetto di tutti i preset (`tests/colori-riferimento.json`).
- Gravità A su Media e di notte, M su Alta di giorno.

### 3.3 Buffer di profondità a 16 bit su Media — FATTO (codice) / effetto su telefono IPOTESI
- `ppMakeMain` su Media crea `WebGLRenderTarget` con `depthBuffer:true` e senza `depthTexture`; in Three r128 (`setupRenderBufferStorage`) questo è `DEPTH_COMPONENT16`. La precisione in profondità è circa `z²/(near·2^bit)`: a 50 m **12 cm a 16 bit contro 0,5 mm a 24 bit**; a 100 m 51 cm. Alta con SSAO usa 24 bit (`DepthTexture` UnsignedInt). Il guadagno dell'offset di 8 mm tra strati è quindi inferiore al gradino a 16 bit: qualunque strato coplanare a pochi mm (strisce, prato, campi, asfalto di quartiere sopra `land`) dipende solo da `polygonOffset`. Nel browser di prova Media mostra il prato correttamente: l'offset fa il suo lavoro lì; su GPU Apple è DA MISURARE.
- **Soluzione:** `DepthTexture` anche su Media (stesso tipo di Alta), oppure `near` 0,5 a piedi. È di Totonno/Pasquale. Gravità M.

### 3.4 Strisce che attraversano le piazze — FATTO (foto garibaldi)
- **Osservato:** a Piazza Garibaldi le tratteggiate e le zebre si vedono sopra la lastra della piazza.
- **Causa:** `cell` di Garibaldi chiama `platF` su `cellR(D,0,2,0,2)` che include le strade interne, ma `marksDistrict(D)` disegna le strisce di tutte le strade del quartiere, poi la lastra è a +0,15 m ma le strisce `GEO.mark` hanno `polygonOffset` più forte (factor -2, units -6).
- **Soluzione:** tolto in `marksDistrict` ciò che cade dentro una `plaza` (loopF con `plaza:1`), o far comandare le strisce da un elenco `NOMARK`. Gravità M, rischio basso.

### 3.5 Raccordi, cuciture e angoli — FATTO (foto) / quantità IPOTESI
- Gli angoli dei marciapiedi sono **vivi a 90°** (rettangoli `platF`): niente raggio di curva, niente scivoli per i pedoni. Ciro misura che la svolta a destra in corsia è possibile solo sotto 18 km/h (documento `guida-ciruzz-fase-a.md`, problema 2).
- Le cuciture tra quartieri (circa 200 archi sotto 84 m) non hanno geometria né segni: si guida sul terreno base. Foto `strade-prima-raccordo-*`.
- **Gradini:** FATTO (mia misura su `groundY` lungo gli assi con altezza): **Via Salvator Rosa a (-320,-687): +1,06 m** e **Corso Vittorio Emanuele a (-881,-476): +0,52 m** in un metro di strada. IPOTESI sulla causa: lì finisce la rampa (altezza ~33 m) e comincia il piano del Vomero (34 m + piattaforma 0,15); le rampe valgono solo entro `w/2+2` dall'asse (`terrainH`). Pendenza massima dichiarata: Salvator Rosa 12,1%, Corso Vittorio 5,6%.
- **Soluzione:** raccordo con rampetta lunga 12-20 m e altezza continua fino al Vomero (aggiungere un nodo `h` in cima uguale a 34,15); raggio angoli 6-8 m con quarti di cerchio nelle `platF`; cuciture come piccole strade vere (stesso materiale, mezzeria, marciapiede). Gravità A (gradino 1 m in guida), rischio medio.

### 3.6 Collisioni nelle strade — FATTO
- 113.397 punti campionati sulle corsie (centro e ±60% della metà larghezza) di tutti gli archi: **0 dentro un palazzo** e **0 in mare**; 126.725 punti su tutta la larghezza: 0 in mare, 44 ai bordi estremi dentro un ostacolo alto (sono i 4 m che `roadSweep` accorcia). Nessun buco di terreno: `land` copre tutta la terra.

### 3.7 Segnaletica e arredo (scala e densità) — FATTO
- 5.878 lampioni (alti 7,2 m, raggio 8-13 cm, passo 27-70 m a seconda della strada); 1.243 zebre; 4.451 alberi; 20 fermate bus. **Non ci sono semafori né cartelli stradali** (nessun oggetto: la parola compare solo nei testi). Le sole indicazioni verticali sono le insegne dei negozi e le fermate.
- Zebre solo agli incroci con ≥3 rami e mai sulle arterie. Mancano: frecce, stop, linee di arresto, strisce di margine nei quartieri (solo `arterial` con w≥18).
- Gravità M, rischio basso (tutto a istanze).

### 3.8 Z-fighting tra strati — IPOTESI (rafforzata dalla 3.1)
- Strati coplanari: `land` y=0; asfalto di quartiere +0,006 (`polygonOffset` -1 unità); basolato +0,012; prato +0,008; campi +0,03; archi `arterial` +0,03; strisce +0,012 sopra l'asfalto con `po` -6. Spaziatura 6-30 mm: stabile solo grazie a `polygonOffset`. Il test di scuotimento (telecamera spostata di 7 cm) non ha mostrato sfarfallio in città, ma ha un rumore da `instCull` (alberi che appaiono) e non lo ritengo una prova.
- **Soluzione:** alzare la spaziatura (terreno a -0,07, asfalto +0,02, strisce +0,05) e spostare le strisce in un `renderOrder` alto con `depthWrite:false`. Rischio medio (può far "volare" le strisce di 3 cm: da vedere da vicino).

### 3.9 Asfalto di giorno, notte, pioggia — FATTO (foto) / cause IPOTESI
- Giorno, Alta: a distanza buono (piazza e Toledo); da vicino a Bagnoli e Plebiscito il rilievo + riflesso del cielo lo rendono lucido e azzurro, come ghiaccio. IPOTESI: `roughness .58` + `scene.environment` + normale della foto `asfalto_nrm`.
- Pioggia (12:00, Alta, `ND_PIOGGIA=1`): nessun nero (0,1-2,3%), le pozze funzionano. Ho guardato solo il numero di neri, non l'aspetto delle pozze: **DA GUARDARE**.
- Notte: vedi 3.2. Toppe e crepe ad alto contrasto (già in docs/roadmap/03) rendono l'asfalto "rumoroso".

### 3.10 Telecamera e prospettiva — non mio
- Il pavimento riempie il 55-65% dello schermo a piedi (docs/roadmap/03). È di Ciro/Carmela (telecamera). Le larghezze reali sono già abbastanza.

### 3.11 Candidati scartati — FATTO
- Nessuna superficie nera a mezzogiorno su Alta: la scansione a mattonelle dall'alto (337 mattonelle sulla rete, Alta, 12:00) non ha trovato nessuna mattonella con più di 40 pixel sotto 30/255 a terra, dopo aver escluso i pixel dentro i palazzi (vetri e finestre scure).
- Nessun buco di `land`, nessuna strada in mare, nessun palazzo dentro una corsia (3.6).
- Le macchie `BLOB` (ombre sotto i mezzi, `V.W*1,35 × V.L*1,12`) e i segni delle gomme (`skAdd`, tratto massimo 5 m) hanno dimensioni limitate: non sono cause.

---

## 4. Gerarchia stradale proposta e come allargare senza spostare la città

Principio: **non moltiplicare**, ma dare a ogni classe una sezione vera (corsie, sosta, marciapiede), tenendo le larghezze totali vicine a quelle di oggi.

| Classe | Carreggiata | Sezione (m) | Marciapiede |
|---|---|---|---|
| A. Asse di scorrimento (Tangenziale, Asse Mediano, Via Argine) | 24-27 | 2+2 corsie da 3,5-3,75 + spartitraffico 2-3 + banchina 1,5 | nessuno (guardrail) |
| B. Viale urbano (Corso Umberto, viali di Fuorigrotta, Lungomare) | 21-27 | 2+2 da 3,5 + sosta 2,2 + isola o aiuola | 3-3,5 |
| C. Strada urbana (la maggioranza: 13,5-18 m) | 13,5 / 15 / 18 | 13,5: 2×3,5 + sosta 2,2 per lato; 15: 2×3,5 + sosta 2,2×2 + 0,6; 18: 2+2 da 3,25 + 1 sosta | 2,4-3 |
| D. Strada secondaria (9-12 m) | 9-12 | 2×3 + sosta 2,2 su un lato | 1,8-2,4 |
| E. Vicolo (Quartieri, centro storico) | 5,5-7,5 | corsia unica mista 3,5-4,5, nessuna sosta, basolato | 0-0,5 (filo muro) |
| F. Rotatorie e piazze | raggio isola 12-25 m, anello 7-9 m | 2 corsie, ingressi svasati a 12 m | 3 |

Le strade più strette del mondo oggi sono 9 m: i veri vicoli (E, 5,5-7,5 m) sono **una scelta** (domanda 2): rendono i Quartieri credibili ma tolgono spazio a bus e furgoni (già vietati nei vicoli da `VICE`/`VSMALL`).

**Cosa allineare** (la "fonte unica" sono le tabelle del quartiere; tutto il resto si deriva): `wx/wz` (nodi e `EW`), `side` (piattaforma e anello pedonale a `side-1,4`), `laneOff` (nuova funzione delle corsie: oggi `w/4+.3`, serve il numero di corsie e la sosta), `parkSlot` (sosta nel margine, non più a `w/4+2,6`), `marksDistrict` (derivare le strisce dalla sezione), `NB/OB` (collisioni), radar (spessori per classe), negozi (`face()` già dipende dal bordo isolato), zebre (`ZEBRA`) e spawn (`nodesNear` usa i nodi).

**Come allargare senza cambiare le chiamate a `srnd`** (vincolo di progetto):
1. Il numero di chiamate dipende da **quante e quanto grandi sono le celle** (`lots` fa `sr(lw)` finché `a1-p>.5`, `parkF` fa 2 chiamate ogni 7,5 m, `treesF`, `genBlock`…), e dal salto `if(claimedF(F,r))continue;` che decide se una cella si costruisce. Quindi se si cambia `wx/wz` di un quartiere esistente **cambiano le dimensioni delle celle e la sequenza si sposta per tutto ciò che si genera dopo**.
2. **Metodo sicuro già nel codice:** il pattern "costruisci e annulla" (`snapW()` / `undoW()`, usato per Abbasc' a Sces ad Aversa): si costruisce la cella *com'è oggi* (consuma le stesse chiamate), si annulla, e si costruisce la cella nuova con `rng2` (flusso separato, seme per cella). Per il salto `claimedF` si valuta prima sulla cella *vecchia*. In questo modo la sequenza globale resta identica e il resto della città non si muove.
3. Per **allargare davvero** una strada senza spostare gli edifici a lato si può solo (a) sottrarre al marciapiede (`side`: da 2,4-3 m a 1,8-2 m, un po' di carreggiata in più) o (b) accettare che gli isolati vicini si spostino di Δ: per questo il prototipo va in un quartiere con spazio libero intorno (Fuorigrotta, lato ovest e sud).
4. **Prova obbligatoria in Fase B:** un test (`tests/salvatore-srnd-stabile.cjs`) che confronta, fuori dalla zona del prototipo, la forma di `OB`, `LAMPS`, `TREES`, `PARKED` (numero e hash delle posizioni) prima e dopo. Se cambia, ci siamo spostati. Aggiungerlo a `tests/stabili.txt` solo con l'ok di Peppe.

Tutto ciò che è nuovo (cordoli, tombini, segnaletica, scivoli) deve usare `rng2` con un seme per cella.

---

## 5. Prototipo stradale (Fase B)

**Zona scelta: Fuorigrotta, il viale da 27 m con l'incrocio da 24 m e la piazza dello stadio.** Coordinate: quartiere `fuori` con origine (-2460,-400), mezzeria del viale a z ≈ -20 (`wz[5]`=18×1,5=27 m), mezzeria dell'asse a x ≈ -2080 (`wx[5]`=16×1,5=24 m); stadio e piazza a x ≈ -2000, z ≈ 130-210 (punto `stadio` di `tests/kit.cjs`). Perché:
- ha **tre classi in uno spazio di 300 m**: viale 27 m, asse 24 m, strade da 15 e 18 m;
- ha un incrocio grande, una piazza con un luogo con nome (`Stadio Maradona`), la **Tangenziale** (arteria vera) a nord e il quartiere Bagnoli a ovest con spazio libero (prato): si può spostare qualcosa di Δ senza toccare altro;
- è un quartiere `asph` (niente basolato: meno variabili da confrontare), con 760 lampioni e 103 edifici (ripetitivo, quindi un confronto "prima/dopo" è netto);
- traffico e pedoni presenti; fuori dal centro: se sbaglio, non rovino Toledo e Plebiscito, che sono i luoghi riconoscibili.

Alternativa più "riconoscibile": Corso Umberto I (un solo grande viale rettilineo, 27 m), ma su una striscia di sole 3 file di celle e confinante col Porto; Toledo ha basolato e `bas` (un altro materiale). Vedi domanda 3.

**Cosa cambia (cantiere B1-B5):**
- **B0 (commit piccolo prima di tutto, se il capo è d'accordo):** terreno a -7 cm (3.1). Prima/dopo: foto `strade-prima-tangenziale` e `-campagna`.
- **B1 sezione:** corsie da 3,5 m con linee di corsia continue/tratteggiate, linee di margine, sosta a lato su 13,5 e 15 m, banchina sul viale; `laneOff` e `parkSlot` leggono la sezione.
- **B2 marciapiede e cordolo:** cordolo 12-15 cm in rilievo (oggi 15 cm di piattaforma con striscia bianca), raggio d'angolo 6-8 m, scivoli alle zebre, passi carrabili.
- **B3 asfalto e dettagli:** una sola famiglia di asfalto senza giunzione terreno/quartiere (stesso materiale `am` ovunque), caditoie e tombini a istanze (oggi solo sulle piattaforme), toppe più rade (docs/roadmap/03).
- **B4 incrocio e piazza:** rotatoria o incrocio con isole, frecce, linee di arresto; la piazza dello stadio senza strisce sopra la lastra (3.4).
- **B5 allineamento:** nodi e `EW`, `NB/OB`, `LOOPS`, `ZEBRA`, `PARKED`, negozi, radar e mappa grande; traffico e pedoni sulle nuove corsie.

**Confronto prima/dopo dalla stessa posizione e luce:** `node tools/foto-strade.cjs foto strade-dopo 2` con `ND_SOLO` sui punti del prototipo (aggiungere i punti in `PTS`): stessa ora 12:00, stesse telecamere (60 m e 1,5 m), stesso seme; in più 18:00 e 22:00 e pioggia (`ND_ORA`, `ND_PIOGGIA`), e la stessa telecamera a 8 m e a 30 m in movimento con l'auto (rampa di prova). Si mette accanto la foto `strade-prima-incrocio-fuori` già salvata.

**Costo stimato** (IPOTESI, da confermare con `ND.stats()`): zona di circa 600 m di viale + 3 incroci + 1 piazza.
- **Triangoli:** +6.000-12.000 (cordoli e strisce: ogni 100 m di strada a 4 corsie circa 100 triangoli di strisce, 150 di cordolo); sul totale di 957.000 è +1%.
- **Chiamate di disegno:** +0 con le strisce e i cordoli nelle `GEO` esistenti; +2 per tombini e caditoie (due `InstancedMesh`). **Attenzione:** Alta è a 249 su 250 secondo la scheda tecnica (366 in tutti i passaggi qui): ogni chiamata nuova va pagata togliendone un'altra.
- **Memoria:** 0 MB se non ci sono texture nuove; +0,7-1,4 MB se serve un atlante dei segni stradali. Oggi 54,8 su 55 MB: serve compensare (per esempio togliere `asfalto_rgh` o scalare di 25% una normale).
- **Avvio:** costruzione in `buildCity`, oggi pochi secondi; nessun effetto misurato (DA MISURARE su iPhone).

---

## 6. Piano di espansione della mappa (Fase E, solo proposta)

**Punto di partenza.** 49,6 km² di cui il 71% vuoto: prima di allargare i confini conviene **riempire** quello che c'è. Scala non uniforme (stima mia, da controllare con una mappa vera): da Plebiscito ad Aversa sono circa 15 km in realtà e 2,8 km nel gioco (circa 5:1); a Bagnoli circa 7,7 km in realtà e 3,5 km nel gioco (circa 2:1). Quindi la distanza non è fedele: contano riconoscibilità e posizione relativa.

**Ordine proposto (prima il riempimento, poi i nuovi confini):**
1. **Riempimento dentro i confini (senza toccare `WB`):** Centro Direzionale (0 luoghi), Mergellina e Posillipo (la collina è solo una mesh, nessuna strada), Sanità e Vasto (un luogo con nome ciascuno), Capodimonte-Capodichino a nord (oggi solo la reggia e due strade), collegamenti Aversa-Frignano-Casoria.
2. **Nuove aree (fedeltà da verificare):** a ovest Pozzuoli e i Campi Flegrei (oltre Bagnoli, x < -4300); a est la costa vesuviana (Portici, Ercolano, oltre x 3000, dove il Vesuvio sorge già come sfondo); a nord Secondigliano e Miano tra Capodimonte e Casoria; verso Lago Patria e Giugliano a nord-ovest. Prima di disegnare qualsiasi strada servono: cartina e distanze (**non ho dati mappa in repo**), 3-4 punti di interesse per zona, due strade di collegamento.
3. **Se si allarga il mondo:** aggiornare `WB`, il prato della campagna (`countryside`), `BM.X0/Z0/X1/Z1`, l'hash spaziale (`HNX`, `HNZ`) e i confini del radar.

**Caricamento per zone (compatibile con iPhone).**
- Oggi tutto è residente: `buildCity` costruisce tutta la mappa all'avvio (614 geometrie, 168 texture, 54,8 MB). I mesh degli edifici sono in celle da 320 m con visibilità a distanza (`fog.far+420`, circa 1,7 km di giorno), ma i dati restano in memoria. Il generatore `srnd` è **globale e sequenziale**: aggiungere zone *dopo* (come `espansione()`) non muove la città; *intercalare* sì.
- **Proposta:** settori di 1 km² (`SECT`), con un seme `rng2(idSettore)` ciascuno, costruiti a richiesta (`buildSector`) con array tipizzati (oggi `GB` usa array JS di numeri: un km² di città densa = circa 3 milioni di numeri, 24 MB temporanei) e scaricati (`disposeSector`: geometrie, hash e collisioni) quando il giocatore è a più di 1,5 km. I settori esistenti restano monolitici. Navigazione: ogni settore espone nodi "porta" sui bordi e un grafo grossolano (un nodo per settore) per il GPS lontano; `astar` lavora sul grafo dei settori caricati più quello grossolano.
- **Budget indicativo per km² aggiunto** (IPOTESI da misurare): 90.000 triangoli e 8-12 MB di geometria per città densa; 15.000 triangoli per campagna con case sparse; 0 MB di texture se si riusano quelle esistenti.
- **Regole di qualità:** ogni nuova area ha una funzione, almeno 3 luoghi con nome e 2 collegamenti sensati; niente isolati identici (usare `rng2` per forma e stile); nessun pop-in oltre i 200 m (costruire in anticipo e scaricare in ritardo), nessun blocco di caricamento visibile (costruzione a fette da 4 ms in `requestAnimationFrame`).
- Il prototipo della Fase B va validato **prima**: il costo per metro di strada nuova decide quanta mappa si può permettere.

---

## 7. Rischi e piano di prova su iPhone

**Rischi:**
1. Memoria texture al limite (54,8 su 55 MB): una sola texture nuova obbliga a un taglio altrove.
2. Chiamate di disegno al limite su Alta.
3. `srnd`: qualunque cambio di dimensione delle celle sposta la città (sezione 4). Prova di stabilità obbligatoria.
4. Il terreno a -7 cm tocca la quota `y` di molti oggetti istanziati a 0 (alberi, lampioni, panchine) che non devono "galleggiare": vanno controllati a mano su 10 punti.
5. Le strade nuove cambiano `laneOff`, `VICE`, traffico, parcheggi, pedoni e il radar insieme: regressioni di guida (le prove di Ciro `ciro-guida*.cjs` vanno ripetute).
6. Z-fighting e ombre dipendono dalla GPU: ciò che vedo nel browser di prova può non essere ciò che vede l'iPhone (e viceversa).
7. Il 16 bit di profondità di Media (3.3) può dare artefatti sull'iPhone che non vedo qui.

**Piano di prova sull'iPhone (ricetta, 10 minuti):**
1. Qualità **Alta**, Impostazioni → Contatore fps acceso.
2. Andare a Fuorigrotta (viale), poi sulla Tangenziale e ad Aversa verso Frignano, a piedi e in auto, di giorno e di notte.
3. In ogni luogo fare una **schermata** del terreno (soprattutto dove si vede una grande area scura o grigia) e scrivere qualità, ora del gioco e luogo.
4. Annotare fps medio e peggiore su 2 minuti di guida e se il telefono si scalda.
5. Ripetere su Media: le ombre devono essere meno nere dopo il lavoro di Totonno; sul telefono a pezzi a tutta velocità non devono comparire strisce di prato/asfalto che "lampeggiano".
Criterio di accettazione (mandato §8): nessuna superficie nera inspiegata nella zona del prototipo; nessun peggioramento significativo di fps, triangoli, chiamate e memoria rispetto ai numeri di oggi in sezione 2.2.

---

## Domande per il capo (rispondere con una lettera)

1. **Cosa vuoi dire con "strade più ampie"?**
   A) Più larghe in metri (già sono il doppio del vero: le corsie sono 6-7,5 m).
   B) Stessa larghezza ma più leggibili: corsie vere, marciapiedi con cordolo, sosta, raccordi (consigliato).
   C) Larghe solo gli assi principali e i viali; vicoli più stretti.
2. **Vicoli dei Quartieri e del centro storico:** A) restano 9 m; B) scendono a 6-7,5 m (più veri, ma bus e furgoni non passano); C) metà e metà.
3. **Zona del prototipo:** A) Fuorigrotta (consigliata: spazio, tre classi di strada); B) Via Toledo/Plebiscito (riconoscibile, ma basolato e monumenti); C) Corso Umberto.
4. **Correzione del terreno (prato coperto dall'asfalto):** A) farla subito come commit piccolo a parte; B) dentro il prototipo.
5. **Superficie nera della schermata:** puoi mandare la schermata e dirmi luogo, ora del gioco e qualità (Bassa/Media/Alta)? Con quella dico se è una delle due cause o una terza.
6. **Semafori, cartelli (stop, precedenza, divieto):** A) sì, nel prototipo; B) dopo; C) no.
7. **Espansione:** A) prima riempire quello che c'è; B) subito nuove zone (quali: Pozzuoli, costa vesuviana, nord); C) tutte e due, a passi.
8. **Luce:** vuoi che Media e Alta abbiano la stessa luce nelle ombre (lavoro di Totonno, cambia l'aspetto della Media)? Sì/no.

---

## Proposte (anche fuori dalla mia zona)

- **Totonno:** ombre troppo nere su Media (3.2) e profondità a 16 bit su Media (3.3): `DepthTexture` anche lì, `near` 0,5; luce di riempimento su terreno in ombra.
- **Pasquale:** memoria texture al limite (54,8/55 MB) e 249 chiamate su Alta: prima di nuove texture serve spazio. Il caricamento a settori (sezione 6) è anche una scelta di memoria.
- **Ciro:** corsie 2× il vero: quando la sezione cambia, `laneOff` e l'IA devono seguire; gradino di 1 m su Salvator Rosa (3.5) incide sulla guida; i cordoli non hanno effetto fisico.
- **Nunzia:** asfalto "ghiaccio" da vicino su Alta, toppe troppo contrastate, tombini e giunti a istanze; insegne e cartelli stradali.
- **Rafele:** il caricamento a settori richiede che la generazione della città sia ripetibile per zona (`rng2` con seme): da inserire nella decisione 0004 (fette).
- **Peppe:** il test di stabilità `srnd` (hash di `OB/LAMPS/TREES/PARKED`) è un buon candidato per `tests/stabili.txt`.
- **Rischio:** le foto del capo sul telefono sono la prova definitiva: senza la schermata non posso dire quale delle due superfici scure è la sua.

## Decisioni del capo (17/12)

1. Strade "più leggibili": stessa larghezza di oggi, ma con corsie disegnate, marciapiedi e cordoli veri, angoli smussati (non a 90 gradi) agli incroci; le arterie ricevono i marciapiedi dove mancano.
2. I vicoli restano larghi 9 m.
3. Prototipo a Fuorigrotta (viale, incrocio, piazza dello stadio). Fase B realizzata con raggio degli angoli 5 m (non 6) e Via Diocleziano con marciapiedi.
4. Dopo il prototipo, una alla volta: semafori e cartelli, riempire la città, nuove zone, ombre uguali tra Media e Alta. Prima si mostra il prototipo.

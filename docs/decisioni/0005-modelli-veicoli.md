# 0005 — Modelli 3D dei veicoli: come si fanno e come entrano nel gioco
- Data: 17/12/2026
- Stato: **proposta** (cambia gli strumenti di lavoro e il contenuto di `index.html`: serve il sì del capo)
- Autore: Rafele (architettura). Partito da `99634a8`.
- Collegata a: `docs/grafica/veicoli-fase-1-audit.md` (Totonno, strada C "ibrido a 3 livelli" e decisioni del capo del 17/12), 0001 (divisione in fette), 0002 (pacchetto per gli store).

## In breve
1. I modelli vicini (livello 0) si scrivono come **script Python per Blender** (`bpy`, Blender senza finestra). **Provato:** si installa, funziona senza schermo ed esporta GLB.
2. Il GLB **non entra nel gioco**. Uno strumento nostro in Node lo converte in un **formato compatto nostro (NDM1)**. Il gioco lo legge con una funzione di circa 1 KB, che produce **gli stessi attributi** dei veicoli di oggi.
3. **Provato nel gioco** con una scocca di prova al posto della Panda: stesso materiale `VMAT`, stesso `vehShader`, istanze, danni `iDm`/`iDs`, vernice e sporco `iRM`. Zero errori su `src` e su `index`.
4. Al gioco non si aggiunge nessuna libreria: niente `GLTFLoader`, niente Draco. Blender serve **solo a chi crea i modelli**: il build e le prove non ne hanno bisogno.

## Contesto
Il capo ha chiesto **copie fedeli**: due Panda (2012 e 141), SH, Vespa e Liberty come modelli separati con più colori, e usura variabile. Con il solo codice nel gioco (strada B) il limite si è già visto sulla Mercedes: facce piatte, niente smussi veri e niente interni.

Servono strumenti 3D veri: smussi, suddivisione delle superfici, riduzione automatica per i livelli di dettaglio. Allo stesso tempo il gioco deve restare com'è:
- un solo file;
- funziona senza rete;
- Three.js r128;
- `srnd` invariato;
- 60 fps su iPhone con la qualità Alta.

## Opzioni provate (sandbox, 17/12; CPU del computer di prova, **non** del telefono)

### 1. Blender da Python (`pip install bpy`): FUNZIONA
- **Installazione:** `bpy` 5.3.1 per Python 3.13 (la versione della sandbox). Il pacchetto scaricato pesa **428 MB**, installato occupa **circa 1 GB**. Scaricamento 4 s, installazione 6 s.
- **Senza schermo:** funziona. Script di prova (`prova.py`, nello scratchpad):
  - una scocca: cubo deformato, smusso, suddivisione e riduzione;
  - una ruota: cilindro smussato;
  - due livelli ciascuno, materiali chiamati con la lettera della classe del gioco (`p` vernice, `g` vetro, `u` gomma, `m` cerchio).

  Tutto in **0,1 s**, più circa 1 s per avviare Blender.
- **GLB:** sì. **Attenzione:** nel `bpy` da pip la compressione Draco e meshopt dell'esportatore **non c'è** (mancano le librerie). Per noi non è un problema, vedi il punto 3.
- **Ripetibilità:** il GLB **non** è uguale al byte tra due giri; il file NDM che ne ricaviamo **sì** (stesso md5 su due giri). Per questo nel repo va il file NDM, non il GLB.
- **Licenza:** Blender è GPL. La GPL vale per il programma, non per i modelli che produce. È uno strumento solo per lo sviluppo e non va nel gioco né nel pacchetto per gli store.

### 2. Solo Node (senza Blender): POSSIBILE, ma più povera
- Three r128 non ha più `SubdivisionModifier`: ha solo `SimplifyModifier`, `EdgeSplitModifier` e `TessellateModifier`. La suddivisione va scritta da noi, partendo dalla gabbia di `vLoft`.
- `meshoptimizer` 1.3.0 (npm, licenza MIT) **funziona** per i livelli di dettaglio:
  - scocca da 3072 a 1536 triangoli in 8 ms, errore 0,14%;
  - a 768 triangoli, errore 0,30%;
  - a 306 triangoli, errore 0,74%.
- **Mancano** gli smussi veri, le operazioni booleane e la scultura: è la strada B con qualche strumento in più.
- **Si tiene come riserva:** se `bpy` un giorno non si installa, cambia solo il primo anello della catena. Il formato e il gioco restano uguali.

### 3. Formato nel file finale: misure sulla stessa scocca di prova

| | Peso nel file | Codice in più nel gioco | Tempo di lettura (livello 0, 3072 triangoli) | Note |
|---|---|---|---|---|
| **GLB in base64 + `GLTFLoader`** | GLB di 102 KB (numeri a 32 bit), 136 KB in base64 | `GLTFLoader` r128: **40 KB** compresso | 0,5–1 ms (il primo 3–5 ms) | Poi bisogna rimappare materiali, colori e `vm` sulle nostre classi. Il GLB non è ripetibile |
| GLB + meshopt | circa −50% sulla geometria | +20 KB (`meshopt_decoder`, con wasm dentro) | non misurato | Dipendenza in più per pochi KB risparmiati |
| GLB + Draco | il più piccolo | **+280 KB** di wasm, +54 KB di involucro, worker da Blob | non misurato | Scartato: pesa più dei modelli |
| **NDM1 nostro (raccomandato)** | **47 KB** in binario per 4 pezzi (scocca L0+L1 e ruota R0+R1). Diventano **63 KB** in base64, **36 KB** con il gzip del server | `ndmGeo`, **circa 1 KB** | **0,7–2 ms** (il primo 3–6 ms) | Esce già con indici e con le classi |
| Oggi: procedurale `vehGeo('panda')` | 0 | — | **2,4–4 ms** (a volte 8–22) | Senza indici |

- **`index.html`:** **+66 KB** con il prototipo (1803 → 1870 KB).
- **Compressione nostra (deflate):** sul binario toglie solo il 28%, e il gzip del server fa già lo stesso. Quindi niente compressione dentro il gioco.
- **Stima per l'intero primo gruppo**, dal budget di Totonno:
  - un'auto completa (livello 0 da 5k triangoli con vetro e interni, livello 1, ruota) pesa circa 110 KB in base64;
  - 8 modelli fanno circa **0,9 MB in più** su `index.html` (circa 0,5 MB con il gzip);
  - **sopra** la stima di Totonno (0,3–0,5 MB). Se diventa un problema c'è il passo NDM2, vedi le conseguenze.
- **Avvio:** leggere un modello costa meno che generarlo con `vehGeo`. Il costo vero sull'iPhone è **DA MISURARE**. La stima è 3–10 ms per modello, cioè 0,1–0,2 s per 20 modelli nel caso peggiore. Si può anche leggere un livello 0 solo la prima volta che serve.
- **Memoria:** geometria con indici, 52 byte per vertice più 2 byte per indice. Una scocca da 3k vertici occupa circa 190 KB, dentro il budget di Totonno (≤ +6 MB su Alta).

### 4. Prototipo dal sorgente al gioco: FATTO
Tutto nella copia `scratchpad/rafele/proto/`; nel repo non è cambiato niente. I passi:
1. `prova.py` (bpy) produce `prova.glb`.
2. `pack.mjs` (Node, senza dipendenze) produce `gioco/assets/veicoli/modelli.js`, cioè `window.NDMOD={prova:{L0:'…',L1:'…',R0:'…',R1:'…'}}`.
3. Nel sorgente copiato ci sono tre aggiunte:
   - una riga `<script src="../assets/veicoli/modelli.js">`, prima di Three.js;
   - la funzione `ndmGeo(b64)`, accanto a `VGB`;
   - in `buildVehicleRender`, per la Panda, `ndmGeo(NDMOD.prova.L0)` al posto di `vehGeo`.
4. Il `build.mjs` copiato mette `modelli.js` dentro `index.html`, con lo stesso metodo di Three.js: una riga riconosciuta e il controllo su `</script`.

Risultato, su `src` e su `index` (seme 4242, Alta):
- 99 Panda con la scocca nuova;
- geometria con indici, 3072 triangoli;
- attributi `position, normal, color, vm, iRM, iDm, iDs`;
- **0 errori**, `#errT` e `#mErr` vuoti.

Foto: `scratchpad/rafele/proto/foto/proto-panda.png`. Superfici lisce e smussate, vernice, riflessi e ombre come le altre auto, ruote al loro posto.

## Decisione (raccomandata)
**Catena: Blender da script → GLB di passaggio → NDM1 nel repo → dentro `index.html` al build.**

1. **Sorgenti:** `assets-src/veicoli/`
   - `_comune.py`: aiuti comuni, cioè materiali per classe, livelli, ruote e controlli;
   - un file per modello, con il nome del tipo in `VT`: `panda.py`, `panda141.py`, `sh.py`, `vespa.py`, `liberty.py` e così via;
   - è ammesso anche `<tipo>.glb` fatto a mano da un artista (domanda 3 dell'audit): il convertitore lo tratta allo stesso modo.
2. **Regole dei sorgenti:**
   - metri, terra a y=0, centro del veicolo in x=z=0, muso verso **+z** del gioco (come `VT`/`VSP`);
   - trasformazioni applicate (il convertitore rifiuta i nodi spostati o ruotati);
   - oggetti chiamati `L0`, `L1` (e `R0`, `R1` per la ruota del tipo);
   - **materiali chiamati con la lettera della classe `VCL`**; una lettera sconosciuta è un errore;
   - le variazioni casuali del modello solo con un seme fisso nel sorgente: mai `srnd`, mai `Math.random`.
3. **Convertitore:** `tools/modelli.mjs`, Node senza dipendenze, nato da `pack.mjs` del prototipo.
   - `npm run modelli` rigenera (serve `bpy`);
   - `npm run modelli -- --verifica` controlla soltanto (non serve `bpy`).
   - Scrive **`assets/veicoli/modelli.js`**: una riga per modello, con in testa l'impronta (sha1) del sorgente. È un file generato ma **salvato nel repo**, così il build e le prove non hanno bisogno di Blender.
4. **Formato NDM1**, una scheda per pezzo:
   - intestazione: `NDM1`, numero di vertici, numero di indici, 8 lettere di classe, riquadro min/max (6 numeri a 32 bit);
   - posizioni a 16 bit quantizzate nel riquadro (precisione di 0,06 mm su 4 m);
   - indici a 16 bit;
   - normali a 8 bit;
   - classe a 8 bit.
   - Le classi restano lettere, non colori. Così `VCLHI`/`VCLA` (qualità), il colore per istanza, l'opaco e il perlato e lo sporco funzionano come oggi.
5. **Nel gioco:**
   - `src` carica `../assets/veicoli/modelli.js` con una riga `<script src>`, come Three.js; il kit di prova lo apre da `file://` senza cambiare niente;
   - `build.mjs` lo mette dentro `index.html`;
   - `ndmGeo(b64)` (zona VEICOLI) costruisce la `BufferGeometry` con `VGB.col`, poi `mk()` aggiunge `iRM`/`iDm`/`iDs` come per gli altri veicoli;
   - se `NDMOD[tipo]` manca, si usa `vehGeo`: **il gioco funziona a ogni passo**.
6. **Livelli:**
   - **L0** (nuovo): un `InstancedMesh` in più per tipo, con poche istanze (≤ 8 su Alta, ≤ 4 su Media); il vetro trasparente è un pezzo a parte, solo su Alta;
   - **L1**: il procedurale di oggi corretto, oppure il livello 1 del modello;
   - **L2**: 6 sagome di famiglia.
   - `vehRender` scrive già `iRM` a ogni fotogramma per ogni veicolo (`src/napoli-drive.html:2417 (vehRender)`), quindi passare da un livello all'altro non perde vernice né sporco. Lo stesso vale per i danni: `iDm` si riscrive a ogni fotogramma da `v.dz`. Il passo 2 deve solo puntare `R.irm` e `R.idm` anche sul livello 0.
7. **Usura (pulita, vissuta, rovinata):** non tocca il formato. Si sceglie per istanza con `rng2` alla nascita del veicolo, su `iRM.z` (sporco) e `iDm` (danni).

## Conseguenze
- **Più facile:**
  - modelli di qualità vera, con licenza pulita e ripetibili;
  - un modello si rifà da solo, cambiando un file (utile prima degli store, quando si rivaluteranno forme e marchi, decisione del capo del 17/12);
  - un artista esterno può consegnare un GLB.
- **Più difficile:**
  - chi crea i modelli deve installare `bpy` (1 GB, solo nella propria cartella: `python3.13 -m venv .venv-modelli && .venv-modelli/bin/pip install bpy==5.3.1`);
  - `.venv-modelli/` va in `.gitignore`;
  - `bpy` 5.3 esiste solo per Python 3.13.
- **Peso:** circa +0,9 MB su `index.html` per 8 auto complete (stima).
  - Se `index.html` supera 2,5 MB, si passa a **NDM2**: normali a 2 byte, indici a differenze e coordinate per l'atlante delle texture. Il decodificatore cambia, i sorgenti no; c'è la versione nell'intestazione.
  - Nel repo ogni rigenerazione cambia solo la riga del modello toccato.
- **Prove nuove (Peppe con Totonno):**
  - `tools/modelli.mjs --verifica`, dentro `npm run check`: impronta dei sorgenti uguale a quella in `modelli.js` (nessun modello vecchio dimenticato); classi tutte in `VCL`; meno di 65 536 vertici;
  - `tests/modelli-veicoli.cjs` (kit, `src` e `index`), per ogni modello:
    - triangoli per livello entro il budget dell'audit (§5.2);
    - riquadro uguale a `VT[k].L` e `VT[k].W` entro ±3%, terra a 0, centro entro 5 cm da quello di `vehGeo`;
    - nessun NaN;
    - attributi `iRM`/`iDm`/`iDs` presenti;
    - 0 errori.
  - Le prove `totonno-danni`, `totonno-veicoli-*` e `nunzia-veicoli-nuovi` restano verdi, senza abbassare le soglie.
- **Store:** niente rete e niente librerie nuove nel gioco. Va bene per il pacchetto nativo (0002).
- **Fette (0001/0004):** `modelli.js` è già un pezzo separato; quando il file si dividerà in fette, ci entra così com'è.

## Piano a passi piccoli (ognuno ≤ 30 minuti; dopo ogni passo il gioco funziona e `npm run check -- --veloce` è verde)
1. **Rafele, infrastruttura.** Tutto **senza modelli veri**: `NDMOD` vuoto, quindi il gioco resta identico al byte nel disegno.
   - `tools/modelli.mjs`, cioè il convertitore e la verifica;
   - `assets/veicoli/modelli.js` vuoto (`window.NDMOD={}`);
   - la riga `<script src>` in `src`;
   - in `build.mjs` (insieme a Pasquale) l'inclusione, con l'errore se manca la riga;
   - `npm run modelli` in `package.json`;
   - `.gitignore`.
2. **Totonno (zona VEICOLI), con Rafele che rivede.** `ndmGeo` accanto a `VGB`. In `buildVehicleRender`, se `NDMOD[k]` esiste, il livello 0 si prende da lì. Poi `tests/modelli-veicoli.cjs` con un modello di prova, da togliere alla fine del passo.
3. **Totonno.** `assets-src/veicoli/_comune.py` (classi, livelli, ruota per tipo, controllo delle misure contro una tabella copiata da `VT`) e scocca della **Panda 2012**, livello 0. Foto con `tools/foto-veicoli.cjs foto dopo panda`.
4. **Totonno.** Frontale e retro, vetro e interni (Alta), ruote per tipo, livello 1. Poi la prova sull'iPhone del capo (piano 7.2 dell'audit) e **l'attesa del suo giudizio prima di estendere**.
5. **Nunzia** (una persona sola per tipo, regola A4; Totonno rivede): SH, Vespa e Liberty con `_comune.py`. Dividere Motorino e Scooter 300 in tipi diversi in `VT` è un lavoro di Ciro e Totonno (servono dati nuovi).
6. Panda 141, famiglia berlina, Furgone e Ambulanza, uno alla volta, ognuno con foto, prova e voce nel registro.

## Cosa serve dal capo
- **Approvare** questa catena: Blender da script solo per chi crea i modelli, e circa +0,9 MB su `index.html` per il primo gruppo.
- Nessun acquisto e nessun account: tutto è gratuito e con licenza aperta.

---
Approvata dal capo il 17/12 ("La scelta migliore che può essere eseguita da voi"); passo 1 eseguito il 18/12.

---

## Passo NDM2 (19/12, Rafele): formato più compatto, ossa, modelli fuori da `index.html`
- Stato del passo: **fatto e provato**, non ancora nel commit. Cambia come arrivano i modelli (file a parte invece che dentro `index.html`): **serve il sì del capo** prima del commit.
- Perché adesso: `index.html` pesava 2,18 MB contro un tetto di 2,5 MB, e ogni modello come la Panda aggiungeva circa 170 KB. Con il secondo o il terzo modello il tetto saltava. Servono anche le ossa per i personaggi (audit di Nunzia, strada "ibrida").

### Il formato NDM2 (descrizione completa in testa a `tools/modelli.mjs`)
- **Un pezzo** (L0, L1, L2, R0, R1) ha un'intestazione di 72 byte: numero di vertici e indici, quali parti contiene, 16 lettere di classe, riquadro delle posizioni e riquadro delle UV.
- **Parti:**
  - posizioni a 16 bit nel riquadro, **stessa precisione di NDM1** (0,06 mm su 4 m);
  - indici a 16 bit (a 32 bit solo sopra 65 535 vertici);
  - normali a 8 bit (come NDM1);
  - classi VCL (solo i veicoli);
  - UV a 16 bit nel loro riquadro (nuovo);
  - **ossa** (nuovo): fino a 4 ossa per vertice, indici a 8 bit e pesi a 8 bit che fanno sempre 255; poi lo scheletro (nomi, padre, posa di riposo locale: posizione, rotazione, scala). Fino a 255 ossa.
- **Più compatto senza perdere niente:** posizioni, indici e UV si scrivono come differenza dal valore precedente, con i byte divisi per piani. Da soli non pesano meno, ma il gzip li stringe molto di più.
- **Il pacchetto `.ndm`:** un file per tipo, gzip di: `NDMP`, un piccolo JSON (impronta, punti delle luci, dove sta ogni pezzo) e i pezzi uno dopo l'altro. Il gioco lo apre con `DecompressionStream` (Safari 16.4 e successivi, Chrome): **nessuna libreria in più**.
- **NDM1 si legge ancora** (modelli in base64 dentro l'elenco, usati dalle prove). `tests/dati/ndm-prova.json` resta NDM1 apposta e non si rigenera più.

### Pesi (misurati)
| | Prima (NDM1 dentro `index.html`) | Dopo (NDM2 in file a parte) |
|---|---|---|
| Panda 2012 (5 pezzi) | 173 923 B in base64 dentro `index.html` | `assets/veicoli/panda.ndm` **54 106 B** (−69%) |
| `index.html` (stesso sorgente) | 2 180 363 B | **2 010 779 B** (−166 KB) |
| `index.html` con gzip | 852 KB | 768 KB |
| Elenco `modelli.js` | 174 KB | 0,4 KB |
- La Panda riconvertita è **identica al vertice**: posizioni, normali, classi, indici e luci uguali a NDM1 (confronto pezzo per pezzo). Stessa impronta del sorgente (`f1472c616c2f6a8b`).
- Nel gioco: stesse chiamate (1476 / 1716), stessi triangoli, oggetti e vertici, stessi veicoli e stesso `Math.random`. La foto della scena 3D è **identica al pixel** su Media; su Alta cambiano solo le scritte dell'interfaccia (animazioni a tempo), non la scena.
- Con 8 auto come la Panda: circa 0,45 MB di file `.ndm`, e `index.html` non cresce.

### Come si caricano i modelli
1. `assets/veicoli/modelli.js` è ora **solo l'elenco**: `window.NDMOD={panda:{h:'…',f:'panda.ndm'}}`. Va dentro `index.html` al build, come prima.
2. Appena parte lo script, `ndmFetch` chiede i file con `fetch`:
   - da `src/` nella cartella di `modelli.js` (`../assets/veicoli/`);
   - da `index.html` in `assets/veicoli/`, accanto a lui: su githack è lo **stesso commit**, nel pacchetto per gli store è la **stessa cartella** (nessuna rete).
3. Se il file arriva prima che si costruiscano i veicoli (il caso normale: la città impiega secondi), `buildVehicleRender` lo usa subito. Se arriva dopo, `ndmUse` lo mette al volo: la Panda procedurale diventa il modello dal fotogramma dopo.
4. Se il file manca o è rotto, resta la Panda procedurale e il motivo va in `ND.NDME`. Il gioco non si ferma.
5. Una sola strada per mettere il modello (`ndmUse`), sia all'avvio sia all'arrivo tardi: niente doppioni.
6. **Prove:** Chromium da `file://` non permette `fetch`. Per questo il kit lo apre con `--allow-file-access-from-files` e aspetta `ND.ndmWait()===0`, cioè che i file siano arrivati o falliti. Così le prove sono ripetibili.

### Regola del seme fisso (obbligatoria)
- I pezzi dei modelli (geometrie, `InstancedMesh`, materiali) nascono **sempre dentro `noRnd(…, NDMR)`**, con un generatore dei modelli (`NDMR`). Il motivo: gli uuid di Three.js consumano `Math.random`, come ha scoperto Totonno.
- `noRnd` ha ora un secondo argomento facoltativo, il generatore. Senza argomento usa `URND` come prima.
- Il caricamento asincrono **non sposta** né `Math.random` della partita né `URND` delle texture, comunque e in qualunque momento arrivi il file.
- `vehGeo` si fa sempre, anche col modello, fuori da `noRnd`, come prima.
- **Provato:** con file normale, file tardi, file mancante e modello dentro l'elenco, `Math.random` e veicoli sono identici.
- Effetto una tantum: prima la Panda consumava `URND` all'avvio, ora no. Quello che nasce dopo con `URND` (per esempio le gocce di `buildRain`) torna come prima della Panda.

### Ossa e folla a istanze (per Nunzia, strada ibrida)
- Il formato porta già tutto quello che serve: pesi, indici delle ossa, scheletro con le pose di riposo e UV.
- Il gioco crea `skinIndex` (byte) e `skinWeight` (float, perché `boneTransform` e il raycast di r128 non capiscono i byte normalizzati) e mette lo scheletro in `geometry.userData.ossa`.
- **Provato:** una `SkinnedMesh` r128 costruita dallo scheletro si piega e si disegna.
- **Folla a istanze (non ancora fatto, si può col formato):**
  - una `DataTexture` RGBA float con 4 pixel per osso (una matrice) e una riga per istanza;
  - un attributo di istanza con la riga;
  - nel vertex shader (patch con `onBeforeCompile` su `LAM`) le 4 matrici lette con `texture2D` e mescolate coi pesi, prima di `instanceMatrix`.
  - Con 16 ossa e 64 passanti: texture 64×64 float (64 KB), un caricamento per fotogramma, **1 chiamata per pezzo di corpo** invece di circa 15.
  - Le ombre richiedono la stessa patch su `customDepthMaterial`.
  - Le matrici delle ossa le calcola `charRender` come oggi (`chain`).
  - Da misurare sull'iPhone: lettura di texture float nel vertex shader (WebGL2 sì, `OES_texture_float` su iOS sì).
- **Sorgenti dei personaggi:** `assets-src/personaggi/`. Per ora c'è solo `_prova.py`, un tubo con 3 ossa usato dalla prova. Il convertitore legge le ossa da GLB (`JOINTS_0`/`WEIGHTS_0`/`skins`) e **rifiuta** gli scheletri non esportati in posa di riposo (la posa di riposo deve essere quella del legame).
- **Quando arriverà il primo personaggio vero**, `tools/modelli.mjs` avrà bisogno di:
  - una cartella `assets/personaggi/` con il suo elenco;
  - nomi dei pezzi per il corpo;
  - controlli delle misure per i personaggi.
  
  È un lavoro piccolo, da fare con Nunzia.

### File toccati
- `tools/modelli.mjs`: scrive NDM2 e `.ndm`; `--verifica` controlla elenco, file, impronte, file in più e la prova con le ossa; `--prova` produce `tests/dati/ndm2-prova.json`.
- `build.mjs`: errore se un file dell'elenco manca.
- `tools/check.mjs`: nuova voce "index.html sotto 2,5 MB".
- `tests/kit.cjs` (di Peppe, 2 righe): opzione del browser e attesa dei modelli.
- `src/napoli-drive.html`:
  - `noRnd` con generatore;
  - nella zona VEICOLI: `ndmGeo`/`ndm2Geo`/`ndmDz`/`ndmPack`/`ndmDir`/`ndmFile`/`ndmFetch`/`ndmLoad`/`ndmUse`;
  - `mk` è diventata `vMk`/`vInst` fuori da `buildVehicleRender`, senza cambiare cosa fa;
  - nuovi nomi in `window.ND`: `ndmLoad`, `ndmUse`, `NDMW`, `ndmWait`.

### Rischi
- **Pacchetto per gli store:** la cartella `assets/` (non solo `index.html`) deve entrare in `www/`. Da scrivere nella build del pacchetto (0002).
- **Githack:** il file arriva dallo stesso commit. Se un giorno githack non lo servisse, si vedrebbe la Panda procedurale, non un errore. Da provare una volta dal telefono del capo con il link nuovo.
- **Arrivo tardi su Alta:** i vetri del livello 0 usano un materiale nuovo e il primo disegno può avere un piccolo scatto per compilare il programma. Succede solo se il file arriva dopo l'avvio.
- **Browser vecchi** senza `DecompressionStream` (Safari < 16.4): resta il procedurale, con il motivo in `ND.NDME`.

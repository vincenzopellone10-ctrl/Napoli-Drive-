# Napoli Drive: nuovi veicoli, comandi realistici, camminata, salto e accovacciata

## Contesto
- Gioco: `src/napoli-drive.html` (circa 972 KB), Three.js r128. `index.html` si rigenera solo con `npm run build` e non si modifica mai a mano.
- Ultimo lavoro grafico (commit `640d15a`):
  - pioggia con asfalto bagnato, pozze, cerchi delle gocce, schizzi e riflessi dei lampioni;
  - LUT per ora del giorno, vignetta in velocità, aberrazione su Alta, bloom più leggero;
  - protezioni `shGuard` e `PP_COMP0`.
- Chiamate di disegno di partenza: Media ~210, Alta ~216, Alta con pioggia ~231.
- Lavoro grafico già fatto, da non rifare: PBR, clearcoat su Alta (7° campo di `VCL`), BLOB d'ombra, rim light, coni di luce, foschia altimetrica, SSAO e ombre a cascata.
- Obiettivo: il risultato **più sorprendente possibile**, rispettando e valorizzando tutto il lavoro grafico precedente.
- I numeri di riga (r.) sono indicativi: si ritrovano con grep sul nome, perché si spostano dopo ogni modifica.

## Regole (obbligatorie)
1. Si modifica solo `src/napoli-drive.html`, e sempre con il lucchetto: `tools/lucchetto.sh esegui NOME '...'` oppure `prendi`/`lascia`.
2. Dopo ogni passo `npm run check -- --veloce` deve essere verde (`tests/stabili.txt`) e anche `tests/ciro-pioggia.cjs` deve passare. Alla fine si esegue `npm run build` e si ripete la prova della pioggia sulla versione compressa (`index`).
3. Il numero di chiamate a `srnd` non cambia mai. Per le variazioni nuove si usa `rng2`/`URND`.
   - **Non toccare** le liste dei parcheggi scelte con `srnd`: `parkF` (~r.1322) e le liste fisse a ~r.1330, 1529, 1606 e 1808.
   - I nuovi veicoli entrano nel traffico e nelle concessionarie. Se serve, sostituiscono con `rng2` una piccola parte dei PARKED dopo la generazione, solo tra tipi con lo stesso ingombro (due ruote con due ruote, auto con auto).
4. `shGuard`, `PP_COMP0`, la pioggia (`MTO.wet`, `wetFx`) e la LUT restano intatti. Prima di salvare, controllare con `git diff` che nessuna riga di altri agenti venga annullata: è già successo tra Totonno e Ciro.
5. Budget:
   - Alta: meno di 250 chiamate di disegno con la pioggia, meno di 55 MB di texture.
   - Media: ~210, al massimo +4.
   - Bassa: invariata, con il ripiego Lambert e nessun extra.
   - Nessun programma (shader) nuovo. Si possono estendere `vehShader` e il materiale esistente `VMAT`; se il numero di programmi cresce va misurato e motivato.
6. Commit: li fa solo la sessione principale, uno per lavoro, con il nome dell'agente. Ramo `claude/gracious-ptolemy-8wg18b`. Mai lavori a metà.
7. Grep mirati, niente riscritture e niente documenti superflui.

### Immagini da Internet: come si usano
Le foto reali servono **solo come riferimento**: si guardano e si misurano (proporzioni, linea di cintura, forma dei fari, prese d'aria, colori di serie), ma **non entrano nel gioco e non si salvano nel repository**.
- Le foto non si incorporano: il gioco resta leggero (0 MB in più).
- Nel report si mettono solo i link delle foto usate e le misure ricavate (lunghezza, passo, altezza, rapporti).
- I modelli si costruiscono in modo procedurale con `vLoft`, `vDet`, `twoGeo` e i colori per vertice.
- **Decisione del capo (04/12): per ora i loghi sono quelli originali delle marche** (stella Mercedes, ala Honda, diapason Yamaha e simili), per il massimo realismo. Si disegnano in modo procedurale (forme vettoriali su canvas o geometria), non si copiano immagini. Tutti i loghi stanno in un'unica tabella `LOGHI` accanto a `NOMI`, con per ognuno una versione generica già pronta: alla pubblicazione sugli store si passa ai loghi e nomi generici cambiando solo quella tabella.
- I nomi di marca passano dalla tabella `NOMI`, sezione veicoli (~r.668), dove si cambieranno per gli store.

### Suoni
Solo sintesi Web Audio, nessun file scaricato. "Super realistico" vuol dire: timbro, irregolarità dello scoppio, carico e rilascio, cambio marcia e scappamento coerenti con il motore vero.

## Obiettivi

### 1. Tre veicoli nuovi (chiavi `enduro`, `tmax`, `merc`)
1. **NOMI**, sezione veicoli: `hondaTransalp:'Honda Transalp 750'`, `yamahaTmax:'Yamaha T-Max'`, `mercedesClasseE:'Mercedes Classe E'`. In `VT` si scrive `n:NOMI.hondaTransalp` e così via; `NOMI` è definito prima di `VT`.
2. **VT** (~r.1959-1977):
   - `enduro` (two:1):
     - L 2.25, W .9, `wh:[[.8,.38],[-.75,.34]]` (ruota anteriore più grande);
     - acc 13, max 50, steer 2.6, grip 9.8, hp 90;
     - `sy` più alta di quella di `msport`, `lf`/`lr`;
     - `cols`: tricolore bianco/rosso/blu, nero, grigio.
   - `tmax` (two:1): L 2.2, W .8, acc 13.5, max 45. `cols`: nero tech, grigio, blu, bianco.
   - `merc` (4 ruote): L 4.95, W 1.9, acc 12.5, max 50, hp 160. `cols`: nero ossidiana, argento iridio, bianco polare, blu cavansite, grigio selenite.
3. **Geometria**:
   - In `twoGeo` servono rami nuovi `if(k==='enduro')` e `if(k==='tmax')`, ciascuno con il proprio `V.lp`; senza questi rami i due tipi ricadono sulla forma dello scooter.
   - Enduro: cupolino alto con parabrezza, doppio faro LED, paramotore, serbatoio largo, sella a due livelli, forcella lunga, telaio a vista, terminale alto, portapacchi.
   - T-Max: frontale a "V" con doppio faro sottile, tunnel centrale, pedane da maxi-scooter, sella a gradino, forcellone, fanale posteriore a "T".
   - `VSP.merc` (~r.2045-2053) è obbligatorio, perché `lodS` legge `sp.top`.
     - Va impostato con top, A/B/C/D, sg, doors, hand, `bp:'p'`, shield, gy/gw/gh, lfS/lrS.
     - Mascherina larga con listelli cromati (classe 'c') e logo originale dalla tabella `LOGHI`, fari sottili, fanali orizzontali.
     - Eventuali aggiunte vanno in `vehGeo`.
   - Triangoli: stesso `ns/na` degli altri tipi (q?5:3). Ogni nuovo veicolo vicino non deve superare di oltre il 30% i triangoli del tipo di riferimento (`sedan` per merc, `msport` per enduro, `scoot` per tmax). Il conteggio va nel report.
4. `caps` (~r.5704): 3-4 posti per tipo. `VSMALL` (~r.1203): aggiungere `enduro` e `tmax`. `PKD` (~r.1315): ingombri dei tre.
5. **Traffico** (`spawnTraffic`, ~r.2225): aggiungerli alle liste `big` e `cz`. Allungare una lista `sp([...])` non cambia il numero di chiamate a srnd, ma cambia quale tipo esce col seme fisso: dopo la modifica le prove a seme fisso vanno rieseguite e, se cambiano, la differenza va spiegata. I due ruote hanno bisogno di un passante come pilota (~r.3672), altrimenti restano fermi.
6. **Concessionarie** `DEAL` (~r.4126):
   - `tmax`: fascia 1, circa €12.000;
   - `enduro`: fascia 2, circa €13.000;
   - `merc`: fascia 2, circa €75.000.
   - Il salvataggio (~r.3461) accetta già le chiavi nuove.
7. **Colorazioni**: tutti i `cols` di serie. In `OFP` (~r.5642) si aggiungono vernici **opache** e **perlate** vere, che cambiano anche ruvidezza e metallo e non solo il colore.
   - Metodo: un `InstancedBufferAttribute` per istanza (per esempio `iRM`, ruvidezza e metallo della vernice) letto in `vehShader` solo sulla quota di vernice. Stesso programma: si estende quello che c'è, senza crearne uno nuovo.
   - Su Bassa (Lambert) l'opaco e il perlato diventano solo una variazione di colore.
   - Prezzi coerenti con `OFC`. Il salvataggio di `G.cars[i]` deve ricordare il tipo di vernice.

**Criteri di accettazione**
- Da `ND` si può creare ognuno dei tre tipi, che compare nel traffico entro 3 minuti di gioco col seme fisso e si trova in concessionaria.
- Foto a Media e Alta, di giorno, di notte e con la pioggia. Nel report, accanto alle foto, i link alle foto di riferimento e le misure confrontate.
- +1 chiamata di disegno per tipo solo quando il tipo è vicino e visibile (`visible=false` se il numero di istanze è 0). LOD automatico: sagoma 2 per i due ruote, 0 per merc.

### 2. Grafica dei veicoli a un livello superiore (tipi nuovi e vecchi)
Lavoro dentro `VCL`/`VCLHI`/`VCLA`, `vDet`, `vehShader` e `buildVEnv`, senza mesh né programmi nuovi salvo dove scritto.
- **Vetri e interni**: la carrozzeria è una sola mesh opaca per tipo, quindi vetri trasparenti per tutto il traffico costerebbero una mesh trasparente in più per tipo (circa +16 chiamate) e problemi di ordinamento. Per questo:
  - traffico: vetri scuri con riflesso più ricco (fresnel e env), una sfumatura "fumé" verso l'alto e un accenno di sagoma interna (poggiatesta e montanti scuri) dipinta con i colori per vertice;
  - solo Alta, solo veicolo del giocatore: abitacolo minimo (sedili, cruscotto e volante, poche decine di triangoli) e vetro semitrasparente su una mesh dedicata, al massimo +2 chiamate. Su Media e Bassa non c'è.
- **Fari e fanali**:
  - fari con proiettore e firma LED emissiva;
  - luci di stop più intense in frenata, per istanza tramite il colore d'istanza di `VR.lr`;
  - valori tarati sulla soglia del bloom: alone pulito, nessuna zona bruciata di notte.
- **Ruote** (`wheelGeo` è una sola InstancedMesh per tutti i tipi):
  - spalla della gomma e battistrada in rilievo solo su Alta, e solo se il conteggio dei triangoli totale resta nel budget;
  - pinze dei freni colorate e colore del cerchio per tipo con il colore d'istanza (costo 0);
  - al massimo una seconda forma di cerchio (per esempio a turbina per merc e sport), cioè +1 chiamata. Niente forme diverse per ogni tipo.
- **Materiali**: plastiche satinate, cromature, gomma opaca e vetro scuro tramite le classi `VCL`. Il clearcoat resta solo su Alta.
- **Pioggia**: con `MTO.wet` le auto sono più lucide e scure (ruvidezza più bassa in `vehShader` tramite una uniform già esistente o una nuova uniform, non un programma nuovo). Sporco e gocce sulle fiancate basse, calcolati dall'altezza del vertice.
- **Riflessi**: `buildVEnv` coerente con l'ora del giorno e con la LUT, rigenerata solo al cambio di fascia oraria e non a ogni fotogramma.

**Criteri di accettazione**
- Foto prima e dopo per 4 tipi (panda, sedan, merc, enduro), con le stesse inquadrature, di giorno, di notte e con la pioggia.
- Media al massimo +4 chiamate in totale per gli obiettivi 1 e 2, Alta sotto 250 con la pioggia, 0 MB di texture nuove.
- Su Bassa nessuna differenza nel numero di chiamate e di programmi.

### 3. Suoni super realistici (Web Audio)
- Profili `PRF` (~r.3292) per `enduro`, `tmax` e `merc`; `engProf` li restituisce in automatico.
- **Transalp 750**:
  - bicilindrico parallelo 755 cc con scoppio a 270°: colpi irregolari e "pulsanti" (`am` ~.12);
  - 6 marce con rapporti propri, mx ~9500, in `engRpm` (~r.3286) e `spdRpm` (~r.3182).
- **T-Max**:
  - bicilindrico 560 cc con variatore (CVT): giri quasi costanti in accelerazione;
  - va nel ramo a variatore insieme a `scoot`, e nel gruppo `two` di `spdUpd` (~r.3185), che mostra 'D'.
- **Mercedes**: timbro cupo e morbido (`c` ~.75) al minimo, più pieno e sportivo sotto carico, cambio automatico morbido.
- Per ognuno: avvio, minimo, carico, rilascio, cambio marcia (dove c'è) e scappamento.
- Scoppiettio in rilascio (~r.3345) anche per `enduro`; per `merc` più leggero.
- `hornKind` (~r.4206): `enduro` e `tmax` usano il suono 'moto'. Radio spenta sui due ruote (~r.4245, ~r.4940).
- Il numero di oscillatori attivi non cresce: si riusano i nodi esistenti del motore del giocatore e del traffico.

**Criteri di accettazione**
- Prova automatica (estendere `tests/ciro-audio-veicoli.cjs`): i profili esistono e `engRpm` dà valori crescenti e dentro `mx` a 10, 25 e 45 m/s per ogni tipo; per `tmax` i giri restano entro ±15% tra 10 e 25 m/s a gas pieno.
- Registrazione audio breve (alcuni secondi per tipo) allegata al report.

### 4. Pulsante acceleratore (solo in auto)
- Nuovo pulsante `#bGas` a forma di pedale, accanto a `#btns`. Imposta `IN.gas` (0..1):
  - pressione semplice = 1;
  - se si trascina il dito verso l'alto o verso il basso sul pedale, valore analogico (minimo .35).
- Eventi: `pointerdown` con `preventDefault` e `setPointerCapture`, così il pedale non si rilascia se il dito esce di poco dal pulsante. Rilascio su `pointerup`/`pointercancel`. Così non entra in conflitto con l'anti-zoom del doppio tocco (~r.482-487).
- Visibile solo con `P.veh` e un veicolo a 4 ruote (`!v.V.two`), gestito in `hudAux()`. A piedi e su moto e scooter il comportamento resta quello di oggi (gas con il joystick). Uscendo dall'auto `IN.gas` torna a 0.
- In `playerDrive()` (~r.2577):
  - se il joystick è tirato indietro (`IN.jy<-.1`) vince lui: freno e poi retromarcia, come oggi;
  - altrimenti `thr=Math.max(thr,IN.gas)`;
  - il joystick sterza sempre.
- Aggiornare anche i punti che oggi leggono solo `IN.jy`, usando lo stesso valore di gas:
  - ~r.3186: contagiri;
  - ~r.3334: giri del motore;
  - ~r.3343: stridio delle gomme.
- DualSense: in auto R2 diventa acceleratore analogico (`buttons[7].value`). Lo sparo in auto passa solo su □ (B(2)), quindi l'etichetta di `#bFire` cambia in auto. A piedi R2 resta fuoco (`gpTick`, ~r.3516).

**Criteri di accettazione**
- Prova automatica: con `IN.gas=1` e `IN.jy=0` l'auto supera 10 m/s in 3 s. Con `IN.gas=1` e `IN.jy=-1` frena. A piedi e in moto `#bGas` è nascosto.

### 5. Freno a mano = sgommata
- In `vstep` (~r.2139), con **gas + freno a mano** a velocità bassa (sotto 8 m/s, anche da fermo):
  - le ruote posteriori pattinano (`v.spin` alto), con fumo (`tireFx`) e stridio;
  - l'auto resta trattenuta; se si sterza ruota su sé stessa (burnout e "donut");
  - al rilascio del freno a mano parte con una spinta breve.
- In corsa (sopra 8 m/s) resta la derapata di oggi (presa laterale 1.5, sterzo ×1.35).
- Freno a mano senza gas da fermo: frena e basta, come oggi.
- Asfalto bagnato (`MTO.wet`): presa laterale e frenata ridotte del 15-20% (proposta di Ciro), e sgommata più facile.

**Criteri di accettazione**
- Prova automatica: gas e freno a mano da fermo per 2 s, con `tireFx` che emette almeno 5 volte, velocità sempre sotto 3 m/s e rotazione (yaw) maggiore con sterzo pieno rispetto a sterzo 0.
- Prova automatica: con `MTO.wet=1`, lo spazio di frenata da 20 m/s è più lungo che sull'asciutto.

### 6. Comandi dei veicoli con grafica realistica
- Ridisegno con SVG e CSS inline, senza immagini esterne:
  - pedale acceleratore in alluminio zigrinato con inserti in gomma;
  - leva del freno a mano con impugnatura e pulsante di sblocco;
  - clacson con il disegno del volante;
  - NOS come pulsante con coperchio di sicurezza (il primo tocco alza il coperchio con un'animazione, ma attiva subito il NOS: nessun tocco in più).
- Stato premuto (`.dn`) con ombra e piccolo spostamento del pulsante, vibrazione se `SET.vib`.
- Area di tocco di almeno 44 px. Le scale per schermi bassi (~r.154, ~r.354) restano valide, il layout funziona in verticale e in orizzontale e non copre la strada davanti all'auto.
- Etichette DualSense (~r.232) aggiornate: R2 sul pedale in auto, □ per sparare in auto, ○ e R3 a piedi.

**Criteri di accettazione**
- Foto dei comandi in verticale e in orizzontale, su schermo normale e basso. `tests/interfaccia.cjs` e `tests/carmela-orientamento.cjs` verdi.

### 7. Camminata del giocatore: 4 stili
- In `SET` (~r.675) una nuova chiave `cam` con valori `rilassata`, `sportiva`, `gangster` (predefinita) o `furtiva`; un valore non valido torna a `gangster`.
- Nuova riga "Camminata" nel pannello Impostazioni, sul modello di `#sMt` (~r.444), collegata come a ~r.3538-3551 con `selQ()`.
- 4 stili riservati al giocatore in `GST` (~r.2405), con due campi nuovi:
  - spavalderia del bacino;
  - posa delle braccia (piegate o larghe).
  - I passanti continuano a usare solo gli stili che hanno oggi.
- Gli stili si applicano con `gaitSet(P.ch, ...)` al caricamento e quando cambia l'impostazione. Oggi lo stile del giocatore è casuale (~r.5710).
- **Gangster**: passo più lento e dondolante, spalle che ruotano, braccia larghe e rilassate, testa leggermente inclinata.
- **Fluidità**:
  - correggere l'incoerenza in `playerFoot` (~r.2568): `c.ph+=gaitW(s)*dt` non usa `c.gf`, mentre `charRender` usa `gaitW(gs,c.gf)`;
  - smorzamento esponenziale per velocità, fase e posa, anche nel passaggio tra camminata e corsa;
  - **nessun piede che scivola**: la frequenza del passo segue la velocità reale.

**Criteri di accettazione**
- Prova automatica: per ognuno dei 4 stili, cambiando `SET.cam` cambia `P.ch.gf`; lo stile resta dopo il ricaricamento.
- Video o sequenza di foto dei 4 stili da fermo, al passo e di corsa.

### 8. Un solo tasto: accovacciata e salto
- Nuovo pulsante `#bJump`, visibile solo a piedi.
  - Un tocco: accovacciata on/off, che parte **subito**.
  - Due tocchi entro ~250 ms: salto. Lo stato di accovacciata torna quello di prima del primo tocco e il personaggio salta. Non c'è ritardo percepito.
  - Si gestisce su `pointerdown` con `preventDefault`, come `hold`.
- **Salto** in `playerFoot`:
  - `c.vy` e `c.jy` con gravità 9.8 e velocità iniziale circa 4.2 (altezza massima circa .9);
  - il lerp esistente `c.y+=(groundY-c.y)*...` resta per scale e pendenze; `c.jy` è separato e `charRender` lo somma già;
  - atterraggio quando `c.jy<=0`, con piccolo piegamento;
  - collisioni orizzontali (`collide`, `solidAt`) invariate;
  - niente salto in auto, col personaggio a terra (`state==='down'`), quando dorme o vomita, o mentre è già in aria;
  - un salto da accovacciato fa prima alzare il personaggio.
- **Accovacciata**:
  - `c.crouch` tra 0 e 1, smussato; velocità ×.45 e niente corsa;
  - bacino più basso di ~.35·hs, ginocchia e busto piegati (~r.2423, ~r.2439-2445);
  - visibilità alla polizia ridotta in `copSees`;
  - si annulla salendo in auto o correndo.
- Tastiera: X = accovacciata, J = salto. Niente Ctrl, che apre le scorciatoie del browser. Aggiornare l'aiuto a ~r.451.
- DualSense, solo a piedi: ○ un tocco = accovacciata e due tocchi = salto (come il pulsante touch); R3 = salto diretto. In auto ○ resta il clacson.

**Criteri di accettazione**
- Prova automatica:
  - un tocco: `crouch` arriva a 1 entro .5 s, e un altro tocco dopo 400 ms lo riporta a 0;
  - due tocchi entro 250 ms: `jy` supera .4 e torna a 0 entro 1.2 s, senza attraversare i muri (si prova contro un muro);
  - doppio tocco su `#bJump`: nessuno zoom, rispettando `tests/bug-zoom.cjs`.

## Assegnazione agenti
| Agente | Compito |
|---|---|
| **Totonno** (Opus) | Obiettivo 2 e vernici opache e perlate (parte shader dell'obiettivo 1.7). Controllo del budget grafico. |
| **Nunzia** (Sonnet) | Obiettivo 1: forme e dati dei 3 veicoli, traffico e concessionaria. |
| **Ciro** (Sonnet) | Obiettivi 3, 4 (logica), 5 e 8: audio, fisica, acceleratore, sgommata, salto e accovacciata. |
| **Carmela** (Sonnet) | Obiettivo 6, la riga Impostazioni dell'obiettivo 7 e la grafica dei pulsanti. Gli stili di camminata insieme a Ciro. |
| **Peppe** (Sonnet) | Prove automatiche per ogni obiettivo, foto prima e dopo, misure. |

**Fable** e **Ultracode** si usano solo dove servono davvero e solo se sono disponibili nella sessione:
- Fable: modellazione procedurale complessa (profili `vLoft` della Mercedes, telaio della Transalp);
- Ultracode: modifiche delicate di `vehShader` e del rendering instanced (attributo `iRM`, stop in frenata).

Il resto si fa con gli agenti normali. Nel report va scritto dove sono stati usati e perché.

## Ordine di lavoro
1. Nunzia: obiettivo 1, esclusa la parte shader delle vernici. Poi check verde e commit.
2. Ciro: obiettivi 3 e 5. Poi commit.
3. Ciro e Carmela: obiettivi 4 e 6 (acceleratore e grafica dei comandi). Poi commit.
4. Ciro e Carmela: obiettivi 7 e 8. Poi commit.
5. Totonno: obiettivo 2 e vernici opache e perlate, per ultimo, così le forme nuove ricevono già i materiali migliorati. Poi commit.
6. Peppe: giro completo di prove, build e controllo della versione compressa.

Un solo agente alla volta tiene il lucchetto su `src/napoli-drive.html`.

## Verifiche
- Dopo ogni passo: `npm run check -- --veloce` verde e prova della pioggia.
- Tabella delle misure prima e dopo (Bassa, Media e Alta, con e senza pioggia, di giorno e di notte):
  - chiamate di disegno, programmi, MB di texture;
  - ms per fotogramma in Chromium;
  - triangoli dei nuovi veicoli.
- Foto: ogni veicolo nuovo in tutti i colori, vernici opache e perlate, comandi in verticale e orizzontale, 4 stili di camminata, salto e accovacciata.
- **Da provare sull'iPhone 18 Pro Max (Safari)**:
  - fps nelle 3 qualità in traffico denso, con merc ed enduro vicini;
  - reattività del pedale e del doppio tocco, senza zoom;
  - suono dei tre motori in cuffia;
  - sgommata di notte con la pioggia.

## Report finale (in italiano semplice, per il capo)
- Link giocabile: `https://rawcdn.githack.com/vincenzopellone10-ctrl/Napoli-Drive-/<commit>/index.html`.
- Cosa è stato fatto, punto per punto, con le foto.
- Tabella delle misure, e dove si sono usati Fable o Ultracode e perché.
- Problemi trovati, cosa provare sull'iPhone e proposte per il passo successivo.

## Aggiunte del capo (04/12, secondo prompt), da applicare insieme a quanto sopra
- **Mercedes:** berlina o coupé sportiva di lusso tipo **Classe C AMG** (non Classe E): griglia Panamericana a listelli verticali, stella frontale originale (tabella `LOGHI`), cerchi in lega multirazza, interni visibili dai vetri (almeno per il veicolo del giocatore e per quelli vicini), fari LED. Suono: **V6 turbo sportivo** con scoppiettii in rilascio.
- **Transalp 750:** cerchi a raggi, cupolino, paramani, scarico laterale, fari LED; livrea Transalp tra le colorazioni. Suono: bicilindrico profondo.
- **T-Max:** carenatura aggressiva, doppio faro, parabrezza fumé, sella sagomata, trasmissione a cinghia. Suono: rombo continuo da scooter bicilindrico.
- **Colorazioni realistiche** per ciascun veicolo (nero ossidiana, grigio opaco, bianco perla, blu metallizzato, rosso sportivo, livrea Transalp…), con un selettore in concessionaria e in officina.
- **Comandi:** pedali e pulsanti con aspetto metallico o gommato, ombre, riflessi e animazione di pressione.
- **Freno a mano e sgommata:** funziona ad alta velocità (derapata) e **da fermo con l'acceleratore premuto** (burnout): fumo denso dalle gomme (pool esistente), **segni scuri sull'asfalto** (skidmarks: istanze o decalcomanie riusate con limite fisso e dissolvenza, una chiamata di disegno), stridio realistico.
- **Aderenza sul bagnato:** con `MTO.wet` alto, presa delle gomme ridotta del 10–15% e sgommate più facili (va bilanciato con `ciro-sterzo`).
- **Atmosfera della pioggia:** sole più debole, ombre più morbide, meno riflesso del cielo sulle superfici asciutte; i riflessi restano sulle pozzanghere.
- **Camminata:** voce "Stile di camminata" nelle Impostazioni, che cambia **in tempo reale**; la furtiva ha passi silenziosi.
- **Checklist finale:** 3 veicoli guidabili, con più colori e audio dedicato; acceleratore solo alla guida; freno a mano con sgommata, fumo, segni e audio; comandi realistici; 4 stili di camminata e tasto unico; pioggia e post-processing intatti, con la fisica del bagnato e le luci della pioggia migliorate; controllo rapido tutto verde e versione compressa funzionante.

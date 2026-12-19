# Le 4 nuove zone: piano (Salvatore, 18/12/2026)

Decisione del capo: una alla volta, nell'ordine **Pascarola, Caivano, Marcianise, Bartolini**. Dopo ogni zona il capo la guarda e dice se si va avanti.
Senza accesso a mappe o foto da internet: sotto, i FATTI sono ciò che so con buona sicurezza, le IPOTESI vanno controllate prima di fidarsene.

## Geografia (fatti e ipotesi)
FATTI
- Pascarola è una frazione di Caivano; Caivano è in provincia di Napoli, a nord di Casoria e Afragola, verso Acerra a est e Aversa a ovest.
- Marcianise è in provincia di Caserta, a nord di Caivano (circa 8-9 km in linea d'aria), a est di Aversa.
- L'Interporto Sud Europa (Marcianise-Maddaloni) e un grande centro commerciale ("Campania") stanno a Marcianise.
- L'Asse Mediano esiste (SS 162 NC) e serve la zona nord di Napoli.
IPOTESI (da verificare)
- Pascarola è a nord-est del centro di Caivano (circa 2-3 km); la zona industriale ASI di Caivano è lì.
- Il tracciato esatto delle strade (quale statale passa dove) non lo so: per questo la strada nuova si chiama in modo generico "Strada Provinciale per Caivano".
- L'hub Bartolini (corriere) sta vicino all'Interporto, a est/sud-est di Marcianise: posizione indicativa.
- I nomi di aziende e insegne dentro la zona sono inventati (niente marchi veri).

## Dove vanno sulla nostra mappa (compressa: 1 km vero = circa 250-300 m di gioco)
Punto fermo: Casoria è a (1500..1920, -2700..-2350), Aversa a (-480, -2980), il bordo nord del mondo è a z = -4540.
| Zona | Posizione (x, z) | Misura | Note |
|---|---|---|---|
| Pascarola (FATTA) | 2300..2965 / -4130..-3620, ruotata di -0,05 rad | 650 x 500 m | nord-est di Caivano; svincolo a ovest (2189, -3954) |
| Caivano | circa 1800..2250 / -3450..-3050 | 450 x 400 m | a sud-ovest di Pascarola, a nord di Casoria; la Strada Provinciale ci passa già in mezzo |
| Marcianise | circa 1700..2250 / -5750..-5300 | 550 x 450 m | serve allargare il mondo: WB.z0 da -4540 a circa -6300 (e BM.Z0, prato, campi) |
| Bartolini | circa 2450..3000 / -5700..-5300 | 550 x 400 m | vicino a Marcianise (a est) e all'Interporto |

## Come si collegano
- Pascarola (già fatto): "Strada Provinciale per Caivano" dal nodo nord di Casoria (lo stesso della strada sterrata dei campi) fino alla rotatoria "Svincolo ASI Pascarola"; da lì "Viale dell'Industria" entra nella zona, la "Bretella dell'Asse" (con guardrail) fa da scorciatoia che salta la rotatoria, "Strada per Marcianise" prosegue a nord (per ora si ferma a z = -4390).
- Caivano: stessa Provinciale (il paese si costruisce attorno, con incroci veri) e una strada verso Aversa (a ovest) che si innesta sulla "Strada per Lago Patria" / Frignano. Così Aversa e Frignano arrivano a Pascarola passando da Caivano o dall'Asse Mediano.
- Marcianise: la "Strada per Marcianise" (già disegnata) sale da Pascarola; una seconda strada va a ovest verso Aversa (Aversa Nord, "Viale di Aversa Nord").
- Bartolini: svincolo sulla strada tra Marcianise e Pascarola; un solo ingresso con cancello e guardiola.
- Tangenziale e Asse Mediano restano come sono: da Napoli si arriva a Casoria e poi a nord.

## Cosa c'è in ogni zona (tipico reale)
- Pascarola: capannoni prefabbricati grigi e beige, tetti piani, a due falde e a shed (dente di sega), portoni sezionali e baie di carico, recinzioni a pannelli grigliati, piazzali con strisce sbiadite e toppe, TIR parcheggiati, silos, cassoni rifiuti, terreno abbandonato con cumuli e scheletro di cemento, pali alti, cartelloni, tralicci con i cavi. (Fatto, vedi registro.)
- Caivano: centro con piazza e chiesa, casette basse e palazzine di 3-5 piani, vie strette, un parco, periferia con palazzoni popolari generici (senza nomi veri di quartieri difficili), campi tutto intorno.
- Marcianise: centro storico con duomo e piazza, viali larghi, grande centro commerciale con parcheggio enorme, svincolo verso l'autostrada, campi.
- Bartolini: capannone lunghissimo di smistamento con 30-40 baie di carico lungo il lato lungo, piazzale con furgoni e TIR, piazzale container, nastri trasportatori dentro e ceste (modelli semplici), palazzina uffici, cancello con guardiola e sbarra, parcheggio dei corrieri. Il gameplay lo scrive Ciro; io preparo i luoghi: banchine (baie con altezza 1,2 m), piazzale container (CONT), nastri e ceste (coordinate nei dati), uffici, cancello con guardiola.

## Costo stimato e rischi
- Pascarola misurato: vedi registro (numeri su Alta e Media). Le altre tre zone costano più o meno uguale (Caivano di più: più edifici piccoli, 15-25 mila triangoli).
- Rischio 1: draw call. Su Alta in città si è già a 223-275 su circa 250. Regola: le zone nuove sono lontane dalla città, i loro pezzi spariscono con la distanza (MAT.chunks) e quindi in città non pesano; vicino alla zona la città intorno è nascosta e il totale scende.
- Rischio 2: memoria texture (54,8 su 55 MB). Pascarola usa UN atlante dipinto (256x744, circa 1 MB, insegne comprese: niente texture di insegne separate) e per compensare il prato dei campi (512 -> 256 px) libera circa 1 MB. Per le altre zone: aggiungere pannelli al SOLO atlante, mai nuove texture; se serve altro spazio, alleggerire altre texture del terreno.
- Rischio 3: mondo più grande. Marcianise obbliga ad allargare WB.z0 (la griglia di collisione HNZ cambia): far girare tutte le prove (ciro-guida, strade-fuorigrotta, pascarola). Va fatto con calma e una zona alla volta.
- Rischio 4: fedeltà. Posizione e proporzioni delle zone sono approssimate; chi conosce i posti può contestarle. Meglio dirlo al capo.

## Come restare nel budget (regole per tutte le zone)
1. Niente srnd: solo rng2 (il resto della città resta identico, prova con hash prima/dopo).
2. Edifici e arredi in pochi GB uniti per celle da 340 m, registrati in MAT.chunks (sparizione a distanza); ripetuti (camion, auto, cassoni, pallet, alberi, pali, tralicci, cavi) con inst() e geometrie unite.
3. Una sola texture nuova (atlante); asfalto, marciapiede, erba e righe riusano GEO.asph, GEO.plat, GEO.grass, GEO.mark.
4. Niente alphaTest sui muri (solo le recinzioni, in un GB a parte).
5. Misura sempre ND.stats() vicino e lontano, su Alta e Media (tests/salvatore-pascarola.cjs).

## Nomi propri nuovi (tabella NOMI)
Aggiunti: `zonaPascarola` ("Zona Industriale Pascarola"), `bartolini` ("Bartolini"). Per la versione store basterà cambiare il valore lì. Le insegne inventate delle aziende e i nomi delle strade (Strada Provinciale per Caivano, Viale dell'Industria, ecc.) sono generici.
Da aggiungere con le zone successive: nomi delle piazze e chiese di Caivano e Marcianise, "Interporto" se diventa marchio, vie principali.

## Stima: estendere il realismo di Fuorigrotta a tutta la città (decisione del capo 18/12, NON iniziato)
Vedi il rapporto di consegna di Pascarola (costo in triangoli e draw call, quartieri difficili, ordine consigliato).

## Caffè Borbone a Pascarola (Salvatore, 19/12/2026)
Stabilimento nel lotto A e magazzino nel lotto E, ai due lati del Viale dell'Industria. Tutte le misure stanno nella tabella `PZBORB` (in `pascarola()`, prima di `LOTS`): per correggere posizioni e misure basta cambiare x, z (centro nel lotto, m), W, D, H, `hex`, `band`, `docks`, `sign`. Il nome è `NOMI.borbone`; l'insegna è testo disegnato (corona stilizzata + scritta, colori bordeaux e oro: IPOTESI), non il logo vero.
FATTI: il marchio ha sede e stabilimento nella zona ASI di Caivano/Pascarola. IPOTESI: lotto esatto, forma e misure dei capannoni, colori, numero di baie, silos, parcheggi (tutto da controllare con foto o mappa).

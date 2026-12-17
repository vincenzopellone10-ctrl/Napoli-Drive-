# Mondo "top di gamma": audit breve e prototipo 1 (Totonno, 17/12/2026)

Richiesta del capo: grafica della mappa (il mondo) degna di un gioco top di gamma, proteggendo i 60 fps di Alta (misura del 17/12, `rapporti/misure/iphone-2026-12-17.md`: Alta 59,5-60 fps, 225-281 call, 0,83-1,00 M tri, 56 programmi).
Perimetro: edifici, vegetazione, cielo e atmosfera, mare. Strade, asfalto, marciapiedi e incroci sono di Salvatore; i veicoli hanno il loro audit (`veicoli-fase-1-audit.md`).

## 1. Come si rifanno le foto

`node tools/foto-mondo.cjs foto <prefisso> [q]`: 12 foto da 6 punti (Toledo, Quartieri Spagnoli, Plebiscito, lungomare verso il Vesuvio, Garibaldi, Aversa) a mezzogiorno, ora d'oro (17,3) e notte (22). Seme fisso, HUD nascosto, auto e passanti tolti entro 90 m, 13 fotogrammi prima dello scatto (la visibilità dei pezzi di città si aggiorna ogni 12).
`node tools/foto-mondo.cjs dettaglio <prefisso>`: la facciata di Toledo da vicino, di sbieco (giorno, ora d'oro, notte).
`node tools/foto-mondo.cjs misure [q]`: draw call, triangoli, programmi e memoria texture negli stessi 6 punti.
Limite: il browser di prova apre il gioco da `file:`, quindi le foto reali di intonaco e pietra (`assets/textures/`, solo https) non ci sono. Sull'iPhone il muro ha in più la foto mescolata.

Foto "prima": `rapporti/foto/mondo-prima-*.png` (12). Foto "dopo" (solo dove si vede la differenza): `mondo-dopo-{toledo-giorno,toledo-oradoro,quartieri-giorno,quartieri-notte}.png` e il confronto ravvicinato `mondo-{prima,dopo}-dettaglio-{giorno,notte}.png`. Da lontano (Garibaldi, Aversa, lungomare) prima e dopo sono uguali: l'effetto sfuma oltre 45-120 m.

## 2. Cosa oggi non è "top di gamma" (FATTO VERIFICATO sulle foto)

| # | Difetto | Dove si vede |
|---|---|---|
| A | Facciate piatte: le finestre sono adesivi senza profondità, i muri sono puliti e uguali, il modulo 4x4 si ripete. Le botteghe sono 8 moduli fissi (BAR CAFFÈ, MACELLERIA) su tutta la città. | `toledo-giorno`, `quartieri-giorno`, `dettaglio` |
| B | Da lontano i palazzi sono cubi con la stessa griglia di finestre; il profilo dei tetti è piatto (niente terrazzi, cisterne, antenne visibili dalla strada). | `garibaldi-giorno`, `aversa-giorno` |
| C | Golfo: dal lungomare il mare quasi non si vede (ringhiera bassa e scogli a piramide con facce piatte); il Vesuvio è una fila di gobbe rosa lisce, non si riconosce; manca la foschia a strati sul golfo. | `lungomare-oradoro`, `lungomare-giorno` |
| D | Notte: le finestre accese sono rettangoli tutti uguali per colore e forza; nessuna tenda, nessuna stanza. | `toledo-notte`, `quartieri-notte` |
| E | Vegetazione: chiome a palla; prato uniforme verde acceso (Aversa). Le palme vanno bene. | `aversa-giorno`, `lungomare-giorno` |
| F | Posillipo: dalla strada di Mergellina, verso sera, si vedono palazzi dello sfondo che galleggiano sul fianco della collina (scatole staccate dal pendio). È un difetto della mappa/sfondo (`hbm`, zona di Salvatore e Nunzia), segnalato. | prova a Mergellina alle 18,7 (foto non tenuta) |
| G | Cielo: buono (gradiente, nuvole, ora d'oro calda). Non è la priorità. | tutte |

## 3. Interventi in ordine di resa (impatto visivo / costo iPhone)

| Ordine | Intervento | Impatto | Costo iPhone (stima, DA MISURARE) | Chi |
|---|---|---|---|---|
| 1 | **Finestre e botteghe con profondità + muri vissuti** (fatto: prototipo 1) | alto da vicino, dove sta il giocatore | 0 call, 0 programmi (anzi -1 su Alta), 0 MB; solo calcoli nel pixel delle facciate | Totonno |
| 2 | Golfo: sagoma vera del Vesuvio (Somma + cono, circa 2 mila triangoli, sostituisce lo sfondo), foschia a strati sul mare, riflesso del sole sull'acqua | alto nelle "cartoline" | +0/+1 call, 0 programmi se si riusa il materiale | Totonno + Salvatore |
| 3 | Notte: finestre accese diverse (colore, forza, tende) calcolate nello stesso shader `facv` con un hash per finestra | medio-alto | 0 call, 0 programmi, 0 MB | Totonno |
| 4 | Botteghe varie: atlante 2048x512 (16 moduli) con nomi da `NOMI`, bassi con porta aperta e sedie | alto a piedi | +2,7 MB texture, 0 call | Nunzia + Totonno |
| 5 | Profilo dei tetti: terrazzi con parapetto, cisterne, antenne, panni sul tetto (istanze) | medio-alto da lontano | +1/+2 call | Nunzia |
| 6 | Più moduli di finestre per quartiere (Quartieri stretti, Chiaia ottocentesca, Aversa basse), come oggi tufo/piperno nella coordinata v | medio-alto | +1,3 MB per variante | Nunzia + Totonno |
| 7 | Alberi con chiome a carte (quad incrociati) invece delle palle | medio | sovrapposizione di pixel con trasparenza: da misurare su iPhone | Nunzia + Pasquale |
| 8 | Posillipo: palazzi dello sfondo appoggiati al pendio | medio (è un difetto) | 0 | Salvatore |

## 4. Prototipo 1: cosa fa

Tutto dentro `facVar` (`src/napoli-drive.html`, prima di GRAFICA AVANZATA), sullo stesso materiale delle facciate e ora anche delle botteghe del piano terra. Nessuna texture nuova, nessuna mesh nuova, nessun `srnd`/`rng2` (la città è identica: lo controlla la prova).

- **Alta (PBR):** dentro il vano di ogni finestra il raggio di vista entra nel muro (parallasse analitica, il rettangolo del vano viene da `TX.facK`). Sul fondo il vetro o la persiana si spostano con la vista. Sui lati c'è la mazzetta d'intonaco con la sua normale: il sole la illumina da una parte e la lascia in ombra dall'altra. In più l'ombra dell'architrave e degli spigoli, e il vetro liscio (roughness 0,16) che riflette il cielo di sbieco. Profondità: finestre e balconi 40 cm (muro napoletano spesso), persiane chiuse 10 cm. Botteghe: vetrine 35 cm, portoni 30, porte aperte 55, serrande 12. Di notte la luce delle stanze sta solo sul fondo, le mazzette restano quasi scure. L'effetto sfuma tra 45 e 120 m (lontano non si vede e farebbe sfarfallio).
- **Media e Alta:** macchie grandi sul muro chiaro, che rompono la ripetizione dell'atlante (±16%), e smog più scuro nei primi 4 m sopra le botteghe. Un rumore a un'ottava, 4 hash per pixel.
- **Bassa:** identica a prima (`fQ` = qualità, ramo uniforme).
- Le botteghe (`sm2`) passano allo stesso programma `facv` con `fSh=1`: su Alta i programmi scendono da 56 a 55.

## 5. Numeri prima/dopo (browser di prova, SwiftShader: i tempi non contano)

`tools/foto-mondo.cjs misure`, 6 punti (Alta: massimo di 4 fotogrammi, per la cascata d'ombra a fotogrammi alterni; Bassa e Media: massimo di 2):

| Qualità | Draw call (Toledo/Quartieri/Plebiscito/Lungomare/Garibaldi/Aversa) | Triangoli | Programmi | Memoria texture |
|---|---|---|---|---|
| Bassa prima | 155/121/144/108/111/152 | 213-325 mila | 44 | 37,3 MB |
| Bassa dopo | identiche | identici | 44 | 37,3 MB |
| Media prima | 211/179/217/181/175/210 | 350-557 mila | 49 | 50,2 MB |
| Media dopo | identiche | identici | 49 | 50,2 MB |
| Alta prima | 275/276/327/269/244/302 | 502-790 mila | 56 | 54,8 MB |
| Alta dopo | identiche | identici | **55** | 54,8 MB |

Costo nel pixel (stima): su Alta circa 15 operazioni in più per pixel di facciata, circa 60 dentro i vani; nessuna lettura di texture in più (il colore e la luce si leggono una volta sola, nel punto spostato). Su Media 4 hash per pixel di facciata. **DA MISURARE sull'iPhone:** `?bench=1&q=2` e `q=1`, scene Giorno e Guida, confronto con il 17/12.

## 6. Rischi

- Su un telefono con WebGL1 senza derivate il ramo di Alta non compila: `shGuard` rimette Lambert su quel materiale (rete di sicurezza esistente). Su iPhone (WebGL2) non succede.
- Mazzette da molto vicino (meno di 2 m) con angolo radente: il vetro si sposta molto. È limitato da `vz>=0,2`.
- Le foto reali dell'intonaco (solo sull'iPhone) cambiano il muro ma non i vani: da guardare sul telefono.

## 7. Prove

`tests/totonno-facciate.cjs` (12 controlli x 3 qualità, src e index): città identica a una copia del gioco senza `facVar` (impronta di geometrie, alberi e nodi), un solo programma `facv`, parallasse solo su Alta, programmi non oltre 44/49/56, stesse draw call della copia senza e con l'effetto spento, pixel neri (NaN) non più della copia senza, misure finite.

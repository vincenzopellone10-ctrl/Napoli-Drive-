# Distributori di carburante, fase C3: dove metterli (Salvatore, 06/12)

Lavoro in sola lettura. Punti verificati con Playwright + `window.ND` (seme 1): `onLand`, `solidAt`, nessun `OB` non-guardrail dentro il rettangolo della stazione (centro e 8 punti a 6-7 m), nessun incrocio o nodo con più di 2 vie entro 22 m, nessuna strada diversa dalla propria entro mezza larghezza + 10 m, nessuna zebra entro 18 m. `ND.astar(nearNode..)` collega tutte le 45 coppie su 10 punti (0 non collegate).

## 1. I 10 posti
Il centro sta a (mezza carreggiata + 8) m dall'asse. Lato: nord = z negativo. "Dir" è l'angolo della strada `atan2(ux,uz)`: la pensilina si ruota di quell'angolo e il fronte guarda la strada.

| # | Nome | x, z | Strada (zona) | Lato | Dir |
|---|---|---|---|---|---|
| 1 | Bagnoli | -2572, 512 | Lungomare di Bagnoli | nord | 1.61 |
| 2 | Tangenziale ovest | -2235, -498 | Tangenziale, tratto Fuorigrotta (senza guardrail) | nord | -2.04 |
| 3 | Mergellina | -1063, 310 | Lungomare | ovest | 0.51 |
| 4 | Porto est | 1242, -136 | Lungomare (Porto di Napoli) | nord | 1.69 |
| 5 | Via Argine | 2585, -905 | Via Argine (periferia est) | sud | 2.05 |
| 6 | SS162 | 2475, -2253 | Strada Statale 162 (Casoria) | nord | 1.06 |
| 7 | Asse Mediano est | 1104, -2442 | Asse Mediano, tratto est (senza guardrail) | nord | 1.76 |
| 8 | Lago Patria | -354, -2478 | Strada per Lago Patria (Aversa) | sud | -1.53 |
| 9 | Frignano | -1016, -3130 | Strada per Frignano | ovest | -3.12 |
| 10 | Tangenziale nord | -997, -1371 | Tangenziale, tratto nord (CON guardrail) | nord | 1.75 |

Distanze in linea d'aria tra posti consecutivi (m): 1-2 1065, 2-3 1424, 3-4 2348, 4-5 1548, 5-6 1352, 6-7 1384, 7-8 1458, 8-9 929, 9-10 1759. Massimo 2,35 km (Mergellina-Porto est), dentro il limite di 2-3 km. Ogni posto ha un altro distributore a meno di 1,6 km, tranne il 4 (1,5 km dal 5): nessuno resta isolato.

Attenzione, due note:
- **Posto 10 (Tangenziale e in genere Asse Mediano ovest, `rail:1`)**: la strada ha il guardrail continuo a hw+0,6 m, che chiude l'ingresso. Serve una piccola apertura: o `railGap` che salta un tratto di ~30 m intorno al punto (dato fisso nella tabella dei distributori), oppure si sposta il posto sul tratto senza guardrail (Tangenziale ovest, posto 2). Gli altri 9 posti stanno su strade senza guardrail.
- **Centro storico**: dentro i quartieri fitti (Toledo, Quartieri, Vomero, Corso Vittorio con guardrail) non c'è spazio libero a norma: il centro è coperto da Mergellina e Porto est, in riva al mare. Non invento un distributore in mezzo ai palazzi. Il lato esatto (nord/sud/ovest) è dedotto dall'offset sulla strada; non ho verificato di persona con una foto.
- Aversa (città, non la strada) e il paese di Frignano: l'Ingresso di Aversa non ha posti liberi; il 8 sta sulla strada a sud-est della città (Lago Patria), il 9 sul tratto verso Frignano. Foto non fatte (nessuna modifica al gioco).

## 2. Ingombro
- Pensilina 14 x 6 m (altezza 5,5 m, 4 pali), 2 isole con 2-4 pompe (0,5 x 0,5 x 1,5 m), piazzale 18 x 16 m in asfalto, minimarket opzionale 6 x 4 m sul lato lontano dalla strada. Il centro a hw+8 m lascia il bordo del piazzale a ~0,5 m dalla carreggiata: l'ingresso c'è già (strada continua).
- Tutto da **dati fissi**: array `STAZ=[{n,x,z,h,brand}]` in una tabella, niente `srnd`; se serve variazione (colore della pensilina, numero pompe) si usa `rng2` con seme = indice. Il numero di chiamate a `srnd` non cambia (costruzione dopo le città, come `addLamp` in `arterial`, che non chiama `srnd`).
- Costruzione con `FR(x,z,h)` (come `FT`, `FK`): `F.w(lx,lz)` per i pezzi. Geometrie unite (`GEO.*`), pompe e pali con `inst()`: una sola mesh per tipo per tutte le 10 stazioni.
- Collisioni: 4 pali + 2 isole + minimarket come `mkBox`, `OB.push`, `hashRect(HOB,...)` (come i guardrail), con `h` > 2,5 solo per il minimarket (`solidAt`); le pompe `h` 1,5. Non mettere collisione sul piazzale. `oc()` per il minimarket se serve alle uscite dei pedoni.
- Interazione (Ciro): zona di rifornimento = rettangolo 14 x 8 m davanti alla pensilina in coordinate locali di `FR`, fermarsi entro 3 m dalla pompa.
- Zona: `ZSPEC.push({n:'Distributore ...',F,r:[...]})` con r = rettangolo del piazzale, per avere il nome.

## 3. Marchi (tabella `NOMI`, sezione "marchi")
Da aggiungere, tutti da cambiare per gli store: `distIp:'IP'`, `distQ8:'Q8'`, `distEni:'Eni'`, `distTamoil:'Tamoil'`, `distEsso:'Esso'`, e uno finto da tenere sempre: `distGenerico:'Pompa Vesuvio'`. Assegnazione proposta: 1 e 7 IP, 2 e 10 Q8, 3 e 6 Eni, 4 Esso, 5 Tamoil, 8 Pompa Vesuvio, 9 IP. Il nome in mappa/ZSPEC usa `NOMI.xxx+' · '+località`.

## 4. Icona minimappa e mappa grande
Cerchio giallo-ambra `#ffb02e` (stesso colore di "riserva" nel cruscotto) con una **"F"** bianca (carburante; la "P" è già pizzeria e la "C" bar). Radar: cerchio piccolo 5 px, visibile entro 600 m; mappa grande: 9 px con la "F" e la legenda `F distributore` accanto a `€ bancomat · A armeria · + farmacia ...`. Se Carmela preferisce un disegno: goccia con segno "+" a destra, 8 px, stessa tinta.

## Proposte
- Se il carburante è davvero a rischio per chi parte da Frignano o da Bagnoli (estremi), mettere il distributore del posto 9 e 1 anche nel salvataggio rapido (viaggio rapido) per evitare soft-lock a secco.
- Il centro storico resta senza distributori: valutare un distributore urbano in riva (Via Marina) quando la zona porto verrà ampliata.

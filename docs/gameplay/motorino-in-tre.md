# Motorino in tre (fase 3) - studio di Nunzia, 16/12/2026

Solo lettura: il gioco non e' stato toccato. Righe riferite a `src/napoli-drive.html` su HEAD (6ac5a05).
Etichette: FATTO VERIFICATO (letto nel codice o provato), IPOTESI (da misurare), RACCOMANDAZIONE.

## 1. Come funzionano oggi passeggeri e sedute

- FATTO VERIFICATO. Non esiste un sistema di posti. Un veicolo ha UN solo occupante visibile:
  - `VT` (r.2023) dice solo `two:1` per le due ruote; `rp` (posa di chi guida: coscia, ginocchio, arretramento, braccio, gomito, apertura) c'e' solo su enduro (r.2042) e tmax (r.2043); `sy` = altezza sella. `VSP` (r.2114) e' solo la forma della carrozzeria, non ha posti. La parola `seats` e' solo una texture (`TX.seats`, r.872): non c'entra.
  - Giocatore: `enterVeh` (r.2761) mette `P.ch.state='seat'` (due ruote) o `'incar'` (auto: il personaggio sparisce, `charRender` r.2619 salta `incar`). `playerDrive` (r.2816) incolla `P.ch` al veicolo: x, z, y=`v.y+sy`, h, lean.
  - Traffico a due ruote: `spawnTraffic` + r.4119 prende un civ libero, `c.state='seat'; c.ride=v; v.rider=c`. Il sync e' r.4131 (`if(c.ride){...c.y=v.y+.2...}`). r.4127: uno scooter di traffico senza rider vivo resta fermo. r.4115: un civ con `ride` sparisce se `ride.drv!=='ai'` (quindi cancellerebbe un passeggero sul mezzo del giocatore).
  - Passeggeri "veri": solo la missione dell'Inturchiato (`ciBoard` r.5893: `P.pas=1`, `v.drv='ci'`, guida `ciDrive`; in auto il passeggero e' nascosto, `c.on=0`) e le gang/polizia in auto (`state='incar'`, `c.car=v`, r.3165, r.4340). Michele in auto: `state='incar'` (r.3321), mai seduto in vista. Clienti degli ordini: `CLIENT.on` solo a piedi.
- FATTO VERIFICATO. Pose da seduto in `charRender` (r.2617-2662):
  - gambe `tL/tR/kL/kR` r.2646 (usa `rp[0..1]` se c'e', altrimenti `c.moto`, che non viene mai impostato: ramo morto); bici `c.bk` (pedalata), monopattino `c.sd` (gambe dritte);
  - braccia r.2661-2662: con `rp` braccia al manubrio, altrimenti `aL=aR=-1.05, eL=eR=-.35` (braccia avanti);
  - posizione in sella: abbassamento `-.34*hs*crE` ecc. e, se `rp`, arretramento `rp[2]` lungo `c.h` + `sv.V.sy-.2` per chi ha `c.ride` (r.2631).
  - Un personaggio = 1 posto in `CH` (`NCH=156`, r.2454) = 17 istanze circa (torso, hips, head, 2 cosce, 2 stinchi, 2 scarpe, 2 braccia, 2 avambracci, 2 mani...). I posti vengono scritti compatti da `cP` (r.2603), solo per i `vis`.
  - `charLod` (r.2550): 2 geometrie (LOD 0/1), scelte globalmente da `QI<1`, non per distanza. Oltre i 30 m `far` toglie occhi, labbra, occhiali ecc. (r.2621).
  - `hs`/`ws` (r.2621) scalano altezza e larghezza di OGNI personaggio: sono gia' il modo per fare un bambino.
- FATTO VERIFICATO. `tests/posti.cjs` e' rotto: riga 11-12, il test legge `c.shirt` e `c.skin` come `THREE.Color` su ogni `ND.CH`, ma `dress` (r.2554) non salva piu' quei colori sul personaggio: li scrive nel buffer per posto `CRS[k]` (anello `Cp`, "nessun Color alla nascita"). `c.shirt` e' `undefined`, quindi `q(m,d,c.shirt)` fa `c.r` su undefined e da' `TypeError: Cannot read properties of undefined (reading 'r')` (riprodotto). I due check prima (busto/gambe, zeri) e il dopo (veicoli compatti) non hanno colpa. RACCOMANDAZIONE: riscrivere il confronto leggendo `ND` -> `CRS` (va esposto con `CRS:()=>CRS` in `window.ND`, accanto a `CR:()=>CR`) oppure confrontare `torso.instanceColor` con la riga `CRS.torso[slot*3..]`.

## 2. Progetto del motorino in tre

### Mezzi
- RACCOMANDAZIONE: `moto` (Motorino, L 1.9), `scoot` (Scooter 300, L 1.95), `tmax` (L 2.2). Il tmax ha la sella piu' lunga: lo usiamo come "posto comodo" (meno compenetrazione). Escluse: `msport` (sella monoposto), `enduro`, `bici`, `mono`, `ape`.
- Attivazione: flag `VT.tre:1` sui tre mezzi (dato, non codice).

### Variante piu' credibile e realizzabile
- RACCOMANDAZIONE: **bambino in piedi sulla pedana davanti + guidatore + passeggero dietro**. Il "terzo stretto dietro" e' sconsigliato: la sella del `moto` (L 1.9, ruote a +-.68) non regge 3 sagome adulte senza ficcare busti uno nell'altro, e la terza figura uscirebbe oltre il parafango. Il bimbo davanti e' la vera immagine napoletana, e con `hs` e' gratis.
- Posizioni (z avanti nel sistema locale del veicolo, IPOTESI da calibrare con foto, partendo dal `moto`):
  - guidatore: come oggi, un filo indietro (arretramento ~ -.10), `y = sy`;
  - passeggero dietro: z ~ -.62, y +.05 (sella rialzata), busto inclinato avanti, ws .95;
  - bambino: `hs .62, ws .75`, z ~ +.42, y = pedana (~ -.12 rispetto al guidatore), in piedi, schiena al guidatore, davanti alle sue ginocchia: i corpi si toccano ma non si attraversano perche' lo spazio libero tra manubrio e guidatore e' ~.5 m.
  - Il bimbo e' sempre un civ con `hs=.62` (dress con `hs` e `ws` gia' supportati, r.2554). Nessuna nuova geometria.
- Pose, tutte gia' esprimibili con gli stessi parametri di charRender:
  - passeggero dietro: mani ai fianchi di chi sta davanti: braccia `aL/aR` ~ -.9, gomiti `eL/eR` ~ -.9, apertura `zL/zR` +-.25 (ramo r.2661, nuovo valore dentro `rp` del passeggero);
  - bambino: gambe dritte come `c.sd` (r.2647: `tL=tR=-.03`), braccia in avanti verso il manubrio (-1.05 come r.2662), testa un po' girata;
  - guidatore: braccia al manubrio come oggi.
- Implementazione minima: tre campi per personaggio, `c.sz` (spostamento lungo z locale), `c.sy` (spostamento in y) e `c.pp` (indice posa 0 guida / 1 fianchi / 2 bimbo in piedi), letti accanto a `rp` in r.2631 e r.2646/2661. Il sync r.4131 diventa un ciclo su `v.pax=[c1,c2]` oltre a `v.rider`.

### Effetti sulla guida (riuso di `vstep`, r.2336)
- FATTO VERIFICATO: `v.gb` e' gia' un moltiplicatore di accelerazione (r.2343) e di presa (r.2348), ma `playerDrive` lo riassegna a ogni passo (r.2812). RACCOMANDAZIONE: nuovo campo `v.pm` (peso passeggeri), applicato nello stesso punto:
  - 2 occupanti: acc x.88, top x.96, frenata (r.2344) x.9; 3 occupanti: acc x.78, top x.92, frenata x.82, presa x.93;
  - rollio: `v.lean` due ruote (r.2362) piu' ampio e piu' lento con la massa: guadagno x(1+.25*(n-1)), limite da .6 a .75 rad; il bambino davanti riduce un po' la sterzata (`V.steer` x.95);
  - se ne `P.veh.pax` cambia, ricalcolare `pm` solo li' (non per fotogramma).
- IPOTESI: i coefficienti vanno provati su `ND.sim` (tempo 0-25 m/s) per restare "un po' peggiori", non frustranti.

### Chi e' il terzo passeggero
- Traffico che passa in tre: in `spawnTraffic` (r.4119), con probabilita' bassa (~8% sui `moto`/`scoot`) assegnare 1-2 civ extra con `ride=v` e `v.pax`. Il rng del traffico e' `Math.random` (non `srnd`), ma restare fuori dai `srnd` della citta' (vedi rischi).
- Giocatore con due amici: oggi non esistono "amici". RACCOMANDAZIONE: usare Michele (`MIC.c`) come primo passeggero (se in stato libero) e un civ "cugino" (bambino, `dress` con `hs .62`) come secondo, dopo un dialogo (`dlg`) di invito vicino al motorino. IPOTESI: Michele e' un personaggio di missione con propri stati (`micPlace`, r.3249): serve il via libera di Ciro.
- Gli invitati scendono con il giocatore (`exitVeh`, r.2769) o appena la velocita' e' ~0 e arriva un colpo (caduta del motorino = tutti `state='down'`).

### Polizia
- FATTO VERIFICATO: `crimeEvent(minL,kind)` (r.3160) e' il punto unico delle infrazioni.
- Idea comica (RACCOMANDAZIONE): `kind:'tre'`, livello 1, solo se una volante vede (`copSees`) il giocatore a piu' di 6 m/s. Il poliziotto fa il rimprovero (`bubble`): "E nu motorino, nun e' nu pullman!"; multa 50 EURO via `G.money`, e si scende con un bonus: se il bimbo e' in pedana la multa e' dimezzata ("Ma e' piccirillo, era 'o casco!"). Se non paghi: 1 stella. Niente caschi (non c'e' sistema), quindi niente aggravanti.

### Costi grafici
- FATTO VERIFICATO: ogni personaggio ~17 istanze + ombra/blob; 3 occupanti x ~15 mezzi a tre in vista = 90-100 istanze extra. Il tetto `NCH=156` e' globale: 2 passeggeri per scooter di traffico consumano posti civ. RACCOMANDAZIONE: massimo 2 mezzi a tre contemporaneamente nel raggio di 60 m (gli altri fanno 1 solo), usare `far` (r.2621) per i passeggeri oltre 15 m, e `charLod` resta globale (nessun LOD per distanza: non e' compito di questo lavoro). Il bambino ha meno vertici? No: stessa geometria, solo scalata.
- IPOTESI: costo CPU per mezzo a tre ~0.05 ms su iPhone (stima da 17 `cP` x 3); da confermare con `ND.stats`.

## 3. Zone da toccare, rischi, prove

- Zone: `VT` (flag `tre`, mie), `charRender` e `dress`/`hs`/`ws` (mie), sync passeggeri r.4131 e despawn r.4115 (zona POPOLAZIONE di Ciro), `playerDrive`/`vstep` (logica di guida: Ciro), `spawnTraffic` r.2424 (traffico: Ciro), `crimeEvent` (polizia: Ciro), dialogo invito (Carmela, `dlg`). Mia parte: pose + `VT.tre` + test.
- Rischi:
  1. Determinismo `srnd`: i personaggi extra NON devono nascere nel generatore della citta'; usare `rng2` e `noRnd` (r.743) per le variazioni; il numero di chiamate `srnd` non deve cambiare (regola di CLAUDE.md).
  2. `tests/posti.cjs` e' rotto: i test sui "posti compatti" (`cP`) vanno riparati prima, perche' i passeggeri aumentano gli slot occupati.
  3. r.4115: un civ con `ride` su un mezzo non-`ai` sparisce: bisogna esentare i passeggeri del giocatore (`v.pax`).
  4. Slot `NCH=156` finiti: `freeCiv` (r.3155) ruba civ lontani; rischio di togliere un passeggero in corsa (esentare chi ha `ride`, come gia' fa il secondo ramo).
  5. Salvataggio: `P.veh` e `CH` non si salvano insieme; non salvare i passeggeri (all'avvio il mezzo e' vuoto).
  6. Prove di fisica `ciro-sterzo`, `ciro-sgommata`, `nunzia-veicoli-nuovi`, `nunzia-bici-monopattino`: i coefficienti si applicano solo con `v.pax.length>0`, quindi nulla cambia per i mezzi vuoti.
- Prove da scrivere (`tests/nunzia-motorino-tre.cjs`, kit Playwright, `ND_SEED` fisso):
  1. a mezzo vuoto la fisica e' identica a HEAD (stesso `vstep` per 300 passi);
  2. `ND.CH` con 3 `ride` sul `moto`: `charRender` produce 3 busti e nessuna distanza tra i centri dei busti < .28 m (no compenetrazione);
  3. bambino: `torso.instanceMatrix` con scala .62 e quota piu' bassa del guidatore;
  4. accelerazione 0-20 m/s con 3 occupanti > accelerazione con 1 di almeno il 15%; frenata piu' lunga di almeno il 12%;
  5. `exitVeh` libera i passeggeri (`ride=null`, `vis`), `delVeh` non lascia civ con `ride` su mezzo morto;
  6. polizia: con volante a 20 m e `v>6`, `crimeEvent` viene chiamato una sola volta con `'tre'`;
  7. `posti.cjs` riparato e verde con 3 passeggeri in scena; errori `#errT`/`#mErr` vuoti dopo 30 s.

### Ricetta per l'iPhone (capo)
1. Qualita' Alta, aprire il link del commit; dal menu comprare/prendere un motorino (`moto`).
2. Avvicinarsi a Michele e al cugino, chiedere "Salite?"; controllare a vista: bimbo in piedi davanti, secondo adulto dietro con le mani sui fianchi, nessuna testa dentro un'altra.
3. Foto da dietro, di lato e dall'alto (telecamera `CAM`) per il prima/dopo.
4. Provare 3 volte lo 0-30 km/h in rettilineo con e senza passeggeri e una curva stretta: la differenza deve sentirsi ma non essere frustrante.
5. Passare davanti a una volante a velocita' > 6 m/s: deve comparire la battuta e la multa.
6. Aprire "Misura prestazioni" in Traffico con 2 mezzi a tre: confrontare `rend` e fps con la tabella 06/12 (Alta ~24 fps nel browser di prova, ~60 su iPhone reale prima del 06/12). Non e' misurabile nel browser senza GPU.

## Proposte
- Riparare `tests/posti.cjs` subito (RACCOMANDAZIONE): e' l'unico test sui slot dei personaggi.
- `c.moto` e' un ramo morto in `charRender`: va tolto o definito, per non confondere le pose.
- LOD dei personaggi per distanza (oggi solo globale): e' il costo vero dei mezzi a tre e delle folle.

# Guida, comandi e telecamera + aiutante Ciruzz — Fase A (solo audit)

Autore: Ciro (gameplay). Data: 2026-12-17. Mandato: "Strade, mappa, guida e aiutante Ciruzz", parti (a) e (b) della Fase A.
**Nessuna modifica al gioco.** Aggiunta solo una prova di misura: `tests/ciro-guida-misure.cjs` (nessuna soglia di guida, stampa i numeri).
Partito da `f919d9d`, ramo `claude/gracious-ptolemy-8wg18b`, con nel file il lavoro non salvato di altri (Nunzia aveva il lucchetto alle 22:00). Le righe sono quelle del file in quel momento: cerca sempre per nome di funzione (regola B3).
Strade, larghezze, superficie nera e mappa sono di Salvatore; i veicoli (aspetto) di Totonno e Nunzia: qui li tocco solo dove cambiano la guida.

Etichette: **FATTO VERIFICATO** (letto nel codice o misurato con la prova), **IPOTESI**, **RACCOMANDAZIONE**, **DA MISURARE** (serve l'iPhone).
Le misure sono del browser di prova (fisica pura con `ND.vstep`, seme 4242, qualità 0): valgono per la fisica, **non** per gli fps.

---

## Parte (a) — Guida, comandi e telecamera

### a1. I sistemi che controllano la guida

| Sistema | Dove (`src/napoli-drive.html`) | Cosa fa (FATTO VERIFICATO) |
|---|---|---|
| Impostazioni | `SET` riga 716 | `sw` volante acceso di base (migrazione `swv`), `swd` giro del volante 180/270/360 (base 270), `vib` vibrazione. Non esiste un preset di guida. |
| Input | `IN` riga 2823 | `jx/jy` joystick, `sw` volante, `thr` pedale gas, `brk` pedale freno/retro, `aux` freno a mano, `gpt/gpb` grilletti R2/L2. |
| Volante touch | `SW` riga 4008, `swSync` 4013, `swStep` 4014, gestori `pointer*` subito sotto | Angolo seguito a 30/s col dito, ritorno al centro 16/s, max 2400°/s; uscita `IN.sw = x·(0,45+0,55·|x|)` (a metà giro sterza il 36%). Zona morta al centro 18 px. Si spegne col controller collegato. |
| Pedali touch | `bGas`, `bBrk` (blocco dopo `swStep`) | Gas: tocco = 1, scorrendo verso il tallone scende fino a 0,35. Freno: frena e da fermo fa retromarcia. Sulle auto il pedale gas vale sempre; sulle moto solo col volante acceso (col joystick è ignorato). |
| DualSense | `gpTick` riga 4141 | Zona morta stick 0,16; R2 gas e L2 freno analogici (0,04-0,96), □ freno a mano, R1 spara, L1 tenuto mira, croce frecce, L3 NOS, R3 radio. |
| Dal comando alla fisica | `playerDrive` riga 2905 | Joystick: zona morta 0,06 e curva ^1,3 (il volante no, ha la sua). Poi in ordine: tiro dei danni (`v.dpull`), gomme bucate, colpo di sonno, sbronza, benzina (`fuelThr`), `vstep`, consumo, frecce, vibrazione in derapata. |
| Fisica | `vstep` riga 2340, `STEER` riga 2339 | Modello "bicicletta" semplice: velocità avanti `vf` e laterale `vr`; presa laterale `exp(-grip·dt)`; per il giocatore (e le volanti, G3): sterzo limitato dal limite di aderenza (`ymax`), sterzo più calmo in velocità (`sf`), aiuto alla stabilità, derapata col freno a mano (`v.dft`), freno progressivo (`v.bp`), retromarcia dopo 0,3 s da fermo (`v.rvT`), bagnato (frenata −18%, presa −13%). `STEER.g2=0` rimette la guida di prima. |
| Collisioni | `collide` riga 2002, `lampHit` 2333, `vehVsVeh` 2393, `dmgVeh` 2387 | Il mezzo è **un cerchio** di raggio `V.r` (berlina 1,8 m, bus 2,8 m) contro scatole ruotate (`OB`, edifici e muri) e cerchi (`OC`, lampioni e alberi). Urto radente del giocatore: niente rimbalzo, il muso si allinea (G2). Lampioni abbattuti sopra 6 m/s. Auto contro auto: spinta con masse fisse (moto 0,4, furgone 1,6, tutto il resto 1). |
| Terreno | `groundY` 1255, `terrainH` 1253 | Altezza da piattaforme (`PLAT`), rampe (`RAMPS`) e Vomero (`VOM`); il mezzo insegue l'altezza con `v.y += (groundY−v.y)·dt·14`. **Nessun effetto della pendenza sulla velocità né sull'assetto** (il beccheggio `v.pitch` viene solo da accelerazione e frenata). |
| Traffico | `aiDrive` 2485, `laneOff` 2438, `spawnTraffic` 2443 | Segue gli archi del grafo con sguardo avanti `6+0,45·v`; rallenta in curva e a 14 m dal nodo; frena per ostacoli entro 18 m davanti e 2,4 m di lato. Corsie: sotto 21 m una per senso a `w/4+0,3`, da 21 m due per senso. |
| Telecamera | `camUpdate` riga 3712 | Dietro di 8 m (moto 5,4, furgone 10,5) + fino a 1,3 m con la velocità + 0,7 in derapata; altezza 2,5 + inclinazione; guarda 4 m davanti all'auto; direzione = direzione del moto (non del muso) con risposta 3,2/s; posizione smorzata 12/s; FOV 62° + velocità·0,36 (max +17°) + NOS 6° + derapata 2,5°. Braccio che si accorcia davanti ai muri (Peppe). |

### a2. Problemi residui dopo G2, misurati

Prova: `node tests/ciro-guida-misure.cjs` (10 s). La prova di G2 `tests/ciro-guida.cjs` resta verde 23/23 sullo stesso file.

**Partenza, arresto, retromarcia** (FATTO VERIFICATO)

| Mezzo | 0-50 km/h | 0-100 km/h | Vel. max |
|---|---|---|---|
| Panda | 1,9 s | 6,0 s | 119 km/h |
| 500 | 1,7 | 5,2 | 126 |
| Alfa Giulia (sedan) | 1,4 | 3,5 | 155 |
| Supercar | 0,9 | 2,0 | 223 |
| SUV | 1,4 | 3,5 | 158 |
| Furgone | 2,4 | 9,8 | 108 |
| Bus | 3,9 | — | 79 |
| Motorino / Scooter / Tmax | 1,6 / 1,4 / 1,1 | 5,7 / 4,0 / 2,8 | 108 / 126 / 162 |

- Arresto a freno pieno: **4,0 m da 50 km/h e 15,2 m da 100 km/h, uguale per berlina, moto e bus** (bagnato 4,8 e 18,3 m). Vuol dire circa 26 m/s², cioè 2,6 g: un'auto vera fa 1 g (10-12 m da 50, 36-40 m da 100). **Problema 1:** la frenata non dipende dal mezzo e è "a interruttore": il bus si ferma come la supercar, e nelle fughe non c'è tensione nel frenare tardi.
- Senza pedali da 50 km/h si scende a 4 km/h in 4,9 s (freno motore forte, 2,4 m/s²). Buono per parcheggiare, ma la guida diventa "gas a scatti".
- Retromarcia: col freno tenuto da 36 km/h si va indietro dopo 0,85 s; **massima 32 km/h** (troppo svelta per parcheggiare col volante touch; un'auto vera in retro sta sotto 20).
- Manovre lente: un colpetto di gas di 0,2 s fa 1,2 m; gas al 35% per 1 s porta a 13,6 km/h. Controllabile.

**Raggio di sterzata a sterzo pieno** (FATTO VERIFICATO, metri)

| Mezzo (larghezza) | 3 m/s | 5 | 8 | 12 | 16 | 22 m/s |
|---|---|---|---|---|---|---|
| Panda (1,66) | 2,4 | 2,7 | 4,7 | 9,6 | 16,4 | 30,7 |
| Sedan (1,84) | 2,5 | 2,8 | 4,7 | 9,1 | 15,5 | 28,8 |
| SUV (1,98) | 2,7 | 3,0 | 5,0 | 9,4 | 16,0 | 29,5 |
| Furgone (2,0) | 2,9 | 3,3 | 5,4 | 10,4 | 17,7 | 32,8 |
| Bus (2,5) | 3,9 | 4,2 | 6,5 | 11,9 | 20,2 | 36,4 |
| Motorino / Scooter | 1,9 | 2,1-2,2 | 3,7-3,8 | 7,4 | 12,8 | 24 |

- Da fermo l'auto gira in 2,5 m (una vera ne vuole 5-5,5): **molto agile**, scelta voluta da G2. In curva veloce l'accelerazione laterale è circa 1,6-1,7 g (v²/R): presa da gioco arcade, nessun testacoda involontario (prova G2).
- Sterzo pronto: a 14 m/s arriva al 90% della rotazione in 0,23 s.

**Larghezza delle strade dal grafo** (FATTO VERIFICATO; `edgeW` è la carreggiata intera: `roadHit` usa `edgeW/2` come metà)

- 1790 archi principali, 147 km. Pesato sulla lunghezza: 10° percentile 13,5 m, **mediana 15 m**, 90° percentile 21 m, minimo 8, massimo 27.
- Classi: sotto 9 m (vicoli nel grafo principale) 1 arco; 9-13,5 m 9,6%; 13,5-21 m 76,8%; da 21 m (due corsie per senso) 13,5%.
- 853 incroci con 3+ strade: 2600 coppie di strade a circa 90°, 277 ad angolo acuto (sotto 70°).

**Svolta stretta in strada urbana**: con incrocio "a spigolo vivo" una svolta da corsia a corsia chiede un raggio di **w/4 a destra** e **3w/4 a sinistra** (w = larghezza della strada). Velocità massima a sterzo pieno per restare in corsia (sedan):

| Strada | Destra: raggio / vel. max | Sinistra: raggio / vel. max | Inversione a U in un colpo (sedan / bus) |
|---|---|---|---|
| 7,5 m (vicolo) | 1,9 m / nessuna | 5,6 m / 8 m/s | sì / no (serve 10,3 m) |
| 12 m | 3,0 m / 5 m/s | 9,0 m / 8 m/s | sì / sì |
| 15 m (mediana) | 3,8 m / 5 m/s | 11,3 m / 12 m/s | sì / sì |
| 24 m | 6,0 m / 8 m/s | 18 m / 16 m/s | sì / sì |

- **Problema 2 (dipende dalla geometria):** a destra si resta in corsia solo sotto 18 km/h: la gente taglia la curva o va larga nell'altra corsia. Con un raccordo vero del marciapiede (raggio 5-8 m all'angolo) la svolta a destra a 30 km/h diventa possibile **senza toccare la fisica**. IPOTESI: oggi gli angoli dei marciapiedi sono vivi o quasi (da verificare con Salvatore nel suo audit). **RACCOMANDAZIONE:** non aumentare lo sterzo per compensare: si chiede a Salvatore il raggio di raccordo agli incroci nella Fase B.
- L'inversione a U è sempre possibile in auto (raggio piccolo): niente da fare.

**Curva media e alta** (FATTO VERIFICATO, prova G2): curva a 90° a 14 m/s in 1,45 s senza perdere velocità; da 22 m/s frenando esce a 28 m/s, in derapata a 34 m/s; gas e sterzo pieni 4 s (asciutto e bagnato) senza testacoda. Nessun problema nuovo.

**Salita, discesa e giunzioni** (FATTO VERIFICATO)
- Pendenza massima su strada 11,5% (Via Salvator Rosa, vicino a −260,−681); 21 archi non piani in tutta la mappa (il resto è piatto).
- **Problema 3 (geometria): 98 gradini sopra 12 cm lungo le strade, 4 sopra 50 cm**: (−49,−592) 1,17 m e (−320,−687) 1,06 m su Via Salvator Rosa, (−881,−476) 0,52 m sul Corso Vittorio Emanuele. Sono gli attacchi della rampa: a valle a 0 m e in cima al Vomero (34 m) l'altezza salta di oltre un metro. In auto si vede un "salto" di 1 m in 0,2 s. **Da passare a Salvatore** (raccordo della rampa con piano e Vomero): non va nascosto con la fisica.
- Assetto: in rampa l'auto resta orizzontale; col 11,5% il muso di una berlina entra nell'asfalto di circa 0,26 m, e l'altezza è in ritardo di 0,13 m a 72 km/h e 0,19 m a 108 km/h. **RACCOMANDAZIONE (mia zona, `vstep`):** beccheggio dalla pendenza del terreno (due `groundY` davanti e dietro, solo per i mezzi vicini) e inseguimento dell'altezza più rapido in salita.
- La pendenza non rallenta né accelera il mezzo. IPOTESI: per un gioco arcade va bene; un 5-10% di effetto renderebbe le rampe più vive (da provare in Fase C).

**Urto leggero contro cordolo e ostacolo** (FATTO VERIFICATO)
- Il marciapiede è rialzato nel terreno: 281 punti su 400 presi 1,5 m fuori dal bordo sono più alti, fino a 0,15 m. **Ma il cordolo non ha nessun effetto fisico**: si sale sul marciapiede senza scossone, rumore o perdita di velocità. **Problema 4:** salire sul marciapiede non si "sente" e non si capisce dove finisce la strada. **RACCOMANDAZIONE:** piccolo urto verticale (scossa 0,1, suono sordo, −5% di velocità, vibrazione 6 ms) quando l'altezza sale di più di 8 cm in un passo; nessun muro invisibile.
- Lampione di fronte: a 4 m/s è un muro (si ferma, rimbalza a −0,3 m/s, danno 2,4); a 8 m/s lo abbatte e passa. Soglia netta a 6 m/s: va bene, è leggibile.
- Muro radente 15° a 18 m/s: scivola via a 16,4 m/s (G2). Muro di fronte: si ferma.

**Frenata d'emergenza nel traffico** (FATTO VERIFICATO): auto ferma messa davanti a un'auto del traffico a 10 e 18 m (da 8 a 16 m/s): **0 tamponamenti su 6**, si fermano tra 3,4 e 7,3 m. Poche prove (6: le auto del traffico veloci vicino a Toledo erano poche). DA MISURARE: il traffico che arriva **dietro** al giocatore che inchioda (non coperto).

**Pioggia e notte**: pioggia = frenata +20% di spazio, presa −13%, nessun testacoda (FATTO VERIFICATO). La notte non cambia la fisica; quanto si vede la strada coi fari e coi lampioni è **DA MISURARE** sull'iPhone (è grafica, Totonno).

**Telecamera** (FATTO VERIFICATO)
- Centro dello schermo a terra: **11,7 m davanti da fermo, 11,9 m a 50 km/h, 12,1 m a 100 km/h**: lo sguardo non si allunga con la velocità; a 100 km/h il centro dello schermo è 0,4 s avanti. Distanza 8 → 8,9 m, FOV 62 → 72°.
- Curva a 90° a 14 m/s: la telecamera resta indietro al massimo di 15°. Nessun salto (prova G2: scatto 0,004 m).
- **Problema 5:** in velocità si legge poco la strada davanti. **RACCOMANDAZIONE:** punto guardato a `4 + 0,35·v` m (max 14) e telecamera 0,3 m più bassa sopra 20 m/s; da provare sull'iPhone.

**Riepilogo problemi (priorità per la Fase C)**
1. Frenata uguale per tutti e troppo forte (2,6 g). Alta.
2. Svolte a destra possibili solo sotto 18 km/h: dipende dagli incroci (Salvatore). Alta, ma non in fisica.
3. Gradini di 1 m sulle rampe di Salvator Rosa e Corso Vittorio Emanuele: geometria (Salvatore). Alta.
4. Cordolo senza effetto fisico. Media.
5. Telecamera che non guarda più avanti in velocità. Media.
6. Retromarcia a 32 km/h. Media.
7. Auto piatta sulle rampe (muso dentro l'asfalto). Bassa.

**Attenzione (decisione del capo):** se la frenata diventa realistica, il controllo "freno forte: da 20 m/s si ferma in meno di 10 m" di `tests/ciro-guida.cjs` fallisce. Le soglie non si abbassano di nascosto: serve il via libera del capo a cambiare quel controllo (domanda 1).

### a3. Proposta: tre preset di guida

Un solo valore nelle impostazioni (`SET.gd`: `facile` di base, `normale`, `manuale`; nella memoria `nd_set`, non nel salvataggio della partita). Il preset **moltiplica** i dati di ogni veicolo (`VT`), non li sostituisce: la Panda resta più lenta della Giulia, il bus resta largo e pesante.

| Voce | Facile (base) | Normale (= G2 di oggi) | Manuale |
|---|---|---|---|
| Giro del volante | 180° | 270° | 360° |
| Sterzo (`STEER.k`) | 0,95, più calmo in velocità | 1,1 | 1,1, senza calma in velocità |
| Aiuto alla stabilità | forte (deriva corretta da 0,10 rad) | come oggi (da 0,15) | spento: si può fare testacoda |
| Derapata | solo col freno a mano | col freno a mano | anche col gas in curva (sovrasterzo di potenza) |
| Frenata (per mezzo) | `V.brk`, con anti-bloccaggio | `V.brk` | `V.brk`, ruote che si bloccano oltre il 90% |
| Retromarcia max | 18 km/h | 25 km/h | 32 km/h |
| Rilascio del gas | freno motore forte | medio | leggero (l'auto scorre) |
| Telecamera | più alta e più avanti | come oggi + sguardo in velocità | più bassa |
| Auto-raddrizza (volante lasciato) | sì, segue la strada se sotto 10° | no | no |

Frenata per mezzo (RACCOMANDAZIONE, `V.brk` in m/s²): supercar 12, berline/SUV 10,5, Panda/500 9,5, furgone/ambulanza 8,5, bus 7, moto 9, bici 5. Restano più forti del vero di poco, ma con differenze che si sentono. Per la polizia (G3) usa lo stesso valore.

### a4. Cosa dipende dalla geometria delle strade (da NON compensare con fisica innaturale)
- Svolte a destra strette: raccordo dei marciapiedi agli incroci (Salvatore).
- Gradini di 0,5-1,2 m su rampe e Vomero: raccordi di `RAMPS` e `VOM` (Salvatore).
- Strade larghe ma con corsie solo a `w/4`: in una strada da 15 m l'auto ha 3,75 m tra centro corsia e cordolo: c'è spazio; restringere o allargare cambia il traffico (`laneOff`), non la fisica.
- Cerchio di collisione: un'auto lunga 4,6 m è un cerchio di 1,8 m. Il muso entra nei muri di lato e la coda "sparisce" negli spigoli. Nelle strade più larghe si vede meno; una collisione a due cerchi (davanti e dietro) è una RACCOMANDAZIONE per dopo la Fase B, solo se le prove mostrano ancora compenetrazioni.

---

## Parte (b) — Ciruzz

### b1. Stato reale dei sistemi che servono (FATTO VERIFICATO)

| Sistema | Dove | Stato |
|---|---|---|
| Zaino (merce addosso) | `G.inv`; `invN`, `invAdd` riga 4443, `invTot` 4446 | Oggetto `{prodotto: pezzi}`. **Nessun limite di capienza.** L'unico limite è al ritiro: sopra 300 pezzi serve un'auto vicina (`pickUpdate` 4480). All'arresto (`busted` 3460) si perde tutto lo zaino. |
| Ripostiglio (deposito) | `G.dep`; `depN`, `depAdd` 4445, `depOpen` 4484 | **Una sola scorta** per tutto il gioco, aperta da due posti: la cantina di casa (`POI.home`, `ctxUpdate` 4054) e il Capannone al Porto se affittato (`G.depOwn`, €4.000). Nell'arresto il deposito è salvo. Spostamenti a mano: lascia 10/tutto, prendi 10/100/tutto. |
| Merce e prodotti | `PRD` 4440, `SUP` 4426, `SMOKABLE` | Ordini (`newOrder` 4510) chiedono 1-60 pezzi; premium da 20 a 3000 pezzi. |
| Carburante | zona CARBURANTE, `FUEL` 3151, `fuelInit/Thr/Use` 3155-3167, distributori `STAZ` 3181, pompa `pumpCan/pumpStart` 3266-3269 | Litri per veicolo (`v.fu`, `v.fc`), riserva 15%, critico 5%, a secco niente gas. Prezzo 1,89 €/L. **Nessuna tanica** né oggetto benzina. Salvato solo il serbatoio del mezzo in uso (`vfu`). |
| Salvataggio | `serialize` 4102, `save` (ogni 10 s e `save(1)` sugli eventi), `startGame` 4215, `resetRun` 4201 | Una fotografia JSON di `G` scritta in un colpo, con copia di riserva (`SKB`). Ogni stato salvato è "prima" o "dopo" una funzione sincrona, mai a metà: è la base per la transazione atomica. |
| Alleati esistenti | `HIT` 5877 / `hitUpdate` 5879 / `hitRespawn` 5894; `MIC` 3470; `CI` 6069 (Inturchiato) | **Hitman** è lo schema giusto: arriva in scooter con `astar` sulle strade, rallenta in curva, se resta incastrato ricompare vicino **fuori vista** (max 4 volte). L'Inturchiato prenota un personaggio (`c.role='ci'`, `c.res=1`) e guida con `ciGo/ciDrive` verso una meta. |
| Navigazione veicoli | `astar` 1271, `nearNode` 1268, `ciGo/ciRoute/ciDrive` 6118-6125 | A* sul grafo (≈1050 nodi, 0,02 ms a chiamata, misura G3). Attenzione: `ciDrive` se resta fermo 12 s **salta 2 nodi avanti senza controllare se è in vista**: per Ciruzz non va bene così. |
| Navigazione pedoni | `pedAI` 2774 | Solo giri sui marciapiedi (`LOOPS`) e attraversamenti; **nessun percorso a piedi da A a B**. A piedi Ciruzz può fare solo gli ultimi metri in linea retta (con `solidAt`). |
| Personaggi | `CH` (156, `NCH` 2505), `freeCiv` 3298, `dress` 2617 | Pool fisso; i personaggi speciali usano posti riservati (`CH[21]`, `CH[22]`) o `res=1`. `dress` ha: pelle, maglia, pantaloni, capelli, barba, cappello, occhiali, catena, orologio, **borsa** (`bag`), giacca, scala (`hs`, `ws`). |
| Missioni | `G.mis`/`misUpdate` 4461, `G.ord`/`missionUpdate` 4520, `G.prem`/`premDeliverCheck` 4529, `CI.cur` | Consegne a cliente, premium, carichi, carichinturchiati. Ognuna ha il suo stato; non c'è un "bloccante" unico. |
| Telefono | TELEFONO 5552; Telegram = `G.msgs` + `msg()` 4455 (fornitori, clienti); WhatsApp = `WAC` 5986, `waSend` 6017, `waActs` 6031 (amici, con **pulsanti di risposta rapida**) | WhatsApp ha già i pulsanti d'azione dentro la chat: il posto naturale per dare ordini a Ciruzz. |
| Pulsante contestuale | `CTX`, `ctxUpdate` 4054 | Un pulsante che cambia scritta vicino alle cose: serve per "Piglia ’a roba" quando Ciruzz è accanto. |

### b2. Architettura minima

**Dati salvati: `G.ciz`** (un oggetto, normalizzato da `cizNorm` in `startGame`, come `waNorm`/`ciNorm`)
`{v:1, on:0|1 (sbloccato), st, k (prodotto), q (richiesti), held (pezzi che ha in mano), rip ('casa'|'porto'), eta (secondi di gioco rimasti), px, pz (punto concordato), why (motivo dell'errore), n (viaggi fatti), cd (riposo), job ('scorte'|'tanica'), L (litri)}`
Valori di base per i salvataggi vecchi: `on:0, st:'libero', held:0`. **Dati solo in memoria** (`CIZ`): personaggio, scooter, percorso, timer; si azzerano in `resetRun`.

**Stati e passaggi**

```
libero (disponibile) --richiesta valida--> incaricato --percorso trovato--> viaggio_rip (fuori campo, ETA)
viaggio_rip --arrivo--> [PRELIEVO atomico] --> viaggio_te (fuori campo, ETA)
viaggio_te --a 250 m dal giocatore--> arrivo (scooter vero, fuori vista, poi strada vera)
arrivo --vicino e giocatore fermo--> consegna --[CONSEGNA atomica]--> fatto --8 s--> libero
qualsiasi stato in viaggio --stelle, missione, scena, giocatore lontano--> in_attesa --via libera--> torna dove era
qualsiasi stato --errore--> impossibilitato --[RESO atomico se held>0]--> libero
```

Gli stati visibili nel telefono: **disponibile, incaricato, in viaggio, in attesa, consegna fatta, impossibilitato** (i sei del mandato).

**Flusso richiesta → prelievo → consegna**
1. Richiesta: dal telefono (WhatsApp, contatto Ciruzz) o dalla proposta automatica. Controlli subito, senza viaggio e senza spesa: Ciruzz libero, prodotto presente nel deposito, quantità `q = min(richiesta, depN(k), 300)`. Se `depN(k)=0` risponde "’O ripostiglio è vacante" e resta libero.
2. Viaggio al ripostiglio: il più vicino tra cantina e capannone (se affittato). Tempo = lunghezza vera del percorso (`astar` + `ciPathLen`) / 11 m/s + 15 s di carico.
3. **Prelievo (atomico, una funzione sincrona `cizTake`)**: `n = min(q, depN(k))`; `depAdd(k,-n)`; `held = n`; `st = 'viaggio_te'`; `save(1)`. Se `n=0`: impossibilitato, nessun costo.
4. Viaggio verso il giocatore: fuori campo con ETA; a 250 m diventa fisico (vedi distanza).
5. **Consegna (atomica, `cizGive`)**: solo se `st==='consegna'` e `held>0`: `invAdd(k,held)`; `held=0`; paga il servizio; `st='fatto'`; `save(1)`. Una seconda chiamata trova `held=0` e non fa niente.
6. **Reso (atomico, `cizReturn`)**: `depAdd(k,held)`; `held=0`; `save(1)`.

**Regola di conservazione**: per ogni prodotto, `inv + dep + held` cambia solo con acquisti, vendite, sequestri e consumo. Ogni passaggio di merce sta dentro **una** funzione sincrona che cambia anche lo stato: il salvataggio (una fotografia sincrona di `G`) vede sempre o il prima o il dopo. Caricando, `held>0` vuol dire "la merce è in mano a Ciruzz": riparte il viaggio verso il giocatore, mai un secondo prelievo.

**Caricamento e interruzioni**: `viaggio_rip`/`viaggio_te`/`arrivo`/`consegna` caricati → tornano "fuori campo" con l'ETA ricalcolata dalla posizione del giocatore (lo scooter non si salva). `incaricato` → di nuovo `viaggio_rip`. Gioco chiuso a metà consegna → la merce resta `held`, nessuna perdita. Arresto o morte del giocatore → Ciruzz riporta la merce al deposito (`cizReturn`). Ciruzz colpito o investito → scappa, reso al deposito, non disponibile per 10 minuti di gioco.

**Distanza e niente teletrasporto davanti al giocatore**
- Oltre 250 m Ciruzz non è simulato: è un conto alla rovescia esplicito ("Ciruzz · in viaggio · 2 min"), con avvisi brevi a partenza, a metà, all'arrivo.
- Sotto 250 m nasce **fuori vista** su un nodo del suo percorso vero (stesso controllo di `ciSpawn`: `!onScreen`, percorso con `astar` lungo al massimo 1,6 volte la distanza). Se tutti i punti sono in vista, aspetta un secondo e riprova: l'ETA non scende sotto 0.
- Poi guida davvero (logica di `hitUpdate`: `astar` ogni 2,5 s, rallenta in curva, `vstep` del traffico). Se resta incastrato: torna fuori campo e rinasce più avanti **fuori vista** (al massimo 4 volte), mai il salto di `ciDrive`.
- Ultimi metri a piedi in linea retta (scende dallo scooter a 8 m, controllo `solidAt`), si ferma a 1,5 m, non ostruisce: se il giocatore riparte con l'auto, si sposta.
- Se il giocatore si allontana di più di 1,2 km dal punto della richiesta o guida veloce per più di 60 s mentre Ciruzz arriva: **in attesa** al punto concordato (segnato sul radar e sulla mappa) con il messaggio "Staje sempe a correre: t’aspetto a [luogo]".

**Errori**
| Caso | Cosa fa Ciruzz | Merce |
|---|---|---|
| Deposito vuoto alla richiesta | Risponde subito, resta libero | — |
| Deposito con meno merce all'arrivo | Prende quello che c'è e lo dice | prelievo di `n` |
| Stelle della polizia | In attesa fuori campo finché 0 stelle da 10 s; dopo 5 minuti rinuncia | resta `held`, poi reso |
| Scena, dialogo, missione in corso (`G.cut`, `DLG.on`, `G.mis` in `talk`/`fight`, `CI.cur` da passeggero) | In attesa | `held` |
| Percorso impossibile (`astar` vuoto) | Impossibilitato: "Nun ce sta strada pe’ venì" | reso |
| Arresto / morte del giocatore | Torna indietro | reso |
| Ciruzz colpito | Scappa, 10 min fermo | reso |
| Congedato dal giocatore | Torna a casa | reso; servizio non pagato |

**Economia (niente soldi né merce dal nulla)**: servizio a pagamento, pagato **alla consegna** dentro `cizGive`: €15 in città, €30 se il viaggio supera 3 km (Aversa, Frignano). Massimo 300 pezzi a viaggio (come il ritiro dei carichi senza auto). Riposo di 60 s tra due viaggi. Il deposito resta l'unica fonte. Ciruzz serve a non portare tutto addosso (l'arresto sequestra lo zaino): è un motivo per spendere e per usare il deposito.

**Interfaccia** (da fare con Carmela)
- **Telefono, WhatsApp**: nuovo contatto "Ciruzz" (`WAC`) con pulsanti (`waActs`): "Portame [prodotto dell'ordine]" con la quantità che manca, "Portame 50 / 100", "Portame ’a tanica" (secondo compito), "Lassa sta’, torna a casa". Sottotitolo del contatto = stato e minuti.
- **Proposta automatica** (soglia): quando arriva un ordine e nello zaino mancano pezzi che sono nel deposito, Ciruzz scrive una volta "Te mancano 30 Amnesia, ’e vaco a piglià?". Soglia impostabile nella chat: "avvisami sotto 10 / 20 / mai". Serve a Carmela un **avviso con un pulsante "Sì"** che non mette in pausa (oggi `notify` non ha pulsanti): così non si apre nessun menu guidando.
- **Nel mondo**: vicino a Ciruzz il pulsante contestuale dice "Piglia ’a roba da Ciruzz" (o "Fai benzina con Ciruzz"); da 2,4 m/s in giù.
- Radar e mappa: un puntino per Ciruzz quando è fisico o in attesa (Carmela).

**Dialoghi** (brevi, napoletano vero, senza macchiette; non si ripetono di fila: stesso sistema di `waPick`)
- Incarico: "Aggio capito. Vaco ’o ripostiglio e torno." · "Mo’ vaco. Tu nun te movere troppo." · "Dammi nu quarto d’ora… no, facimmo dieci minuti."
- Prelievo: "Pigliato. Ce stevano [n] pezzi." · "Ce n’erano meno ’e chille ca dicive: t’aggio pigliato tutto chello ca ce steva."
- In viaggio: "Sto ’ncoppa ’a tangenziale, arrivo." · "Traffico a Via Toledo, comm’ a sempe."
- Attesa: "Ce stanno ’e guardie, me fermo ’nu poco cchiù llà." · "Quanno te calme, te raggiungo."
- Consegna: "Tiè. Contale, ca je nun so’ bravo cu ’e nummere." · "Tutto a posto. Statte accorto."
- Impossibilitato: "’O ripostiglio è vacante, fratè." · "Nun ce sta strada pe’ venì addò staje tu." · "M’hanno fermato, aggio turnato ’a robba a posto."
- Tanica: "Staje in riserva? Te porto ’na tanica." · "Ecco ccà: diece litre. ’A prossima vota guarda ’a lancetta."

**Secondo compito: assistenza al rifornimento** (dopo che il primo ciclo è stabile)
- Quando il mezzo in uso entra in riserva (`fuelWarn` livello 1) e il distributore più vicino (`stazNear`) è a più di 600 m, Ciruzz propone la tanica una volta ogni 10 minuti.
- Porta 10 L (auto) o 4 L (moto e scooter). Costo pagato alla consegna: litri × `FUEL.prezzoLitro` × 1,3 + €10. Il giocatore deve essere fermo; 5 s di travaso (posa semplice), poi `fuelSet` e pagamento **nella stessa funzione**. Senza soldi: niente benzina e niente costo.
- Stessa macchina a stati (`job:'tanica'`), stesso viaggio, nessuna merce coinvolta.

**Costo per il telefono** (IPOTESI da confermare con Pasquale; DA MISURARE sull'iPhone)
- CPU: fuori campo un conto alla rovescia (niente fisica); fisico = 1 personaggio + 1 scooter come Hitman, `astar` ogni 2,5 s (0,02 ms). Stima: meno di 0,05 ms per fotogramma.
- Memoria e disegno: nessuna mesh nuova (personaggio e scooter sono istanze già esistenti), nessuna texture. Salvataggio: circa 150 byte in più.
- Navigazione: nessun nuovo grafo; nessun percorso a piedi lungo.
- Pool: Ciruzz prende **un** posto riservato in `CH` (un passante in meno) e uno scooter del pool `VR`.

### b3. Proposta visiva (compatibile con `dress` e `charRender`)
Ragazzo sui 22 anni, magro (`ws .95`, `hs 1.0`), pelle olivastra, capelli corti scuri con sfumatura (`hairSt` corto), barbetta corta (`beard`, `beardSt` corto), **felpa azzurro Napoli** (riconoscibile da lontano, colore pieno), pantaloni della tuta scuri, scarpe bianche, **marsupio/borsa a tracolla** (`bag`) dove sta la merce, cappellino a rovescio solo in moto (`hat`). Scooter 300 nero opaco sempre uguale (`scoot`, colore fisso). Nessuna catena d'oro né occhiali da sole: deve sembrare un ragazzo del quartiere affidabile, non un boss. Movimento: camminata "relax" (`gait`), saluto con la mano all'arrivo (posa esistente se c'è, altrimenti da chiedere a Nunzia). Livello fotorealistico: colori di stoffa veri (non saturi), stessa resa degli altri personaggi; dettagli del volto e stoffa sono lavoro di Nunzia.

---

## Rischi
1. **Frenata realistica e prova G2**: cambiarla fa fallire un controllo esistente (decisione del capo).
2. **Preset Facile di base**: chi è già abituato a G2 sente la guida diversa; per questo il Normale resta identico a G2.
3. **Duplicazione o perdita di merce**: rischio principale di Ciruzz. Riduzione: tre funzioni sincrone, stato cambiato insieme alla merce, prova automatica di conservazione con salvataggio e caricamento a ogni stato.
4. **Teletrasporto visibile**: Ciruzz nasce solo fuori vista; `ciDrive` non va riusato così com'è (salta in vista).
5. **Troppi avvisi**: un avviso di Ciruzz al massimo ogni 60 s, mai durante scene o dialoghi.
6. **Pool dei personaggi**: un posto riservato in più su 156 (impatto sulla folla trascurabile; da verificare con `ciro-popolazione`).
7. **Geometria che cambia (Fase B)**: le misure di svolta e gradini vanno rifatte sul tratto nuovo con la stessa prova.
8. **Cerchio di collisione**: strade più larghe nascondono il problema, non lo risolvono.

## Piano di prova sull'iPhone (DA MISURARE)
1. Volante 180/270/360 in tutti e tre i preset: 5 minuti in città, contare le volte che l'auto finisce sul marciapiede senza volerlo.
2. Svolta a destra e a sinistra in tre incroci della zona della Fase B a 20, 30 e 40 km/h; inversione a U in una strada da 12 m; parcheggio in retromarcia tra due auto.
3. Frenata d'emergenza da 50 e 100 km/h, asciutto e pioggia, per Panda, Giulia, bus e scooter (con i nuovi `V.brk`).
4. Rampa di Salvator Rosa su e giù a 60 e 100 km/h (gradini, muso, telecamera).
5. Cordolo: salire e scendere dal marciapiede a 10 e 30 km/h (si sente? è fastidioso?).
6. Notte e pioggia in Via Toledo e in campagna: quanta strada si legge.
7. Telecamera: lettura della strada a 100 km/h col nuovo sguardo avanti.
8. Inseguimento di 5 minuti a 3 stelle: fps, temperatura del telefono, cali (misura con `ND.ft`).
9. Ciruzz: tre viaggi (casa, capannone, Aversa), chiudere Safari a metà viaggio e riaprire: zaino + deposito + in mano devono tornare uguali.

## Sequenza di commit (uno per lavoro, ognuno con la sua prova)
**Fase C (guida)**, sul tratto della Fase B:
- C1 Ciro: `tests/ciro-guida-misure.cjs` (questa misura; già pronta).
- C2 Ciro: frenata per mezzo (`V.brk`) e retromarcia per preset; aggiornamento del controllo freno in `ciro-guida.cjs` solo con il sì del capo.
- C3 Ciro: preset di guida (`SET.gd`) in `playerDrive`/`vstep`/`camUpdate`; Carmela: scelta nelle Impostazioni (commit suo).
- C4 Ciro: cordolo che si sente e beccheggio dalla pendenza (`vstep`).
- C5 Ciro: sguardo della telecamera in velocità (`camUpdate`, con Carmela che ha la zona TELECAMERA).
- (Salvatore, non mio: raccordi degli incroci e dei gradini delle rampe.)

**Fase D (Ciruzz)**:
- D1 Ciro: dati e stati (`G.ciz`, `cizNorm`, `serialize`/`startGame`/`resetRun`), funzioni atomiche `cizTake`/`cizGive`/`cizReturn`, prova `tests/ciro-ciruzz.cjs` di conservazione (salva e carica a ogni stato). Nessun personaggio ancora.
- D2 Ciro: viaggio fuori campo (ETA, avvisi), contatto WhatsApp con pulsanti, errori.
- D3 Ciro + Nunzia: Ciruzz fisico (scooter, nascita fuori vista, ultimi metri a piedi, pulsante contestuale), aspetto.
- D4 Carmela: avviso con pulsante "Sì" senza pausa, stato nel telefono, puntino sul radar.
- D5 Ciro: secondo compito, la tanica.

## Domande per il capo
1. **Frenata**: (a) realistica per mezzo (Giulia 10,5 m/s²: da 50 km/h ~9 m) e cambio del controllo della prova G2; (b) via di mezzo (circa 16 m/s², differenze tra mezzi, il controllo attuale resta verde); (c) lasciare com'è.
2. **Preset di base**: (a) Facile (consigliato per chi gioca pochi minuti); (b) Normale = G2 di oggi.
3. **Come si sblocca Ciruzz**: (a) dopo 2 consegne con qualcosa nel deposito, presentato dal Fornitore del Quartiere (consigliato); (b) subito dall'inizio; (c) con una missione apposta.
4. **Quanto costa Ciruzz**: (a) €15 a viaggio in città, €30 fuori (consigliato); (b) gratis ma più lento; (c) stipendio fisso giornaliero.
5. **Dove gli si danno gli ordini**: (a) WhatsApp (amici, con pulsanti già pronti; consigliato); (b) Telegram (lavoro, coi fornitori); (c) un'app nuova "Ciruzz".
6. **Se il giocatore è lontano**: (a) servizio fuori campo con conto alla rovescia e arrivo vero solo negli ultimi 250 m (consigliato); (b) Ciruzz sempre simulato per tutta la strada (più vero, più CPU, più rischi).
7. **Quantità massima a viaggio**: (a) 300 pezzi come i carichi senza auto (consigliato); (b) di più con un'auto di Ciruzz (dopo).

## Decisioni del capo (17/12/2026)
- Frenata: via di mezzo (circa 16 m/s², diversa per mezzo); la prova `ciro-guida` resta valida.
- Preset di guida di partenza: **Facile** (Normale = G2 e Manuale restano scegliibili nelle Impostazioni).
- Ciruzz: si sblocca dopo 2 consegne; costa €15 a viaggio in città e €30 fuori.
- Ordini a Ciruzz: da **Telegram** (come i fornitori), con avviso rapido "Sì" che non mette in pausa mentre si guida.
- Giocatore lontano: **servizio fuori campo** oltre 250 m, arrivo vero di Ciruzz negli ultimi 250 m.
- Quantità per viaggio: **massimo 350 pezzi**.

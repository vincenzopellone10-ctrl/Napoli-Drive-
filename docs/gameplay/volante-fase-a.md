# Volante touch (solo sterzo) - Fase A: audit e progetto

Autrice: Carmela. Data: 2026-12-06. Nessun codice del gioco modificato.
Riferimenti di riga: `src/napoli-drive.html` allo stato attuale (Ciro lavora sul carburante: le righe possono slittare, cerca per nome di funzione).
Etichette: FATTO VERIFICATO (letto nel codice), IPOTESI, RACCOMANDAZIONE, DA MISURARE.

Riuso: `grep -ril volante` non trova alcuna analisi di un volante di guida (le occorrenze sono "Volante Polizia" e il disegno del clacson). Registro lavori riga 401: Ciro ha gia' alzato lo sterzo del 10% (`STEER.k`). Test esistenti da riusare: `tests/carmela-comandi.cjs` (layout dei pulsanti in 390x844, 844x390, 932x430) e `tests/carmela-controller.cjs`.

## 0. Tre notizie importanti (leggere prima)

1. **FATTO VERIFICATO - Il tasto acceleratore esiste davvero, ma solo nelle auto a 4 ruote.** `#bGas` (HTML riga 420, CSS 381-384, logica `wireInput` riga 3626): tocco = gas pieno, scorrendo verso il basso scende fino a .35. Compare solo se `P.veh && !P.veh.V.two` (`hudAux`, riga 3401, classe `c4`). **Su moto, motorino, scooter, bici, monopattino non c'e' pedale: si accelera col joystick** (asse verticale `IN.jy`).
2. **FATTO VERIFICATO - Il pedale non e' l'unico modo di accelerare in auto.** In `playerDrive` (riga 2776) il gas e' `max(joystick avanti, pedale)`. Il joystick, tirato indietro, frena e fa retromarcia e **vince sul pedale** (riga 2777: `IN.jy>=-.1`). Oggi **non esiste un pedale del freno ne' della retromarcia**: l'unico altro freno e' "Freno a mano" (`#bAux`).
   Conseguenza: se il volante sostituisce il joystick in auto, si perdono freno e retromarcia. Va deciso (sezione 3.7).
3. **FATTO VERIFICATO - Sul DualSense R2 NON accelera: spara.** In `gpTick` (riga 3749) `B(7)` (R2) e `B(2)` (quadrato) mettono `IN.fire` (sparare, anche dall'auto). L2 (`B(6)`) = freno a mano in auto, mira a piedi. **L'accelerazione col controller si fa con lo stick sinistro in avanti** (`IN.jy=-ly`, riga 3747). L'etichetta "R2" sul pedale a schermo (CSS 384, `body.gp #bGas::after`) e' solo un'indicazione grafica. Il mandato dice "R2 accelera": non e' vero oggi. Serve una decisione del capo (vedi sezione 6).
4. **FATTO VERIFICATO - Le frecce (indicatori) non esistono.** `grep` di freccia/indicatore/lampeggiante/hazard non trova nessun indicatore di direzione. Gli analogici fanno: sinistro = muove/sterza e (con L1 premuto) seleziona l'arma nella ruota (`gpL1`, riga 2977); destro = telecamera (riga 3748). **Non c'e' nessuna mappatura "analogici = frecce" da preservare.** Probabile equivoco: "frecce" = frecce direzionali della tastiera (WASD/ArrowKeys) o croce D-pad. D-pad: su/giu' cambiano/aprono (12 = telefono, 13 = mappa), destra/sinistra (14/15) cambiano radio in auto. Se il capo vuole davvero gli indicatori e' una funzione nuova (Ciro/gameplay), non da toccare qui.

## 1. Mappatura attuale

### 1.1 Touch (`wireInput`, righe 3618-3650)
| Comando | Dove | Comportamento |
|---|---|---|
| Joystick | `#joyZone` (HTML 419, CSS 59), `pointerdown/move/up` righe 3621-3623, `joyReset` 3618 | Zona 46% larghezza x 58% altezza in basso a sinistra, joystick flottante: la base appare dove tocchi; raggio 52 px; `IN.jx=dx/52`, `IN.jy=-dy/52`. Rilascio/`pointercancel`: `IN.jx=IN.jy=0`. Un solo dito (`JOY.id`). |
| Acceleratore | `#bGas` riga 3626 | `IN.thr` 0..1, solo auto a 4 ruote. Pointer capture, 1 dito (`id`). |
| Freno | non esiste | Solo joystick indietro. |
| Freno a mano | `#bAux` (`hold`, riga ~3625) | `IN.aux=1` finche' premuto, passato a `vstep(...,hb)`. A piedi: "Corri". |
| Clacson | `#bHorn` riga 3636 | `hornStart/hornStop`. |
| Spara | `#bFire` | `IN.fire`. |
| Camera | canvas `#c`, righe 3640-3642 | Trascinamento = `CAM.yaw/pitch`; un solo dito (`drag`). Il canvas sta sotto `#ctl`, quindi i tocchi su joystick e pulsanti non lo toccano. |
| Multitouch | Pointer Events, un `pointerId` per controllo | Funziona gia': joystick + pedale + camera insieme. `touchmove` con 2+ dita e' bloccato tranne su `#joyZone,#c,#bmC,.gvBox` (riga 499): **un nuovo controllo (volante) va aggiunto a quel selettore**, altrimenti iOS puo' zoomare/scorrere con due dita. |
| Tastiera | `keysToInput` riga 3645 | WASD/frecce -> `IN.jx/jy` (-1/0/1), solo se `JOY.id===null`. |

### 1.2 Controller (`gpTick`, righe 3732-3755)
- Stick sinistro (assi 0/1, zona morta .16 con `ax`): `IN.jx=lx`, `IN.jy=-ly` solo se `JOY.id===null` (il touch ha la precedenza). Flag `GP.mv`; quando lo stick torna al centro azzera. Quindi stick = sterzo + gas/freno insieme.
- Stick destro: telecamera. L1 tenuto >400 ms: ruota armi. R2 (7) e quadrato (2): `IN.fire`. L2 (6): freno a mano (auto) / mira (a piedi). Croce (0): azione. Triangolo (3): sali/scendi. Cerchio (1): clacson in auto. R1 (5) e D-pad dx/sx: radio. Create: mappa. Touchpad: telefono. Options: pausa.
- Cambio touch/controller: `body.gp` si accende al primo `gpTick`; `gamepaddisconnected` azzera `IN.jx/jy` solo se `GP.mv`. Menu/pausa azzerano gli input del controller.

### 1.3 Flusso fino allo sterzo
1. `IN.jx` (da joystick, tastiera, stick) -> `playerDrive` riga 2776: `st=IN.jx`.
2. Zona morta e curva (riga 2779): `|st|<.06 -> 0`, altrimenti `sign*((|st|-.06)/.82)^1.3` (zona morta 6%, saturazione a 88%, esponente 1.3).
3. `IN.mgrab` (Michele che afferra il volante, riga 2780) si somma a `st`. Ubriachezza (`G.drunk`, riga 2783) e sonno (`G.sleep`) modificano o azzerano `st`. **Qualunque nuovo ingresso deve passare da `st` prima di questi due blocchi**, cosi' ubriachezza e Michele continuano a funzionare.
4. `vstep(v,dt,thr,st,hb)` riga 2314:
   - riga 2327: `tw=-st*V.steer*STEER.k*sf*clamp(sp/6,0,1)*sign(vf)*(hb?1.35:1)`; `sf=1-.25*clamp((sp-14)/max(8,V.max*.6),0,1)` = ammorbidimento in velocita' (fino a -25%), solo veicolo del giocatore; `STEER.k=1.1`; `V.steer` per tipo (riga 2002-2017: Panda 2.3, 500 2.45, Giulia 2.15, Furgone 1.85, SUV 2.0, Supercar 2.4, Autobus 1.4, Ape 2.3, Scooter 300 2.8, Motorino 2.9, Moto sportiva 2.7, Bici 2.6, Monopattino 3).
   - riga 2328: limite di sbandata `ymax = grip*(1-.13*bagnato)*(due ruote?1.95:1.8)*sk/max(sp,3.5)*(hb?1.7:1)`: a velocita' alta limita la rotazione (fisica laterale gia' presente).
   - riga 2329: `v.w` (velocita' di rotazione) segue `tw` con filtro `1-exp(-(st?8.5:12)*dt)`: ritorno al centro un po' piu' rapido (12) quando `st=0`.
   - riga 2338: `v.st` (angolo ruote visibile) `+= (st*.55-v.st)*min(1,dt*10)`.
   - rollio (riga 2340): due ruote `lean` da `-v.w*vf*.05` (max .6 rad, filtro dt*8); quattro ruote molla smorzata, rollio max 4 gradi, scalato `wf`: bus .45, furgone/ambulanza .65, SUV/Ape .8, altri 1.
5. **FATTO VERIFICATO:** esiste gia' tutto il necessario (zona morta, curva, riduzione in velocita', rollio, differenze tra mezzi). Il volante deve solo produrre un valore `st` in [-1,1]. Non serve una seconda fisica.

### 1.4 Conflitti individuati
- C1 Accelerazione sul joystick: due ruote dipendono solo dal joystick per gas e freno -> il volante in moto/motorino non puo' sostituirlo.
- C2 Freno/retromarcia solo da joystick (sopra).
- C3 R2 = fuoco, non gas (sopra); L2 = freno a mano.
- C4 Precedenza joystick/stick: `GP.mv` vs `JOY.id`. Il volante dovra' avere una sua guardia (`WHL.id`) con la stessa logica.
- C5 Posizione: `#joyZone` copre 46% x 58% in basso a sinistra; `joyReset` si sposta a destra del radar (`radarBox`). In orizzontale il contachilometri sta a `left: sl+188px` (CSS 357): il volante non puo' superare circa 170 px di larghezza li'.
- C6 `#btns` (206x206 a destra) gia' affollato in auto: gas, fuoco, scendi, clacson, freno a mano, NOS.
- C7 Nome: `WHL` e' gia' la ruota delle armi (riga 2977). Il volante deve usare un altro nome (`SW`/`WHEEL`) per non collidere.

## 2. Confronto delle tre modalita'

| Criterio | 1. Rotazione diretta (volante disegnato, si ruota con il dito) | 2. Controllo relativo (stile joystick: sposto il dito, l'angolo e' relativo al punto di partenza) | 3. Area laterale (striscia sul bordo: sposta il dito a sinistra/destra) |
|---|---|---|---|
| Precisione | Alta: la corrispondenza dito-angolo e' 1:1 e vedo il valore; si ottiene un angolo fino a +-120 gradi con movimenti piccoli | Media: nessun riferimento visivo, la deriva del punto di partenza si accumula | Media-bassa: lo spostamento orizzontale e' corto (pochi cm), poco fine al centro |
| Ergonomia iPhone verticale | Buona col pollice sinistro se il disco e' 150 px, in basso a sinistra | Ottima (nessun bersaglio) | Ottima |
| Ergonomia orizzontale (844x390, safe area) | Buona: 150 px lasciano spazio a radar e contachilometri se ridotto a 124 px | Ottima | Buona |
| Prevedibilita' e ritorno al centro | Alta: l'immagine mostra l'angolo; ritorno a molla visibile | Media: il centro e' dove ho iniziato, poco chiaro | Media |
| Multitouch con acceleratore | Si': un dito sul volante e uno sul pedale (pointer id separati) | Si' | Si' |
| Perdita e ripresa del contatto | Chiara: il dito puo' uscire dal disco (pointer capture), l'angolo si calcola dal centro del disco; se si perde il contatto torna al centro con una molla; si puo' riprendere toccando il disco | Ambigua: ogni nuovo tocco ridefinisce il centro | Ambigua |
| Riconoscibile/afferrabile | Si' (scopo del capo) | No | Poco |

**RACCOMANDAZIONE: modalita' 1, rotazione diretta con presa relativa.** Motivi: e' l'unica con riferimento visivo (precisione e prevedibilita'), il capo la descrive come "riconoscibile e afferrabile", e la perdita del contatto e' ben definita. Dettagli: il punto in cui il dito tocca il disco definisce l'angolo di partenza (niente scatto alla presa, "presa relativa"); l'angolo di rotazione accumulato dal dito viene sommato con la gestione del salto +-180 (unwrap); dentro un raggio morto di 18 px dal centro l'angolo non si aggiorna (evita il tremolio quando il dito passa vicino al centro).
Con un solo prototipo si evita di costruirne tre. IPOTESI: se in prova il disco risulta troppo piccolo sull'iPhone piccolo, si puo' ingrandire senza cambiare modalita'.

## 3. Progetto di integrazione

### 3.1 Dove entra l'input
- Nuova variabile `IN.sw` (sterzo del volante, -1..1) e flag `SW.on` (volante attivo e in uso).
- In `playerDrive` riga 2776: `st = SW.on ? IN.sw : IN.jx`. Una sola riga; poi proseguono zona morta/curva/mgrab/ubriachezza/vstep invariati. Nessuna nuova fisica.
- **Il valore del volante e' gia' "mappato"** in angolo da -1 a 1, quindi la curva `^1.3` e la zona morta .06 di `playerDrive` si applicano comunque; **RACCOMANDAZIONE:** dare al volante una curva sua molto leggera (`IN.sw` = angolo/120 gradi, curva ^1.15) oppure saltare quella di `playerDrive` quando `SW.on`, per evitare una doppia non-linearita'. Da decidere con una prova; DA MISURARE.
- Il gas resta: pedale (`IN.thr`) + joystick avanti se il volante e' spento. Se il volante e' acceso e il joystick non e' attivo, `IN.jy=0`: l'auto accelera solo col pedale. In `playerDrive` riga 2777 la condizione `IN.jy>=-.1` resta valida.

### 3.2 Curva di risposta e riduzione in velocita'
- RACCOMANDAZIONE: riusare `STEER.k`, `sf` (-25% dopo 14 m/s) e `ymax` di `vstep`: nessuna nuova riduzione per la velocita', gia' coperta e coerente per tutti i mezzi (V.steer, rollio, `wf`).
- Aggiungere solo (nel volante, non in `vstep`) un limite di velocita' angolare del volante (circa 540 gradi/s) e filtro lieve (1 - exp(-25 dt)) per eliminare scatti del dito; ritorno al centro a molla (circa 0.18 s) quando il dito si solleva. `vstep` poi filtra a sua volta (8.5/12).
- Rotazione massima volante: +-120 gradi = sterzo pieno (+-1). DA MISURARE: 100-140 gradi in prova sull'iPhone.
- Calibrazione per mezzo: nessuna. L'adattamento e' gia' in `V.steer`. Autobus (1.4) e furgone (1.85) hanno meno rotazione a pari volante, come gia' oggi col joystick: coerente. IPOTESI: i mezzi a due ruote restano col joystick (sezione 3.7).

### 3.3 Posizione e dimensioni HUD
- Disco di 150 px (verticale) / 124 px (orizzontale e `max-height:430px`), minimo 44 px di area sensibile = molto piu' (vedi sotto).
- Posizione: ancorato in basso a sinistra, `left: calc(var(--sl) + 14px)`, `bottom: calc(var(--sb) + 16px)` (stesse zone sicure di `#btns`, che usa `--sr`/`--sb`); in verticale si alza di circa 8 px per non finire sulla barra home di iOS. Area di tocco = 190 px (disco + 20 px di margine) per essere sicura anche con il pollice che sbaglia. Sostituisce visivamente `#joyZone` solo quando il volante e' attivo e si guida un'auto a 4 ruote.
- Non copre: radar (alto a sinistra), contachilometri (verticale: a destra con `right:`; orizzontale: `left:sl+188px`, quindi il disco deve stare sotto i 175 px di larghezza), pulsanti a destra. Da controllare: in 390x844 il radar e' nella colonna a sinistra in alto, nessuna sovrapposizione prevedibile.
- Disegno: anello e razze in CSS/SVG semplice (nessuna nuova texture), tacca rossa in alto che mostra il centro, rotazione con `transform: rotate()` aggiornata nel `requestAnimationFrame` solo se il valore cambia.
- Aggiungere `#steerWheel` al selettore di `touchmove` (riga 499) per evitare lo zoom a due dita.

### 3.4 Attivazione da Impostazioni
- Nuova riga in `#settings` accanto a "Vibrazione del controller" (HTML riga 445): etichetta "Comandi di guida" con due pulsanti `data-sw="0"` "Joystick" e `data-sw="1"` "Volante". Dentro `SET` (riga 692): `s.sw = s.sw===1?1:0` (default 0 finche' non validato, come richiede il mandato: "vecchi controlli disponibili"). Salvataggio con lo stesso `store.set('nd_set',SET)` e `selQ` (righe 3765/3786).
- Il volante compare solo se `SET.sw===1 && P.veh && !P.veh.V.two && !body.gp` (nessun controller attivo). In tutti gli altri casi resta `#joyZone` e `IN.jx`. Nessun dato di gioco o di salvataggio cambia: solo una preferenza.

### 3.5 Passaggio touch/controller e interruzioni
- Se il controller si connette mentre il volante e' premuto: `SW` fa rilascio (`IN.sw=0`, `SW.id=null`) e `gpTick` assume `IN.jx` come oggi. `gpTick` leggera' `JOY.id===null`: aggiungere `&&SW.id===null`.
- Eventi da gestire: `pointercancel`, `lostpointercapture`, `visibilitychange`/`pagehide` (azzerano), `oriResize` (riposiziona il disco, azzera presa se in corso), entrata in menu/pausa/telefono (`G.paused`, `G.cut`), scendere dall'auto (`hudAux` nasconde il disco e azzera `IN.sw`), `resetRun` (riga 3789: aggiungere `IN.sw=0`). Rispecchia quanto gia' fatto per `IN.thr`.
- Mai input "bloccati": ogni percorso di uscita deve riportare `IN.sw=0` e `SW.id=null`.

### 3.6 Vibrazione
- FATTO VERIFICATO: nel codice la vibrazione touch usa `navigator.vibrate` dietro `SET.vib!==0` (righe 2774, 2854, 3626, 5888). **`navigator.vibrate` non esiste su Safari iOS (nemmeno su iPhone recenti)**: sull'iPhone non c'e' nessun feedback aptico dal web. Non promettere nulla al capo su questo.
- RACCOMANDAZIONE: nessuna vibrazione obbligatoria nel volante; feedback solo visivo (tacca che si illumina al centro, anello che cambia colore a fine corsa). Con controller resta `gpRumble`. Possibile aptica solo nell'app nativa (Capacitor Haptics, tema di Assuntina), da verificare dopo.

### 3.7 Freno e retromarcia con il volante attivo (DA DECIDERE)
Poiche' il volante non deve frenare ne' accelerare, e il joystick sparisce, mancano freno e retromarcia in auto. Opzioni:
- (a) RACCOMANDAZIONE: **un secondo pedale "Freno/Retro" a sinistra del gas** (stessa forma del pedale gas, 64x96 px), nuova leva a pressione che imposta un valore `IN.brk` e in `playerDrive` equivale a `thr=-x`. Il volante resta solo sterzo; il pedale e' un comando separato, quindi "il volante non frena" resta vero. Serve l'ok del capo perche' aggiunge un tasto.
- (b) Tenere visibile il joystick come comando solo verticale in un angolo: piu' confusione.
- (c) Solo freno a mano: manca la retromarcia, non accettabile per vicoli stretti di Napoli.
- Moto/scooter/bici: restano col joystick (non c'e' un pedale gas); l'aggiunta di un pedale gas anche li' puo' essere una fase successiva (decisione del capo).

## 4. Criteri di accettazione e piano di prova

### 4.1 Criteri (dal mandato, sezione 7, con le correzioni emerse)
1. Il volante controlla solo la direzione: con volante attivo `IN.jy` e `IN.thr` non cambiano ruotando; `thr` resta quello del pedale.
2. Non accelera e non frena (verifica numerica: velocita' invariata a gas 0 mentre si ruota).
3. R2: il comportamento vero oggi e' "fuoco" -> invariato (o cambiato solo su decisione del capo).
4. Analogici: invariati (nessun indicatore esiste oggi).
5. Rotazione continua e senza scatti: massimo salto di `IN.sw` per frame sotto 0.12 a 60 fps con un gesto simulato regolare.
6. Ritorno al centro: `|IN.sw|<.02` entro 0.4 s dal rilascio.
7. Multitouch: volante + pedale gas con due pointer; la camera continua a funzionare.
8. Perdita del contatto: `pointercancel` e uscita dallo schermo -> `IN.sw=0`; ripresa riprendendo il disco senza scatti (angolo di partenza = quello nuovo).
9. Cambi: rotazione verticale/orizzontale, scendere dall'auto, pausa, entrata di un controller non lasciano input bloccati.
10. Nessun errore in `#errT`/`#mErr`; `npm run check -- --veloce` verde; layout senza sovrapposizioni (estendere `tests/carmela-comandi.cjs`).
11. Prova su iPhone dal capo.

### 4.2 Prove automatiche (Playwright, `tests/carmela-volante.cjs`, nuovo)
- Contesto con `hasTouch:true` e `isMobile:true`; gesti con `page.touchscreen` per un dito, e per due dita eventi `PointerEvent` con `pointerId` diversi (`dispatchEvent` nel `page.evaluate`), perche' `touchscreen.tap` non fa gesti multipli.
- Casi: (1) volante spento di default: `#joyZone` come prima; (2) acceso da Impostazioni: `SET.sw=1` salvato; (3) in Panda: ruota +60 gradi, 0, -60, rilascio: `IN.sw` coerente, `ND.sim(1/60)` per 120 passi, `v.h` cambia verso giusto, velocita' invariata; (4) a 5, 15, 30 m/s: raggio di curva a sterzo pieno non peggiora rispetto a oggi (confronto col joystick pieno, tolleranza 2%); (5) autobus, furgone, Giulia, scooter (moto: volante assente e joystick presente); (6) pedale + volante contemporanei; (7) `pointercancel` a meta' gesto; (8) viewport 390x844, 844x390, 932x430 con `env()` emulato (padding e `--sl/--sb` impostati via `style`): nessuna sovrapposizione con `bGas`, `bCar`, `bAux`, `speedo`, `radarBox`, `bPause`; (9) connessione controller simulata con `window.dispatchEvent(new Event('gamepadconnected'))` e un `navigator.getGamepads` sostituito: nessun input bloccato; (10) 3 minuti di guida simulata con `ND.sim`, nessuna NaN su `v.h`, `v.w`, `v.st`, `v.lean`.
- Limite: Chromium headless non e' un iPhone: la sensazione al pollice, la latenza e la sovrapposizione col notch si provano solo sul telefono.

### 4.3 Ricetta per la prova del capo su iPhone
1. Apri il link di prova, vai in Impostazioni, scegli "Comandi di guida: Volante".
2. In verticale: sali in una Panda, tieni il gas col pedale a destra e gira il volante a sinistra con il pollice sinistro. Controlla: il volante e' facile da prendere? Lo sterzo e' dolce?
3. Prova a 3 velocita' (piano, medio, forte), curve strette (vicoli) e larghe (Mergellina).
4. Stacca il pollice: l'auto deve tornare dritta senza strattoni. Poi riappoggialo: nessun salto.
5. Gira lo schermo in orizzontale: il volante non deve coprire radar, contachilometri e tasti.
6. Prova autobus e furgone; sali su un motorino (deve tornare il joystick).
7. Collega un DualSense: il volante sparisce e lo stick funziona come prima; scollegalo e il volante torna.
8. Dimmi: troppo sensibile / troppo lento / troppo piccolo / troppo vicino al bordo? Quante volte hai sbagliato presa? DA MISURARE: gradi massimi preferiti e dimensione del disco.

## 5. Stima della fase B

Zone toccate in `src/napoli-drive.html` (tutte mie, tranne una riga in zona Ciro):
- HTML/CSS: `#steerWheel` (nuovo, vicino a `#joyZone`, riga ~419), regole nel CSS vicino a `#joyZone` (riga 59) e a `#bGas` (381), media query verticale/orizzontale (155, 156, 355, 357), eventuale pedale freno (3.7a).
- JS COMANDI: `wireInput` (nuovo blocco presa/rotazione/rilascio), `joyReset`/`oriResize` (riposizionamento), selettore `touchmove` riga 499, `hudAux` riga 3401 (mostra/nasconde), `resetRun` riga 3789, `selQ` e handler di Impostazioni righe 3765/3786, `SET` riga 692, riga di Impostazioni HTML 445.
- Zona Ciro (minima e da segnalare): `playerDrive` riga 2776-2780: la riga `st=SW.on?IN.sw:IN.jx` (e il pedale freno se approvato). Da coordinare con Ciro dopo che ha lasciato il lucchetto.
- `gpTick` righe 3747: aggiungere `&&SW.id===null`.
- Tests: nuovo `tests/carmela-volante.cjs`, aggiornare `tests/carmela-comandi.cjs`; aggiungere a `tests/stabili.txt` solo dopo che e' stabile. Doc: `docs/interfaccia/volante.md`.
- Stima: HUD e input 1 sessione; prove e messa a punto 1 sessione; tempo tra una prova iPhone e l'altra secondo il capo.

Rischi:
- R1 Conflitti di lucchetto con Ciro (carburante) sulle stesse righe vicine (`playerDrive`, `hudAux`, HUD, SET): serve ordinare i lavori e ricontrollare le righe.
- R2 Doppia non-linearita' (curva di `playerDrive` + curva volante) fa sembrare lo sterzo "mollo" al centro. Mitigazione: una sola curva.
- R3 Zona sicura iOS: la barra home ruba tocchi in basso; il disco va sopra `--sb`.
- R4 Gesto di sistema di iOS (bordo sinistro = indietro in Safari): il disco deve distare almeno 20 px dal bordo sinistro in orizzontale.
- R5 Mancanza di freno/retromarcia (3.7): se non si decide, il volante peggiora la guida.
- R6 Ritorno al centro e scatti dovuti a `pointermove` raggruppati su iOS: usare `getCoalescedEvents` se disponibile e il limite di velocita' angolare.
- R7 Nomi in conflitto (`WHL`).

## 6. Decisioni richieste al capo
1. R2 oggi spara (auto compresa). Vuoi che in auto R2 diventi l'acceleratore (e il fuoco passi a quadrato)? Cambia le regole di `gpTick`: farebbe Ciro.
2. Gli indicatori di direzione non esistono: li vuoi come funzione nuova? Se si', su quale tasto (L3/R3 degli analogici)?
3. Freno e retromarcia con il volante attivo: pedale dedicato (RACCOMANDATO) o altro?
4. Moto e motorino: restano col joystick (RACCOMANDATO) o vuoi anche li' un pedale gas?

## Proposte
- Test del volante e del pedale nella stessa prova di layout (estendere `carmela-comandi.cjs`).
- Valutare un indicatore a schermo (piccola barra) del volante a controller non collegato su tablet: non serve ora.
- Mostrare "R2" su `#bGas` solo se R2 e' davvero il gas (oggi e' fuorviante).
- Sul sito: `navigator.vibrate` manca su iOS: se la vibrazione conta per la scheda dello store, pianificare Capacitor Haptics.

## Decisioni del capo (06/12/2026)
1. **R2 in auto:** R2 accelera su tutti i veicoli e L2 frena. Per sparare dal veicolo serve un altro tasto, per esempio R1. A piedi R2 continua a sparare.
2. **Frecce:** sì, come funzione nuova.
   - DualSense: croce direzionale sinistra e destra (con L1/R1 se serve), per non toccare sterzo e acceleratore.
   - Sull'auto: luci lampeggianti vere e suono tic-tac.
   - Touch: un piccolo tasto.
3. **Freno e retromarcia col volante:** nuovo pedale **Freno/Retro** accanto all'acceleratore. Tenuto premuto frena; da fermo fa la retromarcia.
4. **Moto, motorino, scooter e bici:** stesso schema di tutti i mezzi, cioè volante a sinistra, acceleratore e Freno/Retro a destra.

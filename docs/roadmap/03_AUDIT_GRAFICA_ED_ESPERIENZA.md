# 03 — Audit di grafica ed esperienza: Napoli Drive (HEAD `96a54d1`, 03/12/2026)

**In breve:** il gioco ha un'anima napoletana forte nei testi, nel dialetto e nei sistemi (telefono, radio, notifiche gol). L'immagine invece no: oggi sembra una città generica a griglia con insegne napoletane. I tre difetti più visibili sono l'inquadratura che mostra soprattutto il pavimento, le strade troppo larghe e la luce diversa tra i preset. Nessuno dei tre richiede asset nuovi. Questo documento propone voti, una direzione artistica, un sistema ibrido procedurale/GLTF, una libreria di facciate e una prima sessione di 5 minuti. **Non si implementa niente adesso.**

**Etichette usate:** FATTO VERIFICATO (letto nel codice o visto nelle foto), IPOTESI, RACCOMANDAZIONE, DA MISURARE.

**Fonti:** foto dell'Agente A (Fable) fatte con `tests/kit.cjs`, audit `render`, `mondo`, `ui`, la baseline delle prestazioni e la revisione dell'Agente B. Le righe citate sono di `src/napoli-drive.html` a `96a54d1`. I nomi delle foto sono relativi alla cartella `/tmp/claude-0/-home-user-Napoli-Drive-/942f74cc-604b-510e-8b77-60daf252b4be/scratchpad/audit/fable/`, che si può perdere: le foto da tenere vanno copiate in `rapporti/foto/` con un lavoro a parte.

**Limite delle foto (FATTO VERIFICATO):** Chromium headless con SwiftShader, quindi senza scheda grafica vera, a 932x430 con seme 12345. Forme, colori, composizione e interfaccia sono affidabili. Fps, nitidezza e resa dell'MSAA sull'iPhone sono DA MISURARE. Con `file://` le foto webp di `assets/textures` non si caricano (`txLoad` restituisce null, riga 962): le foto di Media e Alta sono **senza** le mappe col/nrm/rgh e senza `cielo.jpg`, e potrebbero sembrare peggiori che sul telefono (DA MISURARE).

---

## 1. Voti sulla grafica (punto di vista del giocatore)

Scala da 1 a 10. Salvo indicazione diversa le osservazioni sono FATTO VERIFICATO sulle foto citate.

| Voce | Voto | Motivazione ed esempio |
|---|---|---|
| Geometria e varietà degli edifici | 4 | Scatole con una texture di facciata ripetuta: cambiano colore e altezza, non la forma. Il piano terra è sempre lo stesso modulo (saracinesca con lo stesso graffito rosso, MACELLERIA, FRIGGITORIA, BAR CAFFÈ, FERRAMENTA) a ogni isolato (`alta-b-spacca-16.png`, `media-b-galleria-0.png`). Festoni e balconi (r.1273), panni stesi (r.1347) ed edicole votive (r.1349) ci sono, ma dalla telecamera di gioco quasi non si vedono. |
| Riconoscibilità di Napoli | 4 | Si riconoscono il colonnato e le cupole del Plebiscito, il golfo con le isole, le palme e la ringhiera del lungomare (`alta-b-pleb-31.png`, `mos4.jpg`). Non si riconoscono Castel dell'Ovo (blocchi gialli, `media-b-ovo-39.png`), Maschio Angioino (sagoma nera in controluce, `media-b-maschio-16.png`), Galleria Umberto (`media-b-galleria-0.png`), Capodimonte (un prato, `mos2.jpg`). Palazzo Reale rosso saturo. Il Vomero è piatto come Toledo. |
| Materiali | 5 | Il selciato è il materiale migliore. L'asfalto con toppe e crepe è troppo "rumoroso" e riempie lo schermo (`media-b-pleb-0.png`). Facciate piatte, monumenti bianchi senza dettaglio. |
| Luce di giorno | 4 | Mezzogiorno su Media accettabile (`media-02-toledo-giorno-a.png`). Pomeriggio su Media marrone quasi nero (`media-b-quartieri-16.png`), Alta con ombre blu elettrico (`alta-b-spacca-16.png`, `alta-i-vicolo.png`). L'alba su Alta è l'immagine più bella del gioco (`alta-c-alba-pleb.png`). |
| Luce di notte | 6 | Coni dei lampioni (`buildCones`, 28 istanze), vetrine, stelle, finestre: l'atmosfera c'è (`alta-d-notte-quartieri.png`, `mos3.jpg`). Fuori dai coni il terreno è nero e il protagonista è una sagoma con bordo blu. Lampioni radi sul lungomare (`media-c-tramonto-mergellina.png`). |
| Ombre e riflessi | 5 | Ombre leggibili. Riflessi dei lampioni sul bagnato buoni (`roadSh`, r.1104-1114; `alta-e-pioggia-notte-toledo.png`). Di giorno la pioggia appiattisce tutto in grigio (`mos5.jpg`). |
| Veicoli | 6 | La parte più curata: sagome distinte (supercar, T-Max, Ape, bus ANM, bici), ruote dettagliate (`mos4.jpg`). La "Panda" sembra un piccolo fuoristrada (`media-h-guida-hud.png`), l'Ape un pick-up, vetri neri opachi (registro r.890: abitacolo e vetro trasparente ancora aperti). |
| Personaggi | 4 | Manichini di sfere e cilindri (`charGeo`, r.2438), facce illeggibili, protagonista anonimo. Buona la varietà di età e vestiti (`media-g-personaggio.png`; 8 toni di pelle, r.2407). |
| Vegetazione e arredo | 5 | Palme e scogli funzionano. Alberi a palloni, prato verde acceso uniforme (`mos2.jpg`). Mancano tavolini, bancarelle, motorini in fila, cassette, ombrelloni. |
| Atmosfera e post | 6 | Bloom, nebbia, alba e tramonto caldi buoni (`PP_COMP`, r.1021; nebbia r.1077-1083). Il menu non mostra la città: una pianura vuota al tramonto (`media-00-menu.png`). |
| Coerenza tra preset | 4 | Media e Alta sembrano due giochi diversi (vedi luce di giorno). Più due difetti di codice confermati dall'Agente B: i veicoli non cambiano materiale al cambio di qualità (`VMAT` creato solo a r.2261, `hqMorph` r.946 scorre solo `LAMS`), e in automatico Alta resta con materiali Lambert (`HQ` resta 0, r.3799). |

**Correzione dell'Agente B sul punto "Alta automatica":** l'audit render diceva che in automatico Alta usa subito PR 1.7 senza PBR. È **SMENTITO in parte**: r.3809 rimette il PR precedente, quindi Alta automatica parte con il PR di Media e lo alza piano solo sopra 57 fps (r.3810). Resta vero che `HQ` rimane 0.

## 2. Voti sull'esperienza

| Voce | Voto | Motivazione ed esempio |
|---|---|---|
| Immediatezza | 4 | Caricamento + intro di **circa 19 s** + menu prima di muoversi. (L'audit core diceva 15 s: **SMENTITO** dall'Agente B, il 15 è un commento a r.504, la dissolvenza finisce a `t>18.2…19`, r.626.) In gioco lo schermo si riempie subito: tre righe di obiettivo, un fumetto, "Nuovo ordine" sotto il pulsante giallo "Cantina di casa" (`media-01-primo-minuto.png`, `alta-06-notte-chiaia-a.png`). |
| Controlli | 7 | Joystick dinamico, pedale gas analogico, Mira a interruttore, controller completo (`wireInput` r.3597-3607, pad r.3698-3732). Pedale, Mira e NOS non vengono mai spiegati. Sensazione al tatto: DA MISURARE. |
| Mondo vivo | 6 | Folla e traffico presenti (`mos4.jpg`), densità per quartiere (`CROWD`, r.2647), battute (`LG`, r.2657), notifiche gol, radio. La città si sente più di quanto si vede. |
| Leggibilità | 5 | Radar, soldi e stelle chiari. Le righe "Missione" e "Voci" sono piccole e coprono la scena; il nome del veicolo compare enorme al centro (`media-h-guida-hud.png`); legenda della mappa in una riga fitta (`media-h-mappa.png`). |
| Guida | DA MISURARE | Dalle foto si vede solo la telecamera: in auto alta e lontana, a piedi rivolta in basso. |
| Attività | 7 | Consegne, sfide lampo (`CHD`, r.2959), casinò, scommesse, bar, barbiere, vestiti, Instagram, WhatsApp, missioni Carichinturchiati. |
| Libertà e progressione | 5 | Libertà alta. Il primo traguardo concreto non è evidente (IPOTESI: il giocatore nuovo non capisce cosa sblocca cosa). |
| Rispetto del tempo | 5 | Salvataggio e pausa ottimi (`visibilitychange` r.3690, copia A/B). Intro lunga; primo obiettivo a 200-800 m a piedi. |

**Primi 60 secondi oggi (FATTO VERIFICATO nel codice, tempi DA MISURARE):** splash con barra al 100% (`bootAsync`, r.5907) → "TOCCA PER INIZIARE" → intro di circa 19 s ("Salta" dopo 2 s, r.631) → menu → `startGame` (r.3778) con zaino `G.inv={Amnesia:8,Mousse:15}` (r.3782) → dopo 1,8 s il primo obiettivo è una consegna di merce (`newOrder`, r.4037) → consigli in fumetto a 2,6 / 10 / 17 / 24 s, ognuno visibile 3,8 s (r.3794).

## 3. Identità napoletana

**Voto: 7 per testi e suono, 4 per l'immagine.**

- **FATTO VERIFICATO, punti forti:** dialetto vero (`LG` r.2657, parcheggiatore abusivo r.3226, calzini di Maradona r.3230, lamenti alla fermata ANM r.4371); radio (r.4431); cavalli "Sfogliatella Express" (r.5284); edicole votive, panni stesi, festoni; varietà umana (r.2407).
- **FATTO VERIFICATO, punti deboli dell'immagine:** la strada più stretta del grafo è larga 9 m, e sono solo 22 nodi su 1.052; la maggior parte è 15-18 m (misura su `ND.NODES`; `RW=1.5`, "strade +50%", r.1299). Il "vicolo" dei Quartieri sembra un viale (`alta-i-vicolo.png`). La mappa è fatta di isolati rettangolari tutti uguali (`media-h-mappa.png`). Mancano bassi, tufo giallo, piperno grigio, portoni, scale e dislivelli.
- **FATTO VERIFICATO, punto debole del contenuto:** il primo contatto con Napoli è lo spaccio (r.3782, r.4037), poi azzardo con marchio reale (SISAL, r.480, r.4325, r.5300), risse e parcheggiatore. Come satira è vero, ma messo in fila senza contrappeso diventa lo stereotipo. Più grave: battute offensive su una persona reale (`NOMI.borrelli`, r.670; `BORR`, r.4215; 23 occorrenze), rischio legale già oggi sul link pubblico (audit ui C1).
- **RACCOMANDAZIONE:** tenere l'umorismo e spostare il peso. Nei primi minuti devono arrivare caffè, pizza, mare, tifo, gentilezza chiassosa e mestieri (pescatore, pizzaiolo, tassista, nonna al balcone). Non tutti i personaggi devono essere furbi o criminali. Le battute sulla persona reale vanno tolte subito, senza aspettare la versione per gli store (decisione del capo sul tono).

## 4. Direzione artistica unitaria (RACCOMANDAZIONE)

**Idea guida: "Napoli a mezzogiorno d'estate, vista da un motorino".** Stilizzata e solare, non fotorealistica: con forme semplici vince chi ha la luce e i colori giusti.

- **Muri:** giallo tufo, ocra, rosa antico, rosso pompeiano spento, bianco calce; grigio piperno per basamenti e cornici. Saturazione media: oggi rossi e arancioni sono troppo accesi (Palazzo Reale).
- **Accenti, pochi e ripetuti:** azzurro Napoli (festoni, sciarpe, murales), verde persiana, rosso delle insegne.
- **Terra:** basolato grigio lavico caldo, né marrone né blu. Asfalto più uniforme, con metà delle toppe.
- **Giorno:** sole caldo e alto, ombre nette ma mai nere, riempite da un cielo azzurro tenue e dal rimbalzo caldo dei muri. Foschia chiara verso il mare.
- **Notte:** lampioni al sodio arancioni più fitti, vetrine e bassi come fonti di luce, cielo blu profondo, terreno sempre leggibile.
- **Regola dei preset:** stessa palette e stessa esposizione su Bassa, Media e Alta; cambia solo il dettaglio (ombre, riflessi, risoluzione). Punti di codice da tarare: `applyLight` (r.903-927, `HemisphereLight` + `sun`), LUT (`lutInit`/`lutMix`, r.1026-1030), esposizione 1.12 (r.698-706). Controllo: la stessa foto nei tre preset confrontata con `tests/colori-riferimento.json`, che esiste già.
- **Telecamera:** orizzonte a circa metà schermo a piedi, telecamera un po' più bassa e vicina in auto, così si vedono palazzi, panni e cielo. Oggi `CAM.pitch` vale .18 (r.3305). Oggi a piedi il 55-65% dello schermo è selciato o asfalto (`media-02-toledo-giorno-a.png`, `alta-04-plebiscito-0.png`, stima a vista sulle foto).

## 5. Sistema ibrido procedurale / GLTF (RACCOMANDAZIONE)

**FATTO VERIFICATO, oggi tutto è procedurale:** città con quad `GB` in blocchi da 320 m (r.1235-1244) e `mergeStatic` (r.1385-1397); monumenti con `hero()` (r.935-937); veicoli con `vLoft`/`VSP`/`twoGeo` (r.2020-2145) e LOD `VNEAR` (r.2233); personaggi con `charGeo` in 34 InstancedMesh fisse (r.2493-2494); arredo con `inst()` (r.1855-1874).

**Resta procedurale:** rete stradale, isolati, terreno; palazzi comuni (con la libreria del §6); traffico e folla comuni; arredo ripetuto; meteo, cielo, mare.

**Asset artistici, dal rischio più basso al più alto:**
1. **Arredo napoletano in istanze** (tavolini, bancarelle, cassette, motorini in fila, edicola, ombrelloni, altarino di Maradona tramite `NOMI`). `inst(geo,...)` accetta qualsiasi geometria (r.1871-1873): una primitiva per oggetto, nessuna chiamata in più. È il punto d'ingresso più sicuro.
2. **Monumenti da cartolina:** Castel dell'Ovo, Maschio Angioino con l'arco bianco, San Francesco di Paola, Palazzo Reale, Galleria Umberto, Castel Sant'Elmo, stadio; per Aversa l'Arco dell'Annunziata e il Maj Nott. Statici e unici, `farReg` (r.3828) li gestisce già. Rischio: triangoli e peso.
3. **Veicoli principali** (Panda vera, Ape, T-Max, SH, carabinieri): una primitiva per tipo, colori nei vertici e gli attributi che `vehShader` si aspetta (`iRM`, `vm`, colore; r.2245, r.2263), più il ricalcolo di `lodS` e delle sagome LOD (r.2267). Rischio medio-alto: shader e prove `totonno-veicoli-*`.
4. **Protagonista e 4-5 personaggi di storia** (Michele, Antonio Green, Datony): solo pezzi statici (teste, capelli, accessori) dentro le stesse InstancedMesh. **NON** GLTF con scheletro per la folla: in r128 lo scheletro non si combina con le istanze, si passerebbe da 34 chiamate fisse a una o più per persona. Per il solo protagonista (e al massimo 4-5 personaggi di storia vicini) una `SkinnedMesh` separata resta possibile come passo successivo, come chiede il mandato (§7): poche chiamate in più, costo DA MISURARE (05, P3-9).

**Vincoli tecnici (FATTO VERIFICATO, con le correzioni dell'Agente B):**
- Chiamate di disegno oggi (baseline + Agente B): Media circa 246-248, Alta 245-253 nei fotogrammi normali e **336-344 un fotogramma su tre** per l'ombra lontana (`sunUpdate`, r.3341). Triangoli fino a 0,94 M su Media e 1,42-1,43 M su Alta. (L'Agente A citava "232 su Media e 258 su Alta": valori misurati in un punto solo, qui si usano quelli più completi.)
- **Correzione dell'Agente B:** il "limite di 250 chiamate" non è una soglia automatica. `tests/prestazioni.cjs:13` usa 400 chiamate e 1 M di triangoli, ma **non è in `tests/stabili.txt`**: oggi nessuna soglia ferma le regressioni, e Alta supera già 1 M di triangoli.
- Ogni asset: una primitiva, un materiale, texture in atlante.
- Serve `GLTFLoader` r128 dentro il file, oppure la geometria convertita nel build. Niente rete: si lega al punto 1 delle migliorie (Three e font dentro il gioco, `three.min.js` r128 = 603.445 B, 148.737 B con gzip, misura dell'Agente B).
- RACCOMANDAZIONE: prima di aggiungere asset, mettere `prestazioni.cjs` in `stabili.txt` con soglie per qualità (budget proposti dall'Agente B: chiamate ≤260 Media, ≤300 Alta; triangoli ≤1,0 M Media, ≤1,2 M Alta, da validare sul telefono).

## 6. Libreria modulare di facciate (RACCOMANDAZIONE)

**FATTO VERIFICATO:** oggi c'è una texture di facciata unica con varianti di colore (`makeFacade`, r.735; `facVar`, r.940; `pbrMaps`, r.731). `buildTextures` (r.840) genera 38 canvas.

**Proposta:** un atlante di moduli disegnati nella texture, non in geometria (miglioria 3 di CLAUDE.md), composti piano per piano con `rng2` (r.805). Il numero di chiamate a `srnd` (r.659) non cambia.

- **Piano terra (12-16 moduli):** basso con porta a vetri, portone ad arco in piperno, pizzeria, bar, tabacchi, salumeria, pescheria, frutta, barbiere, officina, saracinesca pulita, saracinesca con graffiti (4 graffiti diversi), garage, androne buio.
- **Piani alti (8-10):** balcone con ringhiera, balcone con panni, persiana chiusa/aperta, finestra con tenda, finestra murata, condizionatore, parabola, vaso di gerani.
- **Coronamento (4):** cornicione, terrazzo con antenne, abusivo in lamiera, tetto con cisterna.
- **Stili per quartiere (6):** Quartieri e Sanità (stretto, alto, intonaco scrostato); Toledo e Chiaia (ottocentesco); Vomero (liberty e anni '60); centro storico (tufo e piperno); periferie e Aversa (palazzine anni '70); Centro Direzionale (vetro).
- **Strati sopra:** macchie, intonaco caduto con tufo a vista, pochi murales grandi, insegne da una tabella di nomi inventati (o da `NOMI`).

**Vincoli:**
- Memoria delle texture: oggi stima `texMB` 44,5 MB su Media e 49,2 MB su Alta (`ndStats`, r.3814), con tolleranza sotto 55 MB. Un atlante nuovo deve stare dentro questo margine o sostituire canvas esistenti: DA MISURARE.
- Il margine vero è più stretto: secondo l'Agente B i bersagli di disegno su Alta valgono circa 155-165 MB in più delle texture (IPOTESI, calcolo), quindi la memoria è il rischio principale sull'iPhone.
- Costo stimato (IPOTESI): 3-4 sessioni per atlante e composizione, più 1 per la taratura. Nessuna chiamata in più.

## 7. Le 10 migliorie visive a più alto rapporto qualità/costo

Costi in sessioni di un agente (IPOTESI). Effetto sugli fps sempre DA MISURARE.

| # | Miglioria | Dove nel codice | Costo |
|---|---|---|---|
| 1 | Telecamera: orizzonte a metà schermo a piedi, più bassa in auto | `CAM.pitch` r.3305 | 0,5 |
| 2 | Luce unica per tutti i preset (ombre meno blu su Alta, meno scure su Media) | `applyLight` r.903-927, LUT r.1026-1030 | 1 |
| 3 | Palette dei muri ritarata, Palazzo Reale meno rosso | colori di `STY` r.1247, `facVar` r.940 | 0,5 |
| 4 | Asfalto più calmo: metà toppe, meno contrasto | texture asfalto in `buildTextures` r.840 | 0,5 |
| 5 | HUD del primo minuto: un messaggio alla volta, obiettivo su una riga, nome del veicolo più piccolo; menu che inquadra golfo o Plebiscito all'alba | `hudObj` r.3378, `notify`/`bubble` r.3342-3465 | 1 |
| 6 | Notte leggibile: più lampioni, luce ambiente minima più alta, bordo blu del protagonista più tenue | `rimSh` r.897, `buildCones` r.1126-1160 | 1 |
| 7 | Monumenti: prima Castel dell'Ovo e Maschio, poi basilica e Galleria | `hero()` r.935-937 | 1 ciascuno |
| 8 | Arredo napoletano in istanze | `inst()` r.1855-1874 | 1-2 |
| 9 | Libreria di facciate (§6), partendo dal piano terra | `makeFacade` r.735 | 3-4 |
| 10 | Veri vicoli (3-5 m) a Quartieri, Sanità e centro storico | generazione della mappa (`RW` r.1299, `lots` r.1278) | 2-3, rischio alto: tocca `srnd` e la città intera |

**Ordine consigliato:** 1, 2, 3, 4, 5 (solo taratura, una settimana circa), poi 6, 7, 8, poi 9, infine 10.

**Prerequisiti tecnici dall'Agente B da fare prima o insieme (RACCOMANDAZIONE):** correggere `VMAT` con `hqSwap` (coerenza tra preset); `updateRange` sulle istanze (circa 950 KB caricati sulla GPU a ogni fotogramma, N1); niente disegno 3D in pausa e col telefono aperto (N3). Liberano margine per i nuovi asset.

## 8. Proposta di prima sessione: i primi 5 minuti (RACCOMANDAZIONE, da NON implementare ancora)

Usa solo sistemi che esistono già: `cutStart`, `bubble`, `later` (r.3871), `newOrder` (r.4037), `setWpt` e GPS, `chalStart` (r.2957-2977), `RADIO`, notifiche gol, `reward`, telefono, `ZSPEC`. Il tono della prima consegna lo decide il capo.

- **0:00-0:20.** Niente intro lunga: dalla seconda partita si salta da sola (flag in `nd_set`). Alba sul lungomare (`alta-c-alba-pleb.png`), scena breve con `cutStart`: il protagonista accanto al motorino, Castel dell'Ovo dietro. Una battuta in dialetto, il titolo, si gioca.
- **0:20-1:00.** Un passo alla volta, che avanza solo con l'azione: "Muoviti", poi "Sali sul motorino", poi "Tieni premuto il gas" (etichetta sul pedale la prima volta). La radio parte da sola.
- **1:00-2:30.** Prima corsa "pulita" (pizze o un pacco per la nonna) lungo Via Partenope fino al Plebiscito, con la linea viola. Un passante saluta, il parcheggiatore abusivo chiede due euro: la prima risata.
- **2:30-3:30.** In piazza la telecamera si alza un secondo sul colonnato, compare il nome del luogo, primo incasso con `reward`. Notifica "Napoli 1-0", clacson e festoni.
- **3:30-4:30.** Prima sfida lampo esistente ("Fai 3 derapate in 30 s") su Toledo, poi un vicolo dei Quartieri per seminare una volante: una stella sola, facile.
- **4:30-5:00.** Squilla WhatsApp: la voce sull'uomo più a lota e il Maj Nott di Aversa. Obiettivo: "Guadagna 200 € per la benzina fino ad Aversa". Salvataggio, città libera.

In 5 minuti il giocatore ha visto mare, piazza e vicolo, ha guidato, ha riso, ha guadagnato e ha una meta. Spaccio, casinò e scommesse arrivano dopo, come scelta sua.

**Rischi (IPOTESI):** il percorso dipende dalla telecamera (§7 punto 1) e dalla notte leggibile se il giocatore entra di sera; le prove `ciro-*` sul primo minuto andranno aggiornate; lo zaino iniziale (r.3782) cambia.

## 9. Da misurare

- fps, frame peggiore e nitidezza sull'iPhone nei tre preset, con la procedura della baseline (9 scenari della matrice, 02 §2.1; qualità fissa, mai Auto). L'unica prova reale è vecchia: `rapporti/prova-telefono-capo-2026-11-30.md` (Alta 24 fps su un commit precedente).
- Se il blu su Alta e lo scuro su Media si vedono uguali sul telefono e con le foto webp caricate: una foto dello stesso punto alla stessa ora nei tre preset.
- Tempo reale dal tocco dell'icona al primo movimento.
- Chiamate, triangoli e memoria di ogni monumento o atlante nuovo, partendo dai valori del §5.
- Sensazione di guida e di comandi al tatto.

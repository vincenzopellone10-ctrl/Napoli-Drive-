# Piano di Peppe — 30/11/2026 (partito da 707bfbe)
Compito: prove stabili (seme nel kit, scommesse, ciro-scene, ciro-popolazione, bug-traffico-fermo, 5/5),
npm run check con Rafele, bug di Marettiell (salvataggio memoria piena, Michele in pausa, passanti Toledo/Quartieri, build byte).

## Passi (max 30 min ciascuno)
1. [x] Analisi: leggere le 4 prove e il codice coinvolto; lanciare ognuna 5 volte PRIMA (misura di partenza).
2. [~] Kit (pronto nella copia, da applicare; scritto in peppe/wt/tests/kit.cjs, seme provato: stessa impronta con lo stesso seme): opzione seed (Math.random a seme fisso, ND_SEED), shot in ND_SHOTS o cartella fissa non /tmp, info() = ND.stats().
3. [~] scommesse.cjs (pronto in wt/tests, provato 3/3 + 15 semi + caso 2 vincite: da applicare): difetto della prova (bollette identiche).
4. [ ] ciro-scene, ciro-popolazione, bug-traffico-fermo: seme + soglie motivate; misure su 10 semi (min/mediana).
5. [ ] npm run check (sintassi + build + fumo) con Rafele.
6. [ ] Bug Marettiell: prove che li fanno scattare; correzioni piccole (salvataggio avviso, Michele pausa, build byte); passanti -> Ciro.
7. [ ] Registro + rapporto.

## Stato
- 10:50 passo 1 fatto. Partenza 5 giri su src: scommesse 4/5 (Vincenti totale), popolazione 4/5 (Toledo 3<4), scene 5/5, traffico 5/5 (0-1 su ~170). Log in peppe/log/prima-*.
- 11:00 kit con seme scritto nella copia wt/ (non ancora nel progetto). Orologio fermo provato: senza seme 2,15 s di passi in piu' da soli.
- 11:20 popolazione 10 semi: Bassa Quartieri min 5 med 7 (obiettivo 8), Toledo min 4 med 6; Media Quartieri min 10 med 12, Toledo min 6 med 9,5. Nati in vista: 0 in 20 giri. log/pop-semi*.txt
- 11:25 indagine bus (wt/tests/peppe-bus2.cjs): fermata a 35 m sullo schermo, bus forzato: NESSUN rimpiazzo visto (ev vuoto). Da capire perche' (forse nd<120 ma la fermata e' gia' piena o c.busw cambiato).
- 15:51 RIPRESA dopo limite. Lucchetto libero. Rafele ha messo tests/rete-sicurezza.cjs, tests/stabili.txt, package.json: leggerli prima del passo 5.
PUNTO DI RIPRESA: finire indagine bus (max 10 min), poi applicare kit+scommesse (passo 2-3) con tools/lucchetto.sh.
- 16:00 bus chiuso: alla fermata di Toledo (83 m dal punto) il bus nasce a 140 m e resta bloccato a ~130 m per 110 s (semi 1 e 2), poi sparisce: non arriva mai. Rimpiazzo dei passeggeri (busUpdate riga 3017->3022, senza controllo schermo) quindi non provato in pratica. Passante nato in vista: NON riprodotto (0 in 20 giri + 2x130 s). Per Ciro: bus bloccato; rimpiazzo alla fermata senza onScreen (rischio).
## PASSO NUOVO PRIORITARIO (dal capo via coordinatore): zoom col doppio tap su iPhone
Z1 [ ] prova che lo riproduce (Chromium iPhone, meta senza user-scalable/maximum-scale = come Safari) -> wt/tests/bug-zoom.cjs
Z2 [ ] correzione in copia: CSS *{touch-action:pan-x pan-y} (contenitori che scorrono), meta maximum-scale=1, gesturestart/gesturechange, doppio touchend fuori dai campi di testo, ritorno a scala 1 (visualViewport)
Z3 [ ] 5/5 + fumo + giro; lucchetto con tools/lucchetto.sh; registro (avviso Carmela)
Poi si torna al passo 2-3 (kit + scommesse da applicare).
- 16:20 ZOOM: correzione pronta e provata su copia (wt2): bug-zoom 29/29 o+v; prima 10 falliti per orientamento. CSS = manipulation (Safari), JS = gesture*/dblclick/2o touchend/touchmove 2 dita, fit() allarga e rimette maximum-scale. Patch sul src di ADESSO: z/zoom.patch (BASE z/BASE.html). Patch kit: z/kit.patch (seed, device, shot, info).
- scommesse.cjs: Carmela l'ha gia' cambiata (eventi diversi per giro): NON applico la mia, solo controllo col seme dopo.
PUNTO DI RIPRESA: 1) finire 5/5 zoom + fumo/giro/interfaccia (task brcfn7j58) e rifare su z/MIO.html; 2) lucchetto: applica kit.patch + voce registro kit; 3) lucchetto: applica zoom.patch + tests/bug-zoom.cjs + passo in docs/store/prova-telefono.md + voce registro zoom (avviso Carmela); 4) torna a scene/popolazione/traffico col seme.

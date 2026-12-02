# Napoli Drive — guida rapida per le sessioni

Gioco 3D open world per telefono, tra Napoli e Aversa. Il capo (proprietario) parla italiano: risposte semplici, in italiano.

## Motore e struttura
- Gioco web in **JavaScript**, tutto in un file: `src/napoli-drive.html`, circa 600 KB, diviso in zone da commenti `// ===== NOME =====`.
- Motore: **Three.js r128** (0.128.0). Il build usa **terser 5.36.0** (`npm run build`) e produce `index.html`, che non va mai modificato a mano.
- Nessun asset esterno: texture, modelli e suoni sono procedurali (canvas, Web Audio). Fanno eccezione le voci registrate in `audio/voci/`.
- Prove automatiche con Playwright + Chromium in `tests/` (kit `tests/kit.cjs`, seme fisso `ND_SEED`). Il gioco espone `window.ND` per le prove.
- Strumenti in `tools/`: `lucchetto.sh` (lucchetto obbligatorio prima di modificare), `check.mjs` (`npm run check -- --veloce`, prove in `tests/stabili.txt`), `fette.cjs` (divisione in fette pronta, decisione 0004) e `nomi.mjs`.
- Documenti: `docs/decisioni/` (decisioni 0001–0004), `docs/store/`, `docs/gameplay/`, `docs/interfaccia/`. Rapporti e registro: `rapporti/` (`registro-lavori.md`, prove del capo e foto). Lavori interrotti: `lavori-in-corso/`.
- Regole della squadra: `REGOLE.md`. Visione: `VISIONE.md`. Agenti: `.claude/agents/` (Opus per architetto, supervisori, Ciro e Totonno; Sonnet per gli esecutivi).

## Grafica e prestazioni
- Post-processing fatto in casa: `PP`, `ppInit`, `ppRender`, con bloom, ACES, color grading, FXAA/MSAA e raggi del sole.
- Materiali `LAM()`: MeshStandard se `HQ`, cioè qualità Alta.
- Preset in `QL` e `applyQuality`, con qualità automatica `autoQ`.
- Ottimizzazioni presenti: InstancedMesh, culling a distanza, LOD dei veicoli (`VNEAR`), fisica a passi fissi con interpolazione, `warmUp`.
- Riferimento reale: iPhone 18 Pro Max, Safari. A Media circa 60 fps. Caricamento circa 13 s: Three.js e i font arrivano ancora da CDN.

## Regole fisse
- **Massima resa, minimo sforzo e minimo consumo:** grep mirati, niente riscritture, niente documenti superflui. Pochi agenti, con compiti separati.
- Il generatore della città `srnd` non deve cambiare il numero di chiamate; per le variazioni nuove si usa `rng2`.
- I nomi propri (persone e marchi) stanno nella tabella `NOMI` e restano veri fino alla versione per gli store, dove si cambieranno lì.
- Commit: li fa la sessione principale, uno per lavoro, con il nome dell'agente, mai lavori a metà. Ramo: `claude/gracious-ptolemy-8wg18b`.
- Link giocabile: `https://rawcdn.githack.com/vincenzopellone10-ctrl/Napoli-Drive-/<commit>/index.html`.
- "M' può regalà nu surris" (il mendicante) = 10 euro, è una battuta.

## Prossime migliorie a più alto rendimento
1. Three.js e font dentro il gioco: caricamento più rapido, gioco che funziona senza rete, ed è necessario per gli store.
2. LOD e distanza per edifici e passanti.
3. Facciate con dettagli disegnati nella texture invece che in geometria.
4. Dividere il file in fette (decisione 0004).
5. Nuova prova fps sull'iPhone per le tre qualità.

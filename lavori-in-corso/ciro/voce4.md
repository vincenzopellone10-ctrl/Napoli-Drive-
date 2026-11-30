
## 2026-11-30 — Ciro (ciro-gameplay), passo 4 di 8: sterzo un poco più deciso
- Richiesta (dal capo, parole esatte): "aumentare leggermente le curve, nel senso che gira leggermente di più". Partito dal file con i miei passi 2 e 3.
- Cosa ho cambiato (file e funzioni): `src/napoli-drive.html`, VEICOLI: nuova costante `STEER={k:1.1}`; in `vstep` il veicolo **guidato dal giocatore** (tutti i 13 tipi) moltiplica per `STEER.k` sia lo sterzo (`V.steer`, conta sotto i ~6 m/s) sia il limite di curva in velocità (`ymax`). Il traffico, la polizia e gli altri guidatori restano come sono (sono tarati così). `window.ND` espone `STEER` e `vstep`. Nuova prova `tests/ciro-sterzo.cjs`.
- Numeri (rotazione a sterzo pieno, misurata con `vstep`): +10% a 5, 10 e 18 m/s per tutti i tipi. Raggio di curva a 18 m/s: Panda 22,5 → 20,5 m; Giulia 21,0 → 19,0 m; Supercar 17,2 → 15,6 m; Autobus 25,7 → 23,3 m; Motorino 17,5 → 15,9 m. Lasciato il volante a 18 m/s, ogni veicolo si raddrizza (rotazione 0 dopo 1,5 s, nessun testacoda).
- Lucchetto: PRESA-ciro–RIL-ciro
- Prove: `tests/ciro-sterzo.cjs` 5/5 su una copia (27 controlli), qui 1/1 su src e 1/1 su index; `npm run check -- --veloce` verde.
- Problemi o cose rimaste aperte: non provato col dito su un telefono vero: se al capo sembra ancora poco, basta cambiare `STEER.k` (1,15 o 1,2) e rilanciare la prova.

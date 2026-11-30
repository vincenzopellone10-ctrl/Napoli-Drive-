
## 2026-11-30 — Ciro (ciro-gameplay), passo 3 di 8: passanti mai inquadrati quando nascono e Quartieri pieni
- Richiesta (dal capo, parole esatte): "passanti che compaiono davanti al giocatore, e nessuno vicino ai Quartieri". Partito dal file con il mio passo 2.
- Causa: i personaggi si disegnano fino a 170 m, ma `spawnPed` li faceva nascere inquadrati già oltre i 105 m; chi aspetta alla fermata del bus nasceva anche davanti alla telecamera (e non spariva mai più: posti di passanti persi). Le nascite erano sparse in modo uniforme fino a 110 m, quindi entro 50 m ne restavano pochi (ai Quartieri 2–7, una volta 0).
- Cosa ho cambiato (file e funzioni): `src/napoli-drive.html`:
  - `spawnPed`: nascono tra 22 e 90 m (prima 110), con probabilità (28/d)² (prima 35/d: molti più vicini) e **mai** dentro l'inquadratura, a qualsiasi distanza.
  - `population`: chi è fuori inquadratura sparisce oltre i 100 m (prima 120) e chiunque oltre i 180 m (prima 190, oltre la distanza di disegno): il numero di passanti resta quello della qualità, ma stanno vicino a te.
  - `busUpdate` (FERMATE DEI BUS): chi aspetta nasce solo fuori inquadratura (o oltre i 135 m) e se ne va quando la fermata è a più di 200 m senza bus in arrivo.
- Lucchetto: PRESA-ciro–RIL-ciro
- Prove: `tests/ciro-popolazione.cjs` 5/5 su una copia con i passi 2 e 3, **senza cambiare le soglie**: Quartieri 15, 14, 17, 20, 16 passanti entro 50 m (prima 2–11, una volta 0), Toledo 18, 17, 14, 12, 13, nessun passante nato inquadrato. Qui: `ciro-popolazione` src 1/1 e index 1/1, `npm run check -- --veloce` verde.
- Misure (regola F4; Media, browser di prova senza scheda grafica, 3 giri per punto dopo 8 s): Quartieri draw call 285–290 → 291–295, triangoli 869–884 mila → 883–892 mila, passanti entro 50 m 13–15 → 28–31; Toledo draw call 315–319 → 314–315, triangoli 936–948 mila → 897–904 mila, passanti 11–14 → 18–22. Il numero totale di passanti non cambia: cambia dove stanno.
- Problemi o cose rimaste aperte: il cliente di un ordine e l'eventuale sbirro in borghese nascono a 140–430 m e possono comparire in lontananza (oltre 140 m, pochi pixel). Non verificato su un telefono vero.

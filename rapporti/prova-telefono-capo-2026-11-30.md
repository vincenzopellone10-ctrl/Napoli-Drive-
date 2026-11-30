# Prova del capo sul telefono vero — 30/11/2026, 22:11–22:34

**Telefono e condizioni**
- Telefono: iPhone 18 Pro Max, Safari, Wi-Fi.
- Batteria al 25% all'inizio; il telefono è rimasto freddo.
- Prova non rigida: il capo è uscito spesso dal gioco e dal browser.
- Link della prova: commit 0f70543.

## Misure

| Situazione | fps | ms per fotogramma |
|---|---|---|
| Caricamento: dal link al menù "Nuova partita" | | **13 s** |
| Qualità Media, di solito | 60 | 17–18 (fino a 42 per 1 s dopo uno screenshot) |
| Qualità Media, frenata da 100 km/h: a 17 km/h | 60 | 17 |
| Qualità Media, frenata da 100 km/h: a 0 km/h | 57 | **33–34** |
| Qualità Alta, in guida | **24** | **42** |
| Qualità Bassa, dopo circa 20 s di guida | **20** | **96** |

## Problemi trovati (lavori per il prossimo giro)
1. **Caricamento di 13 s** (Pasquale, Rafele): Three.js e i font arrivano ancora da internet; il riscaldamento del motore grafico è lungo.
2. **Qualità Bassa più lenta della Media** (Pasquale, Totonno): 96 ms contro 17. È un'anomalia da capire per prima: qualità automatica? Ricostruzione delle ombre o del post-processing al cambio di qualità? Rendering con risoluzione o percorso diverso?
3. **A 0 km/h i ms raddoppiano** (33–34 contro 17) (Pasquale): forse qualcosa che parte quando il veicolo è fermo (passanti, scritte, calcoli).
4. **Qualità Alta a 24 fps** su un telefono di fascia alta (Totonno, Pasquale).
5. **Al rientro a volte ci si risveglia k.o.** (Ciro): succede se prima di uscire si aveva poca vita o ci si era schiantati. Al ripristino serve una vita minima e un posto sicuro. La pausa al rientro funziona: il gioco riparte.
6. **Il tasto della radio va spostato** (Carmela): in un punto visibile ma che copra il meno possibile la visuale.
7. **Telefono del gioco in verticale** (Carmela): deve tenere la sua forma, senza allargarsi.
8. Screenshot del capo: `foto/capo-2026-11-30-partenope.png` e `foto/capo-2026-11-30-plebiscito.png`.

## Cosa si vede negli screenshot (lettura della sessione principale)
- **I 34 ms "da fermo" non dipendono dalla frenata ma dal posto.** Via Partenope: 173 chiamate di disegno e 0,66 milioni di triangoli, 17 ms. Piazza del Plebiscito, davanti al colonnato: 250 chiamate e 0,85 milioni di triangoli, 34 ms. Il colonnato va semplificato (colonne instanziate, meno facce) (Pasquale e Nunzia).
- **Il tasto Radio sta al centro dello schermo, sopra il veicolo**, e copre la visuale. Va spostato vicino al contachilometri o nella colonna in alto (Carmela).
- **Le scritte delle missioni** (al centro, sotto il radar) sono così sfocate che non si leggono: vanno rese leggibili ma discrete (Carmela).
- **Il furgone è una scatola bianca senza dettagli** (Nunzia).
- **In verticale il contachilometri è solo testo** (100 km/h e nome del veicolo): il cruscotto nuovo è già nel piano di Carmela.

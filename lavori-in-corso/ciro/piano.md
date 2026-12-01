# Piano di Ciro — 30/11/2026 (partito da 707bfbe)
Compito: WhatsApp (dati e risposte), missioni Carichinturchiati 1-5, sterzo +, bug di Giuann/Marettiell, dati salvati ordinati.
Lucchetto: tools/lucchetto.sh e rapporti/AVVISO-lucchetto.md NON esistono alle 10:45 -> `if mkdir` (B5). Ricontrollare a ogni passo.
Coordinamento: Peppe passo 6 = avviso salvataggio + Michele in pausa -> li faccio io (assegnati dal coordinatore), lo scrivo nel registro.

## Passi (max 30 min ciascuno, ognuno chiuso: applicato, provato, registro, lucchetto lasciato)
1. [x] Progetto: docs/gameplay/carichinturchiati.md (missioni 1-5, WhatsApp, contratto con Carmela, dati salvati, richieste a Salvatore/Nunzia).
2. [x] Bug: Michele in pausa (micSmoke), avviso salvataggio fallito (save), pausa al ritorno + tasto indietro, "Abbasc' a sces", "nu juorno". Prova tests/ciro-bug.cjs 5/5.
3. [x] Passanti: niente nascite davanti, Quartieri mai vuoti. ciro-popolazione 5/5 (senza abbassare soglie).
4. [x] Sterzo +10% (vstep): misura raggio di curva prima/dopo per tipo. Prova tests/ciro-sterzo.cjs 5/5.
5. [x] WhatsApp dati: WAC, copioni (Datony 40+, Michele Oralota 60+, Inturchiato 40+, Cristian), waReply senza ripetizioni, G.wa in serialize/startGame/resetRun.
6. [x] Missioni motore: G.ci, organizzazione in chat, modalità passeggero (pasDrive + camera), Missione 1 (giro sbagliato, scena, 9000 vape pen), prodotto Vape pen e domanda.
7. [x] Missione 2 (navigatore che si inturchia + evento incredibile).
8. [x] Missioni 3-5.
9. [ ] Prova completa tests/ciro-carichi.cjs 5/5, registro, rapporto.

## Fatti
- passo 1: docs/gameplay/carichinturchiati.md + voce registro (lucchetto 10:50-10:50)
- passo 2: patch pronta in p2.py (15 sostituzioni), prova tests/ciro-bug.cjs 5/5 sulla copia. NON ANCORA APPLICATO. Dubbio: ciro-scene sulla copia 2 fallite su 4 (orig 0/3) -> sto verificando.
- passo 3: varianti misurate (diag-pop3): scelta r1 90, acc 28, pw 2, sparizione fuori vista oltre 100 m, mai nascite inquadrate (+ fermate bus). p3try.py = versione con PEDK da fissare.
## PUNTO DI RIPRESA (15:55)
Lucchetto nuovo: tools/lucchetto.sh esegui ciro '...' (vedi rapporti/AVVISO-lucchetto.md); nel registro "Lucchetto: PRESA-ciro–RIL-ciro". Carmela accetta il contratto WhatsApp (docs/interfaccia/telefono-app.md).
Dopo i compiti principali: valutare proposte di Assuntina (Azzera salvataggio lascia napoliDrive2x e nd_set; voci online del browser -> preferire voci locali).
## PUNTO DI RIPRESA (16:00)
- Passi 2, 3, 4 PRONTI e provati su copia: p2.py (+voce2.md), p3.py, p4.py; prove tests/ciro-bug.cjs 5/5, ciro-popolazione 5/5 (wt3), tests/ciro-sterzo.cjs 5/5 (wt3).
- Misure F4 (Media): Quartieri calls 285-290 -> 291-295, tris 869-884k -> 883-892k, passanti<50m 13-15 -> 28-31; Toledo calls 315-319 -> 314-315, tris 936-948k -> 897-904k, passanti 11-14 -> 18-22.
- ciro-scene originale: 8,16,0,1,3,0 (instabile già prima).
- 16:00 lucchetto di Rafele: applicazione passo 2 NON fatta. Comando pronto nella storia: esegui ciro con bak + patch + build + battute + check --veloce + ciro-bug src/index + voce2.
- Poi: passo 3 (voce3), passo 4 (voce4), poi WhatsApp (wa.js in scratchpad).
- 16:10 wa.js scritto (copioni: Datony 42 + 21 drink, Michele 64, Intu 42, Cristian 24; waReply/waActs/waTick...). Dipende da ci.js (ciNext, ciReady, ciCheck, ciChat, ciOrganize, ciFail, CI).
- In scrittura: ci.js (missioni). Agganci da mettere: sim (pasDrive, laterRun, 'ci' nel salto pedAI, ciUpdate, no fuoco se P.pas), enterVeh/exitVeh (P.pas), pickNext (ciRoute), camUpdate (camera passeggero, zona Carmela), ctxUpdate (CI.cur.ctx, zona Carmela), hudObj (CI.cur.obj, zona Carmela), gpsTarget (CI.cur.gps), newOrder (niente ordini in missione), busted/wasted (ciFail), intuUpdate (salta se CI.cur.useI), dealDo (G.ci.sold), ordProduct (vape), PRD (Vape pen p30 min1), PREMC (svapo, ci:1) + misList filtro, serialize/startGame (ci, wa), resetRun (CI.cur, P.pas, WA).
- 16:20 passi 2,3,4 APPLICATI (lucchetti 16:12-16:14, 16:14-16:17, poi passo 4). Prossimo: montare wa.js + ci.js (p5.py).
- 01/12 22:30 APPLICATI passi 5-8 (wa.js, ci.js, p6.py footSafe). Prove ciro-carichi e ciro-rientro in tests/. Resta: prova a mano M2-5, veicolo incastrato al rientro.

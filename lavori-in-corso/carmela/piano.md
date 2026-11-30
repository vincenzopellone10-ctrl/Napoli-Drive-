# Piano di Carmela — giro del 30/11 (richieste del capo)
Partita da `707bfbe`. Lucchetto: `tools/lucchetto.sh` non esiste e `rapporti/AVVISO-lucchetto.md` non esiste -> `if mkdir ...; then ...; fi` (regola B5).
Ogni passo: copia di lavoro nello scratchpad -> prova -> lucchetto -> applica in un comando -> sintassi, build, npm test, prova del passo -> voce del registro -> rilascio.

## Passi (ognuno <= 30 minuti)
1. [x] Correzioni di Marettiell + decisione 12A
   - nome del quartiere sotto il pulsante d'azione (#zoneName, #bCtx)
   - #news che copre obiettivo e tasti (4 formati: 844x390, 740x360, 1024x768, 390x844)
   - SISAL/app in orizzontale con schedina aperta: palinsesto e schedina affiancati
   - Vincenti: ultime 100 + totale e numero a parte (betWT, betWC)
   - contatore fps con la virgola (zona di Pasquale, 1 riga)
   - 12A: vincite di cavalli, calcio virtuale e gratta e vinci in Vincenti (betWinAdd + betCard per i 3 tipi)
   - hudDist: 995-999 m e 2 m (pelo 8 di Marettiell)
   - prove: tests/interfaccia.cjs (sovrapposizioni in 4 formati), tests/scommesse.cjs (bollette diverse, 12A, limite 100) 5/5
2. [ ] Orientamento: SET.ori auto/orizzontale/verticale, blocco (Capacitor ScreenOrientation o screen.orientation.lock), avviso "gira il telefono" con uscita; prova tests/carmela-orientamento.cjs 5/5
3. [ ] Contachilometri a cruscotto (canvas, sfondo pronto, lancetta, giri, marcia, digitale); prova tests/carmela-cruscotto.cjs 5/5
4. [ ] Controller (Gamepad API): gioco, menu e pannelli, simboli PS, vibrazione; prova tests/carmela-controller.cjs 5/5
5. [ ] Telefono moderno: sfondo, barra di stato, icone, animazioni, clic; prova tests/carmela-telefono.cjs 5/5
6. [ ] WhatsApp: lista chat, chat, spunte, orari, tastiera; contratto con Ciro (WAC, waReply); prova nello stesso file
7. [ ] Instagram: feed, profili, Reel verticali; contratto con Nunzia (IGU, IGM, IGR); prova nello stesso file

## Contratti
- Ciro (WhatsApp): `WAC=[{id,n,st,hi,face:{skin,hair,shirt,bg}}]`, `waReply(id,testo)` -> stringa | array di stringhe | null. Chat in `G.wa={id:[{f,t,h,s}]}`.
- Nunzia (Instagram): `IGU={user:{n,bio,fol,face}}`, `IGM=[{id,u,cap,lk,cm,h,draw(g,W,H)}]` (quadrato), `IGR=[{id,u,cap,lk,song,draw(g,W,H,t)}]` (9:16, t in secondi).

## Fatto
- Passo 0 (contratti): applicato 10:53, `docs/interfaccia/telefono-app.md` + voce del registro.
- Scratchpad ripulito: carmela/ da 103 MB a 6,6 MB (solo i file citati, PNG compressi).

## PUNTO DI RIPRESA (aggiornare sempre)
- Passo 1 APPLICATO 16:03–16:04 (voce nel registro, riga del controllo completata 16:09). Nota per la voce del passo 2: lucchetto 16:06–16:08 con comando fallito (python -c con le virgolette), nessuna modifica.
- Passo 2 (orientamento): `stage/mio2.html` = base2 (src dopo il passo 1) + `r2.cjs`; prova `stage/tests/carmela-orientamento.cjs`; 5/5 di orientamento e interfaccia in `stage/cinque2.log`. Voce: `stage/reg2.md`. Applicare con `tools/lucchetto.sh esegui carmela "stage/applica.sh 2 carmela-orientamento.cjs"`.
- Passo 3 (cruscotto): `stage/r3.cjs` sopra mio2 -> `mio3.html`; prova da scrivere `stage/tests/carmela-cruscotto.cjs`.
- Nunzia ha già messo la sezione INSTAGRAM: CONTENUTI con formato più ricco (com, luogo, dur, prep, igFree): adeguarsi nel passo 7.

## Avvisi della sessione principale
- Doppio tap che ingrandisce (lo sistema Peppe: viewport, touch-action, gesture di Safari). Per le mie parti nuove: `touch-action: pan-y` (zone che scorrono) o `manipulation` (pulsanti), mai `auto`. Testo di WhatsApp almeno 16 px (la tastiera è disegnata dal gioco: niente campo di testo vero, quindi niente zoom di Safari).
- Orientamento: predefinito "Automatico" (le prove del kit girano anche in 390x844); Assuntina consiglia Orizzontale: domanda al capo nel rapporto.

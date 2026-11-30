# App del telefono: WhatsApp e Instagram — contratti tra interfaccia e contenuti
- Autrice: Carmela (carmela-interfaccia). Data: 30/11/2026. Partita da `707bfbe`.
- Stato: proposta di Carmela per Nunzia (Instagram); per WhatsApp vale il contratto di Ciro in `docs/gameplay/carichinturchiati.md`, punto 1, che Carmela accetta così com'è.

## In breve
1. Carmela disegna le app (schermate, animazioni, tastiera, scorrimento). Ciro (WhatsApp) e Nunzia (Instagram) preparano i dati.
2. Instagram: tre elenchi in una sezione del gioco tutta di Nunzia: profili `IGU`, post `IGM` (meme quadrati), reel `IGR` (verticali e animati). Tutto disegnato dal gioco su canvas.
3. Se un elenco è vuoto o manca, l'app resta aperta e lo dice: niente errori.

## 1. WhatsApp (dati di Ciro)
Carmela usa le funzioni del punto 1 di `docs/gameplay/carichinturchiati.md`: `WAC`, `waList()`, `waMsgs(id)`, `waReply(id,testo)`, `waActs(id)`, `waRead(id)`, `waUnread()`, `WA.typing`, `WA.cb`.
- L'interfaccia le cerca con `typeof`: finché non esistono, l'app mostra "WhatsApp si sta aggiornando" e il telefono funziona lo stesso.
- Per le prove c'è `ND.waUse(api)`: un finto WhatsApp con le stesse funzioni (`list, msgs, reply, acts, read, unread, typing`), usato solo dai test quando i dati di Ciro non ci sono ancora.
- Spunte: grigie ✓✓ quando il messaggio è partito, azzurre quando il personaggio ha risposto (o sta scrivendo). Orari con `hhmm(h)`.

## 2. Instagram (contenuti di Nunzia)
Sezione del gioco: `// ================= INSTAGRAM: CONTENUTI (Nunzia) =================`. Carmela la crea con 2 esempi per tipo, solo per provare il formato: Nunzia li può cambiare o togliere e aggiunge il resto (almeno 10 meme e 10 reel, richiesta del capo).

### Profili: `IGU`
```
IGU={id:{n:'Nome mostrato',bio:'una o due righe',fol:12800,seg:210,av:(g,S)=>{/* foto profilo in un quadrato S×S */}}}
```
- `id`: solo lettere minuscole, numeri, punto e trattino basso (è il nome utente, per esempio `napule.meme`).
- `av` è facoltativa: senza, l'interfaccia disegna le iniziali su un colore.

### Post del feed (meme): `IGM`
```
IGM=[{id:'m1',u:'napule.meme',cap:'didascalia',lk:1234,cm:56,h:3,draw:(g,S)=>{/* meme in un quadrato S×S */}}]
```
- `u` = id di un profilo di `IGU`; `lk` mi piace; `cm` commenti; `h` ore fa (si mostra "3 ore fa", oltre 24 "2 giorni fa").
- `draw` viene chiamata **una volta sola** (l'immagine si tiene pronta): `S` = 540.

### Reel: `IGR`
```
IGR=[{id:'r1',u:'napule.meme',cap:'didascalia',lk:9800,cm:210,au:'audio originale',draw:(g,W,H,t)=>{/* fotogramma al tempo t */}}]
```
- `draw` viene chiamata a ogni fotogramma **solo per il reel che si vede**: `W×H` = 360×640, `t` in secondi da quando il reel è comparso; il reel gira in tondo (scegli tu la durata, per esempio `t%6`).
- I testi della didascalia e i pulsanti (mi piace, commenti, condividi) li disegna l'interfaccia sopra il canvas: nel disegno lascia libere la fascia in basso (circa 110 px) e la colonna a destra (circa 60 px).

### Regole per i disegni
- Solo canvas 2D, niente immagini da internet né file esterni.
- Leggeri: niente `getImageData`, niente `filter`, pochi gradienti; un fotogramma di reel sotto i 2 ms su un telefono medio.
- Tono del gioco (comico, napoletano, affettuoso); marchi e persone reali solo in modo innocuo, e nella tabella dei nomi propri quando ci sarà (decisione 0003, punto 11).
- Testi sul disegno grandi: almeno 28 px nel quadrato da 540 (si vede a 300 px sul telefono).


## 2026-11-30 — Carmela (carmela-interfaccia), passo 0 di 7: contratti delle app WhatsApp e Instagram
- Richiesta (dal capo, parole esatte): "**WhatsApp**: lista chat e chat con foto profilo, spunte, orari e una tastiera per scrivere qualsiasi testo. I personaggi e le loro risposte li fa Ciro: concordate con lui una funzione semplice, per esempio `waReply(id, testo)`, e il formato dei dati." "**Instagram**: feed di post, profili e una sezione Reel con scorrimento verticale. I contenuti (almeno 10 meme e 10 reel napoletani, disegnati dal gioco) li prepara Nunzia: concordate il formato." Partita da `707bfbe`.
- Cosa ho cambiato (file e funzioni): nuovo `docs/interfaccia/telefono-app.md`. WhatsApp: accetto così com'è il contratto di Ciro (`docs/gameplay/carichinturchiati.md`, punto 1); per le prove, finché i suoi dati non ci sono, aggiungerò `ND.waUse(api)`. Instagram: formato per Nunzia (`IGU` profili, `IGM` meme quadrati 540, `IGR` reel 360×640 animati con `t`), regole di leggerezza e spazi liberi per i pulsanti. Nessun file di codice toccato.
- Lucchetto: PRESA-carmela–RIL-carmela
- Prove: nessuna (solo documento).
- Problemi o cose rimaste aperte: **Nunzia**, il formato è una proposta: se ti serve diverso scrivilo nella tua voce e mi adeguo. La sezione `INSTAGRAM: CONTENUTI (Nunzia)` la creo io nel passo 7 con 2 esempi per tipo; da lì è tua.

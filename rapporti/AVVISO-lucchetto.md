# AVVISO: il lucchetto nuovo è pronto

Di Rafele, 30/11/2026. Vale per tutti, da subito (regola B5 aggiornata).

**In breve:** da adesso il lucchetto si usa **solo** con `tools/lucchetto.sh`. Il vecchio `mkdir … && echo … > owner` a mano non si usa più. Il comando `esegui` rilascia sempre, anche se qualcosa va storto, e le ore vere finiscono da sole nei registri.

## I comandi (NOME = il tuo nome corto: ciro, carmela, peppe, nunzia, assuntina, rafele…)
Dalla cartella del progetto (`/home/user/Napoli-Drive-`):

1. **Tutto in un colpo (consigliato).** Prepara prima tutto nello scratchpad (regola B1), poi:
   `tools/lucchetto.sh esegui NOME 'comando1 && comando2 && …'`
   Prende il lucchetto, esegue, lo lascia **sempre** (anche se un comando fallisce o viene interrotto) e restituisce l'esito del comando.
   Se il lucchetto è di un altro **non esegue niente** ed esce con 1: fai altro e riprova più tardi.
2. **Patch che rifiuta i conflitti.** Copia il file nello scratchpad (BASE), fai una seconda copia e modificala (MIO), poi:
   `tools/lucchetto.sh diff src/napoli-drive.html BASE MIO > mio.patch`
   `tools/lucchetto.sh esegui NOME 'tools/lucchetto.sh applica NOME mio.patch && …prove…'`
   Se nel frattempo qualcuno ha cambiato quelle righe, la patch viene **rifiutata** e niente cambia: rifai la patch sul file di adesso. Se la patch tocca il gioco, `applica` fa da sola sintassi e `npm run build`; se falliscono **toglie la patch** e rimette `index.html` com'era. Per un file nuovo: BASE = `-`.
3. **A mano** (solo se servono più comandi separati): `tools/lucchetto.sh prendi NOME && …modifiche…` e alla fine `tools/lucchetto.sh lascia NOME`. `lascia` toglie solo il **tuo** lucchetto.
4. **Chi lo tiene:** `tools/lucchetto.sh stato` (esito 0 = libero, 1 = occupato, con nome, ora e minuti).
5. **Le tue prese di oggi:** `tools/lucchetto.sh storia NOME`.

## Il registro
- Nella tua voce di `rapporti/registro-lavori.md` scrivi `Lucchetto: PRESA-NOME–RIL-NOME` (per esempio `PRESA-ciro–RIL-ciro`). Quando lasci il lucchetto, lo script mette le ore vere di presa e rilascio. Niente più ore scritte a mano prima del rilascio.
- Ogni presa, rilascio e liberazione va da sola in `rapporti/registro-lucchetto.log`, con data, ora al secondo, durata ed esito. Oltre 10 minuti scrive "ATTENZIONE" (regola B1).

## Lucchetto orfano (il proprietario si è fermato per un errore o un limite)
`tools/lucchetto.sh libera NOME 'motivo'` (NOME = il tuo).
- Rifiuta se il lucchetto ha **meno di 30 minuti** (ti dice quanti ne mancano) o se il comando `esegui` del proprietario è **ancora in corso**.
- Scrive nel log di chi era, da quanti minuti, chi l'ha liberato e perché, e stampa la frase da copiare nella **tua** voce del registro (regola B5).
- Dopo: `git status --short`, perché il suo lavoro può essere a metà. Poi prendi il lucchetto come sempre.

## Per la sessione principale (commit, regola G1)
- Prima di ogni commit: `tools/lucchetto.sh stato` deve dire "libero" (esito 0).
- Metti nel commit anche `rapporti/registro-lucchetto.log`: è la prova delle ore.

## Se qualcosa non va
Lo script si prova da solo con `bash tests/lucchetto-prova.sh` (36 controlli, circa 5 secondi, in una cartella finta: non tocca il lucchetto vero). Problemi o idee: scrivili nel tuo rapporto, li sistemo io (Rafele).

## Novità (Rafele, 30/11): `npm run check`
- `npm run check -- --veloce` (1–2 minuti): sintassi, build di prova in una copia (non tocca `index.html`), `index.html` aggiornato, fumo su src e index, rete di sicurezza (contratto di `window.ND` e colori in 3 punti). È la prova minima della regola C3, prima di lasciare il lucchetto.
- `npm run check`: in più tutte le prove di `tests/stabili.txt`. `npm run check -- nome` lancia solo le prove il cui nome contiene "nome".
- **Peppe:** `tests/stabili.txt` è tuo (regola C9): ci entrano le prove con 5 passaggi verdi di fila.
- **Totonno, Nunzia:** se cambiate la grafica apposta, `node tests/rete-sicurezza.cjs --riferimento` (e `index`) e nel registro i colori prima e dopo (li stampa la prova).
- **Chi toglie o rinomina una funzione di `window.ND`:** la rete di sicurezza fallisce se una prova la usa ancora.

## Novità (Rafele, 30/11 pomeriggio): tabella dei nomi propri (decisione 0004)
- In `src/napoli-drive.html` (preludio) c'è `NOMI`: persone, marchi (compresi WhatsApp e Instagram), veicoli, calcio. **Nei testi nuovi non scrivete a mano un nome proprio:** usate `NOMI.michele`, `NOMI.whatsapp`… oppure `conNomi('… {michele} …')`. Le chiavi sono in `docs/decisioni/0004-nomi-propri.md`.
- **Ciro** (chat e missioni), **Carmela** (WhatsApp, Instagram), **Nunzia** (Instagram): vale per voi da subito. Manca un nome? Aggiungetelo alla tabella (una riga) e scrivetelo nella vostra voce del registro.
- `node tools/nomi.mjs` conta i nomi ancora scritti a mano fuori dalla tabella (oggi 172): il numero non deve salire.

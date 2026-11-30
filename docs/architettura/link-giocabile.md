# Link giocabile (decisione 0003, punto 2B): ricetta per il capo
- Autore: Rafele, 30/11/2026. Per chi: il capo, dal telefono. Tempo: 5 minuti, più 2 di attesa.

## In breve
- Il gioco si pubblica con **GitHub Pages**: un sito gratuito di GitHub che mostra `index.html` e le cartelle accanto (`audio/`, `privacy/`, `crediti/`).
- Il repository è **pubblico** e GitHub dice che Pages è **già acceso** (controllato il 30/11 con le API di GitHub). Da qui non posso aprire la pagina delle impostazioni di Pages né il sito: vanno controllati dal telefono, con la ricetta qui sotto.
- Il sito mostra il ramo `main`: il link si aggiorna solo quando il lavoro dei rami `claude/…` entra in `main`.

## Ricetta (dal browser del telefono, non dall'app GitHub: l'app non ha queste impostazioni)
1. Apri `github.com/vincenzopellone10-ctrl/Napoli-Drive-/settings/pages` (se serve, accedi).
2. Guarda in alto:
   - se c'è **"Your site is live at …"**: il link c'è già. Tocca **Visit site** e passa al punto 5;
   - se non c'è: vai al punto 3.
3. In **Build and deployment** → **Source** scegli **Deploy from a branch**. In **Branch** scegli **main** e la cartella **/ (root)**. Tocca **Save**.
4. Aspetta 2 minuti e ricarica la pagina: compare "Your site is live at …". Tocca **Visit site**.
5. Il link è `https://vincenzopellone10-ctrl.github.io/Napoli-Drive-/`. Deve partire il gioco. Prova anche `…/Napoli-Drive-/privacy/` e `…/Napoli-Drive-/crediti/` (le pagine di Assuntina: agli store serve l'indirizzo della privacy).
6. Scrivici di ritorno: **il link**, se il gioco **parte** (sì/no) e, se no, **cosa vedi** (una foto dello schermo va benissimo).

## Da sapere
- Il gioco si aggiorna sul sito quando il lavoro entra in `main` (unione del ramo, la fa il capo o Gennaro). Dopo ogni unione il sito si rifà da solo in 1–2 minuti.
- Con "Deploy from a branch" il sito mostra **tutto** il ramo `main`, anche `docs/` e `rapporti/`. Oggi il repository è già pubblico, quindi non cambia niente; ma vedi la proposta qui sotto.
- Oggi il gioco scarica Three.js e i font da internet: dal link funziona solo con la rete. Con i passi 2 e 3 della 0001 tutto sarà dentro `index.html`.

## Proposta (per più avanti, decide il capo)
Pubblicare con una **GitHub Action** che mette sul sito **solo** il gioco, `audio/`, `privacy/` e `crediti/`, e niente rapporti né documenti interni. Serve un file `.github/workflows/` (lo preparo io) e, nelle impostazioni di Pages, **Source → GitHub Actions** al posto di "Deploy from a branch". Non l'ho aggiunto adesso: con Pages già acceso su un ramo, l'Action fallirebbe a ogni modifica finché il capo non cambia l'impostazione.

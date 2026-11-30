# Napoli-Drive-
NAPOLI DRIVE – Gioco 3D open world per telefono, in stile GTA, tra Napoli e Aversa. Fai consegne senza farti beccare dalla polizia, metti i soldi al sicuro e dai la caccia a Michele Orabona, "l'uomo più a lota di Napoli". Parcheggiatori, mendicanti, risse in dialetto, Antonio Green e il Maj Nott. Da un'idea sballata di Vincenzo Pellone.

## Come si gioca
Apri `index.html` nel browser del telefono (serve internet la prima volta per il motore grafico Three.js).

## File
- `index.html` – il gioco pronto da giocare, compresso in un solo file.
- `src/napoli-drive.html` – il codice sorgente leggibile: si modifica questo.
- `build.mjs` – crea `index.html` comprimendo il sorgente.

Per ricostruire il gioco dopo una modifica:

```
npm install
npm run build
```

## Cosa c'è nel gioco
- Grafica: luci che brillano di notte (bloom), colori cinematografici, antialiasing, raggi del sole, ombre sotto persone e auto, aloni dei lampioni, cielo con nuvole illuminate, materiali realistici sulla qualità Alta.
- Consegne: consegni tutto, fai il pacco (meno pezzi) o dai un incarto vuoto. A volte i clienti se ne accorgono: risse, sparatorie e inseguimenti.
- Telefono (📱): Telegram con i fornitori (’O Fornitore d’ ’o Quartiere, Bud, Napoli Farmer, Frignano, Smoke Gas, Iron), clienti premium che pagano 24 ore prima, risultati in diretta e classifiche di Serie A e Champions League (simulati nel gioco), scommesse con le bollette, zaino, garage, statistiche, mappa.
- Coltivazione: piantine nella serra di Frignano o nei tuoi garage, e produzione di hashish fatto in casa.
- Michele Orabona: in macchina puoi accendere un bombolone per fargli salire la ruota; al massimo impazzisce. Se muore torna dopo 10–15 secondi.
- Antonio Green: scegli tu quanto pagare i calzini (10, 50 o 100 euro cambiano l’animazione, con aneddoti su Michele e lo show di Bellingham).
- ’O Chiù Scucciat ’e Napl: mendicante calvo con battute, indovinelli e rime; puoi fargli fumare una canna, insultarlo o dargli un paccaro.
- Combattimento: 3 colpi e un personaggio muore, 1 solo se alla testa o al cuore; i passanti chiamano polizia e ambulanza.
- Città: Aversa con le mura e l’Arco dell’Annunziata all’ingresso, Castello Aragonese, Teatro Cimarosa, il paese di Frignano; pizzerie, bar, negozi di vestiti (economici, medi, di lusso), concessionarie e garage; fermate dei bus sempre in ritardo.
- Radio in macchina con 4 stazioni di musica generata dal gioco; clacson nuovo che suona finché tieni premuto.
- Carichi su Telegram: ogni fornitore ha regole, varietà e prezzi a soglie (Bud: Skunk Vesuvio da 2000 pezzi a 1,80, da 5000 a 1,30; Smoke Gas: Crumble da 5 a 12,50; Frignano: Dry filtrato 120u da 5 a 12), si può trattare sul prezzo. Sopra i 300 pezzi serve una macchina per ritirare.
- Deposito (cantina di casa, capannone al porto, garage): la merce lì è al sicuro; se ti arrestano perdi solo soldi e merce che hai addosso.
- Clienti premium sbloccati con le missioni (Raffaele Sarno, Don Gennaro ’o Notaio, ’A Signora d’ ’a Riviera): propongono grandi ordini su Telegram e pagano 24 ore prima.
- SISAL: scommesse sul calcio con quote maggiorate, corse dei cavalli virtuali, calcio virtuale e gratta e vinci da grattare col dito.
- Barbiere: tagli, creste, tinte, barba, pizzetto e baffi.
- Personaggi nuovi: l’Inturchiato (ubriaco che si addormenta in piedi al Seggio), Hitman sullo scooter (70% truffe), passanti che fumano, fischiettano e sputano, pazzi al volante.
- Maj Nott di Rosaria: Jack e Cola, cicchetto di sambuca, Vodka Redbull e Demon con sbronze, frasi a caso e vomito.
- Farmacie: Adrenalina e Ratiopharm (con il rischio di addormentarsi); Cristian il Cuozzo ti scrive da Giugliano.
- Mappa più grande: Aversa Nord con il Parco Pozzi, Real Bosco e Reggia di Capodimonte, Villa Floridiana, strade di campagna sterrate, marciapiedi con cordoli, radar e mappa grande ridisegnati.

La visione del progetto, i cinque pilastri e il metodo di lavoro sono in `VISIONE.md`; le regole di produttività in `REGOLE.md`; le decisioni tecniche in `docs/decisioni/`.

## Agenti (cartella `.claude/agents/`)
- **Marettiell** (`marettiell`): socio del progetto, sotto solo al capo. Controlla in modo maniacale il lavoro di Giuann, fa controlli a sorpresa e scrive relazioni sincere al capo.
- **Giuann** (`giuann`): il preposto. Controlla il lavoro degli altri e scrive in `rapporti/` i rapporti con descrizione e voto di ciascuno, e i rapporti di consiglio con i lavori da fare.
- **Gennaro** (`gennaro-regista`): pianifica, divide il lavoro e controlla la qualità.
- **Ciro** (`ciro-gameplay`), **Salvatore** (`salvatore-mappa`), **Carmela** (`carmela-interfaccia`), **Pasquale** (`pasquale-performance`): il team principale.
- **Totonno** (`totonno-grafica-motore`) e **Nunzia** (`nunzia-grafica-arte`): solo grafica, in modo continuo.
- **Peppe** (`peppe-cacciatore-bug`): trova e corregge i bug.
- **Rafele** (`rafele-architetto`): architetto del software, struttura del codice e decisioni tecniche.
- **Assuntina** (`assuntina-store`): pubblicazione su App Store e Google Play.

Chi modifica i file prende prima un “lucchetto” (`.claude/lock-napoli-drive`), così due agenti non cambiano lo stesso file nello stesso momento. Alla fine di ogni lavoro ognuno scrive cosa ha fatto in `rapporti/registro-lavori.md`.

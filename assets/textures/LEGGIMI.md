# Texture fotografiche di Napoli Drive

Il gioco le carica da solo da questa cartella, con percorsi relativi (`assets/textures/` da `index.html`, `../assets/textures/` da `src/`), quindi funzionano anche col link githack.
Se un file manca, il gioco usa la texture disegnata dal codice, senza errori. Aperto da `file://` (prove automatiche) usa sempre quelle disegnate.
Le fonti e i ritocchi dei file attuali sono in `FONTI.md`.

## File
| File | Cosa cercare | Metri coperti da una foto |
|---|---|---|
| `asfalto_{col,nrm,rgh}.webp` | asfalto urbano consumato, con crepe | 4 |
| `basolato_{col,nrm,rgh}.webp` | basoli / selciato di pietra lavica | 2 |
| `marciapiede_{col,nrm,rgh}.webp` | lastre di pietra lavica | 2 |
| `tufo_{col,nrm,rgh}.webp` | blocchi di tufo giallo | 2 |
| `piperno_{col,nrm,rgh}.webp` | pietra grigio scura (piperno) | 2 |
| `intonaco_{col,nrm,rgh}.webp` | intonaco chiaro e vissuto (si mescola solo sul muro, non sulle finestre) | 3 |
| `cielo.jpg` | cielo panoramico equirettangolare 2048x1024 (luce e riflessi su Alta) | — |

I metri si cambiano nella tabella `TXP` di `src/napoli-drive.html`.

## Formato
- 1024x1024, `.webp` (colore `_col`, normal `_nrm`, roughness `_rgh`); normal in formato **OpenGL** (verde in su).
- Licenza: solo **CC0** (ambientCG, Poly Haven).
- Il colore di asfalto, basolato, tufo e piperno viene portato alla luminosità media delle texture disegnate (su cui sono tarati i colori del gioco); il basolato perde anche un po' di saturazione.

## Per qualità
- Bassa: solo colore (ridotto a 256 px). Media: colore a 512 px + normal leggera sull'asfalto. Alta: colore 1024, normal e roughness 512, `cielo.jpg` come luce d'ambiente.

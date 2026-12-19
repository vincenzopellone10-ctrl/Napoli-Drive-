# Base iPhone in qualità Media prima della pioggia e degli altri lavori grafici (19/12/2026, ore 11:37)

Misura fatta dal capo sull'iPhone con Safari. Commit `6e10ff7`, link con `?bench=1&q=1`.

```
Qualità Media · pixel 1.35 (schermo 2.5) · 440x796 · WebGL2 · 4 core · Apple GPU · iOS 18.7

Scena       fps   p50   p95   p99  1%low  >33  >50  call  M tri prog  tex   sim  rend
Giorno     59.3    17    17    23   26.1    7    2   207   0.75   58  166  0.65  2.78
Notte        60    17    17    18   54.9    0    0   180   0.54   58  166  0.67   2.9
Pioggia      60    17    17    18     55    0    0   207   0.69   58  166   0.7  2.81
Traffico     60    17    17    18   54.1    0    0   199   0.67   58  166  0.65  2.94
Guida        60    17    17    17   54.8    0    0   216   0.68   58  166  0.67  2.88
```

Massimi per scena: Giorno 73 ms e 296 chiamate, Notte 19 ms e 198 chiamate, Pioggia 19 ms e 230 chiamate, Traffico 23 ms e 215 chiamate, Guida 19 ms e 245 chiamate.

Lettura:
- **FATTO VERIFICATO:** a qualità Media il gioco gira a 60 fps.
- **FATTO VERIFICATO:** come con la qualità Alta, gli unici scatti sono nella prima scena (Giorno): 7 fotogrammi sopra 33 ms, il più lungo di 73 ms.
- **IPOTESI:** sono scatti di avvio, non di carico. Pasquale lo deve verificare.
- **RACCOMANDAZIONE:** Media e Alta vanno entrambe a 60 fps, quindi c'è margine per alzare la qualità di base o per proporre Alta come predefinita su questo iPhone. Da decidere dopo le misure con la pioggia nuova.

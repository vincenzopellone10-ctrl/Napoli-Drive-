# Base iPhone prima della pioggia e degli altri lavori grafici: qualità Alta (19/12/2026, ore 11:35)

Misura fatta dal capo sul suo iPhone, in Safari, sul commit `6e10ff7` con `?bench=1&q=2`. La grafica è la stessa del commit `47941c0`.

```
Qualità Alta · pixel 1.7 (schermo 2.5) · 440x796 · WebGL2 · 4 core · Apple GPU · iOS 18.7

Scena       fps   p50   p95   p99  1%low  >33  >50  call  M tri prog  tex   sim  rend
Giorno     59.1    17    17    29   24.4    5    2   227   0.90   57  168   0.7  2.63
Notte        60    17    17    17   57.7    0    0   216   0.82   57  168  0.84   3.1
Pioggia      60    17    17    17   56.9    0    0   255   1.02   57  168  0.71  3.22
Traffico     60    17    17    17   53.3    0    0   244   1.01   57  168  0.73   3.2
Guida        60    17    17    17   58.5    0    0   234   0.91   57  168  0.86  3.15
```

Dati grezzi:
```json
{"v":1,"info":{"data":"2026-12-19 11:35","qualita":"Alta","pr":1.7,"dpr":2.5,"schermo":"440x796","webgl":2,"gpu":"Apple GPU","core":4},"scene":[{"n":"Giorno","fps":59.1,"p50":17,"p95":17,"p99":29,"max":104,"low1":24.4,"o33":5,"o50":2,"sim":0.7,"rend":2.63,"calls":227,"cmax":326,"tris":901401,"programs":57,"textures":168,"frames":1182},{"n":"Notte","fps":60,"p50":17,"p95":17,"p99":17,"max":20,"low1":57.7,"o33":0,"o50":0,"sim":0.84,"rend":3.1,"calls":216,"cmax":282,"tris":822591,"programs":57,"textures":168,"frames":1200},{"n":"Pioggia","fps":60,"p50":17,"p95":17,"p99":17,"max":22,"low1":56.9,"o33":0,"o50":0,"sim":0.71,"rend":3.22,"calls":255,"cmax":350,"tris":1023891,"programs":57,"textures":168,"frames":1200},{"n":"Traffico","fps":60,"p50":17,"p95":17,"p99":17,"max":25,"low1":53.3,"o33":0,"o50":0,"sim":0.73,"rend":3.2,"calls":244,"cmax":360,"tris":1008742,"programs":57,"textures":168,"frames":1200},{"n":"Guida","fps":60,"p50":17,"p95":17,"p99":17,"max":18,"low1":58.5,"o33":0,"o50":0,"sim":0.86,"rend":3.15,"calls":234,"cmax":362,"tris":912992,"programs":57,"textures":168,"frames":1200}]}
```

Lettura:
- **FATTO VERIFICATO:** in qualità Alta tutte le scene stanno a circa 60 fps.
- **FATTO VERIFICATO:** l'unico punto debole è la scena Giorno, la prima della prova: 5 fotogrammi oltre 33 ms e un picco di 104 ms. Le altre scene non hanno nessun fotogramma oltre 33 ms.
- **IPOTESI:** il picco viene da una compilazione o da un caricamento all'avvio (`warmUp` incompleto). Lo deve verificare Pasquale.
- **FATTO VERIFICATO:** la CPU è molto scarica: sim più rend restano sotto 4,1 ms su 16,7 ms. Il limite è la GPU, non il codice.
- **Margine** per pioggia e capelli: c'è. Ogni lavoro nuovo va rimisurato contro questa base. Draw call massime: 362.
- **DA MISURARE:** la stessa prova in qualità Media (`q=1`).

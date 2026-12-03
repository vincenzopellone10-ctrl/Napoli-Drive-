# Piano grafico: Mosse 1-3 (analisi Ultracode, 03/12/2026, sola lettura, verificata da critici)

PIANO GRAFICO NAPOLI DRIVE (mosse 1-2-3)

A) MOSSA 1: PIOGGIA
- Come stanno le cose: nel gioco la pioggia NON c'è. "rain" è solo la pioggia di emoji nelle scene (riga 3873). Il registro, alla riga 714, lo conferma. Il nome "asfalto bagnato" dato ad asphP è solo un nome: è un Phong più lucido di notte, che non dipende dal meteo.
- Cosa possiamo riusare: roadSh (righe 1062-1068), che fa già chiazze lucide su Alta; applyLight, che gira ogni 0,5 s; il bloom PP.A[0]; tireFx/wfx per gli schizzi; AU.ambUpdate con mk() per il suono.
- I passi, in ordine:
  0. Stato meteo W={k,tgt,wet} con SET.meteo (auto/mai/sempre), salvato in serialize, e ND.rain per le prove. Solo Math.random o rng2, mai srnd.
  1. Asfalto bagnato e pozze dentro roadSh (Alta). Su Media un onBeforeCompile su asphP con chiave cache 'roadP'. Su Media il basolato resta asciutto.
  2. Riflessi di lampioni e insegne: 3-5 letture di PP.A[0] in strisce verticali, dentro lo shader dell'asfalto, solo di notte. Il contributo va tenuto sotto la soglia del bloom, così non si accumula da un fotogramma all'altro.
  3. Gocce: una sola InstancedMesh di strisce in un volume che segue la telecamera. Alta circa 1500, Media circa 800.
  4. Schizzi (tireFx) e anelli sulle pozze (solo Alta). 5. Cielo grigio, foschia e niente raggi del sole. 6. Fruscio della pioggia (bandpass 1,5-4 kHz).
- Impatto stimato, pioggia completa (iPhone, risoluzione vera: Alta 1,2 MP, Media 0,77 MP):
  Alta: +1 draw call, +1 programma, 0 MB, circa +0,3-0,5 ms. Media: +1 draw call, +1/+2 programmi (roadP), 0 MB, circa +0,15-0,3 ms. Bassa: solo audio, foschia e luce, 0 ms.
- In attesa degli fps reali: il numero di gocce per qualità, i 5 o 3 campioni dei riflessi e gli anelli sulle pozze.

B) MOSSA 2: SHADER DI POST-PROCESSING
- Cosa c'è già: PP_COMP è già un unico pass finale (FXAA, AO, bloom, raggi del sole, ACES, grading, vignetta, grana). Il bloom usa 9 pass, l'SSAO 3 (solo Alta). Su Alta MSAA 4x in RGBA16F.
- Cosa si fa:
  1. Protezione: warmUp compila comp, down e blur, e shGuard li controlla. Si tiene una copia dello shader attuale (PP_COMP0). Se il comp non compila, PP.on=0 e si usa l'ACES di Three. Oggi un comp rotto dà schermo nero su TUTTE le qualità.
  2. LUT dinamica 16x16x16 salvata come immagine 2D 256x16 RGBA8. Le 4 tabelle (giorno, ora d'oro, crepuscolo, notte) si mescolano sulla CPU solo quando cambia l'ora. Perché 2D: la texture 3D in r128 non funziona su WebGL1 e ha problemi di precisione. Va impostato il filtro Linear, perché il default è Nearest.
  3. Effetto velocità: vignetta in base alla velocità e al NOS (solo JS, costo 0). Aberrazione cromatica solo su Alta sopra circa 50 km/h, calcolata prima dell'AO.
  4. Bloom Kawase: da 9 a 5 pass. Blur dell'SSAO da 2 pass a 1, con letture al centro dei texel.
- Pass composito (pseudo-GLSL):
  vec3 c=fxaa(u); if(ca>0.){vec2 d=(u-.5)*ca; c.r=S(u+d).r; c.b=S(u-d).b;}
  c*=mix(1.,ao,aoK);                       // AO
  c+=texture2D(tB0,u).rgb*bk;              // bloom Kawase: 1 sola lettura
  c+=raggi(tB1,u)*sunP.z;                  // raggi del sole (solo Alta)
  c=srgb(aces(c*ex));
  if(lk>0.) c=mix(c,LUT(c),lk);            // 2 letture, interpolazione tra fette
  c=grading(c,sat,con,lift,gain);
  c*=1.-dot(q,q)*vig;  c+=grana*gr;
- Impatto stimato, prima e dopo:
  | Qualità | Draw call   | Programmi PP | MB render target           | ms PP      |
  | Media   | 219 -> 215  | 3 -> 3       | invariato +0,016 (LUT)     | circa -0,05 |
  | Alta    | 235 -> 230  | 5 -> 5       | circa 75-80 MB, -0,07 +0,016 | circa -0,05 (fino a +0,05 in corsa con aberrazione) |
  Con la pioggia: Alta circa 231, Media circa 216, sotto il limite di 250.
- Bassa: niente LUT (lk=0), niente vignetta e niente aberrazione, quindi identica a oggi. Fallback: ogni effetto ha un valore che lo spegne (lk, ca, sk a 0, flag PP.kaw), più PP_COMP0.

C) MOSSA 3: MATERIALI
- Già fatto, da NON rifare: clearcoat sulle auto su Alta (MeshPhysical, VMAT, regolato per parte con il settimo campo di VCL). Pietra triplanare (stoneSh) su muri e monumenti. Chiazze lucide sull'asfalto (roadSh). SSAO su Alta. Ombre a macchia (BLOB) sotto i veicoli.
- Cosa resta di utile:
  1. Togliere il download inutile di circa 219 KB di normal e roughness di tufo e piperno su Alta (non vengono usate).
  2. Riflessi caldi dei lampioni sul cofano: le posizioni vengono da CNL (in cima al lampione, +6,7 m), con roughness minima .12-.15 perché non sfarfallino.
  3. Togliere l'assegnazione inutile di envMapIntensity alla riga 1049 (la sovrascrive la 2173).
  4. Ombre sagomate con instanceColor, così non si aggiunge un programma.
  5. Basolato: per le fughe usare la roughness o la luminanza, non normal.z.

D) RISCHI E VERIFICHE SULL'IPHONE
- Rischi: sfarfallio dello speculare sulle pozze lisce (roughness minima .06); la foto cielo.jpg riflette un cielo sereno anche con la pioggia (abbassare ei); bloom che si accumula da un fotogramma all'altro; shGuard che trasforma gli ShaderMaterial della pioggia in quad bianchi (serve userData.shFb e nascondere la mesh); applyLight che rimette ogni 0,5 s un asphP che non compila; colori della LUT diversi da quelli tarati da Totonno.
- Verifiche:
  1. Safari Web Inspector, timeline GPU: misurare separatamente scena con MSAA, SSAO, bloom e comp.
  2. Fps con e senza pioggia: Toledo ore 22, Media e Alta.
  3. ren.info.programs e draw call con ND.rain(1/0).
  4. Foto alle ore 7, 13, 19 e 22 e Lungomare al tramonto, prima e dopo.
  5. Il costo nascosto più grosso è l'MSAA 4x su Alta (circa 0,5-1 ms di banda, circa 75-80 MB). ndStats non lo conta.

E) COSA FARE PER PRIMO
1. Protezione del post (shGuard e warmUp con PP_COMP0): costo zero ed evita lo schermo nero.
2. Stato meteo W, asfalto bagnato e gocce (mosse 0, 1 e 3 della pioggia): è la novità più visibile, con +1 draw call.
3. Vignetta in base alla velocità (solo JS) e LUT dinamica.
4. Bloom Kawase, per liberare draw call.
Il resto (riflessi 2a, aberrazione, SSAO a 1 pass, materiali) dopo la prova fps sull'iPhone.

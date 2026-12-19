// Costruisce index.html compresso a partire da src/napoli-drive.html
// Uso: npm install && npm run build
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {minify} from 'terser';
let src=readFileSync('src/napoli-drive.html','utf8');
// OFFLINE (Pasquale, fase D): nel index.html Three.js r128 (node_modules/three, versione bloccata 0.128.0) e i font (@fontsource, solo latino e solo i pesi usati) vanno DENTRO il file: nessuna richiesta di rete. Il sorgente src/ resta con le CDN (il kit di prova le intercetta).
const rd=(f,e)=>readFileSync(f,e);
const threeRe=/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"><\/script>\s*<script>window\.THREE\|\|document\.write\([^\n]*<\/script>\s*<script>window\.THREE\|\|document\.write\([^\n]*<\/script>/;
const fontRe=/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">[^\n]*\s*<link href="https:\/\/fonts\.googleapis\.com[^\n]*>/;
// MODELLI (Rafele, decisione 0005): l'elenco dei modelli 3D dei veicoli (assets/veicoli/modelli.js, generato da tools/modelli.mjs) va dentro il file come Three.js.
const modRe=/<script src="\.\.\/assets\/veicoli\/modelli\.js"><\/script>/;
if(!threeRe.test(src)||!fontRe.test(src))throw new Error('build: righe CDN di Three.js o dei font non trovate nel sorgente');
if(!modRe.test(src))throw new Error('build: riga <script src="../assets/veicoli/modelli.js"> non trovata nel sorgente');
const mod=rd('assets/veicoli/modelli.js','utf8');if(!/^window\.NDMOD=/m.test(mod)||/<\/script/i.test(mod))throw new Error('build: assets/veicoli/modelli.js non valido (npm run modelli -- --verifica)');
// NDM2 (Rafele): modelli.js è solo l'elenco; i modelli (assets/veicoli/<tipo>.ndm) restano FUORI da index.html, accanto a lui (githack: stesso commit; store: la cartella assets/ va nel pacchetto).
for(const [,f] of mod.matchAll(/f:'([a-z0-9]+\.ndm)'/g))if(!existsSync('assets/veicoli/'+f))throw new Error('build: manca assets/veicoli/'+f+' (npm run modelli)');
const thr=rd('node_modules/three/build/three.min.js','utf8');
if(!/const e="128",n=100/.test(thr)||/<\/script/i.test(thr))throw new Error('build: three.min.js non è la r128 o contiene </script');
const FF=[['Anton','anton',400],['Bangers','bangers',400],['Barlow Condensed','barlow-condensed',500],['Barlow Condensed','barlow-condensed',600],['Barlow Condensed','barlow-condensed',700],['Barlow Condensed','barlow-condensed',800],['Special Elite','special-elite',400]];
const fontCss=FF.map(([n,d,w])=>{const f='node_modules/@fontsource/'+d+'/files/'+d+'-latin-'+w+'-normal.woff2';if(!existsSync(f))throw new Error('build: manca '+f+' (npm install)');return "@font-face{font-family:'"+n+"';font-style:normal;font-weight:"+w+";font-display:block;src:url(data:font/woff2;base64,"+rd(f).toString('base64')+") format('woff2')}"}).join('');
src=src.replace(fontRe,'@@FONTS@@').replace(threeRe,'@@THREE@@').replace(modRe,'@@MODELLI@@');
let out='',last=0;const re=/<script>([\s\S]*?)<\/script>/g;let m;
while((m=re.exec(src))){out+=src.slice(last,m.index);const r=await minify(m[1],{ecma:2020,compress:{passes:2},mangle:true,format:{comments:false}});out+='<script>'+r.code+'</script>';last=re.lastIndex}
out+=src.slice(last);
out=out.replace(/<style>([\s\S]*?)<\/style>/g,(a,c)=>'<style>'+c.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s*\n\s*/g,'').replace(/\s*([{};,>])\s*/g,'$1').replace(/;}/g,'}')+'</style>');
out=out.replace(/<!--(?! Napoli)[\s\S]*?-->/g,'').replace(/>\s*\n\s*</g,'><');
out=out.replace('@@FONTS@@',()=>'<style>'+fontCss+'</style>').replace('@@THREE@@',()=>'<script>'+thr+'</script>').replace('@@MODELLI@@',()=>'<script>'+mod.replace(/^\/\/.*\n/gm,'').trim()+'</script>');
writeFileSync('index.html',out);
const k=n=>(n/1024).toFixed(0)+' KB';console.log('sorgente',k(src.length),'-> index.html',k(out.length));

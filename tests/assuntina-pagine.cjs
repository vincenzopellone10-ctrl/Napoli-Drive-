/*
 * Prova delle pagine per gli store (Assuntina, 30/11/2026): privacy/index.html e crediti/index.html.
 * Senza browser (legge solo i file): funziona in meno di un secondo.
 * Controlla che le pagine:
 *  - non carichino niente da internet (niente script, fogli di stile, immagini, font o @import esterni),
 *    così si leggono anche dentro l'app senza rete e non mandano l'indirizzo IP a nessuno;
 *  - abbiano i collegamenti interni giusti (privacy <-> crediti);
 *  - contengano le parti obbligatorie (informativa IT e EN; testi completi di MIT, OFL 1.1 e Apache 2.0).
 * I segnaposto ancora da compilare ([NOME ...], [EMAIL ...], BOZZA) si stampano come "DA COMPLETARE";
 * con ND_STORE_STRICT=1 diventano controlli falliti (come in tests/assuntina-store.cjs).
 * Uso: node tests/assuntina-pagine.cjs
 */
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const STRICT=process.env.ND_STORE_STRICT==='1';
let ok=0,ko=0;const todo=[];
function check(nome,cond,info){if(cond){ok++;console.log('ok   '+nome)}else{ko++;console.log('FALLITO '+nome+(info?' — '+info:''))}}
function leggi(rel){const f=path.join(ROOT,rel);return fs.existsSync(f)?fs.readFileSync(f,'utf8'):null}
function senzaRete(nome,h){
 const esterni=[];
 const re=/<(script|link|img|iframe|audio|video|source|object|embed)\b[^>]*>/gi;let m;
 while((m=re.exec(h))){const tag=m[0];if(/^<script/i.test(tag)){esterni.push(tag.slice(0,80));continue}
  const u=/(?:src|href|data)\s*=\s*["']([^"']+)["']/i.exec(tag);if(u&&/^(https?:)?\/\//i.test(u[1]))esterni.push(tag.slice(0,80))}
 const css=(h.match(/<style[^>]*>[\s\S]*?<\/style>/gi)||[]).join('')+(h.match(/style\s*=\s*"[^"]*"/gi)||[]).join('');
 if(/@import/i.test(css))esterni.push('@import');
 const urls=css.match(/url\(\s*['"]?([^)'"]+)/gi)||[];for(const x of urls)if(/(https?:)?\/\//i.test(x))esterni.push(x);
 check(nome+': nessuna risorsa da internet né script',esterni.length===0,esterni.join(' | '));
}
function collegamenti(nome,rel,h){
 const dir=path.dirname(path.join(ROOT,rel));const rotti=[];
 const re=/href\s*=\s*["']([^"']+)["']/gi;let m;
 while((m=re.exec(h))){const u=m[1];if(u.startsWith('#')){if(!h.includes('id="'+u.slice(1)+'"'))rotti.push(u);continue}
  if(/^(https?:|mailto:)/i.test(u))continue;
  if(!fs.existsSync(path.resolve(dir,u)))rotti.push(u)}
 check(nome+': collegamenti interni esistenti',rotti.length===0,rotti.join(', '));
}
function segnaposto(nome,h){const s=h.match(/\[(NOME|EMAIL|OWNER|CONTACT)[^\]]*\]|\bBOZZA\b/g);if(s){todo.push(nome+': '+[...new Set(s)].join(', '));if(STRICT)check(nome+': segnaposto compilati',false,[...new Set(s)].join(', '))}}

const pv=leggi('privacy/index.html');
check('privacy/index.html esiste',!!pv);
if(pv){
 senzaRete('privacy',pv);collegamenti('privacy','privacy/index.html',pv);
 check('privacy: versione italiana e inglese',/id="it"/.test(pv)&&/id="en"/.test(pv));
 check('privacy: data di aggiornamento',/Ultimo aggiornamento: \d+ \w+ \d{4}/.test(pv)&&/Last updated: \d+ \w+ \d{4}/.test(pv));
 check('privacy: dati raccolti, conservazione, cancellazione, diritti (Apple 5.1.1)',/Quali dati raccoglie/.test(pv)&&/come cancellare/i.test(pv)&&/I tuoi diritti/.test(pv)&&/Garante/.test(pv));
 check('privacy: viewport per il telefono e margini del notch',/name="viewport"/.test(pv)&&/safe-area-inset/.test(pv));
 segnaposto('privacy',pv);
}
const cr=leggi('crediti/index.html');
check('crediti/index.html esiste',!!cr);
if(cr){
 senzaRete('crediti',cr);collegamenti('crediti','crediti/index.html',cr);
 check('crediti: three.js con copyright e testo MIT',/three\.js/.test(cr)&&/Copyright © 2010-2021 three\.js authors/.test(cr)&&/Permission is hereby granted, free of charge/.test(cr));
 check('crediti: testo completo OFL 1.1',/SIL OPEN FONT LICENSE Version 1\.1/.test(cr)&&/5\) The Font Software, modified or unmodified/.test(cr));
 check('crediti: testo completo Apache 2.0',/Apache License/.test(cr)&&/END OF TERMS AND CONDITIONS/.test(cr));
 check('crediti: i quattro caratteri con il loro copyright',['Anton Project Authors','Bangers Project Authors','Barlow Project Authors','Astigmatic'].every(s=>cr.includes(s)));
 segnaposto('crediti',cr);
}
// I caratteri citati nei crediti devono essere quelli che il gioco usa davvero (se ne arriva uno nuovo, va aggiunto ai crediti).
const src=leggi('src/napoli-drive.html')||'';
const usati=['Anton','Bangers','Barlow Condensed','Special Elite'].filter(f=>new RegExp("['\"]"+f+"['\"]|family="+f.replace(' ','\\+')).test(src));
const g=src.match(/fonts\.googleapis\.com\/css2\?([^"']+)/);const nelLink=g?(g[1].match(/family=([^&:]+)/g)||[]).map(x=>x.slice(7).replace(/\+/g,' ')):[];
const mancano=nelLink.filter(f=>cr&&!cr.includes(f));
check('crediti: tutti i caratteri caricati dal gioco sono citati',mancano.length===0,'mancano: '+mancano.join(', '));
console.log('caratteri del gioco: '+(nelLink.join(', ')||'(nessun link a Google Fonts)')+'; usati nel codice: '+usati.join(', '));
for(const t of todo)console.log('DA COMPLETARE '+t);
console.log(`\n${ok} controlli ok, ${ko} falliti`+(todo.length&&!STRICT?' (segnaposto da compilare: vedi DA COMPLETARE)':''));
process.exitCode=ko?1:0;

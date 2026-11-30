// Nomi propri fuori dalla tabella NOMI (Rafele, decisione 0004). Non modifica niente.
// Uso: node tools/nomi.mjs              conteggio per nome e per zona (misura del collegamento: obiettivo 0)
//      node tools/nomi.mjs --max N      esce con 1 se fuori dalla tabella ce ne sono più di N (per npm run check)
// Conta solo il codice: righe di commento (// e <!-- -->) escluse. Un nome lungo copre i più corti dentro di lui
// ("Autobus ANM" non conta anche come "ANM").
import {readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const righe=readFileSync(join(ROOT,'src/napoli-drive.html'),'utf8').split('\n');
const i0=righe.findIndex(r=>/^const NOMI=\{/.test(r));
if(i0<0){console.log('nomi: tabella NOMI non trovata in src/napoli-drive.html');process.exit(1)}
let i1=i0;while(i1<righe.length&&!/\};\s*$/.test(righe[i1]))i1++;
const NOMI=Function('return '+righe.slice(i0,i1+1).join('\n').replace(/^const NOMI=/,'').replace(/;\s*$/,''))();
const voci=Object.entries(NOMI).filter(([,v])=>typeof v==='string').sort((a,b)=>b[1].length-a[1].length);
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
let zona='(inizio)';const conta={},dove={};
righe.forEach((r,i)=>{
 const z=r.match(/\/\/ =+ (.+?) =+/);if(z)zona=z[1].trim();
 if(i>=i0&&i<=i1)return;
 const t=r.trim();if(t.startsWith('//')||t.startsWith('<!--')||t.startsWith('*')||t.startsWith('/*'))return;
 let s=r;
 for(const [k,v] of voci){const re=new RegExp('(?<![\\p{L}\\p{N}])'+esc(v)+'(?![\\p{L}\\p{N}])','gu');
  s=s.replace(re,m=>{conta[k]=(conta[k]||0)+1;(dove[k]=dove[k]||{})[zona]=(dove[k][zona]||0)+1;return '\u0000'.repeat(m.length)})}
});
const tot=Object.values(conta).reduce((a,b)=>a+b,0);
for(const k of Object.keys(conta).sort((a,b)=>conta[b]-conta[a]))console.log(String(conta[k]).padStart(4)+'  '+k.padEnd(18)+Object.entries(dove[k]).map(([z,n])=>z.slice(0,28)+':'+n).join(' | '));
console.log('nomi propri fuori dalla tabella: '+tot+' (obiettivo 0), '+voci.length+' nomi nella tabella');
const mi=process.argv.indexOf('--max');
if(mi>0&&tot>+process.argv[mi+1]){console.log('FALLITO: più di '+process.argv[mi+1]+' (qualcuno ha scritto un nome proprio fuori dalla tabella: usa NOMI o conNomi)');process.exitCode=1}

// npm run check (Rafele, passo 0 della decisione 0001; regola C3). NON modifica nessun file del progetto.
// Uso: npm run check                 sintassi + build di prova + tutte le prove di tests/stabili.txt
//      npm run check -- --veloce     sintassi + build di prova + solo le prove "veloce" (meno di 2 minuti: prima di lasciare il lucchetto)
//      npm run check -- fumo.cjs     solo le prove dell'elenco il cui nome contiene "fumo.cjs"
// Esito 0 = tutto verde, 1 = qualcosa è fallito (il riepilogo in fondo dice cosa).
import {readFileSync,mkdtempSync,mkdirSync,cpSync,symlinkSync,rmSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2),veloce=args.includes('--veloce'),filtro=args.filter(a=>!a.startsWith('--'));
const T0=Date.now(),sec=t=>((Date.now()-t)/1000).toFixed(0)+' s',esiti=[];
const segna=(nome,ok,extra='')=>{esiti.push({nome,ok});console.log((ok?'OK      ':'FALLITO ')+nome+(extra?' — '+extra:''))};
const tmp=mkdtempSync(join(tmpdir(),'nd-check-'));
try{
 // 0) chi tiene il lucchetto (solo informazione: se è di un altro, il gioco può essere a metà lavoro)
 const lk=spawnSync('bash',[join(ROOT,'tools/lucchetto.sh'),'stato'],{encoding:'utf8'});
 console.log((lk.stdout||lk.stderr||'').trim()||'lucchetto: stato sconosciuto');
 // 1) sintassi di tutti gli script, nel sorgente e in index.html
 for(const f of ['src/napoli-drive.html','index.html']){
  const h=readFileSync(join(ROOT,f),'utf8'),re=/<script>([\s\S]*?)<\/script>/g,err=[];let m,i=0;
  while((m=re.exec(h))){i++;try{new Function(m[1])}catch(e){err.push('script '+i+': '+e.message)}}
  segna('sintassi '+f+' ('+i+' script)',!err.length,err.join('; '));
 }
 // 1b) passo 1 della 0001: il sorgente diviso in fette e rimesso insieme deve tornare identico al byte
 const fp=spawnSync(process.execPath,[join(ROOT,'tools/fette.cjs'),'prova'],{encoding:'utf8'});
 segna('fette: divisione senza perdite (passo 1 della 0001)',fp.status===0,fp.status===0?'':((fp.stdout||'')+(fp.stderr||'')).trim().split('\n').slice(-2).join(' | '));
 // 1c) modelli 3D dei veicoli (decisione 0005): elenco assets/veicoli/modelli.js e file .ndm allineati ai sorgenti e validi, senza Blender
 const mv=spawnSync(process.execPath,[join(ROOT,'tools/modelli.mjs'),'--verifica'],{encoding:'utf8'});
 segna('modelli dei veicoli (tools/modelli.mjs --verifica)',mv.status===0,mv.status===0?'':((mv.stdout||'')+(mv.stderr||'')).trim().split('\n').slice(-3).join(' | '));
 // 2) build di prova in una copia leggera (regola F3) e confronto al byte con index.html (regola B4)
 const t=Date.now(),cp=join(tmp,'build');mkdirSync(cp);
 cpSync(join(ROOT,'src'),join(cp,'src'),{recursive:true});
 for(const f of ['build.mjs','package.json'])cpSync(join(ROOT,f),join(cp,f));
 cpSync(join(ROOT,'assets/veicoli'),join(cp,'assets/veicoli'),{recursive:true});
 symlinkSync(join(ROOT,'node_modules'),join(cp,'node_modules'));
 const b=spawnSync(process.execPath,['build.mjs'],{cwd:cp,encoding:'utf8'});
 if(b.status!==0)segna('build',false,(b.stderr||b.stdout).trim().split('\n').slice(-3).join(' | '));
 else{const uguale=readFileSync(join(cp,'index.html')).equals(readFileSync(join(ROOT,'index.html')));
  segna('build ('+b.stdout.trim()+', '+sec(t)+')',true);
  // NDM2 (Rafele, decisione 0005): i modelli stanno fuori da index.html; il file deve restare sotto 2,5 MB
  const kb=readFileSync(join(cp,'index.html')).length,LIM=2.5*1024*1024;segna('index.html sotto 2,5 MB ('+(kb/1048576).toFixed(2)+' MB)',kb<=LIM,kb<=LIM?'':'troppo grande: i modelli vanno in assets/veicoli/*.ndm (npm run modelli)');
  segna('index.html aggiornato (uguale al build del sorgente)',uguale,uguale?'':'lancia "npm run build" con il lucchetto (regola B4); se il lucchetto è di un altro, può essere a metà lavoro');}
 // 3) prove dell'elenco tests/stabili.txt (le tiene Peppe, regola C9)
 const elenco=readFileSync(join(ROOT,'tests/stabili.txt'),'utf8').split('\n').map(r=>r.replace(/#.*/,'').trim()).filter(Boolean)
  .map(r=>{const p=r.split(/\s+/),v=p[0]==='veloce';if(v)p.shift();return{v,file:p[0],arg:p.slice(1),nome:p.join(' ')}})
  .filter(p=>(!veloce||p.v)&&(!filtro.length||filtro.some(f=>p.nome.includes(f))));
 const shots=process.env.ND_SHOTS||join(tmp,'foto');mkdirSync(shots,{recursive:true});
 for(const p of elenco){
  const f=join(ROOT,'tests',p.file);
  if(!existsSync(f)){segna(p.nome,false,'file mancante');continue}
  const t=Date.now(),r=spawnSync(p.file.endsWith('.sh')?'bash':process.execPath,[f,...p.arg],{cwd:ROOT,encoding:'utf8',timeout:600000,env:{...process.env,ND_SHOTS:shots}});
  const ok=r.status===0,out=((r.stdout||'')+(r.stderr||'')).trim().split('\n');
  segna(p.nome+' ('+sec(t)+')',ok,ok?'':(r.error?String(r.error.message):'esito '+r.status));
  if(!ok)console.log(out.slice(-12).map(l=>'   | '+l).join('\n'));
 }
}finally{rmSync(tmp,{recursive:true,force:true})}
const ko=esiti.filter(e=>!e.ok);
console.log('---\nCHECK '+(ko.length?'FALLITO':'OK')+(veloce?' (veloce)':'')+': '+(esiti.length-ko.length)+'/'+esiti.length+' verdi in '+sec(T0)+(ko.length?'\n'+ko.map(e=>'  FALLITO '+e.nome).join('\n'):''));
process.exitCode=ko.length?1:0;

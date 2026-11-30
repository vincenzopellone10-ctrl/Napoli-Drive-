// Fette del sorgente (Rafele, decisione 0001, passo 1; si esegue a fine giro, decisione 0003-4B).
// Oggi il gioco è src/napoli-drive.html. Al passo 1 diventa src/index.html (pagina) + src/stile.css + src/avvio/*.js
// + src/gioco/NN-zona.js (una fetta per zona "// ===== NOME =====") + src/fette.json (l'ordine). Rimesse insieme
// danno il file di oggi IDENTICO AL BYTE. Chi deve leggere il sorgente intero usa leggi(): funziona prima e dopo.
// Uso: node tools/fette.cjs prova            divide in una cartella temporanea, rimette insieme e confronta (non scrive niente)
//      node tools/fette.cjs sintassi         controlla la sintassi di tutti gli script del sorgente intero
//      node tools/fette.cjs dividi CARTELLA  scrive le fette (solo in una cartella vuota o nuova)
//      node tools/fette.cjs unisci CARTELLA [USCITA]   rimette insieme le fette (senza USCITA: sullo schermo)
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.resolve(__dirname,'..');
const UNICO='src/napoli-drive.html',INDICE='src/fette.json';
const segno=f=>'@@FETTA '+f+'@@';
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’']/g,'').split(/[:(,]/)[0].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'zona';

// Divide il testo della pagina: {pagina, fette:[{file,testo}], gioco:[file...]}. Le parti piccole restano nella pagina.
function dividi(html){
 const fette=[],gioco=[];let pagina=html;
 const metti=(da,a,file)=>{fette.push({file,testo:pagina.slice(da,a)});pagina=pagina.slice(0,da)+segno(file)+pagina.slice(a)};
 const st=pagina.indexOf('<style>'),stf=pagina.indexOf('</style>',st);
 if(st<0||stf<0)throw new Error('manca <style>');
 metti(st+7,stf,'stile.css');
 // script senza src su più righe: 1 = errori, 2 = intro, 3 = il gioco; quelli di una riga (CDN di riserva) restano nella pagina
 const blocchi=[];const re=/<script>([\s\S]*?)<\/script>/g;let m;
 while((m=re.exec(pagina)))blocchi.push({da:m.index+8,a:m.index+8+m[1].length,righe:m[1].includes('\n')});
 const grandi=blocchi.filter(b=>b.righe);
 if(grandi.length!==3)throw new Error('attesi 3 script su più righe (errori, intro, gioco), trovati '+grandi.length);
 const [b1,b2,b3]=grandi,testoGioco=pagina.slice(b3.da,b3.a);
 // dal fondo, così le posizioni dei blocchi prima non cambiano
 metti(b3.da,b3.a,'gioco');metti(b2.da,b2.a,'avvio/intro.js');metti(b1.da,b1.a,'avvio/errori.js');
 fette.splice(fette.findIndex(f=>f.file==='gioco'),1);
 // il gioco si taglia all'inizio di ogni riga "// ===== NOME =====" e prima della chiusura finale "})()}catch"
 const tagli=[0];const rz=/^\/\/ =+ (.+?) =+/gm;const nomi=['preludio'];
 while((m=rz.exec(testoGioco))){tagli.push(m.index);nomi.push(m[1])}
 const ch=testoGioco.lastIndexOf('\n})()}catch(');if(ch>tagli[tagli.length-1]){tagli.push(ch+1);nomi.push('chiusura')}
 tagli.push(testoGioco.length);
 for(let i=0;i<nomi.length;i++){const file='gioco/'+String(i).padStart(2,'0')+'-'+slug(nomi[i])+'.js';gioco.push(file);fette.push({file,testo:testoGioco.slice(tagli[i],tagli[i+1])})}
 return{pagina,fette,gioco};
}
function unisciParti(pagina,leggiFetta,gioco){
 return pagina.replace(/@@FETTA ([^@]+)@@/g,(a,f)=>f==='gioco'?gioco.map(leggiFetta).join(''):leggiFetta(f));
}
// Rimette insieme le fette di una cartella (con fette.json)
function unisci(dir){
 const ind=JSON.parse(fs.readFileSync(path.join(dir,'fette.json'),'utf8'));
 return unisciParti(fs.readFileSync(path.join(dir,ind.pagina),'utf8'),f=>fs.readFileSync(path.join(dir,f),'utf8'),ind.gioco);
}
// Sorgente intero del progetto: le fette se c'è src/fette.json, altrimenti il file unico di oggi.
function leggi(root=ROOT){return fs.existsSync(path.join(root,INDICE))?unisci(path.join(root,'src')):fs.readFileSync(path.join(root,UNICO),'utf8')}
function scrivi(dir,d){
 if(fs.existsSync(dir)&&fs.readdirSync(dir).some(f=>['index.html','stile.css','fette.json','avvio','gioco'].includes(f)))throw new Error(dir+' contiene già delle fette: non sovrascrivo');
 for(const f of d.fette){const p=path.join(dir,f.file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,f.testo)}
 fs.writeFileSync(path.join(dir,'index.html'),d.pagina);
 fs.writeFileSync(path.join(dir,'fette.json'),JSON.stringify({nota:'Ordine delle fette del gioco (tools/fette.cjs). Una fetta nuova si aggiunge qui.',pagina:'index.html',gioco:d.gioco},null,1)+'\n');
}
function sintassi(html){const err=[];const re=/<script>([\s\S]*?)<\/script>/g;let m,i=0;while((m=re.exec(html))){i++;try{new Function(m[1])}catch(e){err.push('script '+i+': '+e.message)}}return{n:i,err}}
module.exports={dividi,unisci,leggi,sintassi,ROOT};

if(require.main===module){
 const [cmd,a,b]=process.argv.slice(2);
 try{
  if(cmd==='prova'){
   const html=leggi(),d=dividi(html),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nd-fette-'));
   try{scrivi(tmp,d);const r=unisci(tmp),ok=r===html;
    for(const f of d.fette){const t=f.testo;console.log(String(t.split('\n').length-1).padStart(5)+' righe '+(t.length/1024).toFixed(1).padStart(6)+' KB  '+f.file)}
    console.log('pagina '+(d.pagina.length/1024).toFixed(1)+' KB; '+d.gioco.length+' fette del gioco; rimesse insieme: '+(ok?'IDENTICHE al byte':'DIVERSE'));
    process.exitCode=ok?0:1}finally{fs.rmSync(tmp,{recursive:true,force:true})}
  }else if(cmd==='sintassi'){const s=sintassi(leggi());console.log(s.err.length?s.err.join('\n'):'sintassi ok ('+s.n+' script)');process.exitCode=s.err.length?1:0}
  else if(cmd==='dividi'&&a){const html=leggi(),d=dividi(html);scrivi(path.resolve(a),d);
   if(unisci(path.resolve(a))!==html)throw new Error('le fette rimesse insieme non sono identiche: non usarle');console.log('fette scritte in '+a+': '+d.fette.length+' file, identiche al byte')}
  else if(cmd==='unisci'&&a){const r=unisci(path.resolve(a));if(b)fs.writeFileSync(b,r);else process.stdout.write(r)}
  else{console.log(fs.readFileSync(__filename,'utf8').split('\n').slice(0,8).join('\n'));process.exitCode=2}
 }catch(e){console.error('fette: '+e.message);process.exitCode=1}
}

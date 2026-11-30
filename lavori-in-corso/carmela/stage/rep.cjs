// uso: node rep.cjs file.html sostituzioni.cjs  -> ogni [vecchio,nuovo] deve comparire una sola volta
const fs=require('fs');const f=process.argv[2],R=require(require('path').resolve(process.argv[3]));let s=fs.readFileSync(f,'utf8'),bad=0;
for(const [a,b] of R){const n=s.split(a).length-1;if(n!==1){console.log('NON UNICO ('+n+'): '+a.slice(0,90));bad=1;continue}s=s.replace(a,()=>b)}
if(bad){process.exitCode=1;console.log('niente scritto')}else{fs.writeFileSync(f,s);console.log('ok: '+R.length+' sostituzioni')}

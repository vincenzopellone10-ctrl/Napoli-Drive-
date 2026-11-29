// Costruisce index.html compresso a partire da src/napoli-drive.html
// Uso: npm install && npm run build
import {readFileSync,writeFileSync} from 'node:fs';
import {minify} from 'terser';
const src=readFileSync('src/napoli-drive.html','utf8');
let out='',last=0;const re=/<script>([\s\S]*?)<\/script>/g;let m;
while((m=re.exec(src))){out+=src.slice(last,m.index);const r=await minify(m[1],{ecma:2020,compress:{passes:2},mangle:true,format:{comments:false}});out+='<script>'+r.code+'</script>';last=re.lastIndex}
out+=src.slice(last);
out=out.replace(/<style>([\s\S]*?)<\/style>/g,(a,c)=>'<style>'+c.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s*\n\s*/g,'').replace(/\s*([{};,>])\s*/g,'$1').replace(/;}/g,'}')+'</style>');
out=out.replace(/<!--(?! Napoli)[\s\S]*?-->/g,'').replace(/>\s*\n\s*</g,'><');
writeFileSync('index.html',out);
const k=n=>(n/1024).toFixed(0)+' KB';console.log('sorgente',k(src.length),'-> index.html',k(out.length));

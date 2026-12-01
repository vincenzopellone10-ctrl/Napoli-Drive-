#!/bin/bash
# rigenera wt/src dal file base + wa.js + ci.js + p5
cd "$(dirname "$0")"
python3 - <<'PY'
ns={};exec(open('p5.py').read(),ns);R=ns['R']
code=open('wa.js').read()+open('ci.js').read()
R[0]=(R[0][0],code+"// ================= AVVIO =================",1)
s=open('base.html').read()
for a,b,n in R:
  assert s.count(a)==n,a[:60]; s=s.replace(a,b)
ns={};exec(open('p6.py').read(),ns)
for a,b,n in ns['R']:
  assert s.count(a)==n,a[:60]; s=s.replace(a,b)
open('wt/src/napoli-drive.html','w').write(s)
PY
node -e 'const h=require("fs").readFileSync("wt/src/napoli-drive.html","utf8");const re=/<script>([\s\S]*?)<\/script>/g;let m,i=0;while((m=re.exec(h))){i++;try{new Function(m[1])}catch(e){console.log("script",i,e.message);process.exitCode=1}}'

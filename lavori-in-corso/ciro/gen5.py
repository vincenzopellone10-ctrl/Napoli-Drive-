ns={};exec(open('p5.py',encoding='utf8').read(),ns);R=ns['R']
code=open('wa.js',encoding='utf8').read()+open('ci.js',encoding='utf8').read()
assert R[0][0]=="// ================= AVVIO ================="
R[0]=(R[0][0],code+"// ================= AVVIO =================",1)
open('p5.py','w',encoding='utf8').write('R='+repr(R)+'\n');print('p5 rigenerato')

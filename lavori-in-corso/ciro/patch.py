# Uso: python3 -I patch.py FILE_DATI.py FILE_DA_MODIFICARE
# FILE_DATI.py definisce R=[(vecchio,nuovo,quante_volte),...]; ogni vecchio deve comparire esattamente quante_volte.
import sys
ns={}
exec(open(sys.argv[1],encoding='utf8').read(),ns)
f=sys.argv[2];s=open(f,encoding='utf8').read()
for i,(a,b,n) in enumerate(ns['R']):
    c=s.count(a)
    if c!=n:
        print('ERRORE sostituzione',i,'trovate',c,'attese',n,':',a[:90]);sys.exit(1)
    s=s.replace(a,b)
open(f,'w',encoding='utf8').write(s);print('ok',len(ns['R']),'sostituzioni in',f)

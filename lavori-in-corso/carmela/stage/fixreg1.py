p='/home/user/Napoli-Drive-/rapporti/registro-lavori.md';s=open(p).read()
a='- Controllo prima di lasciare il lucchetto (regola C3), `npm run check -- --veloce`: \n'
assert s.count(a)==1,s.count(a)
s=s.replace(a,'- Controllo prima di lasciare il lucchetto (regola C3), `npm run check -- --veloce`: "CHECK OK (veloce): 8/8 verdi in 51 s". Dopo il rilascio, una volta su src e su index: interfaccia 55/55 e 55/55, scommesse 28/28 e 28/28, 0 errori. (Riga completata con un secondo lucchetto: il primo filtro non aveva letto il riepilogo.)\n')
open(p,'w').write(s);print('ok')

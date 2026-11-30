#!/bin/bash
# uso: applica.sh N prova1.cjs prova2.cjs ...  (dentro "tools/lucchetto.sh esegui carmela"): patch pN, prove in tests/, controllo veloce, voce regN.md; se il controllo fallisce rimette tutto com'era
N=$1;shift;ST=/tmp/claude-0/-home-user-Napoli-Drive-/942f74cc-604b-510e-8b77-60daf252b4be/scratchpad/carmela/stage
cd /home/user/Napoli-Drive- || exit 1
cmp -s src/napoli-drive.html $ST/base$N.html || echo "base cambiata: la patch si applica sulle righe che non sono cambiate (applica rifiuta i conflitti)"
cp src/napoli-drive.html $ST/pre$N.html; cp index.html $ST/pre$N-index.html; mkdir -p $ST/pre$N-tests; for t in "$@";do [ -f tests/$t ] && cp tests/$t $ST/pre$N-tests/;done
tools/lucchetto.sh applica carmela $ST/p$N.patch || { echo "PATCH RIFIUTATA"; exit 1; }
for t in "$@";do cp $ST/tests/$t tests/$t;done
if ! npm run check -- --veloce > $ST/check$N.log 2>&1; then echo "CONTROLLO FALLITO: rimetto com'era";tail -15 $ST/check$N.log
 cp $ST/pre$N.html src/napoli-drive.html; cp $ST/pre$N-index.html index.html;for t in "$@";do if [ -f $ST/pre$N-tests/$t ];then cp $ST/pre$N-tests/$t tests/$t;else rm -f tests/$t;fi;done;exit 1;fi
cat $ST/reg$N.md >> rapporti/registro-lavori.md
echo "- Controllo prima di lasciare il lucchetto (regola C3), \`npm run check -- --veloce\`: $(grep -iE 'riepilogo|tutto verde|fallit' $ST/check$N.log | tail -2 | tr '\n' ' ')" >> rapporti/registro-lavori.md
echo FATTO

#!/bin/bash
# uso: cinque.sh file.html prova1 prova2 ... -> ogni prova 5 volte di fila, riepilogo per riga
F=$1;shift;cd /tmp/claude-0/-home-user-Napoli-Drive-/942f74cc-604b-510e-8b77-60daf252b4be/scratchpad/carmela/stage/tests
for t in "$@";do ok=0;for i in 1 2 3 4 5;do r=$(node $t $F /tmp/claude-0/-home-user-Napoli-Drive-/942f74cc-604b-510e-8b77-60daf252b4be/scratchpad/carmela/foto c5 2>&1|grep -E 'Riepilogo|FALLITO|ERRORE');echo "$t giro $i: $r";echo "$r"|grep -q ' 0 falliti, 0 errori'&&ok=$((ok+1));done;echo "== $t: $ok/5";done

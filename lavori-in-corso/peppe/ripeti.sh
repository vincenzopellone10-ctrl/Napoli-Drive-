#!/bin/bash
# uso: ripeti.sh ETICHETTA N prova.cjs [argomenti...]  -> scrive log e una riga di riepilogo per giro
SP=/tmp/claude-0/-home-user-Napoli-Drive-/942f74cc-604b-510e-8b77-60daf252b4be/scratchpad/peppe
lab=$1; n=$2; shift 2
cd /home/user/Napoli-Drive-
for i in $(seq 1 $n); do
  t0=$(date +%s)
  ND_SHOTS=$SP/foto node "$@" > $SP/log/$lab-$i.log 2>&1; rc=$?
  echo "$lab giro $i: rc=$rc $(( $(date +%s)-t0 ))s $(grep -E '^Riepilogo' $SP/log/$lab-$i.log) | $(grep -E 'FALLITO|ERRORE' $SP/log/$lab-$i.log | head -3 | tr '\n' ' ')" >> $SP/log/riepilogo.txt
done

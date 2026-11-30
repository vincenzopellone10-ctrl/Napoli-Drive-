#!/usr/bin/env bash
# Prova di tools/lucchetto.sh (Rafele). Lavora in una radice finta: non tocca mai il lucchetto vero del progetto.
# Uso: bash tests/lucchetto-prova.sh   (circa 15 s; esce con 1 se un controllo fallisce)
set -u
PROG="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
L="$PROG/tools/lucchetto.sh"
R=$(mktemp -d); trap 'rm -rf "$R"' EXIT
mkdir -p "$R/.claude" "$R/rapporti" "$R/src" "$R/tools"
cp "$PROG/build.mjs" "$PROG/package.json" "$R/"; ln -s "$PROG/node_modules" "$R/node_modules"
printf '<html><body><script>\nvar a=1;\nvar b=2;\nvar c=3;\nvar d=4;\nvar e=5;\nvar f=6;\nvar g=7;\n</script></body></html>\n' > "$R/src/napoli-drive.html"
printf '# Registro\n\n## prova\n- Lucchetto: PRESA-rafele–RIL-rafele\n- Altro: RIL-ciro resta\n' > "$R/rapporti/registro-lavori.md"
export LUCCHETTO_RADICE="$R"
OK=0; KO=0; D="$R/.claude/lock-napoli-drive"; LOG="$R/rapporti/registro-lucchetto.log"
c(){ if eval "$2"; then OK=$((OK+1)); echo "  ok   $1"; else KO=$((KO+1)); echo "  FALLITO $1"; fi; }
q(){ "$L" "$@" >/dev/null 2>&1; }

echo "1. prendi e lascia"
q stato; c "libero all'inizio (esito 0)" '[ $? = 0 ]'
q prendi rafele; c "rafele prende" '[ $? = 0 ] && grep -q "^rafele [0-9]* [0-9][0-9]:[0-9][0-9] pid=" "$D/owner"'
q prendi ciro; c "ciro non lo prende (esito 1)" '[ $? = 1 ] && grep -q "^rafele " "$D/owner"'
q stato; c "stato dice occupato (esito 1)" '[ $? = 1 ]'
q lascia ciro; c "ciro non può lasciare quello di rafele" '[ $? = 1 ] && [ -d "$D" ]'
q prendi rafele; c "prendi di nuovo il proprio: esito 0, resta suo" '[ $? = 0 ] && grep -q "^rafele " "$D/owner"'
q lascia rafele; c "rafele lascia" '[ $? = 0 ] && [ ! -d "$D" ]'
c "ore vere nel registro al posto dei segnaposto" 'grep -qE "Lucchetto: [0-9]{2}:[0-9]{2}–[0-9]{2}:[0-9]{2}$" "$R/rapporti/registro-lavori.md" && grep -q "RIL-ciro resta" "$R/rapporti/registro-lavori.md"'
c "presa e rilascio nel log" 'grep -q " presa rafele" "$LOG" && grep -q " rilascio rafele (presa " "$LOG"'
q lascia rafele; c "lascia senza lucchetto: esito 1" '[ $? = 1 ]'
q prendi pippo; c "nome sconosciuto rifiutato (esito 64)" '[ $? = 64 ] && [ ! -d "$D" ]'

echo "2. gara: 12 agenti insieme"
for n in marettiell giuann gennaro ciro salvatore carmela pasquale totonno nunzia peppe rafele assuntina; do ( "$L" prendi $n >/dev/null 2>&1 && echo $n >> "$R/vinti" ) & done; wait
c "uno solo vince" '[ "$(wc -l < "$R/vinti")" = 1 ] && grep -q "^$(cat "$R/vinti") " "$D/owner"'
q lascia "$(cat "$R/vinti")"; c "il vincitore lascia" '[ ! -d "$D" ]'

echo "3. esegui"
q esegui peppe 'echo dentro > "$LUCCHETTO_RADICE/x"; grep -q "^peppe " "$LUCCHETTO_RADICE/.claude/lock-napoli-drive/owner"'
c "esegue con il lucchetto preso e lo lascia" '[ $? = 0 ] && [ -f "$R/x" ] && [ ! -d "$D" ]'
q esegui peppe 'exit 7'; c "comando fallito: esito 7 e lucchetto lasciato" '[ $? = 7 ] && [ ! -d "$D" ] && grep -q "esegui, esito 7" "$LOG"'
q esegui peppe false; c "più argomenti (senza shell): esito 1 e lasciato" '[ $? = 1 ] && [ ! -d "$D" ]'
q prendi ciro; q esegui peppe 'touch "$LUCCHETTO_RADICE/y"'; c "occupato da ciro: esegui non parte (esito 1)" '[ $? = 1 ] && [ ! -f "$R/y" ] && grep -q "^ciro " "$D/owner"'
q esegui ciro 'true'; c "esegui con il lucchetto già tuo: non lo lascia" '[ $? = 0 ] && grep -q "^ciro " "$D/owner"'
q lascia ciro
"$L" esegui nunzia 'sleep 30' >/dev/null 2>&1 & P=$!; sleep 1
c "durante esegui il proprietario è nunzia con il pid" 'grep -q "^nunzia .* pid=$P" "$D/owner"'
LUCCHETTO_ORFANO_MIN=0 q libera peppe; c "libera rifiutato se il comando è ancora vivo" '[ $? = 1 ] && [ -d "$D" ]'
T0=$(date +%s); kill -TERM $P; wait $P 2>/dev/null; c "TERM a esegui: lucchetto lasciato subito (esito 143)" '[ $? = 143 ] && [ ! -d "$D" ] && [ $(( $(date +%s) - T0 )) -lt 10 ]'
# set -m: senza, un comando lanciato con & ignora Ctrl-C (SIGINT) e la prova non varrebbe niente.
# Se questa shell ignora già SIGINT (per esempio la prova lanciata dentro "esegui"), nessun figlio può riattivarlo: si salta e si dice.
if (( $(( 16#$(awk '/^SigIgn/{print $2}' /proc/$$/status) )) & 2 )); then echo "  saltato Ctrl-C a esegui: questa shell ignora SIGINT (lanciata dentro esegui o con &)"
else set -m; T0=$(date +%s); "$L" esegui nunzia 'sleep 30' >/dev/null 2>&1 & P=$!; sleep 1; kill -INT $P; wait $P 2>/dev/null; E=$?; set +m
c "Ctrl-C a esegui: lucchetto lasciato subito (esito 130)" '[ $E = 130 ] && [ ! -d "$D" ] && [ $(( $(date +%s) - T0 )) -lt 10 ]'; fi

echo "4. lucchetto orfano"
"$L" esegui totonno 'echo $$ > "$LUCCHETTO_RADICE/figlio"; exec sleep 30' >/dev/null 2>&1 & P=$!; sleep 1; kill -KILL $P; wait $P 2>/dev/null; kill "$(cat "$R/figlio")" 2>/dev/null
c "KILL: il lucchetto resta orfano" '[ -d "$D" ] && grep -q "^totonno " "$D/owner"'
q libera peppe; c "libera rifiutato prima di 30 minuti" '[ $? = 1 ] && [ -d "$D" ]'
q libera totonno; c "il proprietario non usa libera" '[ $? = 1 ] && [ -d "$D" ]'
LUCCHETTO_ORFANO_MIN=0 q libera peppe 'totonno fermo per limite'; c "libera dopo il tempo minimo" '[ $? = 0 ] && [ ! -d "$D" ]'
c "liberazione scritta nel log con motivo" 'grep -q "liberato lucchetto di totonno (presa .* liberato da peppe .*: totonno fermo per limite" "$LOG"'
mkdir "$D"; echo "ciro $(( $(date +%s) - 1900 ))" > "$D/owner"
q libera peppe; c "vecchio formato a mano, 31 minuti: liberato" '[ $? = 0 ] && [ ! -d "$D" ]'
mkdir "$D"; touch -d '-40 min' "$D"
q libera peppe; c "senza proprietario (età dalla cartella, 40 min): liberato" '[ $? = 0 ] && [ ! -d "$D" ]'

echo "5. patch"
S="$R/src/napoli-drive.html"; B="$R/base.html"; M="$R/mio.html"; cp "$S" "$B"; sed 's/var c=3;/var c=33;/' "$B" > "$M"
"$L" diff src/napoli-drive.html "$B" "$M" > "$R/p.patch"; c "diff crea la patch" '[ $? = 0 ] && grep -q "^+++ b/src/napoli-drive.html" "$R/p.patch"'
q applica rafele "$R/p.patch"; c "applica senza lucchetto: rifiutata" '[ $? = 1 ] && grep -q "var c=3;" "$S"'
echo vecchio > "$R/index.html"
q esegui rafele "\"$L\" applica rafele \"$R/p.patch\""; c "applica dentro esegui: applicata e build fatto" '[ $? = 0 ] && grep -q "var c=33;" "$S" && grep -q "c=33" "$R/index.html" && [ ! -d "$D" ]'
sed 's/var c=3;/var c=99;/' "$B" > "$M"; "$L" diff src/napoli-drive.html "$B" "$M" > "$R/q.patch"; cp "$S" "$R/prima.html"
q esegui rafele "\"$L\" applica rafele \"$R/q.patch\""; c "conflitto (la riga è cambiata): rifiutata, file uguale" '[ $? = 3 ] && cmp -s "$S" "$R/prima.html" && [ ! -d "$D" ]'
cp "$S" "$B"; sed 's/var f=6;/var f=(;/' "$B" > "$M"; "$L" diff src/napoli-drive.html "$B" "$M" > "$R/r.patch"; cp "$R/index.html" "$R/index-prima.html"
q esegui rafele "\"$L\" applica rafele \"$R/r.patch\""; c "sintassi rotta: patch tolta, gioco e index come prima" '[ $? = 4 ] && cmp -s "$S" "$B" && cmp -s "$R/index.html" "$R/index-prima.html" && [ ! -d "$D" ]'
printf 'nuovo\n' > "$M"; "$L" diff tools/nuovo.txt - "$M" > "$R/n.patch"
q esegui rafele "\"$L\" applica rafele \"$R/n.patch\""; c "file nuovo con BASE '-'" '[ $? = 0 ] && grep -q nuovo "$R/tools/nuovo.txt"'

echo "6. storia"
c "storia di peppe" '"$L" storia peppe | grep -q "peppe"'

echo "Lucchetto: $OK ok, $KO falliti"
[ "$KO" = 0 ]

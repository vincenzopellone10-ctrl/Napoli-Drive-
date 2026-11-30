#!/usr/bin/env bash
# GUIDA (Rafele, decisione 0003-3A, regole B1 e B5). NOME = il tuo nome corto (rafele, ciro, peppe...).
#  1. Meglio di tutto: tools/lucchetto.sh esegui NOME 'comandi'  -> prende, esegue, rilascia SEMPRE (anche se falliscono).
#  2. A mano: tools/lucchetto.sh prendi NOME ... tools/lucchetto.sh lascia NOME  (lascia toglie solo il TUO lucchetto).
#  3. Patch: tools/lucchetto.sh diff src/napoli-drive.html BASE MIO > p.patch; con il lucchetto: applica NOME p.patch (rifiuta i conflitti).
#  4. Nel registro scrivi "Lucchetto: PRESA-NOME–RIL-NOME": al rilascio diventano le ore vere; ogni presa e rilascio va in rapporti/registro-lucchetto.log.
#  5. stato = chi lo tiene; libera NOME 'motivo' = toglie un lucchetto orfano (solo dopo 30 minuti, scritto nel log); storia NOME = le tue prese.
set -u
RADICE="${LUCCHETTO_RADICE:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
DIR="$RADICE/.claude/lock-napoli-drive"
OWN="$DIR/owner"
LOG="$RADICE/rapporti/registro-lucchetto.log"
REG="$RADICE/rapporti/registro-lavori.md"
SRC="src/napoli-drive.html"
LUNGO_MIN=10
ORFANO_MIN=30
# Il minimo per gli orfani si cambia solo nelle prove dello script (radice finta), mai nel progetto vero.
[ -n "${LUCCHETTO_RADICE:-}" ] && ORFANO_MIN="${LUCCHETTO_ORFANO_MIN:-$ORFANO_MIN}"
NOMI="marettiell giuann gennaro ciro salvatore carmela pasquale totonno nunzia peppe rafele assuntina sessione"

dire(){ printf 'lucchetto: %s\n' "$*"; }
errore(){ printf 'lucchetto: %s\n' "$*" >&2; }
ora(){ date '+%H:%M'; }
scrivi_log(){ mkdir -p "$(dirname "$LOG")" && printf '%s %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*" >> "$LOG"; }
uso(){ sed -n '2,7p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 2; }
nome_ok(){ case " $NOMI " in *" ${1:-} "*) return 0;; esac; errore "nome sconosciuto '${1:-}' (usa uno di: $NOMI)"; exit 64; }

# Serratura breve sulla cartella .claude (flock): presa, rilascio e liberazione non si accavallano mai.
serra(){ mkdir -p "$RADICE/.claude" && exec 9<"$RADICE/.claude" && flock -w 30 9 || { errore "serratura interna occupata da più di 30 s, riprova"; exit 1; }; }
apri(){ flock -u 9 2>/dev/null; exec 9<&-; }

# Legge il proprietario: imposta O_NOME, O_EPOCA, O_ORA, O_PID (formato "NOME EPOCA HH:MM pid=N"; vale anche il vecchio "NOME EPOCA").
leggi(){
  O_NOME=""; O_EPOCA=""; O_ORA=""; O_PID=""
  local riga=""; [ -f "$OWN" ] && riga=$(head -1 "$OWN" 2>/dev/null)
  read -r O_NOME O_EPOCA O_ORA O_PID <<<"$riga"
  case "$O_EPOCA" in ''|*[!0-9]*) O_EPOCA=$(stat -c %Y "$DIR" 2>/dev/null || date +%s);; esac
  case "$O_ORA" in [0-2][0-9]:[0-5][0-9]) ;; *) O_PID="$O_ORA"; O_ORA=$(date -d "@$O_EPOCA" '+%H:%M');; esac
  O_PID="${O_PID#pid=}"; case "$O_PID" in ''|*[!0-9]*) O_PID="";; esac
}
eta(){ echo $(( $(date +%s) - O_EPOCA )); }
vivo(){ [ -n "$O_PID" ] && [ -r "/proc/$O_PID/cmdline" ] && tr '\0' ' ' <"/proc/$O_PID/cmdline" | grep -q lucchetto; }
descrivi(){ leggi; local e; e=$(eta); dire "preso da ${O_NOME:-?} alle $O_ORA ($((e/60)) min $((e%60)) s)$(vivo && echo ", comando ancora in corso (pid $O_PID)")"; [ -f "$OWN" ] && sed -n '2p' "$OWN" | sed 's/^/lucchetto:   /'; }

# prendi: 0 = preso ora, 10 = era già tuo, 1 = è di un altro.
prendi(){
  local n=$1 cmd=${2:-} pid=${3:--}
  serra
  if mkdir "$DIR" 2>/dev/null; then
    printf '%s %s %s pid=%s\n' "$n" "$(date +%s)" "$(ora)" "$pid" > "$OWN"
    [ -n "$cmd" ] && printf 'comando: %s\n' "${cmd:0:200}" >> "$OWN"
    scrivi_log "presa $n${cmd:+ (esegui: ${cmd:0:120})}"
    apri; dire "preso da $n alle $(ora)"; return 0
  fi
  leggi; apri
  if [ "$O_NOME" = "$n" ]; then dire "è già tuo, dalle $O_ORA"; return 10; fi
  errore "occupato: non modificare niente"; descrivi >&2; return 1
}

# lascia: scrive le ore vere al posto di PRESA-NOME e RIL-NOME nel registro, scrive il log, toglie SOLO il proprio lucchetto.
lascia(){
  local n=$1 nota=${2:-}
  serra
  if [ ! -d "$DIR" ]; then apri; errore "nessun lucchetto da lasciare"; return 1; fi
  leggi
  if [ "$O_NOME" != "$n" ]; then apri; errore "non è tuo: non lo tocco"; descrivi >&2; return 1; fi
  local e r; e=$(eta); r=$(ora)
  if [ -f "$REG" ] && grep -qE "(PRESA|RIL)-$n\b" "$REG"; then sed -i -E "s/PRESA-$n\b/$O_ORA/g; s/RIL-$n\b/$r/g" "$REG"; dire "registro: ore $O_ORA–$r scritte nella tua voce"; fi
  local avviso=""; [ "$e" -gt $((LUNGO_MIN*60)) ] && avviso=" ATTENZIONE: oltre $LUNGO_MIN minuti (regola B1)"
  scrivi_log "rilascio $n (presa $O_ORA, $((e/60)) min $((e%60)) s${nota:+; $nota})$avviso"
  rm -rf "$DIR"; apri
  dire "lasciato da $n alle $r (tenuto $((e/60)) min $((e%60)) s)$avviso"; return 0
}

# libera: toglie il lucchetto di un altro rimasto orfano, solo dopo ORFANO_MIN minuti e se il suo comando non è più vivo.
libera(){
  local n=$1 motivo=${2:-"proprietario fermo (errore o limite di utilizzo)"}
  serra
  if [ ! -d "$DIR" ]; then apri; dire "nessun lucchetto: niente da liberare"; return 0; fi
  leggi
  if [ "$O_NOME" = "$n" ]; then apri; errore "è tuo: usa 'lascia $n'"; return 1; fi
  local e; e=$(eta)
  if [ "$e" -lt $((ORFANO_MIN*60)) ]; then apri; errore "troppo presto: ha $((e/60)) min, si può liberare dopo $ORFANO_MIN (tra $(( (ORFANO_MIN*60-e+59)/60 )) min)"; descrivi >&2; return 1; fi
  if vivo; then apri; errore "il comando di $O_NOME è ancora in corso (pid $O_PID): non lo tocco"; return 1; fi
  local frase="lucchetto di ${O_NOME:-?} (presa $O_ORA, $((e/60)) min fa) liberato da $n alle $(ora): $motivo"
  scrivi_log "liberato $frase"
  rm -rf "$DIR"; apri
  dire "$frase"
  dire "copia questa frase nella tua voce del registro (regola B5) e controlla 'git status --short': il suo lavoro può essere a metà"
  return 0
}

# esegui: prende, esegue, rilascia sempre (uscita normale, errore, Ctrl-C, TERM, HUP). Un solo argomento = comandi di shell.
esegui(){
  local n=$1; shift; [ $# -ge 1 ] || uso
  local r; prendi "$n" "$*" "$$"; r=$?
  [ "$r" = 1 ] && exit 1
  E_NOME=$n; E_MIO=$(( r == 0 )); FIGLIO=""
  trap 'fine_esegui' EXIT; trap 'exit 130' INT; trap 'exit 143' TERM; trap 'exit 129' HUP
  if [ $# -eq 1 ]; then bash -c "$1" & else "$@" & fi
  FIGLIO=$!; wait "$FIGLIO"; exit $?
}
fine_esegui(){
  local esito=$?; trap - EXIT INT TERM HUP
  if [ -n "$FIGLIO" ] && kill -0 "$FIGLIO" 2>/dev/null; then kill -TERM "$FIGLIO" 2>/dev/null; wait "$FIGLIO" 2>/dev/null; fi
  [ "$esito" != 0 ] && errore "il comando è finito con esito $esito"
  if [ "$E_MIO" = 1 ]; then lascia "$E_NOME" "esegui, esito $esito"; else dire "era già tuo prima di esegui: resta preso, ricordati di lasciarlo"; fi
  exit "$esito"
}

# diff: patch in formato git da una copia di partenza (BASE) e dalla tua copia modificata (MIO). BASE "-" = file nuovo.
crea_patch(){
  local p=${1:-} base=${2:-} mio=${3:-}; [ -n "$mio" ] || uso
  local la="a/$p"; [ "$base" = "-" ] && { base=/dev/null; la=/dev/null; }
  diff -u --label "$la" --label "b/$p" "$base" "$mio"; local r=$?
  [ "$r" = 0 ] && errore "nessuna differenza tra $base e $mio"
  [ "$r" -le 1 ] && return 0 || return 2
}

# Controlli dopo una patch che tocca il gioco: sintassi degli script e build.
controlla_gioco(){
  ( cd "$RADICE" && node -e 'const h=require("fs").readFileSync(process.argv[1],"utf8");const re=/<script>([\s\S]*?)<\/script>/g;let m,i=0;while((m=re.exec(h))){i++;try{new Function(m[1])}catch(e){console.log("script",i,e.message);process.exitCode=1}}' "$SRC" ) || { errore "sintassi rotta"; return 1; }
  ( cd "$RADICE" && npm run -s build ) || { errore "build fallito"; return 1; }
}

# applica: con il lucchetto tuo, applica una o più patch; se una riga è cambiata rifiuta tutto (niente a metà).
# Se la patch tocca il gioco: sintassi e build; se falliscono la patch si toglie e index.html torna come prima.
applica(){
  local n=$1; shift; [ $# -ge 1 ] || uso
  leggi
  if [ ! -d "$DIR" ] || [ "$O_NOME" != "$n" ]; then errore "prima prendi il lucchetto (o usa esegui): ora $( [ -d "$DIR" ] && echo "è di ${O_NOME:-?}" || echo "è libero")"; return 1; fi
  local f ps=(); for f in "$@"; do ps+=("$(cd "$(dirname "$f")" && pwd)/$(basename "$f")"); done
  cd "$RADICE" || return 1
  if ! git apply --check --whitespace=nowarn "${ps[@]}"; then errore "patch RIFIUTATA: le righe sono cambiate (conflitto) o il file non c'è. Niente è stato modificato: rifai la patch sul file di adesso."; return 3; fi
  local tocca=0 copia=""; git apply --numstat "${ps[@]}" | grep -q "[[:space:]]$SRC\$" && tocca=1
  if [ "$tocca" = 1 ] && [ -f index.html ]; then copia=$(mktemp); cp index.html "$copia"; fi
  git apply --whitespace=nowarn "${ps[@]}" || { errore "applicazione fallita"; return 3; }
  git apply --stat "${ps[@]}"
  if [ "$tocca" = 1 ] && ! controlla_gioco; then
    git apply -R --whitespace=nowarn "${ps[@]}" && [ -n "$copia" ] && cp "$copia" index.html
    rm -f "$copia"; errore "patch TOLTA: il gioco è tornato come prima"; return 4
  fi
  rm -f "$copia"; if [ "$tocca" = 1 ]; then dire "patch applicata: sintassi e build ok"; else dire "patch applicata"; fi; return 0
}

stato(){ if [ -d "$DIR" ]; then descrivi; return 1; fi; dire "libero"; return 0; }
storia(){ [ -f "$LOG" ] || { dire "registro del lucchetto vuoto"; return 0; }; if [ -n "${1:-}" ]; then grep -E " (presa|rilascio|liberato) .*\b$1\b" "$LOG" | tail -20; else tail -20 "$LOG"; fi; }

cmd=${1:-}; [ $# -gt 0 ] && shift
case "$cmd" in
  prendi) nome_ok "${1:-}"; prendi "$1"; r=$?; [ "$r" = 10 ] && r=0; exit "$r";;
  lascia) nome_ok "${1:-}"; lascia "$1"; exit $?;;
  esegui) nome_ok "${1:-}"; esegui "$@";;
  libera) nome_ok "${1:-}"; libera "$1" "${2:-}"; exit $?;;
  applica) nome_ok "${1:-}"; applica "$@"; exit $?;;
  diff) crea_patch "$@"; exit $?;;
  stato) stato; exit $?;;
  storia) storia "${1:-}"; exit 0;;
  *) uso;;
esac

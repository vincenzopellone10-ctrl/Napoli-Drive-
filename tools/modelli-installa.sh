#!/usr/bin/env bash
# Installa Blender da Python (bpy) solo per chi crea i modelli dei veicoli (decisione 0005). Rafele.
# Il gioco, il build e le prove NON ne hanno bisogno. Uso: bash tools/modelli-installa.sh
# bpy 5.3.1 esiste solo per Python 3.13 (Linux x86-64, macOS, Windows). Scarica circa 430 MB, occupa circa 1 GB in .venv-modelli/ (ignorata da git).
set -euo pipefail
cd "$(dirname "$0")/.."
PYV="${PYV:-python3.13}"
command -v "$PYV" >/dev/null || { echo "serve $PYV (bpy 5.3.1 non esiste per altre versioni di Python)"; exit 1; }
[ -x .venv-modelli/bin/python ] || "$PYV" -m venv .venv-modelli
.venv-modelli/bin/pip install -q bpy==5.3.1
.venv-modelli/bin/python -c "import bpy; print('bpy', bpy.app.version_string, 'pronto')"

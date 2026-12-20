#!/usr/bin/env bash
# Lauf-Ergebnis von GitHub entpacken (Artefakte sind seit 20.12.2026 mit VIDEO_KEY verschlüsselt, weil das Repo öffentlich ist).
# bash pipeline/unpack.sh <download-ordner> [ziel-für-alte-unverschlüsselte-artefakte]
# Beispiel lokal: gh run download <ID> -n video -D out/dl && bash pipeline/unpack.sh out/dl   (Key aus .env)
set -euo pipefail
d=$1; old=${2:-.}
[ -z "${VIDEO_KEY:-}" ] && [ -f .env ] && VIDEO_KEY=$(grep '^VIDEO_KEY=' .env | cut -d= -f2- | tr -d '\r') || true
export VIDEO_KEY
shopt -s nullglob
enc=("$d"/*.tar.gz.enc); plain=("$d"/*.tar.gz)
for f in "${enc[@]}"; do
  [ -n "${VIDEO_KEY:-}" ] || { echo "VIDEO_KEY fehlt (.env oder Secret)" >&2; exit 1; }
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:VIDEO_KEY -in "$f" | tar xzf -
done
for f in "${plain[@]}"; do tar xzf "$f"; done
# Ältere Läufe: Artefakt war unverschlüsselt und nicht gepackt
if [ ${#enc[@]} -eq 0 ] && [ ${#plain[@]} -eq 0 ]; then mkdir -p "$old" && cp -r "$d"/. "$old"; fi
echo "Entpackt: $d"

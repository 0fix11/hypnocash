#!/usr/bin/env bash
# Release-Dateien der Freigabe-Seite ver- und entschlüsseln (Repo ist öffentlich): AES-256-CTR, Key = SHA-256(VIDEO_KEY),
# Datei = 16 Byte IV + Geheimtext. CTR statt CBC, weil freigabe/worker.js beim Spulen mitten im Video entschlüsseln muss.
# bash pipeline/seal.sh enc|dec <eingabe> <ausgabe>   (VIDEO_KEY aus der Umgebung oder .env)
set -euo pipefail
[ -z "${VIDEO_KEY:-}" ] && [ -f .env ] && VIDEO_KEY=$(grep '^VIDEO_KEY=' .env | cut -d= -f2- | tr -d '\r') || true
[ -n "${VIDEO_KEY:-}" ] || { echo "VIDEO_KEY fehlt (.env oder Secret)" >&2; exit 1; }
k=$(printf %s "$VIDEO_KEY" | sha256sum | cut -c1-64)
if [ "$1" = enc ]; then
  openssl rand 16 > "$3"
  iv=$(od -An -tx1 "$3" | tr -d ' \n')
  openssl enc -aes-256-ctr -K "$k" -iv "$iv" -in "$2" >> "$3"
else
  iv=$(head -c 16 "$2" | od -An -tx1 | tr -d ' \n')
  tail -c +17 "$2" | openssl enc -d -aes-256-ctr -K "$k" -iv "$iv" > "$3"
fi

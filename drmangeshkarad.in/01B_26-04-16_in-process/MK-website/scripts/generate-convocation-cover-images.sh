#!/usr/bin/env bash
# Regenerate first-page PNG previews for convocation PDFs (requires pdftoppm from poppler-utils).
set -euo pipefail
DIR="$(cd "$(dirname "$0")/../src/frontend/public/assets/convocation" && pwd)"
for i in 1 2 3 4 5 6 7 8; do
  pdf="$DIR/convocation-${i}.pdf"
  if [[ -f "$pdf" ]]; then
    pdftoppm -png -singlefile -f 1 -l 1 -scale-to 880 "$pdf" "$DIR/convocation-${i}-cover"
    echo "Wrote $DIR/convocation-${i}-cover.png"
  fi
done

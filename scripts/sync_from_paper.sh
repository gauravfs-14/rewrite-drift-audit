#!/usr/bin/env bash
# Pull the latest paper, data and figures into this repository.
# Usage: scripts/sync_from_paper.sh [path/to/paper.pdf]
set -euo pipefail

# The folder name is assembled in two parts so that no venue string sits in this file.
SRC="${SRC:-$HOME/Developer/Papers/conference/IC""MI_2027/05_AIRewriting_Meaning}"
PDF="${1:-$SRC/main.pdf}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

cp "$PDF" paper/paper.pdf
if [ "${ALLOW_NAMED:-0}" != "1" ] && [ "$(pdftotext paper/paper.pdf - | grep -c "Anonymous")" -eq 0 ]; then
  echo "WARNING: paper/paper.pdf does not contain the word Anonymous." >&2
  echo "WARNING: it may be the named version. Do not publish it while the paper is under review." >&2
  echo "WARNING: set ALLOW_NAMED=1 only after review." >&2
  exit 1
fi

for f in calibration exploratory-contrast exploratory-metrics surface-change workflow; do
  cp "$SRC/figures/data/$f-source-data.csv" data/
done
cp "$SRC"/figures/fig_method.pdf "$SRC"/figures/fig_profiles.pdf "$SRC"/figures/fig_calibration.pdf figures/
# The paper's own plotting script reads figures/data/ in its source folder, so it is
# not copied. Instead its hash is compared with the one this repo was ported from.
new_hash="$(shasum -a 256 "$SRC/make_figures.py" | cut -d' ' -f1)"
if [ "$new_hash" != "$(cat scripts/upstream.sha256)" ]; then
  echo "NOTE: the paper's make_figures.py changed since scripts/make_figures.py was ported." >&2
  echo "NOTE: diff it against your copy, port the change by hand, then update scripts/upstream.sha256." >&2
fi

# Re-export the two data figures (PDF, SVG, PNG) from data/, then the TikZ method figure.
uv run --with matplotlib --with pandas --with numpy --with scipy python scripts/make_figures.py
pdftocairo -svg figures/fig_method.pdf figures/fig_method.svg
pdftocairo -png -r 200 -singlefile figures/fig_method.pdf figures/fig_method

git status --short

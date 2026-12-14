#!/bin/zsh
# usage: scripts/preview.sh <CompId> [scale]  → out/preview-<CompId>.mp4
export PATH=$HOME/.local/node/bin:$PATH
cd ${0:a:h}/..
B=/private/tmp/claude-501/-Users-manuel-Claude/9ef182ea-0698-4035-8bdb-8bdbe5104cea/scratchpad/bundle
npx remotion bundle src/index.ts --out-dir=$B --log=error >/dev/null 2>&1
start=$(date +%s)
npx remotion render $B $1 out/preview-$1.mp4 --scale=${2:-0.5} --crf=22 --log=error 2>&1 | tail -5
echo "DONE $1 in $(( $(date +%s) - start ))s"

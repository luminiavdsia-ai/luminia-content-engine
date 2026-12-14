#!/bin/zsh
# usage: scripts/stills.sh <CompId> <outdir> <scale> <t1> <t2> ...   (times in seconds, 60 fps)
eval "$(/opt/homebrew/bin/brew shellenv)"
cd ${0:a:h}/..
comp=$1; out=$2; scale=$3; shift 3
mkdir -p $out
B=${TMPDIR:-/tmp}/luminia-anuncio-bundle
npx remotion bundle src/index.ts --out-dir=$B --log=error >/dev/null 2>&1
frames=()
for s in "$@"; do frames+=$(printf "%.0f" $(( s * 60 ))); done
for f in $frames; do
  npx remotion still $B $comp $out/$comp-$(printf "%05d" $f).jpg --frame=$f --scale=$scale --image-format=jpeg --jpeg-quality=85 --log=error 2>&1 | grep -v "^$" | tail -2 &
  while [ $(jobs -r | wc -l) -ge 4 ]; do sleep 0.3; done
done
wait
echo done

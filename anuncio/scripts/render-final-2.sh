#!/bin/zsh
# Final 4K60 renders of the second pair of ads (Noche + Copia), 16:9 and 9:16.
export PATH=$HOME/.local/node/bin:$PATH
cd ${0:a:h}/..
B=/private/tmp/claude-501/-Users-manuel-Claude/9ef182ea-0698-4035-8bdb-8bdbe5104cea/scratchpad/bundle2
npx remotion bundle src/index.ts --out-dir=$B --log=error >/dev/null 2>&1
for pair in "Noche-16x9:luminia-noche-16x9-4k60" "Noche-9x16:luminia-noche-9x16-4k60" "Copia-16x9:luminia-copia-16x9-4k60" "Copia-9x16:luminia-copia-9x16-4k60"; do
  id=${pair%%:*}; name=${pair##*:}
  start=$(date +%s)
  npx remotion render $B $id out/$name.mp4 --scale=2 --crf=16 --color-space=bt709 --audio-bitrate=320k --log=error 2>&1 | tail -3
  echo "DONE $id in $(( $(date +%s) - start ))s"
done
echo ALL_DONE

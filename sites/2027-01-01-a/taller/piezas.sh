# Genera las imágenes fijas de las frutas a partir del mismo modelo 3D
node taller/ver.mjs /tmp/p 1000 1000 'f=melocoton&ry=-.45&z=9.4' 'f=melocoton&paso=2.62&ry=.2&z=9.4' 'f=kiwi&corte=.1&rz=.25&z=8.6' 'f=coco&corte=.1&ry=-.4&z=10.4' 'f=rambutan&corte=0&z=10&rx=.3' 'f=membrillo&corte=.15&z=9&rx=.28' 'f=melocoton&paso=7&ry=-.35&rx=.25&z=6.9'
i=0; for n in melocoton melocoton-medio kiwi coco rambutan membrillo brinon; do node -e "require('sharp')('/tmp/p-$i.png').webp({quality:88,alphaQuality:95}).toFile('img/$n.webp')"; i=$((i+1)); done

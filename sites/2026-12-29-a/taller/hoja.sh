# hoja de fotogramas: sh hoja.sh video.mp4 salida.jpg fps columnas ancho
ffmpeg -y -loglevel error -i "$1" -vf "fps=$3,scale=$5:-1,tile=$4" -frames:v 1 -q:v 3 "$2"

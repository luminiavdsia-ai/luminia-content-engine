#!/usr/bin/env bash
# Crea el espacio KV del Worker y escribe su id en wrangler.toml (una sola vez).
set -euo pipefail
cd "$(dirname "$0")/../worker"
if ! grep -q 'PENDIENTE_CREAR_KV' wrangler.toml; then echo "El KV ya está configurado."; exit 0; fi
salida=$(npx wrangler kv namespace create ESTADO)
id=$(echo "$salida" | grep -oE '[0-9a-f]{32}' | head -1)
[ -n "$id" ] || { echo "$salida"; echo "No se pudo leer el id del KV"; exit 1; }
sed -i '' "s/PENDIENTE_CREAR_KV/$id/" wrangler.toml
echo "KV creado: $id"

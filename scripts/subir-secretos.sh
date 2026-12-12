#!/usr/bin/env bash
# Copia las claves de .env a GitHub Secrets y a los secretos del Worker de Cloudflare.
# No imprime ningún valor.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] || { echo "No existe .env"; exit 1; }

# Solo las claves con valor; nunca se muestran.
claves_con_valor() { grep -E '^[A-Z0-9_]+=.+' .env | sed -E 's/[[:space:]]+#.*$//' | grep -E '^[A-Z0-9_]+=.+' ; }

echo "→ GitHub Secrets"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
claves_con_valor | grep -vE '^(CLOUDFLARE_ACCOUNT_ID)=' > "$tmp" || true
gh secret set -f "$tmp"
gh variable set CLOUDFLARE_ACCOUNT_ID --body "$(grep -E '^CLOUDFLARE_ACCOUNT_ID=' .env | cut -d= -f2 | sed -E 's/[[:space:]]+#.*$//')" || true

echo "→ Secretos del Worker"
WORKER_KEYS='META_APP_SECRET INSTAGRAM_APP_SECRET META_VERIFY_TOKEN INSTAGRAM_TOKEN INSTAGRAM_USER_ID FACEBOOK_PAGE_ID FACEBOOK_PAGE_TOKEN TELEGRAM_BOT_TOKEN TELEGRAM_CHAT_ID TELEGRAM_WEBHOOK_SECRET'
node -e '
  const fs = require("fs");
  const keys = process.argv[1].split(" ");
  const out = {};
  for (const l of fs.readFileSync(".env", "utf8").split("\n")) {
    const m = /^([A-Z0-9_]+)=([^#\n]*?)\s*(#.*)?$/.exec(l.trim());
    if (m && keys.includes(m[1]) && m[2]) out[m[1]] = m[2];
  }
  process.stdout.write(JSON.stringify(out));
' "$WORKER_KEYS" | (cd worker && npx wrangler secret bulk)
echo "Hecho."

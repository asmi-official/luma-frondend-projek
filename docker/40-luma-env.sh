#!/bin/sh
# Dijalankan entrypoint nginx setiap container start: /env.js dibuat dari env container (.env.docker di VPS),
# jadi alamat backend bisa diganti tanpa build ulang image.
set -e
esc() { printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'; }
cat >/usr/share/nginx/html/env.js <<JS
window.__ENV__ = { VITE_API_BASE_URL: "$(esc "${VITE_API_BASE_URL:-}")", VITE_MIDDLEWARE_WEB_URL: "$(esc "${VITE_MIDDLEWARE_WEB_URL:-}")" }
JS
echo "env.js: VITE_API_BASE_URL=${VITE_API_BASE_URL:-(kosong)}"

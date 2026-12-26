# syntax=docker/dockerfile:1

# Image frontend Luma (React + Vite) untuk VPS, dibuat CI/CD (lihat .github/workflows dan docker-compose.yml):
#   docker build -t luma-frontend .
#
# Alamat backend TIDAK ditanam saat build: diinjeksi dari .env.docker di VPS. nginx mengisi template di bawah dengan
# env container setiap start, lalu menjawab /env.js dengan nilainya, jadi image yang sama dipakai dev & production.

# ---------------------------------------------------------------------------
# tahap 1: build file statis ke dist/
# ---------------------------------------------------------------------------
FROM node:22-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

COPY . .
RUN npm run build

# ---------------------------------------------------------------------------
# tahap 2: nginx menyajikan dist/ (semua rute SPA ke index.html)
# ---------------------------------------------------------------------------
FROM nginx:1.29-alpine

# selalu terdefinisi (kosong bila .env.docker tidak mengisinya), supaya template di bawah selalu terisi
ENV VITE_API_BASE_URL="" \
    VITE_MIDDLEWARE_WEB_URL=""

# file di /etc/nginx/templates diisi env container saat start (fitur image nginx) → /etc/nginx/conf.d/default.conf
COPY <<'EOF' /etc/nginx/templates/default.conf.template
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1024;

    # alamat backend dari .env.docker di VPS (dibaca app lewat src/lib/runtimeEnv.ts)
    location = /env.js {
        default_type application/javascript;
        add_header Cache-Control "no-cache";
        return 200 'window.__ENV__ = { VITE_API_BASE_URL: "${VITE_API_BASE_URL}", VITE_MIDDLEWARE_WEB_URL: "${VITE_MIDDLEWARE_WEB_URL}" }\n';
    }

    # file hasil build bernama hash (assets/index-abc123.js): aman di-cache lama
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # rute aplikasi (React Router) selalu ke index.html; index.html tidak di-cache supaya versi baru langsung terpakai
    location / {
        add_header Cache-Control "no-cache";
        try_files $uri $uri/ /index.html;
    }
}
EOF

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

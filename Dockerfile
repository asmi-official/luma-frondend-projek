# syntax=docker/dockerfile:1

# Image frontend Luma (React + Vite) untuk VPS, dibuat CI/CD (lihat .github/workflows dan docker-compose.yml):
#   docker build -t luma-frontend .
#
# Alamat backend TIDAK ditanam saat build: dibaca dari .env.docker di VPS lewat /env.js yang dibuat saat container
# start (docker/40-luma-env.sh), jadi image yang sama dipakai dev & production.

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
FROM nginx:1.27-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
# dijalankan entrypoint nginx setiap start: menulis /env.js dari VITE_API_BASE_URL & VITE_MIDDLEWARE_WEB_URL
COPY --chmod=755 docker/40-luma-env.sh /docker-entrypoint.d/40-luma-env.sh
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

# syntax=docker/dockerfile:1

# Image frontend Luma (React + Vite) untuk VPS, dibuat CI/CD (lihat .github/workflows dan docker-compose.yml):
#   docker build --build-arg VITE_API_BASE_URL=https://luma-backend-dev.athenastudio.my.id/api -t luma-frontend .
#
# Alamat API ditanam saat build (Vite), jadi image dev dan production dibuat terpisah dengan alamatnya masing-masing.

# ---------------------------------------------------------------------------
# tahap 1: build file statis ke dist/
# ---------------------------------------------------------------------------
FROM node:22-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

ARG VITE_API_BASE_URL
ARG VITE_MIDDLEWARE_WEB_URL=
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_MIDDLEWARE_WEB_URL=${VITE_MIDDLEWARE_WEB_URL}

COPY . .
RUN test -n "$VITE_API_BASE_URL" || { echo "VITE_API_BASE_URL wajib diisi (build-arg)"; exit 1; }
RUN npm run build

# ---------------------------------------------------------------------------
# tahap 2: nginx menyajikan dist/ (semua rute SPA ke index.html)
# ---------------------------------------------------------------------------
FROM nginx:1.27-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

#!/usr/bin/env bash
# Deploy frontend Luma di VPS, dijalankan CI/CD lewat SSH (lihat .github/workflows):
#   tarik image -> nyalakan versi baru -> tunggu sehat.
# Versi baru tidak sehat = versi sebelumnya dinyalakan lagi, dan script tetap gagal supaya run-nya merah.
#
# Variabel wajib: APP_DIR, IMAGE_TAG, CONTAINER_PREFIX, FRONTEND_PORT. Opsional: GHCR_USER + GHCR_TOKEN,
# HEALTH_TIMEOUT (detik, default 120).
#
# Log nginx TIDAK dicetak ke sini, karena log GitHub Actions repo publik bisa dibaca siapa saja. Isinya ada di
# VPS: $APP_DIR/deploy/logs/.
set -Eeuo pipefail
umask 077

: "${APP_DIR:?}" "${IMAGE_TAG:?}" "${CONTAINER_PREFIX:?}" "${FRONTEND_PORT:?}"
HEALTH_TIMEOUT=${HEALTH_TIMEOUT:-120}
SERVICE=frontend
CONTAINER="${CONTAINER_PREFIX}-${SERVICE}"

cd "$APP_DIR"
test -f .env.docker || { echo ".env.docker belum ada di $APP_DIR (alamat backend, lihat .env.docker.example)"; exit 1; }
mkdir -p deploy/logs
LOG="deploy/logs/$(date +%Y%m%d-%H%M%S)-${IMAGE_TAG}.log"
LAST_GOOD_COMPOSE=deploy/docker-compose.last-good.yml

# Dev & prod (juga backend) berbagi satu VPS kecil: deploy antre satu per satu.
LOCK=/tmp/luma-deploy.lock
[ -e "$LOCK" ] || (umask 000; : > "$LOCK")
exec 9<"$LOCK" # dibuka untuk dibaca saja, supaya user deploy yang berbeda bisa berbagi kunci
flock -w 900 9 || { echo "Deploy lain masih berjalan lebih dari 15 menit"; exit 1; }

write_env() {
  printf 'IMAGE_TAG=%s\nCONTAINER_PREFIX=%s\nFRONTEND_PORT=%s\n' "$1" "$CONTAINER_PREFIX" "$FRONTEND_PORT" > .env
}

wait_healthy() {
  local status=missing deadline=$((SECONDS + HEALTH_TIMEOUT))
  while [ "$SECONDS" -lt "$deadline" ]; do
    status=$(docker inspect -f '{{.State.Health.Status}}' "$CONTAINER" 2>/dev/null || echo missing)
    case "$status" in healthy) return 0 ;; unhealthy) break ;; esac
    sleep 3
  done
  echo "$CONTAINER tidak sehat ($status)"
  return 1
}

# Versi yang sedang jalan dibaca dari container-nya, bukan dari .env (bisa tertinggal kalau deploy terputus).
PREVIOUS_TAG=$(docker inspect -f '{{.Config.Image}}' "$CONTAINER" 2>/dev/null | sed 's/.*://' || true)

rollback() {
  docker logs --tail 200 "$CONTAINER" >> "$LOG" 2>&1 || true
  echo "Log lengkap di VPS: $APP_DIR/$LOG"
  if [ -z "$PREVIOUS_TAG" ] || [ "$PREVIOUS_TAG" = "$IMAGE_TAG" ]; then
    echo "::error::Deploy $IMAGE_TAG gagal dan tidak ada versi sebelumnya untuk dikembalikan"
    exit 1
  fi
  echo "Mengembalikan versi sebelumnya: $PREVIOUS_TAG"
  # compose versi lama dipakai lagi, karena docker-compose.yml di folder ini sudah milik versi baru
  if [ -f "$LAST_GOOD_COMPOSE" ]; then cp "$LAST_GOOD_COMPOSE" docker-compose.yml; fi
  export IMAGE_TAG="$PREVIOUS_TAG"
  write_env "$PREVIOUS_TAG"
  if docker compose up -d --no-build --remove-orphans >> "$LOG" 2>&1 && wait_healthy; then
    echo "::error::Versi baru gagal. $PREVIOUS_TAG sudah berjalan lagi dan sehat"
  else
    echo "::error::Versi baru gagal DAN rollback ke $PREVIOUS_TAG gagal. Periksa VPS sekarang"
  fi
  exit 1
}

export IMAGE_TAG CONTAINER_PREFIX FRONTEND_PORT
docker network inspect proxy-net >/dev/null 2>&1 || docker network create proxy-net >/dev/null

echo "Deploy $IMAGE_TAG (sekarang: ${PREVIOUS_TAG:-belum ada})"
if [ -n "${GHCR_TOKEN:-}" ]; then
  echo "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin >/dev/null
  trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT
  docker compose pull --quiet "$SERVICE"
  docker logout ghcr.io >/dev/null
fi

write_env "$IMAGE_TAG"
docker compose up -d --no-build --remove-orphans >> "$LOG" 2>&1 || rollback
wait_healthy || rollback

cp docker-compose.yml "$LAST_GOOD_COMPOSE"
find deploy/logs -name '*.log' | sort -r | tail -n +21 | xargs -r rm -f
docker image prune -f >/dev/null || true
docker compose ps
echo "Deploy $IMAGE_TAG selesai dan sehat"

#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="/data-jenkins/portofolio-website-adim"
ENV_FILE="${1:-${PROJECT_ROOT}/.env.prod}"
DATA_ROOT="${PROJECT_ROOT}/data"
BACKUP_ROOT="${DATA_ROOT}/backups"
TS="$(date +%F_%H-%M-%S)"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "[error] Env file tidak ditemukan: ${ENV_FILE}" >&2
  exit 1
fi

# shellcheck disable=SC1090
set -a && source "${ENV_FILE}" && set +a

mkdir -p "${BACKUP_ROOT}/postgres" "${BACKUP_ROOT}/strapi"

echo "[backup] PostgreSQL dump..."
docker compose -f "${PROJECT_ROOT}/docker-compose.yml" exec -T postgres \
  pg_dump -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" -Fc \
  > "${BACKUP_ROOT}/postgres/${POSTGRES_DB}_${TS}.dump"

if [[ -d "${DATA_ROOT}/strapi/public/uploads" ]]; then
  echo "[backup] Strapi uploads archive..."
  tar -czf "${BACKUP_ROOT}/strapi/uploads_${TS}.tar.gz" -C "${DATA_ROOT}/strapi/public" uploads
else
  echo "[backup] uploads folder belum ada, skip"
fi

RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"
find "${BACKUP_ROOT}" -type f -mtime +"${RETENTION_DAYS}" -delete

echo "[ok] Backup selesai di ${BACKUP_ROOT}"

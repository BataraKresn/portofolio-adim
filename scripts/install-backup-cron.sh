#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="/data-jenkins/portofolio-website-adim"
CRON_EXPR="${1:-0 2 * * *}"
CMD="cd ${PROJECT_ROOT} && ${PROJECT_ROOT}/scripts/backup.sh ${PROJECT_ROOT}/.env.prod >> ${PROJECT_ROOT}/data/backups/backup.log 2>&1"

( crontab -l 2>/dev/null | grep -v "scripts/backup.sh"; echo "${CRON_EXPR} ${CMD}" ) | crontab -

echo "[ok] Cron backup terpasang: ${CRON_EXPR}"

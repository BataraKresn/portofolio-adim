#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="/data-jenkins/portofolio-website-adim/data"

mkdir -p \
	"${BASE_DIR}/postgres" \
	"${BASE_DIR}/strapi" \
	"${BASE_DIR}/caddy/data" \
	"${BASE_DIR}/caddy/config" \
	"${BASE_DIR}/backups/postgres" \
	"${BASE_DIR}/backups/strapi"
chown -R "$USER":"$USER" "${BASE_DIR}"

echo "[ok] Direktori bind mount siap di ${BASE_DIR}"

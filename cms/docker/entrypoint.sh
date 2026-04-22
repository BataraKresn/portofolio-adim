#!/usr/bin/env bash
set -euo pipefail

cd /srv/app
NEED_BUILD=0

if [ ! -f package.json ]; then
  echo "[strapi] Bootstrap project (first run)..."
  npx --yes create-strapi@latest . \
    --skip-cloud \
    --non-interactive \
    --no-example \
    --no-git-init \
    --use-npm \
    --no-install \
    --no-run \
    --dbclient=postgres \
    --dbhost="${DATABASE_HOST}" \
    --dbport="${DATABASE_PORT}" \
    --dbname="${DATABASE_NAME}" \
    --dbusername="${DATABASE_USERNAME}" \
    --dbpassword="${DATABASE_PASSWORD}" \
    --dbssl=false \
    --typescript
fi

if [ -d /opt/strapi-scaffold/src/api ] && [ ! -d /srv/app/src/api/profile ]; then
  echo "[strapi] Installing API scaffold..."
  mkdir -p /srv/app/src
  cp -R /opt/strapi-scaffold/src/api /srv/app/src/
  NEED_BUILD=1
fi

if [ -f /opt/strapi-scaffold/src/index.ts ]; then
  if [ ! -f /srv/app/src/index.ts ] || ! grep -q "STRAPI_AUTO_SEED" /srv/app/src/index.ts; then
    echo "[strapi] Installing bootstrap seeder..."
    cp /opt/strapi-scaffold/src/index.ts /srv/app/src/index.ts
    NEED_BUILD=1
  fi
fi

if [ ! -d node_modules ]; then
  echo "[strapi] Installing dependencies (first run)..."
  npm install
else
  echo "[strapi] Dependencies already installed, skip npm install"
fi

if [ "${NODE_ENV:-development}" = "production" ]; then
  if [ "${NEED_BUILD}" -eq 1 ] || [ ! -d dist ]; then
    echo "[strapi] Building production app..."
    npm run build
  else
    echo "[strapi] Build artifacts found (dist), skip build"
  fi
  exec npm run start
else
  echo "[strapi] Starting in develop mode..."
  exec npm run develop
fi

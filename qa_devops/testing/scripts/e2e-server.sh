#!/usr/bin/env sh
# Start DB, seed, build client, start server - for E2E
# Ensures fresh DB state for each E2E run
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "[e2e] Starting PostgreSQL..."
docker compose up -d 2>/dev/null || true

echo "[e2e] Waiting for PostgreSQL..."
for i in $(seq 1 30); do
  if docker compose exec -T postgres pg_isready -U ecommerce -d ecommerce 2>/dev/null; then
    break
  fi
  [ "$i" -eq 30 ] && { echo "PostgreSQL failed to start."; exit 1; }
  sleep 1
done

echo "[e2e] Seeding database..."
export CONNECTION_STRING="${CONNECTION_STRING:-postgresql://ecommerce:ecommerce@localhost:5432/ecommerce}"
export JWT_SECRET="${JWT_SECRET:-test-jwt-secret}"
babel-node ./src/utils/runQuery.js

echo "[e2e] Building client and starting server..."
export NODE_ENV=test
export RATE_LIMIT_MAX=5000
cd client && npm run build && cd .. && npm run startdev

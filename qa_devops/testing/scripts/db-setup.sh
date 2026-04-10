#!/usr/bin/env sh
# Start PostgreSQL (Docker), wait for ready, then seed the database.
# Run once; data persists. Use db:reset to recreate.
# Usage: ./scripts/db-setup.sh

set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Starting PostgreSQL..."
docker compose up -d

echo "Waiting for PostgreSQL to be ready..."
for i in $(seq 1 30); do
  if docker compose exec -T postgres pg_isready -U ecommerce -d ecommerce 2>/dev/null; then
    echo "PostgreSQL is ready."
    break
  fi
  if [ "$i" -eq 30 ]; then
    echo "PostgreSQL failed to start in time."
    exit 1
  fi
  sleep 1
done

echo "Seeding database..."
export CONNECTION_STRING="${CONNECTION_STRING:-postgresql://ecommerce:ecommerce@localhost:5432/ecommerce}"
export JWT_SECRET="${JWT_SECRET:-test-jwt-secret}"
babel-node ./src/utils/runQuery.js

echo "Database setup complete. Test user: test@test.com / testpassword"

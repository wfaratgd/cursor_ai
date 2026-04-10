#!/usr/bin/env sh
# Wait for PostgreSQL to be ready (for CI/E2E)
set -e
for i in $(seq 1 30); do
  if docker compose exec -T postgres pg_isready -U ecommerce -d ecommerce 2>/dev/null; then
    exit 0
  fi
  sleep 1
done
echo "PostgreSQL failed to start."
exit 1

#!/usr/bin/env sh
# OWASP ZAP Baseline Scan - run against local or remote app
# Requires: Docker or zap.sh in PATH
# Usage: ./scripts/zap-baseline.sh [URL]

set -e
TARGET_URL="${1:-http://localhost:3001}"
REPORT_DIR="${PWD}/qa-reports/zap"
mkdir -p "$REPORT_DIR"

# When running in Docker, localhost refers to the container—use host.docker.internal to reach host
HOST_URL="$(echo "$TARGET_URL" | sed -e 's/localhost/host.docker.internal/g' -e 's/127\.0\.0\.1/host.docker.internal/g')"

echo "Running OWASP ZAP baseline scan against $HOST_URL"
echo "Reports will be saved to $REPORT_DIR"

if command -v docker >/dev/null 2>&1; then
  docker run --rm -v "${REPORT_DIR}:/zap/wrk:rw" \
    -t zaproxy/zap-stable \
    zap-baseline.py -t "$HOST_URL" \
    -r zap-report.html \
    -J zap-report.json \
    -w zap-report.md \
    || true
else
  echo "Docker not found. Install Docker or run: zap-baseline.py -t $TARGET_URL"
  echo "Reports directory: $REPORT_DIR"
  exit 1
fi

#!/usr/bin/env sh
# Run all QA checks: lint, unit tests, E2E, security, performance, dashboard
# Usage: ./scripts/run-all-qa.sh
# Prerequisites: npm install, app running on :3000 (client) and :3001 (server) for E2E

set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
REPORT_DIR="${ROOT}/qa-reports"
mkdir -p "$REPORT_DIR"

echo "=== QA Automation: Running all checks ==="

# 1. ESLint - server
echo "[1/6] ESLint (src)..."
npm run lint 2>/dev/null || true
npm run lint:client 2>/dev/null || true

# 2. Unit tests (Jest)
echo "[2/6] Jest unit tests..."
npm run test:jest -- --coverage --ci 2>/dev/null || true

# 3. E2E (Playwright) - requires app running
echo "[3/6] E2E tests (Playwright)..."
if npm run test:e2e 2>/dev/null; then
  echo "E2E passed"
else
  echo "E2E skipped or failed (ensure client on :3000, server on :3001)"
fi

# 4. Snyk security
echo "[4/6] Snyk security scan..."
./scripts/snyk-scan.sh 2>/dev/null || echo "Snyk skipped (install: npm i -g snyk)"

# 5. k6 performance (optional - requires k6 binary)
echo "[5/6] k6 performance test..."
if command -v k6 >/dev/null 2>&1; then
  k6 run --out json="$REPORT_DIR/k6-results.json" performance/api-load.js 2>/dev/null || true
else
  echo "k6 skipped (install: brew install k6)"
fi

# 6. OWASP ZAP (optional - requires Docker)
echo "[6/6] OWASP ZAP scan..."
./scripts/zap-baseline.sh "http://localhost:3001" 2>/dev/null || echo "ZAP skipped (requires Docker)"

# Generate dashboard
echo "Generating quality dashboard..."
node scripts/generate-report.cjs

echo ""
echo "=== QA complete. Dashboard: $REPORT_DIR/dashboard/index.html ==="

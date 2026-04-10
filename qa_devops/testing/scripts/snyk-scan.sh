#!/usr/bin/env sh
# Snyk security scan - vulns and license issues
# Requires: snyk CLI (npm install -g snyk) and snyk auth
# Usage: ./scripts/snyk-scan.sh

set -e
REPORT_DIR="${PWD}/qa-reports/snyk"
mkdir -p "$REPORT_DIR"

echo "Running Snyk vulnerability scan..."
snyk test --json > "${REPORT_DIR}/snyk-vulns.json" 2>/dev/null || true
snyk test > "${REPORT_DIR}/snyk-vulns.txt" 2>/dev/null || true

echo "Running Snyk monitor (optional - requires Snyk account)..."
snyk monitor 2>/dev/null || echo "Snyk monitor skipped (run 'snyk auth' to enable)"

echo "Snyk reports saved to $REPORT_DIR"

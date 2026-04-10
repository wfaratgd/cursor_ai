#!/usr/bin/env node
/**
 * Aggregates QA reports into a single dashboard
 * Run: node scripts/generate-report.js
 */
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const reportDir = path.join(rootDir, 'qa-reports');
const dashboardPath = path.join(reportDir, 'dashboard', 'index.html');

const metrics = {
  eslint: { errors: 0, warnings: 0, status: 'pending' },
  jest: { passed: 0, failed: 0, total: 0, coverage: null, status: 'pending' },
  e2e: { passed: 0, failed: 0, total: 0, status: 'pending' },
  k6: { avgLatency: null, p95: null, errorRate: null, status: 'pending' },
  snyk: { vulnerabilities: 0, status: 'pending' },
  zap: { alerts: 0, status: 'pending' },
  timestamp: new Date().toISOString(),
};

function safeReadJson(p) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function collectMetrics() {
  // --- E2E ---
  const e2eResults = safeReadJson(path.join(reportDir, 'e2e-results.json'));
  if (e2eResults?.stats) {
    metrics.e2e.passed = e2eResults.stats.expected ?? 0;
    metrics.e2e.failed = e2eResults.stats.unexpected ?? 0;
    metrics.e2e.total = metrics.e2e.passed + metrics.e2e.failed;
    metrics.e2e.status = metrics.e2e.failed > 0 ? 'fail' : 'pass';
  }

  // --- Snyk ---
  const snykVulns = safeReadJson(
    path.join(reportDir, 'snyk', 'snyk-vulns.json')
  );
  if (snykVulns?.vulnerabilities) {
    metrics.snyk.vulnerabilities = snykVulns.vulnerabilities.length;
    metrics.snyk.status = metrics.snyk.vulnerabilities > 0 ? 'warn' : 'pass';
  }

  // --- Jest Coverage ---
  const covSummary = safeReadJson(
    path.join(rootDir, 'coverage-jest', 'coverage-summary.json')
  );
  if (covSummary?.total?.lines?.pct != null) {
    metrics.jest.coverage = Math.round(Number(covSummary.total.lines.pct));
    metrics.jest.status = metrics.jest.coverage >= 50 ? 'pass' : 'warn';
  }

  // --- k6 Performance ---
  // --- k6 Performance (JSONL parsing) ---
  const k6Path = path.join(reportDir, 'k6-results.json');

  if (fs.existsSync(k6Path)) {
    const lines = fs.readFileSync(k6Path, 'utf8').trim().split('\n');

    const durations = [];
    let failedRequests = 0;
    let totalRequests = 0;

    lines.forEach((line) => {
      try {
        const entry = JSON.parse(line);

        if (entry.type === 'Point') {
          if (entry.metric === 'http_req_duration') {
            durations.push(entry.data.value);
          }

          if (entry.metric === 'http_req_failed') {
            totalRequests += 1;
            if (entry.data.value === 1) failedRequests += 1;
          }
        }
      } catch {
        // ignore broken lines
      }
    });

    if (durations.length > 0) {
      durations.sort((a, b) => a - b);

      const avg = durations.reduce((a, b) => a + b, 0) / durations.length;

      const p95 = durations[Math.floor(durations.length * 0.95)];

      metrics.k6.avgLatency = Math.round(avg);
      metrics.k6.p95 = Math.round(p95);
    }

    if (totalRequests > 0) {
      metrics.k6.errorRate = failedRequests / totalRequests;
    }

    // Status logic
    if (metrics.k6.errorRate > 0.05) {
      metrics.k6.status = 'fail';
    } else if (metrics.k6.p95 > 1000) {
      metrics.k6.status = 'warn';
    } else if (durations.length > 0) {
      metrics.k6.status = 'pass';
    }
  }

  // --- OWASP ZAP ---
  const zapReport = safeReadJson(
    path.join(reportDir, 'zap', 'zap-report.json')
  );
  if (zapReport?.site) {
    let totalAlerts = 0;
    let highRisk = 0;

    zapReport.site.forEach((site) => {
      site.alerts?.forEach((alert) => {
        totalAlerts++;
        if (alert.riskcode === '3') highRisk++; // High risk
      });
    });

    metrics.zap.alerts = totalAlerts;

    // Status logic
    if (highRisk > 0) {
      metrics.zap.status = 'fail';
    } else if (totalAlerts > 0) {
      metrics.zap.status = 'warn';
    } else {
      metrics.zap.status = 'pass';
    }
  }
}

collectMetrics();

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>QA Quality Dashboard</title>
  <style>
    :root { --pass: #22c55e; --warn: #eab308; --fail: #ef4444; --pending: #64748b; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, sans-serif; background: #0f172a; color: #e2e8f0; padding: 2rem; }
    h1 { margin-bottom: 1.5rem; color: #f8fafc; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .card { background: #1e293b; border-radius: 8px; padding: 1.25rem; border-left: 4px solid var(--pending); }
    .card.pass { border-color: var(--pass); }
    .card.warn { border-color: var(--warn); }
    .card.fail { border-color: var(--fail); }
    .card h3 { font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem; color: #94a3b8; }
    .card .value { font-size: 1.5rem; font-weight: 600; }
    .card .meta { font-size: 0.75rem; color: #64748b; margin-top: 0.5rem; }
    .section { margin-top: 2rem; }
    .section h2 { margin-bottom: 1rem; font-size: 1.125rem; }
    .links { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .links a { color: #38bdf8; text-decoration: none; padding: 0.25rem 0.5rem; background: #334155; border-radius: 4px; font-size: 0.875rem; }
    .links a:hover { background: #475569; }
    .timestamp { color: #64748b; font-size: 0.875rem; margin-top: 2rem; }
  </style>
</head>
<body>
  <h1>QA Quality Dashboard</h1>
  <p class="timestamp">Generated: ${metrics.timestamp}</p>
  
  <div class="grid">
    <div class="card ${metrics.jest.status}">
      <h3>Jest Unit Tests</h3>
      <div class="value">${metrics.jest.coverage ?? '-'}% coverage</div>
      <div class="meta">Status: ${metrics.jest.status}</div>
    </div>
    <div class="card ${metrics.e2e.status}">
      <h3>E2E (Playwright)</h3>
      <div class="value">${metrics.e2e.passed + metrics.e2e.failed} tests</div>
      <div class="meta">Passed: ${metrics.e2e.passed}, Failed: ${metrics.e2e.failed}</div>
    </div>
    <div class="card ${metrics.eslint.status}">
      <h3>ESLint</h3>
      <div class="value">${metrics.eslint.errors} errors</div>
      <div class="meta">Warnings: ${metrics.eslint.warnings}</div>
    </div>
    <div class="card ${metrics.snyk.status}">
      <h3>Snyk Security</h3>
      <div class="value">${metrics.snyk.vulnerabilities} vulns</div>
      <div class="meta">Status: ${metrics.snyk.status}</div>
    </div>
    <div class="card ${metrics.zap.status}">
      <h3>OWASP ZAP</h3>
      <div class="value">${metrics.zap.alerts} alerts</div>
      <div class="meta">Status: ${metrics.zap.status}</div>
    </div>
    <div class="card ${metrics.k6.status}">
      <h3>k6 Performance</h3>
      <div class="value">p95: ${metrics.k6.p95 ?? '-'}ms</div>
      <div class="meta">error rate: ${metrics.k6.errorRate}</div>
      <div class="meta">status: ${metrics.k6.status}</div>
    </div>
  </div>

  <div class="section">
    <h2>Report Links</h2>
    <div class="links">
      <a href="../e2e-report/index.html">E2E Report</a>
      <a href="../../coverage-jest/lcov-report/index.html">Jest Coverage</a>
      <a href="../zap/zap-report.html">ZAP Report</a>
      <a href="../snyk/snyk-vulns.txt">Snyk Report</a>
    </div>
  </div>
</body>
</html>`;

fs.mkdirSync(path.dirname(dashboardPath), { recursive: true });
fs.writeFileSync(dashboardPath, html);
console.log('Dashboard generated:', dashboardPath);

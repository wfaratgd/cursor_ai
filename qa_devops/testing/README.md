# Ecommerce QA & Testing

Full-stack ecommerce app with QA automation: Page Object Model E2E tests, code quality (ESLint), security (Snyk, OWASP ZAP), performance (k6), and quality dashboards.

## Quick Links

| Resource | Description |
|----------|-------------|
| [Architecture Diagram](./docs/architecture.png) | System architecture overview |
| [Test Coverage Report](./coverage-jest/lcov-report/index.html) | Jest unit test coverage (run `npm run coverage:jest` first) |
| [CI/CD Pipeline](./docs/ci-cd-pipeline.png) | Pipeline workflow screenshot |
| [Quality Dashboard](./qa-reports/dashboard/index.html) | QA metrics dashboard (run `npm run qa:report` first) |
| [Quality Dashboard Screenshot](./docs/quality-dashboard.png) | Dashboard preview image |

> **Note:** Generate reports with `npm run coverage:jest` and `npm run qa:report`. Add `docs/architecture.png`, `docs/ci-cd-pipeline.png`, and `docs/quality-dashboard.png` when available (see [docs/README.md](./docs/README.md)).

---

## Setup Instructions

### Prerequisites

- **Node.js** 18+
- **Docker** (for PostgreSQL)
- **npm** or yarn

### 1. Install Dependencies

```bash
cd qa_devops/testing
npm install
npx playwright install   # E2E browsers (one-time)
```

### 2. Environment

```bash
cp .env.example .env
# Edit .env if needed; defaults work with Docker Compose
```

### 3. Database (PostgreSQL)

```bash
# One-time setup: start Postgres and seed
npm run db:setup

# Test user: test@test.com / testpassword
```

### 4. Run the App

```bash
npm run startdev
# Server: http://localhost:3001 (serves API + static client)
```

### 5. Run Tests

```bash
# Unit tests
npm run test:jest

# E2E (starts DB, seeds, builds, runs app)
npm run test:e2e

# All QA checks + dashboard
npm run qa:all
```

---

## Project Structure

```
qa_devops/testing/
├── client/                 # React frontend
├── src/                    # Express backend (API)
├── e2e/                    # Playwright E2E (Page Object Model)
│   ├── pages/
│   └── tests/
├── performance/            # k6 load tests
├── scripts/                # QA scripts
├── docs/                   # Architecture, screenshots
├── qa-reports/             # Generated reports
│   ├── dashboard/         # Quality dashboard
│   ├── coverage-jest/      # Coverage report
│   └── e2e-report/         # Playwright report
└── docker-compose.yml      # PostgreSQL
```

---

## Scripts Reference

| Script | Description |
|--------|-------------|
| `npm run startdev` | Start dev server |
| `npm run db:setup` | Start Postgres + seed DB |
| `npm run test:jest` | Unit tests |
| `npm run test:e2e` | E2E tests |
| `npm run coverage:jest` | Coverage report |
| `npm run qa:report` | Generate quality dashboard |
| `npm run qa:all` | Run all QA checks |

See [QA-README.md](./QA-README.md) for full QA automation details.

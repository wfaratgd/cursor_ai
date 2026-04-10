# QA Automation System

Complete QA automation for the ecommerce app: test automation (POM), code quality, security, performance, and dashboards.

## Prerequisites

- Node.js, npm
- **Docker** (for PostgreSQL and E2E)
- **E2E**: Playwright (`npx playwright install` after `npm install`)
- **k6**: `brew install k6` (macOS)
- **Snyk**: `npm i -g snyk && snyk auth`
- **OWASP ZAP**: Docker

## Database Setup (PostgreSQL)

```bash
# One-time: copy env and start DB
cp .env.example .env   # optional, defaults work for Docker
npm run db:setup       # starts Postgres, seeds DB

# Or manually:
npm run db:up          # docker compose up -d
npm run db:seed        # create tables + seed (test@test.com / testpassword)
```

## Quick Start

```bash
cd qa_devops/testing
npm install
npx playwright install   # E2E browsers

# Run all QA checks (app must be running for E2E)
npm run qa:all
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run lint` | ESLint on server (`src`) |
| `npm run lint:client` | ESLint on client |
| `npm run lint:all` | Both |
| `npm run test:jest` | Unit tests (Jest) |
| `npm run test:e2e` | E2E tests (starts Docker DB, seeds, runs app) |
| `npm run db:up` | Start PostgreSQL (Docker) |
| `npm run db:seed` | Seed database (tables + test data) |
| `npm run db:setup` | One-time: start DB + seed |
| `npm run test:perf` | k6 load test |
| `npm run test:perf:stress` | k6 stress test |
| `npm run qa:security:snyk` | Snyk vulnerability scan |
| `npm run qa:security:zap` | OWASP ZAP baseline scan |
| `npm run qa:report` | Generate quality dashboard |
| `npm run qa:all` | Run all checks + dashboard |

## Structure

```
qa_devops/testing/
├── e2e/                    # Page Object Model E2E
│   ├── pages/              # BasePage, LoginPage, RegisterPage, CartPage, ItemsPage
│   └── tests/              # login.spec.js, register.spec.js, cart.spec.js, items.spec.js
├── performance/            # k6 scripts
│   ├── api-load.js
│   └── api-stress.js
├── scripts/
│   ├── run-all-qa.sh
│   ├── zap-baseline.sh
│   ├── snyk-scan.sh
│   └── generate-report.cjs
├── .eslintrc.json          # Server ESLint
├── client/.eslintrc.json   # Client ESLint
├── .snyk                   # Snyk policy
└── qa-reports/             # Generated reports
    ├── dashboard/          # Quality dashboard
    ├── e2e-report/
    ├── zap/
    ├── snyk/
    └── coverage-jest/
```

## E2E (Page Object Model)

- **BasePage**: Common helpers
- **LoginPage**, **RegisterPage**, **CartPage**, **ItemsPage**, **NavbarPage**: Page-specific selectors and actions

Run E2E with client on `http://localhost:3000` and server on `http://localhost:3001`:

```bash
npm run startdev &           # Server
cd client && npm start &     # Client
npm run test:e2e
```

## Dashboard

After `npm run qa:report` or `npm run qa:all`, open:

```
qa-reports/dashboard/index.html
```

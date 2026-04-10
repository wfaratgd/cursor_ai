/**
 * Playwright config for E2E tests with Page Object Model
 * Server on :3001 serves both API and static client (from client/build)
 */
export default {
  testDir: './e2e/tests',
  fullyParallel: true,
  timeout: 60000,
  webServer: {
    command: 'sh scripts/e2e-server.sh',
    url: 'http://localhost:3001',
    reuseExistingServer: !process.env.CI,
    timeout: 180000,
  },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'qa-reports/e2e-report', open: 'never' }],
    ['json', { outputFile: 'qa-reports/e2e-results.json' }],
    ['list'],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3001',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { channel: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  outputDir: 'qa-reports/e2e-artifacts',
};

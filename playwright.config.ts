import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Retry in CI only when the browser or network broke. A failed assertion is never retried away.
  retries: process.env.CI ? [{ count: 2, condition: /net::ERR_|Target crashed|worker process exited unexpectedly/ }] : 0,
  reporter: [['list'], ['html', { outputFolder: 'reports/html', open: 'never' }]],
  projects: [
    // Keep `ui` first: the QA agents take their seed test from the first project.
    {
      name: 'ui',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://www.saucedemo.com',
        testIdAttribute: 'data-test',
        actionTimeout: 10_000,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
      },
    },
    { name: 'api', testDir: './tests/api' },
  ],
});

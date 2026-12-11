import { defineConfig } from '@playwright/test';

const PORT = 3111;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Locally reuse the installed Chrome; CI installs Chromium (`npx playwright install chromium`).
    channel: process.env.CI ? undefined : 'chrome',
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});

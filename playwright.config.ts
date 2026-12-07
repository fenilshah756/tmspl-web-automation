import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Which environment to test: prod (default) or staging -> reads .env.prod or .env.staging
// The file is always looked up next to this config, whatever folder the run starts from.
const testEnv = process.env.TEST_ENV ?? 'prod';
dotenv.config({ path: path.join(__dirname, `.env.${testEnv}`), quiet: true });

if (!process.env.BASE_URL) {
  throw new Error(`BASE_URL is missing. Check the file .env.${testEnv}`);
}

// Which browser to run:
//  - "chrome" (default) = the Google Chrome already installed on this PC, no download needed
//  - "msedge"           = installed Microsoft Edge
//  - "bundled"          = Playwright's own browser (needs: npx playwright install chromium)
const browserChannel = process.env.BROWSER_CHANNEL ?? 'chrome';
const channel = browserChannel === 'bundled' ? undefined : browserChannel;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: true,
  // One automatic retry: the live site sometimes does not answer in time.
  // A test that passes on retry is shown as "flaky" in the report (not hidden).
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : 4,
  // On GitHub (CI) the 'line' reporter prints each failure with its error as soon as it happens
  reporter: [[process.env.CI ? 'line' : 'list'], ['html', { outputFolder: 'reports/html', open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL,
    locale: 'en-GB',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Video needs ffmpeg (npx playwright install ffmpeg). RECORD_VIDEO in the .env file:
    //   false = no video | true = video of FAILED tests only | all = video of EVERY test
    video:
      process.env.RECORD_VIDEO === 'all'
        ? 'on'
        : process.env.CI || process.env.RECORD_VIDEO === 'true'
          ? 'retain-on-failure'
          : 'off',
    // Slow motion: wait this many milliseconds after every action so you can watch it.
    // Set SLOW_MO in the .env file (e.g. 700) when watching tests; keep 0 for normal runs.
    launchOptions: { slowMo: Number(process.env.SLOW_MO ?? 0) },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel } },
    // Other browsers: the smoke tests only (do the pages open and work), not the whole suite.
    // Microsoft Edge is already on every Windows PC, so no download is needed.
    { name: 'edge', testMatch: 'smoke/**', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
    // Firefox and Safari (WebKit) need a one-time download: npx playwright install firefox webkit
    // Then set EXTRA_BROWSERS=true in the .env file and run: npx playwright test --project=firefox --project=safari
    ...(process.env.EXTRA_BROWSERS === 'true'
      ? [
          { name: 'firefox', testMatch: 'smoke/**', use: { ...devices['Desktop Firefox'] } },
          { name: 'safari', testMatch: 'smoke/**', use: { ...devices['Desktop Safari'] } },
        ]
      : []),
  ],
});

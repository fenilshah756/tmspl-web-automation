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
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [['list'], ['html', { outputFolder: 'reports/html', open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL,
    locale: 'en-GB',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Video of failed tests needs ffmpeg (npx playwright install ffmpeg).
    // Off unless RECORD_VIDEO=true in the .env file; always on in CI.
    video: process.env.CI || process.env.RECORD_VIDEO === 'true' ? 'retain-on-failure' : 'off',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel } },
  ],
});

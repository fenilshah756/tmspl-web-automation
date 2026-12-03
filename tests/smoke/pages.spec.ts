import { test, expect } from '@playwright/test';
import { pages } from '../../src/data/siteData';

test.describe('Smoke - pages open @smoke', () => {
  for (const p of pages) {
    test(`TC-SM-001 ${p.name} page opens`, async ({ page }) => {
      const response = await page.goto(p.path, { waitUntil: 'domcontentloaded' });
      expect(response?.status(), `HTTP status of ${p.path}`).toBe(200);
      await expect(page).toHaveTitle(p.title);
    });
  }
});

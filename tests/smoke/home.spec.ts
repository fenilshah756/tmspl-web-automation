import { test, expect } from '@playwright/test';
import { HomePage } from '../../src/pages/HomePage';
import { aboutUsSubmenu, contactDetails, socialLinks } from '../../src/data/siteData';

test.describe('Home page @smoke', () => {
  let home: HomePage;

  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    await home.goto();
  });

  test('TC-HM-001 page has exactly one H1', async () => {
    await expect(home.heading).toHaveCount(1);
  });

  test('TC-HM-002 Download TMS Deck points to a PDF', async () => {
    await expect(home.downloadDeck).toHaveAttribute('href', /\.pdf$/);
  });

  test('TC-HM-003 About Us sub-menu links point to the right pages', async () => {
    for (const item of aboutUsSubmenu) {
      const link = home.page.locator(`a[href$="${item.href}"]`).first();
      await expect(link, `${item.name} link`).toBeAttached();
      await expect(link).toContainText(item.name);
    }
  });

  test('TC-HM-004 e-mail and phone links are correct', async () => {
    await expect(home.linkTo(contactDetails.emailIndia)).toBeAttached();
    await expect(home.linkTo(contactDetails.phoneIndia)).toBeAttached();
  });

  test('TC-HM-005 social media links are correct', async () => {
    for (const url of socialLinks) {
      await expect(home.linkTo(url)).toBeAttached();
    }
  });
});

import { test, expect } from '@playwright/test';
import { ProductPage } from '../../src/pages/ProductPage';
import { HomePage } from '../../src/pages/HomePage';
import { products, externalProducts, bookMeetingUrl, greenDotsRoles } from '../../src/data/products';

// The same checks run for every product in src/data/products.ts
for (const product of products) {
  test.describe(`Product - ${product.name} @regression`, () => {
    let productPage: ProductPage;

    test.beforeEach(async ({ page }) => {
      productPage = new ProductPage(page);
    });

    test(`TC-PR-001 ${product.name} page opens with the right title`, async ({ page }) => {
      const response = await productPage.goto(product.path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(product.title);
    });

    test(`TC-PR-002 ${product.name} shows its name as the only H1`, async () => {
      await productPage.goto(product.path);
      await expect(productPage.heading).toHaveCount(1);
      await expect(productPage.heading).toHaveText(product.name);
    });

    test(`TC-PR-003 ${product.name} has a meta description`, async () => {
      await productPage.goto(product.path);
      await expect(productPage.metaDescription).toHaveAttribute('content', /.{50,}/);
    });

    test(`TC-PR-004 ${product.name} documents can be downloaded`, async ({ page, request }) => {
      await productPage.goto(product.path);
      for (const doc of product.documents) {
        const link = productPage.documentLink(doc.label);
        await expect(link, `"${doc.label}" button`).toBeVisible();
        const href = await link.getAttribute('href');
        const fileUrl = new URL(href!, page.url()).toString();
        // Only the file headers are fetched - nothing is saved to disk
        const response = await request.head(fileUrl);
        expect(response.status(), `${doc.label}: ${fileUrl}`).toBe(200);
        expect(response.headers()['content-type'], `${doc.label} file type`).toMatch(doc.contentType);
      }
    });

    test(`TC-PR-005 ${product.name} Book a Meeting opens the Outlook booking page`, async () => {
      await productPage.goto(product.path);
      await expect(productPage.bookMeeting).toBeVisible();
      await expect(productPage.bookMeeting).toHaveAttribute('href', bookMeetingUrl);
    });

    test(`TC-PR-006 ${product.name} has no browser console errors`, async ({ page }) => {
      const errors = productPage.collectConsoleErrors();
      await productPage.goto(product.path);
      await page.waitForLoadState('load');
      expect(errors, 'console errors from our site').toEqual([]);
    });

    test(`TC-PR-007 ${product.name} every image has an alt attribute`, async () => {
      await productPage.goto(product.path);
      await expect(productPage.imagesWithoutAlt, 'images without alt attribute').toHaveCount(0);
    });
  });
}

test.describe('Products menu @regression', () => {
  test('TC-PR-008 Products menu links to every product page', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    for (const product of products) {
      await expect(home.page.locator(`a[href$="${product.path}"]`).first(), product.name).toBeAttached();
    }
    for (const external of externalProducts) {
      await expect(home.linkTo(external.url), external.name).toBeAttached();
    }
  });

  for (const external of externalProducts) {
    test(`TC-PR-009 ${external.name} external site opens`, async ({ page }) => {
      const response = await page.goto(external.url);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(external.title);
    });
  }
});

test.describe('Product - GreenDots role tabs @regression', () => {
  test('TC-PR-010 each role tab shows its own content', async ({ page }) => {
    const productPage = new ProductPage(page);
    await productPage.goto('/en-us/products-en-us/greendots/');
    for (const role of greenDotsRoles) {
      const tab = productPage.roleTab(role);
      // The cookie tool (Cookiebot) starts the page scripts a moment after the page loads,
      // so early clicks do nothing. Keep clicking (max 15 s) until the tab is selected.
      await expect(async () => {
        await tab.click();
        await expect(tab).toHaveAttribute('aria-selected', 'true', { timeout: 1_000 });
      }, `${role} tab selected`).toPass({ timeout: 15_000 });
      const panelId = await tab.getAttribute('aria-controls');
      await expect(page.locator(`#${panelId}`), `${role} content`).toBeVisible();
    }
  });
});

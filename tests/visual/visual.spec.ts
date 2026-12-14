import { test, expect, Page } from '@playwright/test';
import { BasePage } from '../../src/pages/BasePage';
import { visualPages, visualMasks, visualHide, visualRemove, stickyHeader, visualSettings } from '../../src/data/visual';

// VISUAL COMPARISON (@visual) - READ ONLY.
// Takes a picture of the top of each key page and of the footer, and compares it with the saved reference picture.
// On a difference the HTML report shows: expected | actual | diff (changed pixels in red).
//
// First run on a new PC / after an intended design change:  npm run test:visual:update
// Reference pictures depend on the operating system and screen size, so Windows pictures are not used on Linux CI.

// Makes the page still: no animations, all "fade in on scroll" parts shown, floating widgets hidden
async function makePageStill(page: Page) {
  await page.addStyleTag({
    content: [
      '*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }',
      '.elementor-invisible { visibility: visible !important; opacity: 1 !important; }',
      // No scrollbar: a visible browser ("Show browser" in VS Code, --headed) draws one and the page gets
      // 15 px narrower, so every picture would differ from the references (made without a scrollbar)
      'html { scrollbar-width: none !important; } ::-webkit-scrollbar { display: none !important; }',
      `${visualHide.join(', ')} { visibility: hidden !important; }`,
      `${visualRemove.join(', ')} { display: none !important; }`,
    ].join('\n'),
  });
}

test.describe('Visual comparison @visual', () => {
  for (const target of visualPages) {
    test(`TC-VIS-001 ${target.name} looks the same as the reference`, async ({ page }) => {
      await new BasePage(page).open(target.path);
      await page.waitForLoadState('load');
      await page.evaluate(() => document.fonts.ready);
      await makePageStill(page);
      // Scroll through the page once so lazy images load, then back to the top
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 100));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(1_500);
      const mask = visualMasks.map((selector) => page.locator(selector));

      await test.step('Top of the page (what a visitor sees first)', async () => {
        await expect.soft(page).toHaveScreenshot(`${target.name}-top.png`, {
          mask,
          animations: 'disabled',
          maxDiffPixelRatio: visualSettings.maxDiffPixelRatio,
          timeout: visualSettings.screenshotSeconds * 1000,
        });
      });

      await test.step('Footer', async () => {
        await page.addStyleTag({ content: `${stickyHeader} { visibility: hidden !important; }` });
        const footer = page.locator('footer').first();
        await footer.scrollIntoViewIfNeeded();
        await page.waitForTimeout(800);
        // Footer area in whole pixels (its height can be e.g. 3225.6 px, which would give a 1 px size difference)
        const box = await footer.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { x: 0, y: Math.round(r.top + window.scrollY), width: Math.floor(r.width), height: Math.floor(r.height) };
        });
        await expect.soft(page).toHaveScreenshot(`${target.name}-footer.png`, {
          fullPage: true,
          clip: box,
          mask,
          animations: 'disabled',
          maxDiffPixelRatio: visualSettings.maxDiffPixelRatio,
          timeout: visualSettings.screenshotSeconds * 1000,
        });
      });
    });
  }
});

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BasePage } from '../../src/pages/BasePage';
import { journeys } from '../../src/data/navigation';
import { a11y, knownOnEveryPage, knownOnPage } from '../../src/data/accessibility';

// ACCESSIBILITY SCAN with axe-core (the tool behind Google Lighthouse's accessibility score).
// Every page is checked against WCAG 2.1 A + AA. READ ONLY: nothing is clicked except "Deny" on the cookie banner.
//
// How to read a failure:
//   "NEW accessibility problems"  -> something got worse: the rule id, how bad (impact) and the first elements are listed.
//   "KNOWN ISSUE seems FIXED"     -> developers fixed it: remove the rule from src/data/accessibility.ts
// The full axe report of every page is attached to the test in the HTML report (axe-results.json).
//
// Desktop only: the scan result is the same on mobile; scanning twice only loads the live site more.
test.beforeEach(async ({ isMobile }) => {
  test.skip(isMobile, 'Accessibility scan runs on desktop only');
});

const menuPages = journeys.filter((j) => !j.newTab).map((j) => ({ name: `${j.menu}${j.item ? ' > ' + j.item : ''}`, path: j.path }));
const homePages = a11y.homePages.map((path) => ({ name: `Home ${path}`, path }));

for (const target of [...homePages, ...menuPages]) {
  test(`TC-A11Y-001 ${target.name} meets WCAG 2.1 AA (apart from known issues) @regression`, async ({ page }, testInfo) => {
    await new BasePage(page).open(target.path);
    await page.waitForLoadState('load');
    // Header buttons and footer must be there, or the scan sees half a page
    for (const part of a11y.pageReadyParts) {
      await page.locator(part).first().waitFor({ state: 'attached', timeout: a11y.pageReadyWaitSeconds * 1000 });
    }
    // Scroll to the bottom and back so lazy parts (carousels, cards) are built, then let scripts settle:
    // the scan must see the page the way a visitor sees it, or results change from run to run.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 100));
      }
      window.scrollTo(0, 0);
    });
    // Wait until every VISIBLE carousel with 2+ slides is built (pages without carousels go on at once)
    await page.waitForFunction(
      ({ carousel, ready, slide, minSlides }) =>
        [...document.querySelectorAll<HTMLElement>(carousel)]
          .filter((el) => (el.offsetWidth > 0 || el.offsetHeight > 0) && el.querySelectorAll(slide).length >= minSlides)
          .every((el) => ready.some((c) => el.classList.contains(c))),
      { carousel: a11y.carousel, ready: a11y.carouselReady, slide: a11y.carouselSlide, minSlides: a11y.carouselMinSlides },
      { timeout: a11y.carouselWaitSeconds * 1000 },
    );
    await page.waitForTimeout(1_500);

    const results = await test.step('Run the axe scan', async () => {
      // options() replaces all settings, so it must come BEFORE withTags (which adds the WCAG filter)
      let builder = new AxeBuilder({ page }).options({ iframes: a11y.scanInsideFrames }).withTags(a11y.standards);
      for (const part of a11y.skipParts) builder = builder.exclude(part);
      return builder.analyze();
    });
    await testInfo.attach('axe-results.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });

    const known = [...knownOnEveryPage, ...(knownOnPage[target.path] ?? [])];
    const found = results.violations.map((v) => v.id);

    await test.step('No NEW accessibility problems', async () => {
      const fresh = results.violations
        .filter((v) => !known.includes(v.id))
        .map((v) => `${v.impact} - ${v.id}: ${v.help} (${v.nodes.length}x, e.g. ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}) ${v.helpUrl}`);
      expect.soft(fresh, 'NEW accessibility problems').toEqual([]);
    });

    await test.step('Known issues still there', async () => {
      for (const rule of known) {
        test.info().annotations.push({ type: 'known issue', description: `axe ${rule}` });
        expect.soft(found, `KNOWN ISSUE seems FIXED: "${rule}" no longer found on ${target.path} - remove it from src/data/accessibility.ts`).toContain(rule);
      }
    });
  });
}

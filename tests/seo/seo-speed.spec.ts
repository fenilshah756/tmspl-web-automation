import { test, expect } from '@playwright/test';
import { journeys } from '../../src/data/navigation';
import { seoRules, speedBudget, seoKnownIssues, SeoIssue, robotsTxt } from '../../src/data/seoSpeed';
import { readPageFacts } from '../../src/helpers/pageFacts';

// SEO BASICS + PAGE SPEED - READ ONLY (pages are only opened and read).
// Desktop only: Google reads the same page source on mobile; speed limits are set for desktop.
test.beforeEach(async ({ isMobile }) => {
  test.skip(isMobile, 'SEO and speed are checked on desktop only');
});

const pages = [{ name: 'Home', path: '/en-us/' }, ...journeys.filter((j) => !j.newTab).map((j) => ({ name: j.item ?? j.menu, path: j.path }))];

// Checks a rule, or - for a known issue - checks the issue is still there (and says so when it is fixed)
function checkOrKnown(path: string, issue: SeoIssue, isOk: boolean, message: string) {
  if ((seoKnownIssues[path] ?? []).includes(issue)) {
    test.info().annotations.push({ type: 'known issue', description: `${path}: ${issue}` });
    expect.soft(isOk, `KNOWN ISSUE seems FIXED: ${message} - remove '${issue}' for ${path} in src/data/seoSpeed.ts`).toBe(false);
  } else {
    expect.soft(isOk, message).toBe(true);
  }
}

test('TC-SEO-001 every menu page has the SEO basics Google needs @regression', async ({ request, baseURL }) => {
  test.setTimeout(5 * 60_000);
  for (const target of pages) {
    await test.step(`${target.name} (${target.path})`, async () => {
      const url = baseURL + target.path;
      const facts = await readPageFacts(request, url);
      expect.soft(facts.status, 'opens').toBe(200);
      expect.soft(facts.robots, 'not hidden from Google (noindex)').not.toMatch(/noindex/i);
      expect.soft(facts.canonical, 'canonical address is the page itself').toBe(url);
      expect.soft(facts.title.length, `title length (${facts.title})`).toBeGreaterThanOrEqual(seoRules.title.min);
      expect.soft(facts.title.length, `title not cut off by Google (${facts.title})`).toBeLessThanOrEqual(seoRules.title.max);
      expect.soft(facts.imagesWithoutAlt, 'images without alt attribute').toBe(0);

      checkOrKnown(target.path, 'no-description', facts.description.length >= seoRules.description.min, `meta description present (${facts.description.length} characters)`);
      if (facts.description) {
        checkOrKnown(target.path, 'description-too-long', facts.description.length <= seoRules.description.max, `meta description not cut off (${facts.description.length} characters)`);
      }
      checkOrKnown(target.path, 'no-share-image', facts.shareImage, 'share image (og:image) for LinkedIn / Facebook');
      if (facts.h1s.length !== 2) checkOrKnown(target.path, 'no-h1', facts.h1s.length === 1, `one H1 (found ${facts.h1s.length})`);
      if (facts.h1s.length !== 0) checkOrKnown(target.path, 'two-h1', facts.h1s.length === 1, `one H1 (found: ${facts.h1s.join(' | ')})`);
    });
  }
});

test('TC-SEO-002 robots.txt lets Google in and points to a working sitemap @regression', async ({ request, baseURL }) => {
  const robots = await request.get(baseURL + robotsTxt.path);
  expect(robots.status(), 'robots.txt opens').toBe(200);
  const text = await robots.text();
  expect.soft(text, 'robots.txt does not block the whole site').not.toMatch(robotsTxt.blocksEverything);
  const sitemapUrl = text.match(robotsTxt.sitemapLine)?.[1];
  expect(sitemapUrl, 'robots.txt names the sitemap').toBeTruthy();

  const sitemap = await request.get(sitemapUrl!);
  expect.soft(sitemap.status(), 'sitemap opens').toBe(200);
  expect.soft(sitemap.headers()['content-type'], 'sitemap is XML').toContain('xml');
  const locs = (await sitemap.text()).match(/<loc>/g) ?? [];
  expect.soft(locs.length, 'sitemap lists pages').toBeGreaterThan(10);
});

for (const target of pages) {
  test(`TC-SPD-001 ${target.name} opens fast enough @regression`, async ({ page }) => {
    await page.goto(target.path, { waitUntil: 'load' });
    const t = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const files = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      const bytes = nav.transferSize + files.reduce((sum, f) => sum + (f.transferSize || 0), 0);
      return { firstByte: nav.responseStart / 1000, load: nav.loadEventEnd / 1000, megabytes: bytes / 1024 / 1024, requests: files.length };
    });
    test.info().annotations.push({
      type: 'speed',
      description: `first byte ${t.firstByte.toFixed(1)} s | loaded ${t.load.toFixed(1)} s | ${t.megabytes.toFixed(1)} MB | ${t.requests} files`,
    });
    expect.soft(t.firstByte, 'server answers in time (seconds)').toBeLessThanOrEqual(speedBudget.firstByteSeconds);
    expect.soft(t.load, 'page loaded in time (seconds)').toBeLessThanOrEqual(speedBudget.loadSeconds);
    expect.soft(t.requests, 'number of files downloaded').toBeLessThanOrEqual(speedBudget.maxRequests);
    checkOrKnown(target.path, 'too-heavy', t.megabytes <= speedBudget.maxMegabytes, `page weight ${t.megabytes.toFixed(1)} MB within ${speedBudget.maxMegabytes} MB`);
  });
}

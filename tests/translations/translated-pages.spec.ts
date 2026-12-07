import { test, expect } from '@playwright/test';
import { BasePage } from '../../src/pages/BasePage';
import { MainMenu } from '../../src/components/MainMenu';
import { LanguageSwitcher } from '../../src/components/LanguageSwitcher';
import { journeys } from '../../src/data/navigation';
import { languages } from '../../src/data/languages';
import { translationCodes, sameHeadingInEveryLanguage, translationIssues, TranslationIssue } from '../../src/data/translations';

// TRANSLATED PAGES - READ ONLY.
// For every English-US menu page (+ Home): find its French, Dutch, Spanish and English-UK versions
// (from <link rel="alternate" hreflang>) and check each one is a real, translated page.
// Desktop only: the content is the same on mobile (the mobile menu is covered by the navigation tests).
test.beforeEach(async ({ isMobile }) => {
  test.skip(isMobile, 'Translated content is the same on mobile - checked on desktop only');
});

const pages = [{ name: 'Home', path: '/en-us/' }, ...journeys.filter((j) => !j.newTab).map((j) => ({ name: j.item ?? j.menu, path: j.path }))];

const alternates = (page: import('@playwright/test').Page) =>
  page.locator('link[rel="alternate"][hreflang]').evaluateAll((links) =>
    links.map((l) => ({ hreflang: l.getAttribute('hreflang')!, href: (l as HTMLLinkElement).href })),
  );

for (const target of pages) {
  test(`TC-TR-001 ${target.name} - every translation is a real, translated page @regression`, async ({ page, isMobile }) => {
    test.setTimeout(4 * 60_000); // 5 pages per test on the live site
    const basePage = new BasePage(page);
    const menu = new MainMenu(page, isMobile);
    const switcher = new LanguageSwitcher(page);

    const english = await test.step('Read the English-US page and its translations', async () => {
      await basePage.open(target.path);
      const heading = ((await page.locator('h1').first().textContent({ timeout: 5_000 }).catch(() => '')) ?? '').trim();
      return { heading, alternates: await alternates(page) };
    });

    for (const { hreflang, language } of translationCodes) {
      await test.step(`${language}`, async () => {
        const known = translationIssues[target.path]?.[language] ?? [];
        const has = (issue: TranslationIssue) => known.includes(issue);
        const lang = languages.find((l) => l.name === language)!;

        const href = english.alternates.find((a) => a.hreflang === hreflang)?.href;
        expect.soft(href, `${language} version is announced (hreflang="${hreflang}")`).toBeTruthy();
        if (!href) return;

        const errors = basePage.collectConsoleErrors();
        const response = await basePage.open(new URL(href).pathname);
        expect.soft(response?.status(), `${language} page opens`).toBeLessThan(400);

        if (has('lands-on-english-us')) {
          test.info().annotations.push({ type: 'known issue', description: `${target.name} ${language}: redirects to English-US` });
          // the English-UK Home address is "/" - the visitor ends up on /en-us/ instead
          expect.soft(new URL(page.url()).pathname, `KNOWN ISSUE seems FIXED: ${target.name} ${language} no longer redirects - update src/data/translations.ts`)
            .toBe(target.path);
          return;
        }

        await expect.soft(page.locator('html'), 'page language').toHaveAttribute('lang', lang.lang);
        await expect.soft(switcher.current, 'switcher shows this language').toHaveText(language);
        expect.soft(await menu.topItemTexts(), 'menu in this language').toEqual(lang.menu);

        // Heading: one H1, translated (unless it is a product/technology name)
        const h1s = (await page.locator('h1').allTextContents()).map((t) => t.trim());
        if (has('no-h1') || has('two-h1')) {
          test.info().annotations.push({ type: 'known issue', description: `${target.name} ${language}: ${known.join(', ')}` });
          expect.soft(h1s.length, `KNOWN ISSUE seems FIXED: ${target.name} ${language} now has one H1 - update src/data/translations.ts`).not.toBe(1);
        } else {
          expect.soft(h1s.length, 'exactly one H1').toBe(1);
          const englishLanguage = language === 'English-UK';
          if (!englishLanguage && h1s[0] && !sameHeadingInEveryLanguage.includes(h1s[0])) {
            expect.soft(h1s[0], `heading is translated (English: "${english.heading}")`).not.toBe(english.heading);
          }
        }

        // SEO: title and meta description
        expect.soft((await page.title()).trim(), 'page title').not.toBe('');
        const description = await page.locator('meta[name="description"]').evaluateAll((m) => m[0]?.getAttribute('content') ?? null);
        if (has('no-meta-description')) {
          test.info().annotations.push({ type: 'known issue', description: `${target.name} ${language}: no meta description` });
          expect.soft(description, `KNOWN ISSUE seems FIXED: ${target.name} ${language} has a meta description now - update src/data/translations.ts`).toBeFalsy();
        } else {
          expect.soft(description?.trim(), 'meta description').toBeTruthy();
        }

        // The translation points back to the English-US page
        const back = (await alternates(page)).find((a) => a.hreflang === 'en-US');
        expect.soft(back && new URL(back.href).pathname, 'links back to the English-US page').toBe(target.path);

        // Images: none broken (scroll first so lazy images load)
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 700) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 80));
          }
        });
        await page.waitForLoadState('load');
        const broken = await page.locator('img').evaluateAll((imgs) =>
          imgs
            .filter((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).currentSrc && (i as HTMLImageElement).naturalWidth === 0)
            .map((i) => (i as HTMLImageElement).currentSrc),
        );
        expect.soft(broken, 'broken images').toEqual([]);
        expect.soft(errors, 'console errors from our site').toEqual([]);
      });
    }
  });
}

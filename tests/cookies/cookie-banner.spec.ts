import { test, expect } from '@playwright/test';
import { CookieBanner } from '../../src/components/CookieBanner';
import { cookieBanner, bannerLanguage, unclassifiedCookiesKnownIssue } from '../../src/data/cookies';
import { LanguageName } from '../../src/data/languages';

// COOKIE BANNER - every test starts as a NEW visitor (Playwright gives each test a fresh browser).
// The choice is stored only in that test browser. Pages are opened with page.goto (not BasePage.open,
// which clicks "Deny" automatically).

test('TC-CK-001 first visit shows the cookie banner with three choices and four categories @regression', async ({ page }) => {
  const banner = new CookieBanner(page);
  await page.goto(cookieBanner.videoPage);
  await banner.waitUntilShown();

  // order differs: desktop Deny | Allow selection | Allow all, mobile shows Allow all first
  expect.soft((await banner.visibleButtonTexts()).sort(), 'choices').toEqual([...cookieBanner.buttons].sort());
  for (const name of cookieBanner.categories) {
    await expect.soft(banner.category(name), `category ${name}`).toBeAttached();
  }
  await expect.soft(banner.category('Necessary'), 'Necessary is always on').toBeChecked();
  await expect.soft(banner.category('Necessary'), 'Necessary cannot be switched off').toBeDisabled();
  for (const name of cookieBanner.categories.filter((c) => c !== 'Necessary')) {
    await expect.soft(banner.category(name), `${name} is OFF until the visitor allows it`).not.toBeChecked();
  }
  expect.soft(await banner.videoSources(), 'videos do not load before a choice').not.toContainEqual(expect.stringMatching(cookieBanner.youtubeEmbed));
});

test('TC-CK-002 Deny: only necessary cookies, videos stay blocked, banner does not come back @regression', async ({ page }) => {
  const banner = new CookieBanner(page);
  await page.goto(cookieBanner.videoPage);
  await banner.waitUntilShown();
  await banner.denyButton.click();

  await expect(banner.dialog).toBeHidden();
  expect(await banner.consent()).toEqual({ necessary: true, preferences: false, statistics: false, marketing: false });
  expect.soft(await banner.videoSources(), 'videos stay blocked').not.toContainEqual(expect.stringMatching(cookieBanner.youtubeEmbed));

  await page.reload();
  await page.waitForLoadState('load');
  await expect.soft(banner.dialog, 'banner does not come back after reload').toBeHidden();
});

test('TC-CK-003 Allow all: every category on and the videos load @regression', async ({ page }) => {
  const banner = new CookieBanner(page);
  await page.goto(cookieBanner.videoPage);
  await banner.waitUntilShown();
  await banner.allowAllButton.click();

  await expect(banner.dialog).toBeHidden();
  expect(await banner.consent()).toEqual({ necessary: true, preferences: true, statistics: true, marketing: true });
  await expect
    .poll(() => banner.videoSources(), { message: 'YouTube videos load after consent', timeout: 10_000 })
    .toContainEqual(expect.stringMatching(cookieBanner.youtubeEmbed));
});

test('TC-CK-004 Allow selection: only the chosen category is on @regression', async ({ page }) => {
  const banner = new CookieBanner(page);
  await page.goto(cookieBanner.videoPage);
  await banner.waitUntilShown();
  // Retry: the switch reacts only after the banner script is ready
  await expect(async () => {
    if (!(await banner.category('Statistics').isChecked())) await banner.category('Statistics').click({ force: true, timeout: 2_000 });
    await expect(banner.category('Statistics')).toBeChecked({ timeout: 1_000 });
  }).toPass({ timeout: 10_000 });
  await banner.allowSelectionButton.click();

  await expect(banner.dialog).toBeHidden();
  expect(await banner.consent()).toEqual({ necessary: true, preferences: false, statistics: true, marketing: false });
  expect.soft(await banner.videoSources(), 'videos stay blocked (no marketing consent)').not.toContainEqual(expect.stringMatching(cookieBanner.youtubeEmbed));
});

test('TC-CK-005 the cookie icon lets the visitor change the choice later @regression', async ({ page }) => {
  const banner = new CookieBanner(page);
  await page.goto(cookieBanner.videoPage);
  await banner.waitUntilShown();
  await banner.denyButton.click();
  await expect(banner.dialog).toBeHidden();

  await expect(banner.widget, 'cookie icon is shown after a choice').toBeVisible({ timeout: 10_000 });
  await banner.widget.click();
  await expect.soft(banner.widget, 'shows the current choice and a way to change it').toContainText('Change your consent');
});

test('TC-CK-006 the Details tab lists every cookie under a category @regression', async ({ page }) => {
  const banner = new CookieBanner(page);
  await page.goto(cookieBanner.videoPage);
  await banner.waitUntilShown();
  await banner.detailsTab.click();
  const unclassified = banner.dialog.locator('button:visible').filter({ hasText: /^Unclassified/ });

  if (unclassifiedCookiesKnownIssue) {
    test.info().annotations.push({ type: 'known issue', description: `Cookies without a category: ${(await unclassified.textContent())?.trim()}` });
    await expect.soft(unclassified, 'KNOWN ISSUE seems FIXED: no "Unclassified" cookies any more - set unclassifiedCookiesKnownIssue = false in src/data/cookies.ts').toBeVisible();
  } else {
    await expect.soft(unclassified, 'no cookies without a category').toHaveCount(0);
  }
});

for (const [language, expected] of Object.entries(bannerLanguage) as [LanguageName, (typeof bannerLanguage)[LanguageName]][]) {
  test(`TC-CK-007 cookie banner language on ${language} pages @regression`, async ({ page }) => {
    const banner = new CookieBanner(page);
    await page.goto(expected.page);
    await banner.waitUntilShown();
    const lang = await banner.dialog.getAttribute('lang');

    if (expected.inEnglishKnownIssue) {
      test.info().annotations.push({ type: 'known issue', description: `${language}: cookie banner is in English` });
      expect.soft(lang, `KNOWN ISSUE seems FIXED: ${language} banner is translated now - update src/data/cookies.ts`).toBe('en');
    } else {
      expect.soft(lang, 'banner language').toBe(expected.expectedLang);
    }
  });
}

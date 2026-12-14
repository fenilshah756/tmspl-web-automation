import { test, expect } from '@playwright/test';
import { BasePage } from '../../src/pages/BasePage';
import { MainMenu } from '../../src/components/MainMenu';
import { LanguageSwitcher } from '../../src/components/LanguageSwitcher';
import { languages, translatedPages, switchOrder, dutchMenuIssue, LanguageName } from '../../src/data/languages';

const language = (name: LanguageName) => languages.find((l) => l.name === name)!;
const pathOf = (url: string) => new URL(url).pathname;
// A language switch on the live site sometimes takes longer than the usual 5 s check: the right page
// arrived just too late in 3 checks (14 Dec 2026). A wrong page still fails, after this wait.
const pageArrives = { timeout: 30_000 };

test('TC-LS-001 switcher shows the current language and lists the other four @regression', async ({ page }) => {
  const basePage = new BasePage(page);
  const switcher = new LanguageSwitcher(page);
  await basePage.open(translatedPages[0].versions['English-US'].path);

  await expect(switcher.current).toHaveText('English-US');
  await switcher.open();
  const others = languages.map((l) => l.name).filter((n) => n !== 'English-US');
  expect(await switcher.optionNames()).toEqual(others);
});

// For each page: start in English-US, then use the switcher to visit every language
// one after the other (FR -> NL -> ES -> UK -> back to US).
for (const translated of translatedPages) {
  test(`TC-LS-002 ${translated.name} - switcher opens the same page in every language @regression`, async ({ page, isMobile }) => {
    // 5 page loads in one test: 35-50 s normally, so one slow page went over the 60 s default
    test.setTimeout(3 * 60_000);
    const basePage = new BasePage(page);
    const switcher = new LanguageSwitcher(page);
    const menu = new MainMenu(page, isMobile);
    let currentLanguage: LanguageName = 'English-US';

    await test.step(`Open ${translated.name} in English-US`, async () => {
      await basePage.open(translated.versions['English-US'].path);
      await expect(switcher.current).toHaveText('English-US');
    });

    for (const target of switchOrder) {
      await test.step(`${currentLanguage} -> ${target}`, async () => {
        const expected = translated.versions[target];
        if (target === currentLanguage) return; // already there (after a known issue below)
        await switcher.choose(target);

        const broken = translated.switchBroken?.find((s) => s.to === target);
        if (broken) {
          // KNOWN ISSUE: the switch lands on another language
          test.info().annotations.push({ type: 'known issue', description: `${translated.name}: choosing ${target} lands on ${broken.landsOn}` });
          await expect.soft(switcher.current, `KNOWN ISSUE seems FIXED: ${translated.name} now switches to ${target} - remove it from switchBroken in src/data/languages.ts`)
            .toHaveText(broken.landsOn);
          await expect.soft(page).toHaveURL((url) => pathOf(url.toString()) === translated.versions[broken.landsOn].path, pageArrives);
          currentLanguage = broken.landsOn;
          return; // carry on with the next language from here
        } else {
          await expect.soft(page, 'address of the translated page').toHaveURL((url) => pathOf(url.toString()) === expected.path, pageArrives);
        }

        const lang = language(target);
        await expect.soft(page.locator('html'), 'page language').toHaveAttribute('lang', lang.lang);
        await expect.soft(switcher.current, 'switcher shows the new language').toHaveText(target);
        await expect.soft(page.locator('h1').first(), 'heading in this language').toHaveText(expected.heading);
        expect.soft(await menu.topItemTexts(), 'menu in this language').toEqual(lang.menu);
        currentLanguage = target;
      });
    }
  });
}

// The logo should bring the visitor to the Home page IN THEIR LANGUAGE.
for (const lang of languages) {
  test(`TC-LS-003 logo on a ${lang.name} page goes to the ${lang.name} home page @regression`, async ({ page, isMobile }) => {
    const basePage = new BasePage(page);
    const menu = new MainMenu(page, isMobile);
    const company = translatedPages.find((p) => p.name === 'Company')!;
    const home = translatedPages.find((p) => p.name === 'Home')!;
    await basePage.open(company.versions[lang.name].path);

    // Follow the logo link with a read-only GET (redirects included) to see where the visitor really lands
    const logoHref = await menu.logo.getAttribute('href');
    const landed = await page.request.get(new URL(logoHref!, page.url()).toString());
    const landedPath = pathOf(landed.url());
    const expectedPath = home.versions[lang.name].path;
    const usHome = home.versions['English-US'].path;

    if (landedPath === expectedPath) {
      expect(landedPath).toBe(expectedPath); // correct
    } else {
      // KNOWN ISSUE (bug report H2, case B): the visit starts on a language page (not on tmspl.com);
      // the logo is always https://www.tmspl.com, which then redirects (302) to /en-us/,
      // so the visitor is switched to the English-US home and loses their language.
      // (Visits that START at tmspl.com land on English-UK instead: checked by the site tour, case A.)
      test.info().annotations.push({ type: 'known issue', description: `Logo on ${lang.name} pages lands on the English-US home` });
      expect.soft(landedPath, `KNOWN ISSUE seems FIXED? logo now lands on ${landedPath} - check and update TC-LS-003`).toBe(usHome);
    }
  });
}

test('TC-LS-004 Dutch menu is fully in Dutch @regression', async ({ page, isMobile }) => {
  const basePage = new BasePage(page);
  const menu = new MainMenu(page, isMobile);
  await basePage.open(translatedPages[0].versions['Nederlands'].path);
  const items = await menu.topItemTexts();
  // KNOWN ISSUE: "Carrières" is French; the rest of the Dutch menu is Dutch
  test.info().annotations.push({ type: 'known issue', description: 'Dutch menu shows the French word "Carrières"' });
  expect.soft(items, `KNOWN ISSUE seems FIXED: Dutch menu no longer shows "${dutchMenuIssue.shown}" - update src/data/languages.ts`)
    .toContain(dutchMenuIssue.shown);
});

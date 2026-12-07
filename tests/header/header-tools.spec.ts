import { test, expect } from '@playwright/test';
import { BasePage } from '../../src/pages/BasePage';
import { HeaderTools } from '../../src/components/HeaderTools';
import { darkMode, toolbarSwitches, toolbarByLanguage, escClosesToolbar } from '../../src/data/headerTools';
import { LanguageName } from '../../src/data/languages';

// HEADER TOOLS: dark-mode button and accessibility toolbar (top right, desktop + mobile).
// They only change how the page looks in this test browser - nothing is sent or saved on the site.
const startPage = toolbarByLanguage['English-US'].page;

test('TC-HT-001 dark mode switches on, is remembered on the next page, and switches off @regression', async ({ page }) => {
  const tools = new HeaderTools(page);
  await new BasePage(page).open(startPage);

  await test.step('Turn dark mode on', async () => {
    await expect(async () => {
      await tools.darkModeButton.click({ timeout: 3_000 });
      expect((await tools.theme()).attribute).toBe('dark');
    }, 'dark mode turns on').toPass({ timeout: 15_000 });
    const theme = await tools.theme();
    expect.soft(theme.saved, 'choice is saved in the browser').toBe('dark');
    expect.soft(theme.background, 'page background is dark').toBe(darkMode.darkBackground);
  });

  await test.step('Next page opens in dark mode too', async () => {
    await new BasePage(page).open('/en-us/vision-en/');
    // Note: the site applies dark mode 1-3 s AFTER the page shows (white flash) - see README observations
    await expect
      .poll(async () => (await tools.theme()).background, { message: 'dark background on the next page', timeout: darkMode.applyWithinSeconds * 1000 })
      .toBe(darkMode.darkBackground);
  });

  await test.step('Turn dark mode off again', async () => {
    await tools.darkModeButton.click();
    await expect.poll(async () => (await tools.theme()).background, { message: 'light background again' }).toBe(darkMode.lightBackground);
    expect.soft((await tools.theme()).saved, 'light choice is saved').toBe('light');
  });
});

test('TC-HT-002 accessibility toolbar opens and closes @regression', async ({ page }) => {
  const tools = new HeaderTools(page);
  await new BasePage(page).open(startPage);
  await expect(tools.toolbar).toBeHidden();

  await tools.openToolbar();
  await tools.closeToolbarButton.click();
  await expect(tools.toolbar, 'closes with ×').toBeHidden();

  await tools.openToolbar();
  await page.keyboard.press('Escape');
  if (escClosesToolbar) {
    await expect(tools.toolbar, 'closes with Esc').toBeHidden();
  } else {
    test.info().annotations.push({ type: 'known issue', description: 'Esc does not close the accessibility toolbar' });
    await page.waitForTimeout(500);
    await expect.soft(tools.toolbar, 'KNOWN ISSUE seems FIXED: Esc now closes the toolbar - set escClosesToolbar = true in src/data/headerTools.ts').toBeVisible();
  }
});

test('TC-HT-003 every accessibility switch changes the page and can be switched off @regression', async ({ page }) => {
  const tools = new HeaderTools(page);
  await new BasePage(page).open(startPage);
  const normal = await tools.paragraphStyle();
  await tools.openToolbar();

  for (const sw of toolbarSwitches) {
    await test.step(`Switch "${sw.id}"`, async () => {
      await tools.switchLabel(sw.id).click();
      await expect.soft(tools.switchInput(sw.id), `${sw.id} is on`).toBeChecked();
      expect.soft(await tools.bodyClasses(), `${sw.id} changes the page`).toContain(sw.bodyClass);

      const style = await tools.paragraphStyle();
      if (sw.text === 'bigger') expect.soft(style.size, 'text is bigger').toBeGreaterThan(normal.size);
      if (sw.text === 'smaller') expect.soft(style.size, 'text is smaller').toBeLessThan(normal.size);
      if (sw.font) expect.soft(style.family, 'readable font').toContain(sw.font);

      await tools.switchLabel(sw.id).click();
      await expect.soft(tools.switchInput(sw.id), `${sw.id} is off`).not.toBeChecked();
      expect.soft(await tools.bodyClasses(), `${sw.id} effect removed`).not.toContain(sw.bodyClass);
    });
  }
  expect.soft((await tools.paragraphStyle()).size, 'text back to normal size').toBeCloseTo(normal.size, 0);
});

test('TC-HT-004 an accessibility switch is remembered after reloading the page @regression', async ({ page }) => {
  const tools = new HeaderTools(page);
  await new BasePage(page).open(startPage);
  await tools.openToolbar();
  await tools.switchLabel('incfont').click();
  await expect(tools.switchInput('incfont')).toBeChecked();

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => tools.bodyClasses(), { message: 'bigger text still on after reload', timeout: 10_000 }).toContain('acwp-incfont');
  await tools.openToolbar();
  await expect(tools.switchInput('incfont'), 'switch still shows ON').toBeChecked();
});

for (const [language, expected] of Object.entries(toolbarByLanguage) as [LanguageName, (typeof toolbarByLanguage)[LanguageName]][]) {
  test(`TC-HT-005 accessibility toolbar texts in ${language} @regression`, async ({ page }) => {
    const tools = new HeaderTools(page);
    await new BasePage(page).open(expected.page);
    await tools.openToolbar();
    const texts = await tools.toolbarTexts();

    if (expected.knownIssues?.includes('toolbar-in-english')) {
      test.info().annotations.push({ type: 'known issue', description: `${language}: accessibility toolbar is in English` });
      expect.soft(texts, `KNOWN ISSUE seems FIXED: ${language} toolbar is translated now - add its texts in src/data/headerTools.ts`).toEqual(expected.labels);
    } else if (expected.knownIssues?.includes('contrast-not-translated')) {
      test.info().annotations.push({ type: 'known issue', description: `${language}: "Contrast" not translated` });
      const contrastIndex = 1 + toolbarSwitches.findIndex((s) => s.id === 'contrast');
      expect.soft(texts[contrastIndex], `KNOWN ISSUE seems FIXED: ${language} "Contrast" is translated now - update src/data/headerTools.ts`).toBe('Contrast');
      expect.soft(texts.filter((_, i) => i !== contrastIndex), 'other texts').toEqual(expected.labels.filter((_, i) => i !== contrastIndex));
    } else {
      expect.soft(texts).toEqual(expected.labels);
    }
  });
}

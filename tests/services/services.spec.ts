import { test, expect } from '@playwright/test';
import { ServicePage } from '../../src/pages/ServicePage';
import { HomePage } from '../../src/pages/HomePage';
import { services, onePagerLanguages, Service, KnownIssue } from '../../src/data/services';

const hasIssue = (service: Service, issue: KnownIssue) => service.knownIssues?.includes(issue) ?? false;
const fixedMessage = (service: Service, issue: KnownIssue) =>
  `KNOWN ISSUE "${issue}" seems FIXED on ${service.name} - remove it from src/data/services.ts`;

// One test per service page. Every check is a named step with a soft assertion,
// so one failing check does not hide the others - the report shows each step.
for (const service of services) {
  test(`What We Do - ${service.name} @regression`, async ({ page, request }) => {
    const servicePage = new ServicePage(page);
    // Errors we knowingly tolerate (src/data/consoleErrors.ts) land in `ignored`,
    // so the report still shows them instead of hiding them completely.
    const ignoredConsoleErrors: string[] = [];
    const consoleErrors = servicePage.collectConsoleErrors(ignoredConsoleErrors);

    await test.step('TC-SV-001 page opens with the right title', async () => {
      const response = await servicePage.goto(service.path);
      expect(response?.status(), 'HTTP status').toBe(200);
      await expect.soft(page).toHaveTitle(service.title);
    });

    await test.step('TC-SV-002 service name is the only H1', async () => {
      if (hasIssue(service, 'no-h1')) {
        test.info().annotations.push({ type: 'known issue', description: 'Page has no H1' });
        await expect.soft(servicePage.heading, fixedMessage(service, 'no-h1')).toHaveCount(0);
      } else if (hasIssue(service, 'two-h1')) {
        test.info().annotations.push({ type: 'known issue', description: 'Page has two H1s' });
        await expect.soft(servicePage.heading, fixedMessage(service, 'two-h1')).toHaveCount(2);
        await expect.soft(servicePage.heading.first()).toHaveText(service.name);
      } else {
        await expect.soft(servicePage.heading).toHaveCount(1);
        await expect.soft(servicePage.heading).toHaveText(service.name);
      }
    });

    await test.step('TC-SV-003 meta description is present', async () => {
      if (hasIssue(service, 'no-meta-description')) {
        test.info().annotations.push({ type: 'known issue', description: 'No meta description' });
        await expect.soft(servicePage.metaDescription, fixedMessage(service, 'no-meta-description')).toHaveCount(0);
      } else {
        await expect.soft(servicePage.metaDescription).toHaveAttribute('content', /.{50,}/);
      }
    });

    await test.step('TC-SV-004 Book a Meeting links to Outlook booking', async () => {
      await expect.soft(servicePage.bookMeeting).toHaveAttribute('href', /^https:\/\/outlook\.office\.com\/bookwithme\//);
    });

    await test.step('TC-SV-005 One Pager buttons open the download form for the right PDF', async () => {
      for (const lang of onePagerLanguages) {
        const button = servicePage.onePagerButton(lang.button);
        // Cookiebot starts the page scripts a moment after load, so retry the click
        await expect(async () => {
          await button.click();
          await expect(servicePage.downloadPopup).toHaveClass(/jupiterx-popup--visible/, { timeout: 1_000 });
        }, `${lang.button} opens the pop-up`).toPass({ timeout: 15_000 });
        await expect.soft(servicePage.downloadName).toBeVisible();
        await expect.soft(servicePage.downloadEmail).toBeVisible();
        await expect.soft(servicePage.downloadPdfId, `${lang.button} PDF id`).toHaveValue(new RegExp(`${lang.pdfIdEnding}$`));
        await expect.soft(servicePage.downloadPdfTitle).toHaveValue(lang.button);
        // Do NOT submit - it would send a lead to the sales team. Close with the × button.
        await servicePage.downloadPopupClose.click();
        await expect(servicePage.downloadPopup).not.toHaveClass(/jupiterx-popup--visible/);
      }
    });

    await test.step('TC-SV-006 every image has an alt attribute', async () => {
      await expect.soft(servicePage.imagesWithoutAlt).toHaveCount(0);
    });

    await test.step('TC-SV-007 no browser console errors', async () => {
      for (const ignored of new Set(ignoredConsoleErrors)) {
        test.info().annotations.push({ type: 'known console error', description: ignored });
      }
      expect.soft(consoleErrors, 'console errors').toEqual([]);
    });
  });
}

test('TC-SV-008 What We Do menu links to every service page @regression', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  for (const service of services) {
    const link = page.locator(`a[href$="${service.path}"]`).first();
    await expect.soft(link, service.name).toBeAttached();
    await expect.soft(link, service.name).toContainText(service.name);
  }
});

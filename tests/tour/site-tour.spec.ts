import { test, expect } from '@playwright/test';
import { HomePage } from '../../src/pages/HomePage';
import { MainMenu } from '../../src/components/MainMenu';
import { journeys } from '../../src/data/navigation';

// ONE continuous visit of the whole website, like a real user:
//   open tmspl.com -> menu -> page -> logo back to Home -> menu -> next page -> ...
// Everything happens in one browser, so with video on you get one long "tour" video.
// Soft assertions: a broken page is reported, but the tour keeps going to the end.
//
// Watch it live:   npm run test:tour
test('TC-TOUR-001 Full site tour through the menu @tour', async ({ page, context, isMobile }) => {
  test.setTimeout(20 * 60_000); // the whole site in one test needs time

  const home = new HomePage(page);
  const menu = new MainMenu(page, isMobile);

  await test.step('Open tmspl.com', async () => {
    await home.goto();
    await expect(page).toHaveTitle(/TM Systems/);
  });

  for (const [index, journey] of journeys.entries()) {
    const route = journey.item ? `${journey.menu} > ${journey.item}` : journey.menu;
    const stepName = `${index + 1}/${journeys.length}  Home > ${route}`;

    await test.step(stepName, async () => {
      if (journey.newTab) {
        // External site (TicketBoard): opens in a new tab - check it, close it, carry on
        await menu.openSection(journey.menu);
        const [newTab] = await Promise.all([
          context.waitForEvent('page'),
          menu.submenuLink(journey.menu, journey.item!).click(),
        ]);
        await newTab.waitForLoadState('domcontentloaded');
        await expect.soft(newTab, `${route} opens in new tab`).toHaveURL(journey.path);
        await newTab.close();
        return;
      }

      await menu.goTo(journey.menu, journey.item);
      await expect.soft(page, `${route}: page address`).toHaveURL(new RegExp(`${escapeRegex(journey.path)}$`));
      await expect.soft(page, `${route}: not an error page`).not.toHaveTitle(/not found|404|error/i);
      if (journey.heading) {
        await expect.soft(page.locator('h1').first(), `${route}: heading`).toHaveText(journey.heading);
      }

      // Back to Home with the browser Back button, ready for the next section
      await page.goBack();
      await expect(page).toHaveURL(homeUrl);
    });
  }

  await test.step('Logo takes you back to Home in the same language', async () => {
    // KNOWN ISSUE (bug report H2, case A): the visit STARTED at https://www.tmspl.com/ (redirected to /en-us/);
    // after that the server serves "/" without the redirect, so the logo opens the English-UK home page
    // and the visitor silently changes language. (Visits that start on a language page: TC-LS-003, case B.)
    // This step checks the bug is still there; when it is fixed it fails -> update this step.
    test.info().annotations.push({ type: 'known issue', description: 'Logo switches English-US to English-UK' });
    await menu.goTo('Products', 'ClubSoft');
    await expect(page).toHaveURL(/\/en-us\//);
    await menu.goHome();
    await expect.soft(page, 'KNOWN ISSUE seems FIXED: logo now keeps English-US - update this step')
      .toHaveURL('https://www.tmspl.com/');
  });
});

// The tour starts on the English-US home page
const homeUrl = /tmspl\.com\/en-us\/$/;

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

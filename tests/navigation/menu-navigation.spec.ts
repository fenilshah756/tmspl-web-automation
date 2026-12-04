import { test, expect } from '@playwright/test';
import { HomePage } from '../../src/pages/HomePage';
import { MainMenu } from '../../src/components/MainMenu';
import { journeys } from '../../src/data/navigation';

// User journeys: start at tmspl.com and reach every page through the menu,
// exactly like a visitor. Runs on desktop (drop-downs) and mobile (☰ menu).
test.describe('Menu navigation - Home to every section @regression', () => {
  for (const journey of journeys) {
    const route = journey.item ? `${journey.menu} > ${journey.item}` : journey.menu;

    test(`TC-NV Home > ${route}`, async ({ page, context, isMobile }) => {
      const home = new HomePage(page);
      const menu = new MainMenu(page, isMobile);

      await test.step('1. Open tmspl.com home page', async () => {
        await home.goto();
        await expect(page).toHaveTitle(/TM Systems/);
      });

      if (journey.newTab) {
        await test.step(`2. Click ${route} in the menu - opens in a new tab`, async () => {
          await menu.openSection(journey.menu);
          const [newTab] = await Promise.all([
            context.waitForEvent('page'),
            menu.submenuLink(journey.menu, journey.item!).click(),
          ]);
          await newTab.waitForLoadState('domcontentloaded');
          await expect(newTab).toHaveURL(journey.path);
        });
        return;
      }

      await test.step(`2. Click ${route} in the menu`, async () => {
        await menu.goTo(journey.menu, journey.item);
      });

      await test.step(`3. ${route} page is shown`, async () => {
        await expect(page).toHaveURL(new RegExp(`${escapeRegex(journey.path)}$`));
        await expect(page).not.toHaveTitle(/not found|404|error/i);
        if (journey.heading) {
          await expect(page.locator('h1').first()).toHaveText(journey.heading);
        }
      });
    });
  }
});

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

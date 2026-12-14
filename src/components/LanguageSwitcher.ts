import { Page, Locator, expect } from '@playwright/test';

// Language switcher at the top right of every page:
//   shows the current language ("English-US ▾"); click it -> list of the other languages.
// A component (not a page): it is on every page, so any test can use it.
export class LanguageSwitcher {
  constructor(private readonly page: Page) {}

  // The button that shows the current language
  get current(): Locator {
    return this.page.locator('.cpel-switcher__toggle:visible').first();
  }

  // The drop-down list with the other languages
  get list(): Locator {
    return this.page.locator('.cpel-switcher__list').first();
  }

  // One language in the drop-down, e.g. option('Français')
  option(name: string): Locator {
    return this.list.locator('a').filter({ hasText: name }).first();
  }

  // Names of the languages in the drop-down
  async optionNames(): Promise<string[]> {
    return (await this.list.locator('.cpel-switcher__name').allInnerTexts()).map((t) => t.trim());
  }

  async open() {
    // Retry: the cookie banner can cover the button just after the page loads.
    // The button TOGGLES the list (click = open, click again = close). On a busy page a click can
    // time out here but still be carried out a moment later - clicking again then closed the list
    // (TC-LS-002 ClubSoft, French page, 14 Dec 2026). So before clicking again, wait for a late click.
    let attempt = 0;
    await expect(async () => {
      attempt++;
      const deny = this.page.getByRole('button', { name: 'Deny' });
      if (await deny.isVisible()) await deny.click();
      if (attempt > 1) await this.list.waitFor({ state: 'visible', timeout: 3_000 }).catch(() => {});
      if (!(await this.list.isVisible())) await this.current.click({ timeout: 10_000 });
      await expect(this.list).toBeVisible({ timeout: 5_000 });
    }, 'language list opens').toPass({ timeout: 40_000 });
  }

  // Opens the list and clicks a language; waits for the new page
  // Waits for the server's answer with the NEW page (redirects like 302 are skipped), not for the
  // "framenavigated" event: that also fires for jumps inside the page (#jupiterx-main), so on a busy
  // machine the test sometimes went on while the old page was still shown (14 Dec 2026).
  async choose(name: string) {
    await this.open();
    const mainFrame = this.page.mainFrame();
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (r) => r.request().isNavigationRequest() && r.request().frame() === mainFrame && (r.status() < 300 || r.status() >= 400),
        { timeout: 45_000 },
      ),
      this.option(name).click(),
    ]);
    // ... and until the browser really shows that page
    await this.page.waitForURL(response.url(), { waitUntil: 'domcontentloaded', timeout: 45_000 });
  }
}

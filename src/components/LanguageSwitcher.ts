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
    // Retry: the cookie banner can cover the button just after the page loads
    await expect(async () => {
      const deny = this.page.getByRole('button', { name: 'Deny' });
      if (await deny.isVisible()) await deny.click();
      if (!(await this.list.isVisible())) await this.current.click({ timeout: 3_000 });
      await expect(this.list).toBeVisible({ timeout: 1_000 });
    }, 'language list opens').toPass({ timeout: 15_000 });
  }

  // Opens the list and clicks a language; waits for the new page
  async choose(name: string) {
    await this.open();
    await Promise.all([
      this.page.waitForEvent('framenavigated', { predicate: (f) => f === this.page.mainFrame() }),
      this.option(name).click(),
    ]);
    await this.page.waitForLoadState('domcontentloaded');
  }
}

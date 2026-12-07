import { Page, Locator, expect } from '@playwright/test';

// Cookiebot cookie banner + the small cookie icon (widget) to change the choice later.
export class CookieBanner {
  constructor(private readonly page: Page) {}

  get dialog(): Locator {
    return this.page.locator('#CybotCookiebotDialog');
  }

  get denyButton(): Locator {
    return this.page.locator('#CybotCookiebotDialogBodyButtonDecline');
  }

  get allowSelectionButton(): Locator {
    return this.page.locator('#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowallSelection');
  }

  get allowAllButton(): Locator {
    return this.page.locator('#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll');
  }

  get detailsTab(): Locator {
    return this.page.locator('#CybotCookiebotDialogNavDetails');
  }

  // Category switch in the banner, e.g. category('Statistics')
  category(name: string): Locator {
    return this.page.locator(`#CybotCookiebotDialogBodyLevelButton${name}`);
  }

  get widget(): Locator {
    return this.page.locator('#CookiebotWidget');
  }

  async waitUntilShown() {
    await expect(this.dialog, 'cookie banner is shown').toBeVisible({ timeout: 15_000 });
  }

  async visibleButtonTexts(): Promise<string[]> {
    return (await this.dialog.locator('button:visible').allInnerTexts()).map((t) => t.trim());
  }

  // The choice stored by Cookiebot in this browser
  async consent() {
    return this.page.evaluate(() => {
      const c = (window as unknown as { Cookiebot?: { consent: Record<string, boolean> } }).Cookiebot?.consent;
      return c ? { necessary: c.necessary, preferences: c.preferences, statistics: c.statistics, marketing: c.marketing } : undefined;
    });
  }

  // Addresses of the video players on the page (empty until marketing consent)
  async videoSources(): Promise<string[]> {
    return this.page.locator('main iframe, iframe[data-cookieblock-src]').evaluateAll((frames) => frames.map((f) => f.getAttribute('src') ?? ''));
  }
}

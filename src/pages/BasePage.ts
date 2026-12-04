import { Page } from '@playwright/test';

export class BasePage {
  constructor(readonly page: Page) {}

  // Opens a page and closes the cookie banner so it does not cover the page
  async open(path: string) {
    const response = await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.closeCookieBanner();
    return response;
  }

  async closeCookieBanner() {
    const deny = this.page.getByRole('button', { name: 'Deny' });
    try {
      await deny.click({ timeout: 5_000 });
      // Wait until the banner is really gone (the choice is saved)
      await deny.waitFor({ state: 'hidden', timeout: 5_000 });
    } catch {
      // No banner shown (already answered) - nothing to do
    }
  }

  link(name: string) {
    return this.page.getByRole('link', { name, exact: true }).first();
  }

  linkTo(href: string) {
    return this.page.locator(`a[href="${href}"]`).first();
  }

  // Images in the page body with NO alt attribute at all.
  // (alt="" is allowed: it marks a decorative image for screen readers.)
  get imagesWithoutAlt() {
    return this.page.locator('main img:not([alt])');
  }

  // Starts collecting browser console errors - call BEFORE opening the page.
  // Only errors coming from OUR site are kept. Errors from third-party tools
  // (HubSpot chat, Google Analytics, Cookiebot ...) are ignored - our team cannot fix them.
  collectConsoleErrors() {
    const ourHost = new URL(process.env.BASE_URL!).host;
    const errors: string[] = [];
    this.page.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      const source = msg.location().url;
      const fromOurSite = !source || new URL(source).host === ourHost;
      if (fromOurSite) errors.push(`${msg.text()}  (at ${source || 'page'})`);
    });
    return errors;
  }
}

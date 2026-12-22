import { Page } from '@playwright/test';
import { matchKnownConsoleError } from '../data/consoleErrors';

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
  //
  // Two kinds of error are left out of the returned list:
  //  1. Errors coming from a third-party file (HubSpot chat, Google Analytics,
  //     Cookiebot ...) - our team cannot fix them.
  //  2. Errors listed in src/data/consoleErrors.ts - third-party problems that the
  //     browser blames on our page, so rule 1 cannot catch them.
  //
  // Pass an array as `ignored` to also see the errors of kind 2 that were skipped
  // (useful to notice when a known problem has finally been fixed):
  //     const ignored: string[] = [];
  //     const errors = page.collectConsoleErrors(ignored);
  collectConsoleErrors(ignored: string[] = []) {
    const ourHost = new URL(process.env.BASE_URL!).host;
    const errors: string[] = [];
    this.page.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      const source = msg.location().url;
      const fromOurSite = !source || new URL(source).host === ourHost;
      if (!fromOurSite) return;

      const line = `${msg.text()}  (at ${source || 'page'})`;
      const known = matchKnownConsoleError(line);
      if (known) ignored.push(`${known.name}: ${line}`);
      else errors.push(line);
    });
    return errors;
  }
}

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
}

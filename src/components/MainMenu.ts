import { Page, Locator, expect } from '@playwright/test';

// The site's main menu, used like a real visitor:
//   Desktop: click "Products" -> drop-down opens -> click "ClubSoft"
//   Mobile : tap the ☰ button -> tap "Products" -> tap "ClubSoft"
// A component (not a page): it appears on every page, so any test can use it.
export class MainMenu {
  constructor(
    private readonly page: Page,
    private readonly isMobile: boolean,
  ) {}

  // Desktop and mobile have their own menu in the page
  private get nav(): Locator {
    const css = this.isMobile ? 'nav.raven-adnav-menu-mobile' : 'nav.raven-adnav-menu-main';
    return this.page.locator(`${css}:visible`).first();
  }

  // TM Systems logo in the header - takes you back to the Home page
  get logo(): Locator {
    return this.page.locator('a.raven-site-logo-link:visible').first();
  }

  async goHome() {
    await this.closeCookieBannerIfShown();
    await this.logo.click();
    await this.page.waitForURL(/tmspl\.com\/(en-us\/)?$/);
  }

  // Mobile ☰ button
  get hamburger(): Locator {
    return this.page.locator('.raven-adnav-menu-toggle-button:visible').first();
  }

  // Top-level item: About Us, Products, What We Do, Showcase, Careers, Contact Us
  topItem(name: string): Locator {
    return this.nav.locator('a.raven-menu-item').filter({ hasText: exactText(name) }).first();
  }

  // The drop-down list under a top-level item
  submenu(name: string): Locator {
    return this.topItem(name).locator('xpath=following-sibling::ul[contains(@class,"submenu")]');
  }

  // Texts of the 6 top-level items, in the page's language (read from the desktop menu,
  // which is also in the page on mobile, just hidden)
  async topItemTexts(): Promise<string[]> {
    return this.page.locator('nav.raven-adnav-menu-main').first().evaluate((nav) =>
      [...nav.querySelectorAll('a.raven-menu-item')]
        .filter((a) => !a.closest('ul.submenu'))
        .map((a) => (a.textContent ?? '').trim()),
    );
  }

  // A link inside a drop-down, e.g. submenuLink('Products', 'ClubSoft')
  submenuLink(menu: string, item: string): Locator {
    return this.submenu(menu).locator('a').filter({ hasText: item }).first();
  }

  // If the cookie banner is (again) covering the page, close it with Deny
  private async closeCookieBannerIfShown() {
    const deny = this.page.getByRole('button', { name: 'Deny' });
    if (await deny.isVisible()) {
      await deny.click();
      await deny.waitFor({ state: 'hidden' });
    }
  }

  // Mobile only: tap ☰ until the menu is shown.
  // All "retry" loops below exist because the cookie tool (Cookiebot) starts the
  // page scripts a moment after the page loads - clicks before that do nothing.
  async openMobileMenu() {
    await expect(async () => {
      await this.closeCookieBannerIfShown();
      if (!(await this.topItem('Products').isVisible())) await this.hamburger.click();
      await expect(this.topItem('Products')).toBeVisible({ timeout: 1_500 });
    }, 'mobile menu opens').toPass({ timeout: 20_000 });
  }

  // Opens the drop-down of a top-level item
  async openSection(menu: string) {
    await expect(async () => {
      await this.closeCookieBannerIfShown();
      if (this.isMobile) await this.openMobileMenu();
      if (!(await this.submenu(menu).isVisible())) await this.topItem(menu).click({ timeout: 5_000 });
      await expect(this.submenu(menu)).toBeVisible({ timeout: 1_500 });
    }, `"${menu}" drop-down opens`).toPass({ timeout: 30_000 });
  }

  // Clicks through the menu. Without an item it clicks the top-level link (e.g. Contact Us).
  async goTo(menu: string, item?: string) {
    if (!item) {
      if (this.isMobile) await this.openMobileMenu();
      await this.topItem(menu).click();
      return;
    }
    await this.openSection(menu);
    await this.submenuLink(menu, item).click();
  }
}

// Matches the text exactly (ignoring spaces around it)
function exactText(text: string) {
  return new RegExp(`^\\s*${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
}

import { Page, Locator, expect } from '@playwright/test';

// Dark-mode button and accessibility toolbar (top right of every page, desktop and mobile).
export class HeaderTools {
  constructor(private readonly page: Page) {}

  get darkModeButton(): Locator {
    return this.page.locator('#darkModeToggle:visible').first();
  }

  get accessibilityButton(): Locator {
    return this.page.locator('#custom-accessibility-btn:visible').first();
  }

  get toolbar(): Locator {
    return this.page.locator('#acwp-toolbar-module');
  }

  get closeToolbarButton(): Locator {
    return this.page.locator('#acwp-close-toolbar');
  }

  // The checkbox behind a switch, e.g. switchInput('incfont')
  switchInput(id: string): Locator {
    return this.page.locator(`#acwp-toggler-${id}`);
  }

  // The visible switch (its label) - clicking it turns the switch on/off
  switchLabel(id: string): Locator {
    return this.page.locator(`label[for="acwp-toggler-${id}"]`);
  }

  async openToolbar() {
    // Retry: the button works only after the page scripts start (~1-2 s, cookie script)
    await expect(async () => {
      if (!(await this.toolbar.isVisible())) await this.accessibilityButton.click({ timeout: 3_000 });
      await expect(this.toolbar).toBeVisible({ timeout: 1_000 });
    }, 'accessibility toolbar opens').toPass({ timeout: 15_000 });
  }

  // Title + switch labels as shown in the toolbar
  async toolbarTexts(): Promise<string[]> {
    return this.toolbar.evaluate((m) => {
      const title = m.querySelector('h1, h2, h3, h4, [class*="title"]')?.textContent?.trim() ?? '';
      const labels = [...m.querySelectorAll('label[for^="acwp-toggler-"]')].map(
        (l) => (l.querySelector('span')?.textContent ?? l.textContent ?? '').trim(),
      );
      return [title, ...labels];
    });
  }

  async bodyClasses(): Promise<string[]> {
    return (await this.page.locator('body').getAttribute('class'))?.split(/\s+/) ?? [];
  }

  // Font size (px) and font family of the first paragraph of the page content
  // (not "first p" in the page: that is inside the hidden cookie banner)
  async paragraphStyle() {
    return this.page.locator('.elementor-widget-text-editor p').first().evaluate((p) => ({
      size: parseFloat(getComputedStyle(p).fontSize),
      family: getComputedStyle(p).fontFamily,
    }));
  }

  async theme() {
    return this.page.evaluate(() => ({
      attribute: document.documentElement.dataset.theme ?? '',
      saved: localStorage.getItem('theme') ?? '',
      background: getComputedStyle(document.body).backgroundColor,
    }));
  }
}

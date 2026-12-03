import { BasePage } from './BasePage';

// One page object for every product page (they share the same layout)
export class ProductPage extends BasePage {
  readonly heading = this.page.locator('h1');
  readonly metaDescription = this.page.locator('meta[name="description"]');
  // The header also has a "Book a Meeting" button, so take the one in the page body
  readonly bookMeeting = this.page.getByRole('link', { name: 'Book a Meeting', exact: true }).last();

  async goto(path: string) {
    return this.open(path);
  }

  documentLink(label: string) {
    return this.page.getByRole('link', { name: label, exact: true }).first();
  }

  // GreenDots only: the role tabs (Farmer App, Office Admin ...)
  roleTab(name: string) {
    return this.page.getByRole('tab', { name, exact: true });
  }
}

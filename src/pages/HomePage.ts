import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly heading = this.page.locator('h1');
  readonly downloadDeck = this.page.getByRole('link', { name: /Download TMS Deck/i });

  async goto() {
    return this.open('/');
  }
}

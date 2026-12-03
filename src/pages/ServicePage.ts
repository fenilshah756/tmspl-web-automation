import { BasePage } from './BasePage';

// One page object for every "What We Do" service page (they share the same layout)
export class ServicePage extends BasePage {
  readonly heading = this.page.locator('h1');
  readonly metaDescription = this.page.locator('meta[name="description"]');
  // The header also has a "Book a Meeting" button, so take the one in the page body
  readonly bookMeeting = this.page.getByRole('link', { name: 'Book a Meeting', exact: true }).last();

  // Pop-up with a lead form that opens after clicking a "Download One Pager" button.
  // It is always in the page; it is OPEN when it has the class "jupiterx-popup--visible".
  readonly downloadPopup = this.page.locator('.download-popup');
  readonly downloadPopupClose = this.downloadPopup.locator('.jupiterx-popup__close-button');
  readonly downloadName = this.page.locator('#downloadName');
  readonly downloadEmail = this.page.locator('#downloadEmail');
  readonly downloadForm = this.page.locator('form').filter({ has: this.downloadName });
  readonly downloadPdfId = this.downloadForm.locator('input[name="pdf_id"]');
  readonly downloadPdfTitle = this.downloadForm.locator('input[name="pdf_title"]');

  async goto(path: string) {
    return this.open(path);
  }

  onePagerButton(label: string) {
    return this.page.getByRole('link', { name: label, exact: true }).first();
  }
}

import { BasePage } from './BasePage';

export class ContactPage extends BasePage {
  // The page has more forms (pop-up copy, Download Deck), so every field
  // is searched only inside the main enquiry form
  readonly form = this.page.locator('form.wpcf7-form').filter({ has: this.page.locator('#eqName') });
  readonly fullName = this.form.getByLabel('Full Name');
  readonly interest = this.form.getByLabel("I'm interested in");
  readonly service = this.form.getByLabel('Which Service?');
  readonly product = this.form.getByLabel('Which Product?');
  readonly email = this.form.getByLabel('Email Address');
  readonly phone = this.form.getByLabel('Phone Number');
  readonly message = this.form.getByLabel('Message');
  readonly submit = this.form.locator('input[type="submit"]');

  async goto() {
    return this.open('/contactus/');
  }

  async chooseInterest(option: 'Service' | 'Product') {
    await this.interest.selectOption({ label: option });
  }
}

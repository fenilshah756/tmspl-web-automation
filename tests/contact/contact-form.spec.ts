import { test, expect } from '@playwright/test';
import { ContactPage } from '../../src/pages/ContactPage';
import { contactDetails, fieldLimits, interestOptions } from '../../src/data/siteData';

// IMPORTANT: this is the LIVE website. These tests never click Submit,
// so no enquiry e-mails reach the sales team.
test.describe('Contact Us form @regression', () => {
  let contact: ContactPage;

  test.beforeEach(async ({ page }) => {
    contact = new ContactPage(page);
    await contact.goto();
  });

  test('TC-CU-001 all form fields are visible', async () => {
    await expect(contact.fullName).toBeVisible();
    await expect(contact.interest).toBeVisible();
    await expect(contact.email).toBeVisible();
    await expect(contact.phone).toBeVisible();
    await expect(contact.message).toBeVisible();
    await expect(contact.submit).toBeVisible();
  });

  test('TC-CU-002 interest dropdown has the right options', async () => {
    await expect(contact.interest.locator('option')).toHaveText(interestOptions);
  });

  test('TC-CU-003 choosing Service shows the Service list only', async () => {
    await contact.chooseInterest('Service');
    await expect(contact.service).toBeVisible();
    await expect(contact.product).toBeHidden();
  });

  test('TC-CU-004 choosing Product shows the Product list only', async () => {
    await contact.chooseInterest('Product');
    await expect(contact.product).toBeVisible();
    await expect(contact.service).toBeHidden();
  });

  test('TC-CU-005 fields have the right type and max length', async () => {
    await expect(contact.email).toHaveAttribute('type', 'email');
    await expect(contact.phone).toHaveAttribute('type', 'tel');
    await expect(contact.fullName).toHaveAttribute('maxlength', String(fieldLimits.name));
    await expect(contact.message).toHaveAttribute('maxlength', String(fieldLimits.message));
  });

  test('TC-CU-006 office e-mail and phone links are correct', async () => {
    for (const href of Object.values(contactDetails)) {
      await expect(contact.linkTo(href)).toBeAttached();
    }
  });
});

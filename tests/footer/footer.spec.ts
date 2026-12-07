import { test, expect } from '@playwright/test';
import { BasePage } from '../../src/pages/BasePage';
import { Footer } from '../../src/components/Footer';
import { footerByLanguage, footerShared, FooterKnownIssue } from '../../src/data/footer';
import { LanguageName } from '../../src/data/languages';

// FOOTER - READ ONLY (live site).
// The enquiry form is NEVER submitted and Book a Meeting is NEVER clicked: we only read texts and link addresses.
// Safety net: if anything ever tries to send the form, the request is blocked and the test fails.

const texts = (footer: Footer, selector: 'labels' | 'headings') =>
  (selector === 'labels' ? footer.formLabels : footer.headings).evaluateAll((els) =>
    els.map((e) => (e as HTMLElement).innerText.trim()),
  );

for (const [language, expected] of Object.entries(footerByLanguage) as [LanguageName, (typeof footerByLanguage)[LanguageName]][]) {
  test(`TC-FT ${language} footer @regression`, async ({ page }) => {
    const has = (issue: FooterKnownIssue) => expected.knownIssues?.includes(issue) ?? false;
    const knownIssue = (description: string) =>
      test.info().annotations.push({ type: 'known issue', description: `${language}: ${description}` });

    // Safety net: block any form SENDING (Contact Form 7 POSTs to /wp-json/contact-form-7/.../feedback).
    // Reading the form settings (GET .../feedback/schema) on page load is normal and allowed.
    const formPosts: string[] = [];
    await page.route('**/wp-json/contact-form-7/**', (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      formPosts.push(route.request().url());
      return route.abort();
    });

    const footer = new Footer(page);
    await new BasePage(page).open(expected.page);
    const origin = new URL(page.url()).origin;

    await test.step('TC-FT-001 headings are in this language', async () => {
      expect.soft(await texts(footer, 'headings')).toEqual(expected.headings);
    });

    await test.step('TC-FT-002 Book a Meeting opens the booking page in a new tab (address only, never clicked)', async () => {
      await expect.soft(footer.bookMeeting).toHaveText(expected.bookMeeting);
      expect.soft(await footer.bookMeeting.getAttribute('href')).toMatch(new RegExp(`^${footerShared.bookMeetingHrefStart}`));
      await expect.soft(footer.bookMeeting).toHaveAttribute('target', '_blank');
    });

    await test.step('TC-FT-003 enquiry form: labels, required fields and button (never submitted)', async () => {
      expect.soft(await texts(footer, 'labels')).toEqual(expected.formLabels);
      // Every label with * should be a field marked as required (aria-required="true")
      expect.soft(expected.formLabels.filter((l) => l.endsWith('*')).length, 'labels with *').toBe(footerShared.requiredFields.length);
      for (const name of footerShared.requiredFields) {
        const required = await footer.field(name).getAttribute('aria-required');
        const notMarked =
          footerShared.notMarkedRequiredInAllLanguages.includes(name) || (name === 'email' && has('email-not-required'));
        if (notMarked) {
          knownIssue(`field "${name}" has a * but is not marked as required`);
          expect.soft(required, `KNOWN ISSUE seems FIXED: ${language} field "${name}" is now required - update src/data/footer.ts`).not.toBe('true');
        } else {
          expect.soft(required, `field "${name}" is required`).toBe('true');
        }
      }

      const emailType = await footer.field('email').getAttribute('type');
      if (has('email-no-format-check')) {
        knownIssue(`e-mail field is type="${emailType}", the browser does not check the e-mail format`);
        expect.soft(emailType, `KNOWN ISSUE seems FIXED: ${language} e-mail field is now type=email - remove 'email-no-format-check'`).not.toBe('email');
      } else {
        expect.soft(emailType, 'e-mail field checks the e-mail format').toBe('email');
      }
      expect.soft(await footer.field('phone').getAttribute('type'), 'phone field opens the phone keyboard').toBe('tel');
      await expect.soft(footer.submitButton).toHaveAttribute('value', expected.submit);
    });

    await test.step('TC-FT-004 Product and Service lists', async () => {
      expect.soft((await footer.optionTexts(footer.productList)).slice(1), 'products').toEqual(footerShared.products);

      const services = await footer.optionTexts(footer.serviceList);
      if (has('services-missing')) {
        knownIssue(`service list has ${services.length - 1} services, menu has ${footerShared.serviceCount}`);
        expect.soft(services.length - 1, `KNOWN ISSUE seems FIXED: ${language} service list is complete - remove 'services-missing' in src/data/footer.ts`)
          .toBeLessThan(footerShared.serviceCount);
      } else {
        expect.soft(services.length - 1, 'one option per What We Do service').toBe(footerShared.serviceCount);
      }

      if (has('services-in-english')) {
        knownIssue(`service list is in English ("${services[0]}")`);
        expect.soft(services[0], `KNOWN ISSUE seems FIXED: ${language} service list is translated - remove 'services-in-english' in src/data/footer.ts`)
          .toBe(footerByLanguage['English-US'].serviceFirstOption);
      } else {
        expect.soft(services[0], 'first option in this language').toBe(expected.serviceFirstOption);
      }
    });

    await test.step('TC-FT-005 WhatsApp, phone and e-mail links', async () => {
      for (const wa of footerShared.whatsapp) {
        const link = footer.linkWithText(wa.text).and(page.locator('a[href*="whatsapp"]'));
        const href = await link.getAttribute('href');
        if (has('whatsapp-india-wrong-country') && wa.text.startsWith('+91')) {
          knownIssue(`WhatsApp ${wa.text} links to ${href}`);
          expect.soft(href, `KNOWN ISSUE seems FIXED: ${language} WhatsApp ${wa.text} now right - remove 'whatsapp-india-wrong-country' in src/data/footer.ts`)
            .not.toBe(wa.href);
        } else {
          expect.soft(href, `WhatsApp ${wa.text}`).toBe(wa.href);
        }
        await expect.soft(link, `WhatsApp ${wa.text} opens in a new tab`).toHaveAttribute('target', '_blank');
      }
      for (const contact of [...footerShared.phones, ...footerShared.emails]) {
        await expect.soft(footer.linkTo(contact.href), contact.text).toHaveText(contact.text);
      }
    });

    await test.step('TC-FT-006 social media links open in a new tab', async () => {
      for (const href of footerShared.socialLinks) {
        await expect.soft(footer.linkTo(href), href).toHaveAttribute('target', '_blank');
      }
    });

    await test.step('TC-FT-007 office addresses', async () => {
      const text = await footer.root.innerText();
      for (const part of footerShared.officeAddresses) {
        // Parts that are the same in every language (the city name is translated, e.g. "Róterdam")
        expect.soft(text, `address part "${part}"`).toContain(part);
      }
    });

    await test.step('TC-FT-008 Recent Insights: posts in this language, each with a date', async () => {
      const posts = await footer.recentInsights();
      expect.soft(posts.length, 'number of posts').toBe(footerShared.recentInsights);
      for (const post of posts) {
        expect.soft(post.title, 'post has a title').not.toBe('');
        expect.soft(post.date, `${post.title} has a date`).toMatch(/\d{4}$/);
        const url = new URL(post.href);
        expect.soft(url.origin, `${post.title} stays on our site`).toBe(origin);
        expect.soft(url.pathname, `${post.title} is a ${language} post`).toMatch(new RegExp(`^${expected.postPathStart}`));
        if (expected.postPathStart === '/') {
          // English-UK posts have no language folder: must not be a /fr/, /nl/, /es/ or /en-us/ post
          expect.soft(url.pathname, `${post.title} is an English-UK post`).not.toMatch(/^\/(fr|nl|es|en-us)\//);
        }
      }
    });

    await test.step('TC-FT-009 certification badges', async () => {
      const alts = await footer.images.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('alt') ?? ''));
      for (const certificate of footerShared.certifications) {
        expect.soft(alts.some((alt) => alt.includes(certificate)), `badge "${certificate}"`).toBe(true);
      }
    });

    await test.step('TC-FT-010 legal links and copyright', async () => {
      for (const legal of expected.legalLinks) {
        await expect.soft(footer.lastLinkTo(origin + legal.path), legal.path).toHaveText(legal.text);
      }
      const year = new Date().getFullYear();
      expect.soft(await footer.root.innerText()).toContain(`${footerShared.copyrightStart}${year} TM Systems. ${expected.copyright}`);
    });

    expect(formPosts, 'the enquiry form must never be sent by a test').toEqual([]);
  });
}

// Interest drop-down: choosing Service or Product shows the matching list (choosing only, nothing is sent).
test('TC-FT-011 choosing Service or Product in the footer form shows the right list @regression', async ({ page }) => {
  const footer = new Footer(page);
  await new BasePage(page).open(footerByLanguage['English-US'].page);
  await footer.form.scrollIntoViewIfNeeded();
  await expect(footer.serviceList).toBeHidden();
  await expect(footer.productList).toBeHidden();

  // Retry: the show/hide script starts ~1-2 s after the page loads (cookie banner)
  await expect(async () => {
    await footer.interest.selectOption({ label: 'Service' });
    await expect(footer.serviceList).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  await expect(footer.productList).toBeHidden();

  await footer.interest.selectOption({ label: 'Product' });
  await expect(footer.productList).toBeVisible();
  await expect(footer.serviceList).toBeHidden();
});

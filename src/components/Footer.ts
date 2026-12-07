import { Page, Locator } from '@playwright/test';

// The footer at the bottom of every page. A component (not a page): any test can use it.
// READ ONLY: there is deliberately NO method to submit the form or click Book a Meeting.
export class Footer {
  constructor(private readonly page: Page) {}

  get root(): Locator {
    return this.page.locator('footer').first();
  }

  get headings(): Locator {
    return this.root.locator('h1, h2, h3, h4, h5, h6');
  }

  // "Send us an Enquiry" form (the field with id eqName is only in this form)
  get form(): Locator {
    return this.root.locator('form.wpcf7-form').filter({ has: this.page.locator('#eqName') });
  }

  get formLabels(): Locator {
    return this.form.locator('label');
  }

  // A form field by its name, e.g. field('email')
  field(name: string): Locator {
    return this.form.locator(`[name="${name}"]`);
  }

  get interest(): Locator {
    return this.form.locator('select[name="interest_type"]');
  }

  get serviceList(): Locator {
    return this.form.locator('select[name="service"]');
  }

  get productList(): Locator {
    return this.form.locator('select[name="product"]');
  }

  get submitButton(): Locator {
    return this.form.locator('input[type="submit"]');
  }

  get bookMeeting(): Locator {
    return this.root.locator('a[href*="bookwithme"]').first();
  }

  linkTo(href: string): Locator {
    return this.root.locator(`a[href="${href}"]`).first();
  }

  // Last link with this address (the bottom legal links come after the consent text link)
  lastLinkTo(href: string): Locator {
    return this.root.locator(`a[href="${href}"]`).last();
  }

  linkWithText(text: string): Locator {
    return this.root.locator('a').filter({ hasText: text }).last();
  }

  // Recent Insights: every post has a date link (rel="bookmark", to the month archive)
  // and, next to it, a title link to the post itself.
  async recentInsights(): Promise<{ title: string; href: string; date: string }[]> {
    return this.root.locator('a[rel~="bookmark"]').evaluateAll((dateLinks) =>
      dateLinks.map((dateLink) => {
        let box: Element | null = dateLink.parentElement;
        let titleLink: HTMLAnchorElement | undefined;
        while (box && !titleLink) {
          titleLink = [...box.querySelectorAll('a:not([rel~="bookmark"])')].find(
            (a) => (a as HTMLElement).innerText.trim() !== '',
          ) as HTMLAnchorElement | undefined;
          box = box.parentElement;
        }
        return {
          title: titleLink?.innerText.trim() ?? '',
          href: titleLink?.href ?? '',
          date: (dateLink as HTMLElement).innerText.trim(),
        };
      }),
    );
  }

  get images(): Locator {
    return this.root.locator('img');
  }

  async optionTexts(select: Locator): Promise<string[]> {
    return (await select.locator('option').allInnerTexts()).map((t) => t.trim());
  }
}

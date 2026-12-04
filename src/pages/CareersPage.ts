import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// One page object for the "Careers" pages: Vacancies, Culture, Benefits
// (and the job detail pages that the vacancy cards link to)
export class CareersPage extends BasePage {
  readonly heading = this.page.locator('h1');
  readonly metaDescription = this.page.locator('meta[name="description"]');
  readonly main = this.page.locator('main');

  // Vacancies: one card per job; data-location / data-type are used by the filters
  readonly jobCards = this.page.locator('article.vac-card');
  readonly visibleJobCards = this.page.locator('article.vac-card:visible');
  readonly locationFilter = this.page.locator('#filterLocation');
  readonly typeFilter = this.page.locator('#filterType');
  readonly resultCounter = this.page.locator('.vac-filter__count'); // "N positions found"

  // Benefits / Culture: icon lists
  readonly listItems = this.page.locator('main .elementor-icon-list-text');

  async goto(path: string) {
    return this.open(path);
  }

  sectionHeading(text: string): Locator {
    return this.main.locator('h2, h3').filter({ hasText: text }).first();
  }

  // Parts of one job card
  jobTitleLink(card: Locator) {
    return card.locator('.vac-card__title a');
  }
  jobDetailsLink(card: Locator) {
    return card.locator('a', { hasText: 'View Details' });
  }
  jobApplyLink(card: Locator) {
    return card.locator('a', { hasText: 'Apply Now' });
  }
  jobDepartment(card: Locator) {
    return card.locator('.vac-card__tag--dept');
  }
  jobInfo(card: Locator) {
    return card.locator('.vac-card__info li'); // location, job type, experience
  }

  // Value of an attribute on every element, e.g. data-location of all visible job cards
  async attributeOfAll(elements: Locator, name: string): Promise<string[]> {
    return elements.evaluateAll((els, attr) => els.map((el) => el.getAttribute(attr) ?? ''), name);
  }
}

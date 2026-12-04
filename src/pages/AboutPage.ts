import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// One page object for the "About Us" pages: Company, Vision, Values, Leadership, Partners
export class AboutPage extends BasePage {
  readonly heading = this.page.locator('h1');
  readonly metaDescription = this.page.locator('meta[name="description"]');
  readonly html = this.page.locator('html');
  // Links in <head> to the same page in other languages
  readonly translationLinks = this.page.locator('link[rel="alternate"][hreflang]');
  // "Home" link in the breadcrumb under the page title
  readonly breadcrumbHome = this.page.locator('.breadcrumb-item a').filter({ hasText: 'Home' }).first();
  readonly images = this.page.locator('main img');

  // Leadership page: one card per person
  readonly leaderCards = this.page.locator('.team-member--content');

  async goto(path: string) {
    return this.open(path);
  }

  sectionHeading(text: string): Locator {
    return this.page.locator('main').locator('h2, h3').filter({ hasText: text }).first();
  }

  leaderCard(name: string): Locator {
    return this.leaderCards.filter({ has: this.page.locator('h2', { hasText: name }) }).first();
  }

  partnerLogo(alt: string): Locator {
    return this.page.locator(`main img[alt="${alt}"]`).first();
  }

  // Web addresses of all images in the page body (to check that each file exists)
  async imageUrls(): Promise<string[]> {
    return this.images.evaluateAll((imgs) =>
      (imgs as HTMLImageElement[]).map((img) => img.currentSrc || img.src).filter((src) => src.startsWith('http')),
    );
  }
}

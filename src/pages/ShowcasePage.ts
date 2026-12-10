import { Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

// One page object for the "Showcase" pages:
// Success Story, Blog, Events, Videos, Customers, Industries
export class ShowcasePage extends BasePage {
  readonly heading = this.page.locator('h1');
  readonly metaDescription = this.page.locator('meta[name="description"]');
  readonly main = this.page.locator('main');
  readonly images = this.page.locator('main img');

  // Success Story: each story is a card that links to its own page
  readonly storyCards = this.page.locator('a.ss-card');
  readonly visibleStoryCards = this.page.locator('a.ss-card:visible');
  readonly loadMoreStories = this.page.locator('button.ss-loadmore__btn');

  // Blog: one card per article
  readonly blogCards = this.page.locator('article.blog-card');
  readonly visibleBlogCards = this.page.locator('article.blog-card:visible');
  readonly loadMoreBlogs = this.page.locator('button.blog-loadmore__btn');

  // Events: event cards that are shown (the page also has hidden placeholder events)
  readonly visibleEvents = this.page.locator('main .event-item:visible');

  // Videos: YouTube players (blocked by Cookiebot until marketing cookies are accepted)
  readonly videoPlayers = this.page.locator('main iframe[title*="youtube" i]');

  async goto(path: string) {
    return this.open(path);
  }

  sectionHeading(text: string): Locator {
    return this.main.locator('h2, h3').filter({ hasText: text }).first();
  }

  // Success Story filter, e.g. "Agentic AI" - the value is the button's data-service
  storyFilter(value: string): Locator {
    return this.page.locator(`button.ss-service-tab[data-service="${value}"]`);
  }

  get allStoriesFilter(): Locator {
    return this.page.locator('button.ss-service-tab[data-service=""]');
  }

  get allPostsFilter(): Locator {
    return this.page.locator('button.blog-filter-tab[data-category="all"]');
  }

  // Blog filter, e.g. "Cybersecurity" - the value is the button's data-category
  blogFilter(value: string): Locator {
    return this.page.locator(`button.blog-filter-tab[data-category="${value}"]`);
  }

  // Clicks "Load More" until the button disappears; after each click waits for more
  // cards to appear. Returns how many clicks it took.
  async loadAll(button: Locator, visibleCards: Locator, maxClicks = 20): Promise<number> {
    let clicks = 0;
    while (clicks < maxClicks && (await button.isVisible())) {
      const before = await visibleCards.count();
      await button.click();
      clicks++;
      await expect.poll(() => visibleCards.count(), 'more cards after "Load More"').toBeGreaterThan(before);
    }
    return clicks;
  }

  // All link addresses of a set of elements (cards are links, or contain one)
  async hrefs(cards: Locator): Promise<string[]> {
    return cards.evaluateAll((els) =>
      els.map((el) => (el.matches('a') ? el : el.querySelector('a'))?.getAttribute('href') ?? ''),
    );
  }

  // Facts about the page script that hides all but the first cards, for the report when it
  // seems not to run: is it still blocked by Cookiebot (type "text/plain"), did the page finish loading?
  async pageScriptDetails(visibleCards: Locator, scriptMarker: string) {
    const visible = await visibleCards.count();
    const facts = await this.page.evaluate((marker) => {
      const script = [...document.scripts].find((s) => s.textContent?.includes(marker));
      const cookiebot = (window as unknown as { Cookiebot?: { hasResponse?: boolean; declined?: boolean } }).Cookiebot;
      return {
        scriptFound: !!script,
        scriptType: script ? script.type || '(none = runs normally)' : null,
        scriptCookieConsent: script?.getAttribute('data-cookieconsent') ?? null,
        readyState: document.readyState,
        cookiebotLoaded: !!cookiebot,
        cookiebotAnswered: cookiebot?.hasResponse ?? null,
        cookiebotDeclined: cookiebot?.declined ?? null,
        secondsSinceStart: Math.round(performance.now() / 100) / 10,
      };
    }, scriptMarker);
    return { url: this.page.url(), visibleCards: visible, ...facts };
  }

  // Value of an attribute on every element, e.g. data-service of all visible cards
  async attributeOfAll(elements: Locator, name: string): Promise<string[]> {
    return elements.evaluateAll((els, attr) => els.map((el) => el.getAttribute(attr) ?? ''), name);
  }
}

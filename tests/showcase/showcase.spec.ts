import { test, expect, Locator } from '@playwright/test';
import { ShowcasePage } from '../../src/pages/ShowcasePage';
import {
  showcasePages, successStories, blog, events, videos, customers, industries, loadMoreScriptWaitSeconds,
} from '../../src/data/showcase';

// Waits for the page script that hides all but the first cards (see src/data/showcase.ts).
// If it never runs, the facts about the script are added to the report ("page-script-details")
// before the test fails, so we can see WHY (blocked by Cookiebot? page still loading?).
async function waitForPageScript(showcase: ShowcasePage, visibleCards: Locator, count: number, scriptMarker: string) {
  try {
    await expect(visibleCards, 'page script ready').toHaveCount(count, { timeout: loadMoreScriptWaitSeconds * 1000 });
  } catch (error) {
    const details = await showcase.pageScriptDetails(visibleCards, scriptMarker).catch((e) => ({ couldNotRead: String(e) }));
    await test.info().attach('page-script-details', { body: JSON.stringify(details, null, 2), contentType: 'application/json' });
    throw error;
  }
}

const pagePath = (name: string) => showcasePages.find((p) => p.name === name)!.path;

// ---------- Checks that every Showcase page gets (one test per page, steps inside) ----------
for (const data of showcasePages) {
  test(`Showcase - ${data.name} @regression`, async ({ page }) => {
    const showcase = new ShowcasePage(page);
    const consoleErrors = showcase.collectConsoleErrors();

    await test.step('TC-SC-001 page opens with the right title', async () => {
      const response = await showcase.goto(data.path);
      expect(response?.status(), 'HTTP status').toBe(200);
      await expect.soft(page).toHaveTitle(data.title);
    });

    await test.step('TC-SC-002 page has one H1 with the right text', async () => {
      await expect.soft(showcase.heading).toHaveCount(1);
      await expect.soft(showcase.heading).toHaveText(data.heading);
    });

    await test.step('TC-SC-003 meta description is present', async () => {
      await expect.soft(showcase.metaDescription).toHaveAttribute('content', /.{50,}/);
    });

    await test.step('TC-SC-004 page is marked English-US', async () => {
      await expect.soft(page.locator('html')).toHaveAttribute('lang', 'en-US');
    });

    await test.step('TC-SC-005 no browser console errors', async () => {
      expect.soft(consoleErrors, 'console errors').toEqual([]);
    });
  });
}

// ---------- Success Story ----------
test.describe('Showcase - Success Story @regression', () => {
  test('TC-SC-010 story cards are shown and each links to a story page', async ({ page }) => {
    const showcase = new ShowcasePage(page);
    await showcase.goto(pagePath('Success Story'));
    expect(await showcase.storyCards.count(), 'number of stories').toBeGreaterThanOrEqual(successStories.minimumStories);
    for (const href of await showcase.hrefs(showcase.storyCards)) {
      expect.soft(href, 'story link').toContain(successStories.storyPathStart);
    }
  });

  test('TC-SC-011 service filter shows only stories of that service', async ({ page }) => {
    const showcase = new ShowcasePage(page);
    await showcase.goto(pagePath('Success Story'));
    const total = await showcase.storyCards.count();
    expect(total, 'number of stories').toBeGreaterThan(successStories.pageSize);
    // The page script attaches the filter clicks and THEN hides all but the first stories:
    // "first stories only" means the filters are ready (clicking earlier did nothing on mobile, 8 Dec 2026)
    await waitForPageScript(showcase, showcase.visibleStoryCards, successStories.pageSize, successStories.scriptMarker);

    for (const filter of successStories.filters) {
      await test.step(`Filter "${filter.label}"`, async () => {
        await expect(showcase.storyFilter(filter.value), 'filter button text').toHaveText(filter.label);
        // Page scripts start a moment after load (Cookiebot), so retry the click
        await expect(async () => {
          await showcase.storyFilter(filter.value).click();
          await expect(showcase.storyFilter(filter.value)).toHaveClass(/is-active/, { timeout: 1_000 });
        }, `"${filter.label}" filter becomes active`).toPass({ timeout: 15_000 });

        const shown = await showcase.attributeOfAll(showcase.visibleStoryCards, 'data-service');
        expect.soft(shown.length, `${filter.label}: at least one story`).toBeGreaterThan(0);
        for (const services of shown) {
          expect.soft(services.split(' '), `${filter.label}: every story belongs to it`).toContain(filter.value);
        }
      });
    }

    await test.step('Filter "All Services" shows the first stories again, with Load More', async () => {
      await showcase.allStoriesFilter.click();
      await expect(showcase.visibleStoryCards).toHaveCount(Math.min(successStories.pageSize, total));
      await expect(showcase.loadMoreStories).toBeVisible();
    });
  });

  test('TC-SC-013 Load More Stories shows all stories', async ({ page }) => {
    const showcase = new ShowcasePage(page);
    await showcase.goto(pagePath('Success Story'));
    const total = await showcase.storyCards.count();
    // First only a few stories are shown
    await waitForPageScript(showcase, showcase.visibleStoryCards, successStories.pageSize, successStories.scriptMarker);
    await expect(async () => {
      await showcase.loadAll(showcase.loadMoreStories, showcase.visibleStoryCards);
      await expect(showcase.visibleStoryCards).toHaveCount(total, { timeout: 1_000 });
    }, 'all stories shown after Load More').toPass({ timeout: 60_000 });
    await expect(showcase.loadMoreStories, 'Load More disappears when all are shown').toBeHidden();
  });

  test('TC-SC-012 every story page opens', async ({ page, request }) => {
    test.setTimeout(3 * 60_000); // ~50 pages
    const showcase = new ShowcasePage(page);
    await showcase.goto(pagePath('Success Story'));
    for (const href of await showcase.hrefs(showcase.storyCards)) {
      const response = await request.get(href);
      expect.soft(response.status(), `story ${href}`).toBe(200);
    }
  });
});

// ---------- Blog ----------
test.describe('Showcase - Blog @regression', () => {
  test('TC-SC-020 blog posts are shown with title, Read More and share buttons', async ({ page }) => {
    const showcase = new ShowcasePage(page);
    await showcase.goto(pagePath('Blog'));
    const count = await showcase.blogCards.count();
    expect(count, 'number of posts').toBeGreaterThanOrEqual(blog.minimumPosts);

    for (let i = 0; i < count; i++) {
      const card = showcase.blogCards.nth(i);
      await expect.soft(card.locator('h2'), `post ${i + 1} title`).not.toBeEmpty();
      // CSS (not getByRole): posts behind "Load More" are hidden, and role look-ups skip hidden elements
      await expect.soft(card.locator('a.blog-card__cta', { hasText: 'Read More' }), `post ${i + 1} Read More`).toHaveCount(1);
      for (const label of blog.shareButtons) {
        await expect.soft(card.locator(`a[aria-label="${label}"]`), `post ${i + 1} ${label}`).toHaveCount(1);
      }
    }
  });

  test('TC-SC-021 category filter shows only posts of that category', async ({ page }) => {
    const showcase = new ShowcasePage(page);
    await showcase.goto(pagePath('Blog'));
    const total = await showcase.blogCards.count();
    // Wait for the page script (filters ready once it shows only the first posts - see TC-SC-011)
    await waitForPageScript(showcase, showcase.visibleBlogCards, Math.min(blog.pageSize, total), blog.scriptMarker);

    for (const filter of blog.filters) {
      await test.step(`Filter "${filter.label}"`, async () => {
        await expect(showcase.blogFilter(filter.value), 'filter button text').toHaveText(filter.label);
        // Page scripts start a moment after load (Cookiebot), so retry the click
        await expect(async () => {
          await showcase.blogFilter(filter.value).click();
          const shown = await showcase.attributeOfAll(showcase.visibleBlogCards, 'data-category');
          expect(shown.every((c) => c.split(' ').includes(filter.value))).toBe(true);
        }, `"${filter.label}" filter is applied`).toPass({ timeout: 15_000 });

        const shown = await showcase.attributeOfAll(showcase.visibleBlogCards, 'data-category');
        expect.soft(shown.length, `${filter.label}: at least one post`).toBeGreaterThan(0);
        for (const category of shown) {
          expect.soft(category.split(' '), `${filter.label}: every post belongs to it`).toContain(filter.value);
        }
      });
    }

    await test.step('Filter "All Blog" shows the first posts again, with Load More', async () => {
      await showcase.allPostsFilter.click();
      await expect(showcase.visibleBlogCards).toHaveCount(Math.min(blog.pageSize, total));
      await expect(showcase.loadMoreBlogs).toBeVisible();
    });
  });

  test('TC-SC-023 Load More Blogs shows all posts', async ({ page }) => {
    const showcase = new ShowcasePage(page);
    await showcase.goto(pagePath('Blog'));
    const total = await showcase.blogCards.count();
    // First only a few posts are shown (scripts hide the rest a moment after load)
    await waitForPageScript(showcase, showcase.visibleBlogCards, blog.pageSize, blog.scriptMarker);
    await expect(async () => {
      await showcase.loadAll(showcase.loadMoreBlogs, showcase.visibleBlogCards);
      await expect(showcase.visibleBlogCards).toHaveCount(total, { timeout: 1_000 });
    }, 'all posts shown after Load More').toPass({ timeout: 60_000 });
    await expect(showcase.loadMoreBlogs, 'Load More disappears when all are shown').toBeHidden();
  });

  test('TC-SC-022 every blog post opens', async ({ page, request }) => {
    test.setTimeout(3 * 60_000);
    const showcase = new ShowcasePage(page);
    await showcase.goto(pagePath('Blog'));
    for (const href of await showcase.hrefs(showcase.blogCards)) {
      const response = await request.get(href);
      expect.soft(response.status(), `post ${href}`).toBe(200);
    }
  });
});

// ---------- Events, Videos, Customers, Industries ----------
test('TC-SC-030 Events page shows at least one event @regression', async ({ page }) => {
  const showcase = new ShowcasePage(page);
  await showcase.goto(pagePath('Events'));
  await expect(showcase.sectionHeading(events.sectionHeading)).toBeVisible();
  expect(await showcase.visibleEvents.count(), 'events shown').toBeGreaterThanOrEqual(events.minimumEvents);
  await expect(showcase.visibleEvents.first()).not.toBeEmpty();
});

test('TC-SC-040 Videos page has YouTube videos @regression', async ({ page }) => {
  const showcase = new ShowcasePage(page);
  await showcase.goto(pagePath('Videos'));
  await expect(showcase.sectionHeading(videos.sectionHeading)).toBeVisible();
  const count = await showcase.videoPlayers.count();
  expect(count, 'number of videos').toBeGreaterThanOrEqual(videos.minimumVideos);
  // Cookiebot keeps the real address in data-cookieblock-src until marketing cookies are accepted
  for (let i = 0; i < count; i++) {
    const player = showcase.videoPlayers.nth(i);
    const address = (await player.getAttribute('src')) || (await player.getAttribute('data-cookieblock-src')) || '';
    expect.soft(address, `video ${i + 1}`).toMatch(/^https:\/\/www\.youtube\.com\/embed\//);
  }
});

test('TC-SC-050 Customers page shows the customer logos @regression', async ({ page }) => {
  const showcase = new ShowcasePage(page);
  await showcase.goto(pagePath('Customers'));
  expect(await showcase.images.count(), 'number of logos').toBeGreaterThanOrEqual(customers.minimumLogos);

  await test.step('every logo has alt text (customer name)', async () => {
    const withoutText = showcase.main.locator('img[alt=""]');
    const data = showcasePages.find((p) => p.name === 'Customers')!;
    if (data.knownIssues?.includes('logos-without-alt')) {
      test.info().annotations.push({ type: 'known issue', description: 'Customer logos with empty alt text' });
      expect.soft(await withoutText.count(), 'KNOWN ISSUE seems FIXED: customer logos have alt text - remove it from src/data/showcase.ts')
        .toBeGreaterThan(0);
    } else {
      await expect.soft(withoutText).toHaveCount(0);
    }
  });
});

test('TC-SC-060 Industries page lists every industry @regression', async ({ page }) => {
  const showcase = new ShowcasePage(page);
  await showcase.goto(pagePath('Industries'));
  for (const industry of industries) {
    await expect.soft(showcase.sectionHeading(industry), industry).toBeVisible();
  }
});

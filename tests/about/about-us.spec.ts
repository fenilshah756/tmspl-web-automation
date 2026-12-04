import { test, expect } from '@playwright/test';
import { AboutPage } from '../../src/pages/AboutPage';
import { aboutPages, leaders, partners, AboutPageData, AboutKnownIssue } from '../../src/data/aboutUs';

const hasIssue = (data: AboutPageData, issue: AboutKnownIssue) => data.knownIssues?.includes(issue) ?? false;

// One test per About Us page. Every check is a named step with a soft assertion,
// so one failing check does not hide the others - the report shows each step.
for (const data of aboutPages) {
  test(`About Us - ${data.name} @regression`, async ({ page, request, baseURL }) => {
    const aboutPage = new AboutPage(page);
    const consoleErrors = aboutPage.collectConsoleErrors();

    await test.step('TC-AB-001 page opens with the right title', async () => {
      const response = await aboutPage.goto(data.path);
      expect(response?.status(), 'HTTP status').toBe(200);
      await expect.soft(page).toHaveTitle(data.title);
    });

    await test.step('TC-AB-002 page name is the only H1', async () => {
      await expect.soft(aboutPage.heading).toHaveCount(1);
      await expect.soft(aboutPage.heading).toHaveText(data.name);
    });

    await test.step('TC-AB-003 meta description is present', async () => {
      await expect.soft(aboutPage.metaDescription).toHaveAttribute('content', /.{50,}/);
    });

    await test.step('TC-AB-004 section headings are shown', async () => {
      for (const text of data.sectionHeadings) {
        await expect.soft(aboutPage.sectionHeading(text), `heading "${text}"`).toBeVisible();
      }
    });

    await test.step('TC-AB-005 page is marked English-US and links to its translations', async () => {
      await expect.soft(aboutPage.html).toHaveAttribute('lang', 'en-US');
      const links = await aboutPage.translationLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
      for (const path of data.translations) {
        expect.soft(links, `translation ${path}`).toContain(new URL(path, baseURL).toString());
      }
    });

    await test.step('TC-AB-006 every translation page exists', async () => {
      for (const path of data.translations) {
        const response = await request.get(path);
        expect.soft(response.status(), `translation ${path}`).toBe(200);
      }
    });

    await test.step('TC-AB-007 every image file exists', async () => {
      for (const url of await aboutPage.imageUrls()) {
        const response = await request.head(url);
        expect.soft(response.status(), `image ${url}`).toBe(200);
      }
    });

    await test.step('TC-AB-008 every image has an alt attribute', async () => {
      await expect.soft(aboutPage.imagesWithoutAlt).toHaveCount(0);
    });

    await test.step('TC-AB-009 breadcrumb "Home" stays in English-US', async () => {
      // KNOWN ISSUE (same as the logo bug): the breadcrumb "Home" on an English-US page
      // goes to https://www.tmspl.com = the English-UK home page.
      test.info().annotations.push({ type: 'known issue', description: 'Breadcrumb Home goes to English-UK' });
      await expect.soft(aboutPage.breadcrumbHome, 'KNOWN ISSUE seems FIXED: breadcrumb Home no longer goes to English-UK - update TC-AB-009')
        .toHaveAttribute('href', /^https:\/\/www\.tmspl\.com\/?$/);
    });

    await test.step('TC-AB-010 no browser console errors', async () => {
      expect.soft(consoleErrors, 'console errors').toEqual([]);
    });

    if (data.name === 'Leadership') {
      await test.step('TC-AB-011 every leader is shown with job title and LinkedIn', async () => {
        await expect.soft(aboutPage.leaderCards, 'number of leaders').toHaveCount(leaders.length);
        for (const leader of leaders) {
          const card = aboutPage.leaderCard(leader.name);
          await expect.soft(card, leader.name).toContainText(leader.role);
          const linkedIn = card.locator('a[href*="linkedin.com/in/"]');
          await expect.soft(linkedIn, `${leader.name} LinkedIn`).toHaveCount(1);
          // Opens in a new tab, safely
          await expect.soft(linkedIn, `${leader.name} LinkedIn new tab`).toHaveAttribute('target', '_blank');
          await expect.soft(linkedIn, `${leader.name} LinkedIn rel`).toHaveAttribute('rel', /noopener/);
        }
      });

      await test.step('TC-AB-012 every leader photo has alt text', async () => {
        const photosWithoutText = aboutPage.page.locator('main img[alt=""]');
        if (hasIssue(data, 'leader-photos-without-alt')) {
          test.info().annotations.push({ type: 'known issue', description: 'Leader photos with empty alt text' });
          const count = await photosWithoutText.count();
          expect.soft(count, 'KNOWN ISSUE seems FIXED: all leader photos have alt text - remove it from src/data/aboutUs.ts')
            .toBeGreaterThan(0);
        } else {
          await expect.soft(photosWithoutText).toHaveCount(0);
        }
      });
    }

    if (data.name === 'Partners') {
      await test.step('TC-AB-013 partner logos are shown', async () => {
        expect.soft(await aboutPage.images.count(), 'number of logos').toBeGreaterThanOrEqual(partners.minimumLogos);
        for (const alt of partners.mustShow) {
          await expect.soft(aboutPage.partnerLogo(alt), `logo "${alt}"`).toBeAttached();
        }
      });
    }
  });
}

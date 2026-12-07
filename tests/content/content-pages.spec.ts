import { test, expect } from '@playwright/test';
import { BasePage } from '../../src/pages/BasePage';
import { ShowcasePage } from '../../src/pages/ShowcasePage';
import { showcasePages } from '../../src/data/showcase';
import { footerByLanguage } from '../../src/data/footer';
import { LanguageName } from '../../src/data/languages';
import { contentRules, legalPagesWithoutH1, cookiePolicyListsCookiesKnownIssue, notFoundPages, notFoundTexts } from '../../src/data/contentPages';
import { readPageFacts } from '../../src/helpers/pageFacts';

// CONTENT PAGES - READ ONLY.
// Every success story and blog post (found on the Success Story / Blog pages), the legal pages in every
// language (taken from the footer data) and the "page not found" page.
// Desktop only: these check page content, which is the same on mobile.
test.beforeEach(async ({ isMobile }) => {
  test.skip(isMobile, 'Content is the same on mobile - checked on desktop only');
});

const pagePath = (name: string) => showcasePages.find((p) => p.name === name)!.path;

for (const kind of ['story', 'post'] as const) {
  const listPage = kind === 'story' ? 'Success Story' : 'Blog';
  test(`TC-CP-00${kind === 'story' ? 1 : 2} every ${kind === 'story' ? 'success story' : 'blog post'} has a heading, description, share image and real content @regression`, async ({ page, request }) => {
    test.setTimeout(5 * 60_000);
    const showcase = new ShowcasePage(page);
    await showcase.goto(pagePath(listPage));
    const urls = await showcase.hrefs(kind === 'story' ? showcase.storyCards : showcase.blogCards);
    expect(urls.length, `${listPage} lists pages`).toBeGreaterThan(0);

    for (const url of urls) {
      await test.step(new URL(url).pathname, async () => {
        const facts = await readPageFacts(request, url);
        expect.soft(facts.status, 'opens').toBe(200);
        expect.soft(facts.lang, 'English-US page').toBe('en-US');
        expect.soft(facts.h1s.length, `one H1 (found: ${facts.h1s.join(' | ')})`).toBe(1);
        expect.soft(facts.description, 'meta description (Google snippet)').not.toBe('');
        expect.soft(facts.shareImage, 'share image (og:image) for LinkedIn / Facebook').toBe(true);
        expect.soft(facts.canonical, 'canonical address is the page itself').toBe(url);
        expect.soft(facts.words, 'has real content').toBeGreaterThanOrEqual(contentRules.minimumWords[kind]);
        expect.soft(facts.imagesWithoutAlt, 'images without alt attribute').toBe(0);
        if (kind === 'post') expect.soft(facts.hasDate, 'post shows a publish date').toBe(true);
      });
    }
  });
}

for (const [language, footer] of Object.entries(footerByLanguage) as [LanguageName, (typeof footerByLanguage)[LanguageName]][]) {
  test(`TC-CP-003 legal pages in ${language} (sitemap, privacy, cookies, terms) @regression`, async ({ request, baseURL }) => {
    for (const legal of footer.legalLinks) {
      await test.step(legal.path, async () => {
        const facts = await readPageFacts(request, baseURL + legal.path);
        expect.soft(facts.status, 'opens').toBe(200);
        expect.soft(facts.lang.slice(0, 2), 'page language').toBe(footer.page === '/company/' ? 'en' : footer.page.split('/')[1].slice(0, 2));
        expect.soft(facts.description, 'meta description').not.toBe('');

        const noH1 = legalPagesWithoutH1.find((k) => k.language === language && k.text === legal.text);
        if (noH1) {
          test.info().annotations.push({ type: 'known issue', description: `${language} "${legal.text}" page has no H1` });
          expect.soft(facts.h1s.length, `KNOWN ISSUE seems FIXED: "${legal.text}" has an H1 now - remove it from legalPagesWithoutH1 in src/data/contentPages.ts`).toBe(0);
        } else {
          expect.soft(facts.h1s.length, 'one H1').toBe(1);
        }
        const isSitemap = legal.path === footer.legalLinks[0].path; // the HTML site map is mostly links
        if (!isSitemap) expect.soft(facts.words, 'has real content').toBeGreaterThanOrEqual(contentRules.minimumWords.legal);
      });
    }
  });
}

test('TC-CP-004 the Cookie Policy lists the cookies the site uses @regression', async ({ request, baseURL }) => {
  const cookiePolicy = footerByLanguage['English-US'].legalLinks.find((l) => /cookie/i.test(l.path))!;
  const html = await (await request.get(baseURL + cookiePolicy.path)).text();
  const listsCookies = /id="CookieDeclaration"|consent\.cookiebot\.com\/[^"]+\/cd\.js/.test(html);
  if (cookiePolicyListsCookiesKnownIssue) {
    test.info().annotations.push({ type: 'known issue', description: 'Cookie Policy has no automatic cookie list (Cookiebot CookieDeclaration)' });
    expect.soft(listsCookies, 'KNOWN ISSUE seems FIXED: Cookie Policy shows the cookie list now - set cookiePolicyListsCookiesKnownIssue = false').toBe(false);
  } else {
    expect.soft(listsCookies, 'Cookie Policy shows the list of cookies').toBe(true);
  }
});

for (const [language, target] of Object.entries(notFoundPages) as [LanguageName, (typeof notFoundPages)[LanguageName]][]) {
  test(`TC-CP-005 "page not found" page in ${language} @regression`, async ({ page }) => {
    const response = await new BasePage(page).open(target.path);
    expect(response?.status(), 'server answers 404 (not 200) so Google does not index it').toBe(404);
    await expect.soft(page.locator('header nav').first(), 'top menu is there').toBeAttached();
    await expect.soft(page.locator('footer'), 'footer is there').toBeAttached();
    await expect.soft(page.getByText(notFoundTexts.english), 'friendly message').toBeVisible();

    const home = page.getByRole('link', { name: notFoundTexts.homeButton });
    await expect.soft(home, 'button back to the home page').toBeVisible();
    const homePath = new URL((await home.getAttribute('href')) ?? '/', page.url()).pathname;
    if (homePath !== target.homePath) {
      test.info().annotations.push({ type: 'known issue', description: `${language} 404: "Go to Homepage" goes to ${homePath}` });
      expect.soft(homePath, `KNOWN ISSUE seems FIXED? "Go to Homepage" now goes to ${homePath} - check and update src/data/contentPages.ts`).toBe(notFoundTexts.homeButtonGoesTo);
    }

    const h1Count = await page.locator('h1').count();
    if (notFoundTexts.noH1KnownIssue) {
      test.info().annotations.push({ type: 'known issue', description: '404 page has no H1' });
      expect.soft(h1Count, 'KNOWN ISSUE seems FIXED: 404 page has an H1 now - set noH1KnownIssue = false').toBe(0);
    } else {
      expect.soft(h1Count, 'one H1').toBe(1);
    }
  });
}

import { test, expect, Page, APIRequestContext } from '@playwright/test';
import { BasePage } from '../../src/pages/BasePage';
import { journeys } from '../../src/data/navigation';
import { sitemap } from '../../src/data/links';
import { Found, collectLinks, checkLinks, recheckInBrowser, describe, isPageLink, LinkResult } from '../../src/helpers/linkChecker';

// BROKEN-LINK CHECK - READ ONLY.
// The tests read the addresses of links and images from the pages and ask the server for each one.
// They never click a link, never submit a form and never open "Book a Meeting" (skipped in src/data/links.ts).
//
// Desktop only: the links are the same on mobile, checking them twice would only load the live site more.
test.beforeEach(async ({ isMobile }) => {
  test.skip(isMobile, 'Links are the same on mobile - checked on desktop only');
});

// Checks the collected addresses and reports the result:
//   broken    -> the test fails, with one line per broken link and the pages it is on
//   unchecked -> another website refused our robot (LinkedIn, Instagram ...): listed as a note, no failure
//                (LinkedIn links are first opened once in a browser tab: a removed post IS reported as broken)
async function checkAndReport(page: Page, request: APIRequestContext, found: Map<string, Found>, baseURL: string) {
  const results = await test.step(`Check ${found.size} links and images`, () =>
    checkLinks(request, [...found.values()], baseURL),
  );
  await test.step('Open refused links (LinkedIn) in a browser tab', () => recheckInBrowser(page, results));
  addNotes(results);
  const broken = results.filter((r) => r.verdict === 'broken');
  expect(describe(broken), `${broken.length} broken of ${results.length} checked`).toEqual([]);
}

function addNotes(results: LinkResult[]) {
  for (const r of results.filter((r) => r.verdict === 'unchecked' || r.verdict === 'skipped')) {
    test.info().annotations.push({ type: `link ${r.verdict}`, description: `${r.url} - ${r.reason}` });
  }
}

async function openAndCollect(page: Page, path: string, found: Map<string, Found>, area: 'all' | 'content') {
  await test.step(`Read links on ${path}`, async () => {
    const response = await new BasePage(page).open(path);
    expect(response?.status(), `${path} opens`).toBeLessThan(400);
    await collectLinks(page, found, area);
  });
}

test('TC-BL-001 Home page, top menu and footer: every link and image works @regression', async ({ page, request, baseURL }) => {
  test.setTimeout(5 * 60_000);
  const found = new Map<string, Found>();
  await openAndCollect(page, '/en-us/', found, 'all');
  await checkAndReport(page, request, found, baseURL!);
});

// One test per top menu item: every page in that menu, page content only
// (the top menu and footer are the same everywhere and already checked in TC-BL-001).
const internalJourneys = journeys.filter((j) => !j.newTab);
const menus = [...new Set(internalJourneys.map((j) => j.menu))];

for (const menu of menus) {
  test(`TC-BL-002 ${menu} pages: every link and image in the page content works @regression`, async ({ page, request, baseURL }) => {
    test.setTimeout(8 * 60_000);
    const found = new Map<string, Found>();
    for (const journey of internalJourneys.filter((j) => j.menu === menu)) {
      await openAndCollect(page, journey.path, found, 'content');
    }
    await checkAndReport(page, request, found, baseURL!);
  });
}

// Pages that are only linked from the footer (privacy policy, cookie policy, terms, site map, latest posts ...).
// Which pages these are is read from the footer itself, so a new footer link is checked automatically.
test('TC-BL-003 footer pages: every link and image in the page content works @regression', async ({ page, request, baseURL }) => {
  test.setTimeout(8 * 60_000);
  const footer = new Map<string, Found>();
  await new BasePage(page).open('/en-us/');
  await collectLinks(page, footer, 'footer');
  const menuPaths = new Set(internalJourneys.map((j) => j.path));
  const footerPages = [...footer.keys()].filter(
    (url) => isPageLink(url, baseURL!) && !menuPaths.has(new URL(url).pathname),
  );
  expect(footerPages.length, 'footer has links to pages').toBeGreaterThan(0);

  const found = new Map<string, Found>();
  for (const url of footerPages) {
    await openAndCollect(page, new URL(url).pathname, found, 'content');
  }
  await checkAndReport(page, request, found, baseURL!);
});

// sitemap_index.xml tells Google which pages exist. Every address in it should open a page.
test('TC-BL-004 every address in the sitemap opens a page @regression', async ({ request, baseURL }) => {
  test.setTimeout(8 * 60_000);
  const xml = await test.step('Read the sitemap', async () => {
    const response = await request.get(sitemap.path);
    expect(response.status(), 'sitemap opens').toBe(200);
    return response.text();
  });
  const urls = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  expect(urls.length, 'sitemap lists pages').toBeGreaterThan(0);

  const found = new Map<string, Found>(urls.map((url) => [url, { url, kind: 'link', pages: new Set([sitemap.path]) }]));
  const results = await test.step(`Check ${urls.length} addresses`, () => checkLinks(request, [...found.values()], baseURL!));

  const pathOf = (url: string) => new URL(url).pathname;
  const issueOf = (r: LinkResult) =>
    r.verdict !== 'broken' ? undefined : r.status === 404 ? 'not-found' : r.reason?.startsWith('opens a file') ? 'opens-file' : 'other';

  // KNOWN ISSUES: still broken in the same way? (If one is fixed, remove it from src/data/links.ts)
  for (const known of sitemap.knownIssues) {
    const result = results.find((r) => pathOf(r.url) === known.path);
    if (!result) continue; // no longer in the sitemap
    test.info().annotations.push({ type: 'known issue', description: `sitemap ${known.path}: ${known.issue}` });
    expect.soft(issueOf(result), `KNOWN ISSUE seems FIXED: ${known.path} - remove it from sitemap.knownIssues in src/data/links.ts`)
      .toBe(known.issue);
  }

  // NEW problems: anything broken that is not a known issue
  const knownPaths = new Set(sitemap.knownIssues.map((k) => k.path));
  const newBroken = results.filter((r) => r.verdict === 'broken' && !knownPaths.has(pathOf(r.url)));
  expect.soft(describe(newBroken), 'new broken addresses in the sitemap').toEqual([]);
});

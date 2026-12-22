import { Page, APIRequestContext } from '@playwright/test';
import { linkCheck } from '../data/links';

// Reads links from pages and checks that each one still works.
// It only READS: it never clicks, submits or books anything.

export type Found = { url: string; kind: 'link' | 'image'; pages: Set<string> };

export type LinkResult = {
  url: string;
  kind: 'link' | 'image';
  verdict: 'ok' | 'broken' | 'unchecked' | 'skipped';
  status?: number;
  reason?: string;
  pages: string[];
};

const fileExtension = /\.(jpe?g|png|gif|svg|webp|ico|pdf|zip|mp4|webm|css|js)$/i;

// new URL() throws on anything that is not a real web address. The pages we read are
// live, so one typo in one href (for example href="https://") must not stop the whole
// check: parse safely and let the caller decide what to do with a bad address.
export function parseUrl(url: string) {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

export function isOurSite(url: string, baseURL: string) {
  const u = parseUrl(url);
  return !!u && u.host === new URL(baseURL).host;
}

// A link on our site that should open a web page (not an image, PDF ...)
export function isPageLink(url: string, baseURL: string) {
  const u = parseUrl(url);
  if (!u) return false;
  return isOurSite(url, baseURL) && !fileExtension.test(u.pathname) && !u.pathname.startsWith('/wp-');
}

// Collects every link (<a href>) and image (<img>) of the open page into "found".
//   area 'all'     = the whole page (header menu + page content + footer)
//   area 'content' = only the page content (the header and footer are the same on every page)
//   area 'footer'  = only the footer
// mailto:, tel:, javascript: and "#" links are left out; "#part" is cut off the address.
export async function collectLinks(page: Page, found: Map<string, Found>, area: 'all' | 'content' | 'footer' = 'all') {
  const items = await page.evaluate((area) =>
    [...document.querySelectorAll('a[href], img')]
      .filter((el) => {
        if (area === 'footer') return !!el.closest('footer');
        if (area === 'content') return !el.closest('header, footer');
        return true;
      })
      .map((el) =>
      el.tagName === 'A'
        ? { url: (el as HTMLAnchorElement).href, kind: 'link' as const }
        : { url: (el as HTMLImageElement).currentSrc || (el as HTMLImageElement).src, kind: 'image' as const },
      ),
  area);
  const pagePath = new URL(page.url()).pathname;
  for (const item of items) {
    // Leaves out mailto:, tel:, javascript: and "#" links - and also anything the browser
    // could not turn into a real address, which a regex on the start of the text misses.
    const parsed = parseUrl(item.url);
    if (!parsed || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) continue;
    const url = item.url.split('#')[0];
    const entry = found.get(url) ?? { url, kind: item.kind, pages: new Set<string>() };
    entry.pages.add(pagePath);
    found.set(url, entry);
  }
}

async function fetchOnce(request: APIRequestContext, url: string) {
  const response = await request.get(url, { timeout: linkCheck.timeoutSeconds * 1000, maxRedirects: 10 });
  return { status: response.status(), finalUrl: response.url(), type: response.headers()['content-type'] ?? '' };
}

// Checks one address and decides: ok / broken / unchecked / skipped
export async function checkLink(request: APIRequestContext, item: Found, baseURL: string): Promise<LinkResult> {
  const result: LinkResult = { url: item.url, kind: item.kind, verdict: 'ok', pages: [...item.pages] };

  // An address the browser cannot read is broken for the visitor too. Report it as a
  // normal result: throwing here would stop every other link in the same run.
  const parsed = parseUrl(item.url);
  if (!parsed) return { ...result, verdict: 'broken', reason: 'not a valid web address' };

  const skip = linkCheck.skipHosts.find((s) => s.host === parsed.host);
  if (skip) return { ...result, verdict: 'skipped', reason: skip.reason };

  const ours = isOurSite(item.url, baseURL);
  let answer: Awaited<ReturnType<typeof fetchOnce>> | undefined;
  let error = '';
  // Try twice: the live site sometimes answers 502/503 or nothing for a moment.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      answer = await fetchOnce(request, item.url);
      if (answer.status < 500) break;
    } catch (e) {
      error = (e as Error).message.split('\n')[0];
    }
  }

  if (!answer) {
    return ours
      ? { ...result, verdict: 'broken', reason: `no answer: ${error}` }
      : { ...result, verdict: 'unchecked', reason: `no answer (site may refuse robots): ${error}` };
  }
  result.status = answer.status;

  if (ours) {
    if (answer.status >= 400) return { ...result, verdict: 'broken', reason: `answers ${answer.status}` };
    // A page link that ends on an image/PDF file is broken for the visitor
    if (item.kind === 'link' && isPageLink(item.url, baseURL) && !answer.type.includes('text/html')) {
      return { ...result, verdict: 'broken', reason: `opens a file (${answer.type}) at ${answer.finalUrl}` };
    }
    return result;
  }

  if (linkCheck.externalBrokenStatuses.includes(answer.status)) {
    return { ...result, verdict: 'broken', reason: `answers ${answer.status}` };
  }
  if (linkCheck.blockedStatuses.includes(answer.status) || answer.status >= 500) {
    return { ...result, verdict: 'unchecked', reason: `answers ${answer.status} (site refuses robots)` };
  }
  return result;
}

// Checks many addresses, a few at a time (linkCheck.parallelRequests)
export async function checkLinks(request: APIRequestContext, items: Found[], baseURL: string) {
  const results: LinkResult[] = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const item = items[next++];
      try {
        results.push(await checkLink(request, item, baseURL));
      } catch (e) {
        // Never let one address stop the other checks - report it and carry on.
        results.push({
          url: item.url,
          kind: item.kind,
          verdict: 'unchecked',
          reason: `could not be checked: ${(e as Error).message.split('\n')[0]}`,
          pages: [...item.pages],
        });
      }
    }
  };
  await Promise.all(Array.from({ length: linkCheck.parallelRequests }, worker));
  return results;
}

// Some websites (LinkedIn) refuse the quick check but answer a real browser.
// Each refused link to a host in linkCheck.browserRecheck is opened in a NEW tab of the same
// browser (the test's own page is not touched), again after a pause on "too many requests". Only opened - nothing is clicked.
// Changes the verdict to 'broken' when the page does not exist; otherwise it stays 'unchecked'.
export async function recheckInBrowser(page: Page, results: LinkResult[]) {
  for (const r of results) {
    if (r.verdict !== 'unchecked') continue;
    const host = parseUrl(r.url)?.host;
    const rule = host ? linkCheck.browserRecheck.find((x) => x.host === host) : undefined;
    if (!rule) continue;
    const answers: string[] = [];
    for (let attempt = 1; attempt <= linkCheck.browserRecheckTries; attempt++) {
      if (attempt > 1) await page.waitForTimeout(linkCheck.browserRecheckPauseSeconds * 1000);
      const tab = await page.context().newPage();
      try {
        const response = await tab.goto(r.url, { waitUntil: 'domcontentloaded', timeout: linkCheck.browserRecheckWaitSeconds * 1000 });
        const status = response?.status() ?? 0;
        const text = await tab.locator('body').innerText({ timeout: 5_000 }).catch(() => '');
        answers.push(String(status));
        if (linkCheck.externalBrokenStatuses.includes(status) || rule.notFoundText.test(text)) {
          Object.assign(r, { verdict: 'broken', status, reason: `answers ${status} in a browser ("page not found")` });
          break;
        }
        // "Too many requests" comes and goes: wait and try again. Any other answer = stop here.
        if (!linkCheck.browserRecheckRetryStatuses.includes(status)) break;
      } catch (e) {
        answers.push((e as Error).message.split('\n')[0]);
      } finally {
        await tab.close();
      }
    }
    if (r.verdict === 'unchecked') r.reason = `${r.reason}; in a browser: answers ${answers.join(', ')} - not judged`;
  }
  return results;
}

// One readable line per problem for the report, e.g.
//   answers 404 - https://www.tmspl.com/old-page/  (on: /en-us/, /en-us/company-en/)
export function describe(results: LinkResult[]) {
  return results.map(
    (r) => `${r.reason} - ${r.url}  (on: ${r.pages.slice(0, 3).join(', ')}${r.pages.length > 3 ? ' ...' : ''})`,
  );
}

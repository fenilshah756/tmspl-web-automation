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

export function isOurSite(url: string, baseURL: string) {
  return new URL(url).host === new URL(baseURL).host;
}

// A link on our site that should open a web page (not an image, PDF ...)
export function isPageLink(url: string, baseURL: string) {
  const u = new URL(url);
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
    if (!/^https?:/.test(item.url)) continue;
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
  const skip = linkCheck.skipHosts.find((s) => s.host === new URL(item.url).host);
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
      results.push(await checkLink(request, item, baseURL));
    }
  };
  await Promise.all(Array.from({ length: linkCheck.parallelRequests }, worker));
  return results;
}

// One readable line per problem for the report, e.g.
//   answers 404 - https://www.tmspl.com/old-page/  (on: /en-us/, /en-us/company-en/)
export function describe(results: LinkResult[]) {
  return results.map(
    (r) => `${r.reason} - ${r.url}  (on: ${r.pages.slice(0, 3).join(', ')}${r.pages.length > 3 ? ' ...' : ''})`,
  );
}

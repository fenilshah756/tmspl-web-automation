// SEO basics (what Google reads) and page speed for every menu page.
// The list of pages comes from navigation.ts, so a new menu page is checked automatically.

export const seoRules = {
  title: { min: 10, max: 60 }, // Google shows about 60 characters of the title
  description: { min: 50, max: 160 }, // Google cuts the snippet after about 160 characters
};

// Speed limits per page (measured in a real browser, desktop). Generous on purpose: the live site
// varies from run to run - these catch a page that suddenly becomes MUCH slower or heavier.
export const speedBudget = {
  // Measured 7 Dec 2026 with an empty cache (like a first-time visitor), 2 runs per page:
  firstByteSeconds: 4, // server answers (measured 1.1-3.2 s; Home is the slowest)
  loadSeconds: 8, // page fully loaded (measured 2.0-7.1 s; Videos once 7.1 s)
  maxMegabytes: 4, // everything downloaded on opening the page (measured 1.3-3.6 MB, except the known heavy pages)
  maxRequests: 230, // files downloaded on opening the page (measured 107-214; Customers 214, Partners 180)
};

export type SeoIssue = 'no-share-image' | 'two-h1' | 'no-h1' | 'no-description' | 'description-too-long' | 'too-heavy';

// KNOWN ISSUES (7 Dec 2026), by page path. Read from the page source, like Google does.
const noShareImage = [
  '/en-us/vision-en/', '/en-us/values-en/',
  '/en-us/services-en/data-engineering/', '/en-us/services-en/dynamics-365-sharepoint/',
  '/en-us/services-en/dpdp-compliance/', '/en-us/services-en/gis-remote-sensing-location-intelligence/',
  '/en-us/services-en/it-cybersecurity/', '/en-us/services-en/managed-infrastructure/',
  '/en-us/services-en/power-bi/', '/en-us/services-en/social-media-marketing/',
  '/en-us/success-story-en/', '/en-us/blog_us/', '/en-us/events-en/', '/en-us/videos-en/',
  '/en-us/industries-en/', '/en-us/vacancies-en/',
];

export const seoKnownIssues: Record<string, SeoIssue[]> = {
  ...Object.fromEntries(noShareImage.map((path) => [path, ['no-share-image'] as SeoIssue[]])),
  '/en-us/services-en/bim-mep/': ['two-h1'],
  '/en-us/culture-en/': ['no-h1'],
  '/en-us/services-en/social-media-marketing/': ['no-share-image', 'no-h1', 'no-description'],
  '/en-us/services-en/ot-cybersecurity/': ['description-too-long'],
  '/en-us/success-story-en/': ['no-share-image', 'too-heavy'], // 7.1 MB on opening the page
  '/en-us/customers-en/': ['too-heavy'], // 5.2 MB and 214 files (customer logos)
};

// robots.txt must allow Google in and point to the sitemap
export const robotsTxt = { path: '/robots.txt', sitemapLine: /^Sitemap:\s*(\S+)/im, blocksEverything: /^Disallow:\s*\/\s*$/im };

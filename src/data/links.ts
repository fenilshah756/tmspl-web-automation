// Broken-link check: settings and known issues. The links themselves are NOT listed here:
// the tests read them from the live pages, so a new link is checked automatically.

export const linkCheck = {
  // How many links are checked at the same time per test (keep low: the Sucuri firewall
  // answers 502 when too many requests arrive together).
  parallelRequests: 2,
  // Seconds to wait for one link before calling it "no answer"
  timeoutSeconds: 30,
  // Links we never open, with the reason
  skipHosts: [
    { host: 'outlook.office.com', reason: 'Book a Meeting - live site, never opened by tests' },
  ],
  // Other websites (LinkedIn, Instagram, Google Maps ...) often refuse robots.
  // These answers mean "could not check", not "broken".
  blockedStatuses: [401, 403, 429, 999],
  // For OTHER websites only these answers count as broken (page does not exist)
  externalBrokenStatuses: [404, 410],
  // Websites that refuse the quick check but can be read in a real browser tab.
  // A refused link to these hosts is opened in a separate tab (only opened - nothing is clicked):
  // answer 404/410 or the "not found" text on the page = broken; anything else stays "could not check".
  // Example: the Vacancies page linked a LinkedIn job post that was removed - LinkedIn answered 404
  // to a browser but 429 ("too many requests") to the quick check, so the test passed or failed by luck (10 Dec 2026).
  browserRecheck: [
    { host: 'www.linkedin.com', notFoundText: /Page not found|can.t seem to find the page/i },
  ],
  browserRecheckWaitSeconds: 30,
  // LinkedIn's "too many requests" (429) comes and goes (404, 429, 404 ... 10 s apart, 10 Dec 2026):
  // on these answers, wait and open the tab again, up to this many tries.
  // NOT 999: LinkedIn answers 999 ("sign in to see this") to every person profile, every time -
  // retrying those only made About Us (14 leader profiles) time out (11 Dec 2026).
  browserRecheckRetryStatuses: [429],
  browserRecheckTries: 4,
  browserRecheckPauseSeconds: 10,
};

// The list of the site's pages for Google: https://www.tmspl.com/sitemap_index.xml
export type SitemapIssue = 'not-found' | 'opens-file';

export const sitemap = {
  path: '/sitemap_index.xml',
  // KNOWN ISSUES (4 Dec 2026): the sitemap is an old export (lastmod 21 Jan 2025).
  //   not-found  = the address answers 404
  //   opens-file = the address redirects to an image instead of a page
  knownIssues: [
    { path: '/cybersecurity/', issue: 'not-found' },
    { path: '/cloud-strategy-and-transformation/', issue: 'not-found' },
    { path: '/mobile-apps/', issue: 'not-found' },
    { path: '/success-stories/', issue: 'not-found' },
    { path: '/terms-conditions/', issue: 'not-found' },
    { path: '/success-stories/legal-tech-for-a-multi-national-corporation/', issue: 'not-found' },
    { path: '/success-stories/token-me-platform/', issue: 'not-found' },
    { path: '/success-stories/clubsoft-club-manangement-software/', issue: 'not-found' },
    { path: '/success-stories/kalupur-bank-mobile-app-india/', issue: 'not-found' },
    { path: '/success-stories/twf-gallery/', issue: 'not-found' },
    { path: '/event/world-energy-conference/', issue: 'not-found' },
    { path: '/event/geospatial-world-forum/', issue: 'not-found' },
    { path: '/event/tnw/', issue: 'not-found' },
    { path: '/event/one-conference/', issue: 'not-found' },
    { path: '/event/iot-tech-expo/', issue: 'not-found' },
    { path: '/bim-and-mep/', issue: 'opens-file' },
    { path: '/success-stories/network-security-for-a-manufacturing-unit/', issue: 'opens-file' },
    { path: '/success-stories/ot-security-for-a-utility-company/', issue: 'opens-file' },
    { path: '/success-stories/emergi-ride-hailing-mobile-app/', issue: 'opens-file' },
    { path: '/success-stories/rolex-rings/', issue: 'opens-file' },
    { path: '/success-stories/itronics-website/', issue: 'opens-file' },
  ] as { path: string; issue: SitemapIssue }[],
};

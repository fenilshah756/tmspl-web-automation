// Visual comparison: reference pictures of key pages. A test fails when the page LOOKS different
// (broken layout, missing image, wrong colour, overlapping text) - things text checks cannot see.
//
// Reference pictures are stored in tests/visual/visual.spec.ts-snapshots/ (one per page, per screen, per OS).
// After an INTENDED design change: npm run test:visual:update  (then look at the new pictures and commit them).

export const visualPages = [
  { name: 'home', path: '/en-us/' },
  { name: 'company', path: '/en-us/company-en/' },
  { name: 'clubsoft', path: '/en-us/products-en-us/clubsoft/' },
  { name: 'agentic-ai', path: '/en-us/services-en/agentic-ai/' },
  { name: 'vacancies', path: '/en-us/vacancies-en/' },
  { name: 'contact-us', path: '/en-us/contact-us/' },
  { name: 'home-fr', path: '/fr/' },
];

// Parts that move or change by themselves - covered with a pink box in the pictures so they never cause a failure
export const visualMasks = [
  'iframe', // videos, maps
  '.swiper', '.swiper-container', '.elementor-swiper', // carousels
  '[class*="marquee" i]', '[class*="ticker" i]', // moving logo strips
  '.elementor-counter-number', // counting-up numbers
];

// Parts taken OUT of the layout for the picture: they change height while loading and push everything below them
// (footer parts are checked by the footer tests; job cards by the careers tests - content only, not their look)
export const visualRemove = [
  '.cf-turnstile', '[class*="turnstile" i]', // Cloudflare "Verify you are human" box
  'footer [class*="elementor-widget-raven-posts"]', 'footer .raven-posts', 'footer .elementor-posts', // Recent Insights (change with every new post)
  'article.vac-card', // job cards on the Vacancies page (change whenever a job is added or closed)
];

// Floating parts that are hidden while the picture is taken (a mask would change size, e.g. when the chat opens its greeting)
export const visualHide = [
  '#CookiebotWidget', // cookie icon
  '#hubspot-messages-iframe-container', // chat bubble + greeting
];

// The sticky top menu is hidden for the footer picture (it would otherwise land in the middle of the footer)
export const stickyHeader = 'header';

export const visualSettings = {
  // Share of pixels that may differ before the test fails (fonts render slightly differently between runs)
  maxDiffPixelRatio: 0.02,
  // Seconds to get a steady screenshot (two shots in a row must be identical). The 5 s default
  // ran out in the Playwright UI window, which records every step (ClubSoft, 14 Dec 2026).
  // Only the time to TAKE the picture - the comparison is just as strict.
  screenshotSeconds: 15,
};

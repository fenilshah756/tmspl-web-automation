// Accessibility scan (axe-core): which rules to check, which page parts to skip, and the known issues.
// The pages scanned come from the menu (src/data/navigation.ts) plus Home in every language,
// so a new menu page is scanned automatically.

export const a11y = {
  // WCAG 2.1 level A + AA = the usual legal / customer standard (European Accessibility Act, ADA)
  standards: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  // Parts made by other companies - our team cannot fix them
  skipParts: ['#CybotCookiebotDialog', '#hubspot-messages-iframe-container'],
  // Do not scan INSIDE embedded frames (iframes): on this site they are all made by other companies (Figma prototype,
  // YouTube, HubSpot chat, Cloudflare, Cookiebot). The frame itself is still checked (e.g. its title).
  // Figma builds its viewer while the scan runs, so its buttons were found in one run and not the next (7 Dec 2026).
  scanInsideFrames: false,
  // The scan waits until every carousel is built (its arrows get role="button" only then, 1.5-3 s after load,
  // because Cookiebot starts the page scripts late). Scanning earlier gave different results per run.
  // (.mySwiper blocks on GreenDots / Waste Hero are fixed layouts that only borrow the class - they never start)
  carousel: '.swiper:not(.mySwiper), .swiper-container',
  carouselReady: ['swiper-initialized', 'swiper-container-initialized'],
  // A carousel with only 1 slide is never started (e.g. "trusted" logo block on GreenDots / Waste Hero)
  carouselSlide: '.swiper-slide',
  carouselMinSlides: 2,
  carouselWaitSeconds: 15,
  // The scan starts only when the shared header buttons and the footer form are on the page.
  // A half-loaded page gave "KNOWN ISSUE seems FIXED" for the every-page issues (DPDP / GIS, 9 Dec 2026).
  pageReadyParts: ['#darkModeToggle', '#custom-accessibility-btn', 'footer form.wpcf7-form'],
  pageReadyWaitSeconds: 20,
  // Home page in every language (the menu pages are English-US)
  homePages: ['/en-us/', '/fr/', '/nl/', '/es/', '/company/'], // '/' redirects to /en-us/, so English-UK is checked on Company
};

// KNOWN ISSUES on EVERY page (7 Dec 2026) - in the header/footer that every page shares:
//  aria-command-name   : the dark-mode button (#darkModeToggle) and accessibility button (#custom-accessibility-btn)
//                        have no name -> a screen reader says only "button"
//  aria-prohibited-attr: two Elementor blocks use aria-label on a plain <div> (ignored by screen readers)
//  color-contrast      : small coloured texts that are hard to read (e.g. #ad6d00 on #fef4e4 = 3.9:1, needs 4.5:1)
//  link-in-text-block  : the "Privacy Policy" link in the footer form looks like normal text (1.4:1, needs 3:1)
export const knownOnEveryPage = ['aria-command-name', 'aria-prohibited-attr', 'color-contrast', 'link-in-text-block'];

// Product pages: two buttons with no text that also contain another clickable element
const productButtons = ['link-name', 'nested-interactive'];
// Service pages with a "related posts" carousel: the post image links have no text
// (a screen reader says only "link")
const carouselImageLinks = ['link-name'];

// KNOWN ISSUES on single pages (path -> rule ids), 7 Dec 2026
export const knownOnPage: Record<string, string[]> = {
  // + the embedded Figma app prototype (iframe) has no title
  '/en-us/products-en-us/clubsoft/': [...productButtons, 'frame-title'],
  '/en-us/products-en-us/unisys/': productButtons,
  '/en-us/products-en-us/greendots/': productButtons,
  '/en-us/products-en-us/waste-hero/': productButtons,
  '/en-us/services-en/data-engineering/': carouselImageLinks,
  '/en-us/services-en/devops-consulting/': carouselImageLinks,
  '/en-us/services-en/managed-infrastructure/': carouselImageLinks,
  '/en-us/services-en/mobile-app-development/': carouselImageLinks,
  '/en-us/services-en/process-outsourcing/': carouselImageLinks,
  '/en-us/services-en/software-engineering/': carouselImageLinks,
  '/en-us/services-en/social-media-marketing/': carouselImageLinks,
  '/en-us/services-en/ui-ux-design-strategy/': carouselImageLinks,
  '/en-us/services-en/website-development/': carouselImageLinks,
  // "Load More" button: its spoken name differs from its visible text
  '/en-us/blog_us/': ['label-content-name-mismatch'],
  // Location / Type filters have no label (critical)
  '/en-us/vacancies-en/': ['select-name'],
};

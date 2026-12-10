// Expected content of the "Showcase" pages (menu: Showcase > ...).
// Numbers are MINIMUMS: new stories / posts / logos may be added without breaking the tests.

export type ShowcaseKnownIssue = 'logos-without-alt';

export type ShowcasePageData = {
  name: string; // menu item
  path: string;
  title: RegExp;
  heading: string; // the H1 text
  knownIssues?: ShowcaseKnownIssue[];
};

export const showcasePages: ShowcasePageData[] = [
  { name: 'Success Story', path: '/en-us/success-story-en/', title: /^Success Story - TM Systems$/, heading: 'Stories of real impact' },
  { name: 'Blog', path: '/en-us/blog_us/', title: /^Tech Blog & Insights \| TM Systems$/, heading: 'Blog' },
  { name: 'Events', path: '/en-us/events-en/', title: /^Events & Webinars \| TM Systems$/, heading: 'Events' },
  { name: 'Videos', path: '/en-us/videos-en/', title: /^Videos & Tutorials \| TM Systems$/, heading: 'Videos' },
  {
    name: 'Customers', path: '/en-us/customers-en/', title: /^Our Customers \| TM Systems$/, heading: 'Customers',
    // 180 of 185 customer logos have an empty alt text (4 Dec 2026)
    knownIssues: ['logos-without-alt'],
  },
  { name: 'Industries', path: '/en-us/industries-en/', title: /^Industries We Serve \| TM Systems$/, heading: 'Industries' },
];

// Success Story and Blog first show ALL cards; a page script then hides all but the first 6 ("Load More").
// That script starts late, after the cookie banner releases it - on mobile sometimes after 5 s (8 Dec 2026),
// so the "first 6 cards" checks wait up to this long. The same script makes the filter buttons work,
// so the filter tests wait for it too before clicking.
export const loadMoreScriptWaitSeconds = 20;

export const successStories = {
  minimumStories: 40, // 47 on 4 Dec 2026
  pageSize: 6, // stories shown before clicking "Load More Stories"
  scriptMarker: 'CARDS_PER_PAGE', // text inside the page script that hides cards (to find it if it never runs)
  storyPathStart: '/en-us/success-story/',
  // Service filter buttons to try (data-service value + button text)
  filters: [
    { label: 'Agentic AI', value: 'agentic-ai-services' },
    { label: 'Power BI', value: 'power-bi-services' },
    { label: 'Website Development', value: 'website-development' },
  ],
};

export const blog = {
  minimumPosts: 20, // 27 on 4 Dec 2026
  pageSize: 6, // posts shown before clicking "Load More Blogs"
  scriptMarker: 'blogLoadMore', // text inside the page script that hides posts (to find it if it never runs)
  // Category filter buttons to try (data-category value + button text)
  filters: [
    { label: 'Cybersecurity', value: 'cybersecurity-en' },
    { label: 'Artificial Intelligence', value: 'artificial-intelligence' },
  ],
  shareButtons: ['Share on Facebook', 'Share on X (Twitter)', 'Share on LinkedIn'],
};

export const events = {
  sectionHeading: 'Where to find us',
  minimumEvents: 1,
};

export const videos = {
  sectionHeading: 'Video Resources',
  minimumVideos: 10, // 17 on 4 Dec 2026
};

export const customers = {
  minimumLogos: 150, // 185 on 4 Dec 2026
};

export const industries = [
  'Agriculture & Food', 'Asset & Wealth Management', 'Automotive', 'Chemicals', 'Defence',
  'Education', 'Energy & Utilities', 'Engineering & Construction', 'Fashion & Clothing',
  'Pharma & Life Sciences', 'Finance', 'Public Sector', 'Real Estate', 'Sports', 'Telecom',
  'Transport & Logistics', 'Travel & Hospitality',
];

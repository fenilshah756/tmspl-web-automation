// Content pages: success stories, blog posts, legal pages and the "page not found" (404) page.
// Stories and posts are read from the Success Story / Blog pages, legal pages from the footer data,
// so new stories, posts and languages are checked automatically.
import { LanguageName } from './languages';

export const contentRules = {
  minimumWords: { story: 120, post: 300, legal: 150 }, // a page with less text is probably empty/broken
};

// KNOWN ISSUE (7 Dec 2026): the HTML site map page has no H1 in French, Dutch and Spanish
export const legalPagesWithoutH1: { language: LanguageName; text: string }[] = [
  { language: 'Français', text: 'Plan du site' },
  { language: 'Nederlands', text: 'Siteoverzicht' },
  { language: 'Español', text: 'Mapa del sitio' },
];

// KNOWN ISSUE (7 Dec 2026): the Cookie Policy pages do not show Cookiebot's automatic list of cookies
// (<script id="CookieDeclaration">), so the list of cookies in the policy is not kept up to date.
export const cookiePolicyListsCookiesKnownIssue = true;

// "Page not found" (404) page, opened with a made-up address in every language
export const notFoundPages: Record<LanguageName, { path: string; homePath: string }> = {
  'English-US': { path: '/en-us/qa-page-that-does-not-exist/', homePath: '/en-us/' },
  'English-UK': { path: '/qa-page-that-does-not-exist/', homePath: '/' },
  'Français': { path: '/fr/qa-page-qui-nexiste-pas/', homePath: '/fr/' },
  'Nederlands': { path: '/nl/qa-pagina-bestaat-niet/', homePath: '/nl/' },
  'Español': { path: '/es/qa-pagina-que-no-existe/', homePath: '/es/' },
};

export const notFoundTexts = {
  english: "Oops! We can't find that page",
  homeButton: 'Go to Homepage',
  // KNOWN ISSUES (7 Dec 2026):
  //  - the 404 page has no H1 ("404 ERROR" and "Oops! ..." are H2s)
  //  - on French, Dutch and Spanish addresses it is in English and "Go to Homepage" goes to /en-us/
  //  - English-UK: "Go to Homepage" also goes to /en-us/
  noH1KnownIssue: true,
  homeButtonGoesTo: '/en-us/',
};

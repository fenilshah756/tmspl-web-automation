// Cookie banner (Cookiebot) shown on the first visit.
// Choosing in the banner only stores a consent choice for THIS test browser.
import { LanguageName } from './languages';

export const cookieBanner = {
  buttons: ['Deny', 'Allow selection', 'Allow all'],
  categories: ['Necessary', 'Preferences', 'Statistics', 'Marketing'],
  // the page used for the consent tests: it has YouTube videos that load only after "Marketing" consent
  videoPage: '/en-us/videos-en/',
  youtubeEmbed: /^https:\/\/www\.youtube(-nocookie)?\.com\/embed\//,
};

// Language of the banner per site language (<div id="CybotCookiebotDialog" lang="...">)
// KNOWN ISSUE (7 Dec 2026): the banner is in English on every language version (lang="en", English texts)
export const bannerLanguage: Record<LanguageName, { page: string; expectedLang: string; inEnglishKnownIssue?: boolean }> = {
  'English-US': { page: '/en-us/', expectedLang: 'en' },
  'English-UK': { page: '/company/', expectedLang: 'en' },
  'Français': { page: '/fr/', expectedLang: 'fr', inEnglishKnownIssue: true },
  'Nederlands': { page: '/nl/', expectedLang: 'nl', inEnglishKnownIssue: true },
  'Español': { page: '/es/', expectedLang: 'es', inEnglishKnownIssue: true },
};

// KNOWN ISSUE (7 Dec 2026): the "Details" tab lists cookies under "Unclassified" (18 on 7 Dec)
// - Cookiebot could not tell visitors what they are for. Should be 0.
export const unclassifiedCookiesKnownIssue = true;

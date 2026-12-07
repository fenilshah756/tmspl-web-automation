// Translated pages: every English-US menu page has a French, Dutch, Spanish and English-UK version.
// The tests FIND the translated addresses themselves (from the page's <link rel="alternate" hreflang>),
// so nothing is listed per page here except headings that are the same in every language and known issues.
import { LanguageName } from './languages';

// hreflang code on the English-US page -> language in the switcher
export const translationCodes: { hreflang: string; language: LanguageName }[] = [
  { hreflang: 'fr', language: 'Français' },
  { hreflang: 'nl', language: 'Nederlands' },
  { hreflang: 'es', language: 'Español' },
  { hreflang: 'en-GB', language: 'English-UK' },
];

// Headings that are correctly the same as in English (product / technology names).
// Any OTHER French, Dutch or Spanish page with an English heading is reported as "not translated".
export const sameHeadingInEveryLanguage = [
  'ClubSoft', 'UniSys', 'GreenDots', 'Waste Hero', 'Power BI', 'BIM & MEP', 'Data Science', 'Machine Learning',
  'Dynamics 365 & SharePoint', 'Vision', 'Partners', 'Blog', 'Industries',
];

export type TranslationIssue =
  | 'no-h1'
  | 'two-h1'
  | 'no-meta-description'
  | 'lands-on-english-us'; // the address redirects to the English-US page

// KNOWN ISSUES on translated pages (English-US path -> language -> issues), 7 Dec 2026
export const translationIssues: Record<string, Partial<Record<LanguageName, TranslationIssue[]>>> = {
  // English-UK home is '/', which the server redirects (302) to /en-us/ (same bug as the language switcher)
  '/en-us/': { 'English-UK': ['lands-on-english-us'] },
  // Spanish: two H1s ('Desarrollo móvil' + 'Desarrollo Nativo iOS & Android')
  '/en-us/services-en/mobile-app-development/': { 'Español': ['two-h1'] },
  // Spanish: no H1 at all
  '/en-us/services-en/ui-ux-design-strategy/': { 'Español': ['no-h1'] },
  '/en-us/services-en/social-media-marketing/': {
    'Français': ['no-meta-description'],
    'Español': ['no-meta-description'],
    'English-UK': ['no-meta-description'],
  },
};

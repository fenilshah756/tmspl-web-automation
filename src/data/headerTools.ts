// Header tools at the top right of every page: dark-mode button and accessibility toolbar.
// These change only how the page looks in THIS browser (saved in the browser) - nothing is sent anywhere.
import { LanguageName } from './languages';

export const darkMode = {
  storageKey: 'theme', // localStorage key the site uses
  darkBackground: 'rgb(15, 23, 42)',
  lightBackground: 'rgb(255, 255, 255)',
  // Seconds the site may take to switch a new page to dark (it waits for the cookie script) - see README observations
  applyWithinSeconds: 10,
};

// The 8 switches in the accessibility toolbar: id in the page -> class added to <body> when ON
export const toolbarSwitches = [
  { id: 'keyboard', bodyClass: 'acwp-keyboard' },
  { id: 'animations', bodyClass: 'acwp-animations' },
  { id: 'contrast', bodyClass: 'acwp-contrast' },
  { id: 'incfont', bodyClass: 'acwp-incfont', text: 'bigger' as const },
  { id: 'decfont', bodyClass: 'acwp-decfont', text: 'smaller' as const },
  { id: 'readable', bodyClass: 'acwp-readable', font: 'Arial' },
  { id: 'marktitles', bodyClass: 'acwp-marktitles' },
  { id: 'underline', bodyClass: 'acwp-underline' },
];

export type ToolbarIssue = 'toolbar-in-english' | 'contrast-not-translated';

const englishLabels = ['Accessibility Toolbar', 'Keyboard Navigation', 'Disable Animations', 'Contrast', 'Increase Text', 'Decrease Text', 'Readable Font', 'Mark Titles', 'Highlight Links & Buttons'];

// Toolbar title + switch labels per language (checked on the Company page of each language)
export const toolbarByLanguage: Record<LanguageName, { page: string; labels: string[]; knownIssues?: ToolbarIssue[] }> = {
  'English-US': { page: '/en-us/company-en/', labels: englishLabels },
  'English-UK': { page: '/company/', labels: englishLabels },
  'Français': {
    page: '/fr/entreprise/',
    labels: ['Barre d’outils d’accessibilité', 'Navigation au clavier', 'Désactiver les animations', 'Contraste', 'Augmenter le texte', 'Diminuer le texte', 'Police lisible', 'Marquer les titres', 'Mettez en surbrillance les liens et les boutons'],
    // KNOWN ISSUE (7 Dec 2026): "Contrast" is shown in English
    knownIssues: ['contrast-not-translated'],
  },
  // KNOWN ISSUE (7 Dec 2026): Dutch and Spanish pages show the toolbar in English
  'Nederlands': { page: '/nl/bedrijf/', labels: englishLabels, knownIssues: ['toolbar-in-english'] },
  'Español': { page: '/es/empresa/', labels: englishLabels, knownIssues: ['toolbar-in-english'] },
};

// KNOWN ISSUE (7 Dec 2026): Esc does not close the accessibility toolbar (only the × button does)
export const escClosesToolbar = false;

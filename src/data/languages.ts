// Language switcher (top right of every page): the 5 site languages and the same pages in each language.

export type LanguageName = 'English-US' | 'Français' | 'Nederlands' | 'Español' | 'English-UK';

export type Language = {
  name: LanguageName; // text in the switcher
  lang: string; // <html lang="..."> on pages in this language
  menu: string[]; // the 6 top menu items, in this language
};

export const languages: Language[] = [
  { name: 'English-US', lang: 'en-US', menu: ['About Us', 'Products', 'What We Do', 'Showcase', 'Careers', 'Contact Us'] },
  { name: 'Français', lang: 'fr-FR', menu: ['À propos de nous', 'Produits', 'Ce que nous faisons', 'Réalisations', 'Carrières', 'Contactez-nous'] },
  // KNOWN ISSUE: the Dutch menu shows the FRENCH word "Carrières" - see dutchMenuIssue below
  { name: 'Nederlands', lang: 'nl-NL', menu: ['Over ons', 'Producten', 'Wat wij doen', 'Portefeuille', 'Carrières', 'Neem contact met ons op'] },
  { name: 'Español', lang: 'es-ES', menu: ['Sobre nosotros', 'Productos', 'Lo que hacemos', 'Proyectos', 'Carreras', 'Contáctanos'] },
  { name: 'English-UK', lang: 'en-GB', menu: ['About Us', 'Products', 'What We Do', 'Showcase', 'Careers', 'Contact Us'] },
];

// The Dutch menu item for Careers is the French word (4 Dec 2026). Expected a Dutch word.
export const dutchMenuIssue = { shown: 'Carrières', notDutch: true };

export type TranslatedPage = {
  name: string;
  // Path of the page in every language, and its H1 there
  versions: Record<LanguageName, { path: string; heading: string }>;
  // KNOWN ISSUE: choosing language "to" in the switcher lands on language "landsOn" instead
  switchBroken?: { to: LanguageName; landsOn: LanguageName }[];
};

export const translatedPages: TranslatedPage[] = [
  {
    name: 'Home',
    versions: {
      'English-US': { path: '/en-us/', heading: 'Simplifying' },
      'Français': { path: '/fr/', heading: 'Simplifier' },
      'Nederlands': { path: '/nl/', heading: 'Vereenvoudigen' },
      'Español': { path: '/es/', heading: 'Simplificando' },
      'English-UK': { path: '/', heading: 'Simplifying' },
    },
    // English-UK links to "/", which the server redirects (302) back to /en-us/ - 4 Dec 2026
    switchBroken: [{ to: 'English-UK', landsOn: 'English-US' }],
  },
  {
    name: 'Company',
    versions: {
      'English-US': { path: '/en-us/company-en/', heading: 'Company' },
      'Français': { path: '/fr/entreprise/', heading: 'Entreprise' },
      'Nederlands': { path: '/nl/bedrijf/', heading: 'Bedrijf' },
      'Español': { path: '/es/empresa/', heading: 'Empresa' },
      'English-UK': { path: '/company/', heading: 'Company' },
    },
  },
  {
    name: 'ClubSoft',
    versions: {
      'English-US': { path: '/en-us/products-en-us/clubsoft/', heading: 'ClubSoft' },
      'Français': { path: '/fr/produits/clubsoft/', heading: 'ClubSoft' },
      'Nederlands': { path: '/nl/producten/clubsoft-nl/', heading: 'ClubSoft' },
      'Español': { path: '/es/productos/clubsoft-es/', heading: 'ClubSoft' },
      'English-UK': { path: '/products/clubsoft/', heading: 'ClubSoft' },
    },
  },
  {
    name: 'Agentic AI',
    versions: {
      'English-US': { path: '/en-us/services-en/agentic-ai/', heading: 'Agentic AI' },
      'Français': { path: '/fr/services-fr/ia-agentique/', heading: 'IA agentique' },
      'Nederlands': { path: '/nl/diensten/agentische-ai/', heading: 'Agentische AI' },
      'Español': { path: '/es/servicios/ia-agentica/', heading: 'IA Agéntica' },
      'English-UK': { path: '/services/agentic-ai/', heading: 'Agentic AI' },
    },
  },
  {
    name: 'Vacancies',
    versions: {
      'English-US': { path: '/en-us/vacancies-en/', heading: 'Join our global team' },
      'Français': { path: '/fr/postes-vacants/', heading: 'Rejoignez notre équipe mondiale' },
      'Nederlands': { path: '/nl/vacatures/', heading: 'Word lid van ons wereldwijde team' },
      'Español': { path: '/es/vacantes/', heading: 'Únete a nuestro equipo global' },
      'English-UK': { path: '/vacancies/', heading: 'Join our global team' },
    },
  },
  {
    name: 'Contact Us',
    versions: {
      'English-US': { path: '/en-us/contact-us/', heading: 'Contact Us' },
      'Français': { path: '/fr/contactez-nous/', heading: 'Contactez nous' },
      'Nederlands': { path: '/nl/neem-contact-met-ons-op/', heading: 'Neem contact met ons op' },
      'Español': { path: '/es/contactanos/', heading: 'Contáctanos' },
      'English-UK': { path: '/contactus/', heading: 'Contact Us' },
    },
  },
];

// Order in which the tests walk through the switcher: every language once, then back to the start
export const switchOrder: LanguageName[] = ['Français', 'Nederlands', 'Español', 'English-UK', 'English-US'];

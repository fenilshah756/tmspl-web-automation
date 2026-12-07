// Footer (bottom of every page): enquiry form, Book a Meeting, WhatsApp / phone / e-mail,
// social links, offices, Recent Insights, certifications and the legal links.
// LIVE SITE: the tests only READ the footer. The enquiry form is never submitted and
// Book a Meeting is never clicked (only its address is checked).
import { LanguageName } from './languages';
import { contactDetails, socialLinks } from './siteData';
import { services } from './services';

export type FooterKnownIssue =
  | 'whatsapp-india-wrong-country' // Indian WhatsApp number links to +31 (Netherlands) instead of +91
  | 'services-missing' // service list in the form has fewer services than the What We Do menu
  | 'services-in-english' // service list in the form is not translated
  | 'email-no-format-check' // e-mail field is a plain text field (type=text), so the browser does not check the format
  | 'email-not-required'; // e-mail field is not marked as required (label shows *)

// The same in every language
export const footerShared = {
  bookMeetingHrefStart: 'https://outlook.office.com/bookwithme/',
  whatsapp: [
    { text: '+91 9909348410', href: 'https://api.whatsapp.com/send?phone=919909348410' },
    { text: '+31 649519348', href: 'https://api.whatsapp.com/send?phone=31649519348' },
  ],
  phones: [
    { text: '+91 7940504060', href: contactDetails.phoneIndia },
    { text: '+31 108998276', href: contactDetails.phoneNetherlands },
  ],
  emails: [
    { text: 'contact@tmspl.com', href: contactDetails.emailIndia },
    { text: 'eu@tmspl.com', href: contactDetails.emailNetherlands },
  ],
  socialLinks,
  products: ['ClubSoft', 'Unisys', 'GreenDots', 'TicketBoard', 'Waste Hero'],
  serviceCount: services.length, // one option per service in the What We Do menu
  certifications: ['ISO 9001:2015', 'ISO 27001:2022', 'AWS Partner'], // image alt texts contain these
  recentInsights: 3, // number of posts shown
  officeAddresses: ['Stationsplein 45', '3013 AK', // Spanish writes "Róterdam"
    '804 Aditya Building', 'Ahmedabad', 'Gujarat – 380 006'],
  copyrightStart: '© ', // followed by the current year
  // Fields marked as required (aria-required) - every label with * should be one of them
  requiredFields: ['fname', 'interest_type', 'service', 'product', 'email', 'phone'],
  // KNOWN ISSUE (7 Dec 2026, every language): 'Which Service?*' has a * but the field is not marked as required
  notMarkedRequiredInAllLanguages: ['service'],
};

export type FooterLanguage = {
  page: string; // a page in this language whose footer we check (the Company page)
  postPathStart: string; // Recent Insights posts must stay in this language
  headings: string[];
  bookMeeting: string; // button text
  formLabels: string[];
  submit: string;
  serviceFirstOption: string; // "Select a service" in this language
  copyright: string; // text after "© <year> TM Systems."
  legalLinks: { text: string; path: string }[];
  knownIssues?: FooterKnownIssue[];
};

export const footerByLanguage: Record<LanguageName, FooterLanguage> = {
  'English-US': {
    page: '/en-us/company-en/',
    postPathStart: '/en-us/',
    headings: ["Let's build something great together", 'Book a 30-Minute Meeting', 'Our Offices', 'Recent Insights', 'Certifications'],
    bookMeeting: 'Book a Meeting',
    formLabels: ['Full Name*', "I'm interested in*", 'Which Service?*', 'Which Product?*', 'Email Address*', 'Phone Number*', 'Message'],
    submit: 'Submit',
    serviceFirstOption: 'Select a service',
    copyright: 'All rights reserved.',
    legalLinks: [
      { text: 'Sitemap', path: '/en-us/sitemap-en-us/' },
      { text: 'Privacy Policy', path: '/en-us/privacy-policy-en-us/' },
      { text: 'Cookie Policy', path: '/en-us/cookie-policy-en-us/' },
      { text: 'Terms of Use', path: '/en-us/terms-of-use_us/' },
    ],
  },
  'English-UK': {
    page: '/company/',
    postPathStart: '/',
    headings: ["Let's build something great together", 'Book a 30-Minute Meeting', 'Our Offices', 'Recent Insights', 'Certifications'],
    bookMeeting: 'Book a Meeting',
    formLabels: ['Full Name*', "I'm interested in*", 'Which Service?*', 'Which Product?*', 'Email Address*', 'Phone Number*', 'Message'],
    submit: 'Submit',
    serviceFirstOption: 'Select a service',
    copyright: 'All rights reserved.',
    legalLinks: [
      { text: 'Sitemap', path: '/sitemap/' },
      { text: 'Privacy Policy', path: '/privacy-policy/' },
      { text: 'Cookie Policy', path: '/cookie-policy/' },
      { text: 'Terms of Use', path: '/terms-of-use/' },
    ],
  },
  'Français': {
    page: '/fr/entreprise/',
    postPathStart: '/fr/',
    headings: ['Construisons ensemble quelque chose d’exceptionnel', 'Réservez une réunion de 30 minutes', 'Nos Bureaux', 'Articles récents', 'Certifications'],
    bookMeeting: 'Réserver une réunion',
    formLabels: ['Nom complet*', 'Je suis intéressé(e) par*', 'Quel service ?*', 'Quel produit ?*', 'Adresse e-mail*', 'Numéro de téléphone*', 'Message'],
    submit: 'Envoyer',
    serviceFirstOption: 'Sélectionnez une prestation',
    // KNOWN ISSUE (7 Dec 2026): e-mail field is type=text - no e-mail format check
    knownIssues: ['email-no-format-check'],
    copyright: 'Tous droits réservés.',
    legalLinks: [
      { text: 'Plan du site', path: '/fr/plan-du-site/' },
      { text: 'Politique de confidentialité', path: '/fr/politique-de-confidentialite/' },
      { text: 'Politique relative aux cookies', path: '/fr/politique-relative-aux-cookies/' },
      { text: 'Conditions d’utilisation', path: '/fr/conditions-dutilisation/' },
    ],
  },
  'Nederlands': {
    page: '/nl/bedrijf/',
    postPathStart: '/nl/',
    headings: ['Laten we samen iets geweldigs bouwen', 'Plan een afspraak van 30 minuten', 'Onze Kantoren', 'Recente inzichten', 'Certificeringen'],
    bookMeeting: 'Afspraak boeken',
    formLabels: ['Volledige naam*', 'Ik ben geïnteresseerd in*', 'Welke dienst?*', 'Welk product?*', 'E-mailadres*', 'Telefoonnummer*', 'Bericht'],
    submit: 'Verzenden',
    serviceFirstOption: 'Selecteer een dienst',
    copyright: 'Alle rechten voorbehouden.',
    legalLinks: [
      { text: 'Siteoverzicht', path: '/nl/siteoverzicht/' },
      { text: 'Privacybeleid', path: '/nl/privacybeleid/' },
      { text: 'Cookiebeleid', path: '/nl/cookiebeleid/' },
      { text: 'Gebruiksvoorwaarden', path: '/nl/gebruiksvoorwaarden/' },
    ],
    // KNOWN ISSUES (7 Dec 2026):
    //  - WhatsApp "+91 9909348410" links to phone=319909348410 (+31 instead of +91)
    //  - the service list has 19 services: DPDP Compliance and Social Media Marketing are missing
    //  - the e-mail field is not marked as required
    knownIssues: ['whatsapp-india-wrong-country', 'services-missing', 'email-not-required'],
  },
  'Español': {
    page: '/es/empresa/',
    postPathStart: '/es/',
    headings: ['Construyamos algo increíble juntos', 'Reserve una reunión de 30 minutos', 'Nuestras Oficinas', 'Últimas novedades', 'Certificaciones'],
    bookMeeting: 'Reservar una reunión',
    formLabels: ['Nombre completo*', 'Estoy interesado en*', '¿Qué servicio?*', '¿Qué producto?*', 'Dirección de correo electrónico*', 'Número de teléfono*', 'Mensaje'],
    submit: 'Enviar',
    serviceFirstOption: 'Seleccione un servicio',
    copyright: 'Todos los derechos reservados.',
    legalLinks: [
      { text: 'Mapa del sitio', path: '/es/mapa-del-sitio/' },
      { text: 'Privacidad y Política', path: '/es/politica-de-privacidad/' },
      { text: 'Política de Cookies', path: '/es/politica-de-cookies/' },
      { text: 'Términos de uso', path: '/es/terminos-de-uso/' },
    ],
    // KNOWN ISSUES (7 Dec 2026): the service list is in English ("Select a service", "Website Development Services" ...);
    // the e-mail field is not marked as required
    knownIssues: ['services-in-english', 'email-not-required'],
  },
};

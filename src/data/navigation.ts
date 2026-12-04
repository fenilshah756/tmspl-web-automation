// Every page reachable from the main menu: Home -> menu -> page.
// Products and services are taken from their own data files, so a new
// product/service is automatically tested here too.
import { products, externalProducts } from './products';
import { services } from './services';

export type Journey = {
  menu: string;          // top-level menu item
  item?: string;         // drop-down item (none = top-level link)
  path: string;          // where we must land
  heading?: string;      // expected H1 (when known)
  newTab?: boolean;      // opens in a new browser tab (external site)
};

export const journeys: Journey[] = [
  // About Us
  { menu: 'About Us', item: 'Company', path: '/en-us/company-en/' },
  { menu: 'About Us', item: 'Vision', path: '/en-us/vision-en/' },
  { menu: 'About Us', item: 'Values', path: '/en-us/values-en/' },
  { menu: 'About Us', item: 'Leadership', path: '/en-us/leadership-team-tm-systems/' },
  { menu: 'About Us', item: 'Partners', path: '/en-us/partners-en/' },

  // Products
  ...products.map((p) => ({ menu: 'Products', item: p.name, path: p.path, heading: p.name })),
  ...externalProducts.map((p) => ({ menu: 'Products', item: p.name, path: p.url, newTab: true })),

  // What We Do
  ...services.map((s) => ({
    menu: 'What We Do',
    item: s.name,
    path: s.path,
    heading: s.knownIssues?.includes('no-h1') ? undefined : s.name,
  })),

  // Showcase
  { menu: 'Showcase', item: 'Success Story', path: '/en-us/success-story-en/' },
  { menu: 'Showcase', item: 'Blog', path: '/en-us/blog_us/' },
  { menu: 'Showcase', item: 'Events', path: '/en-us/events-en/' },
  { menu: 'Showcase', item: 'Videos', path: '/en-us/videos-en/' },
  { menu: 'Showcase', item: 'Customers', path: '/en-us/customers-en/' },
  { menu: 'Showcase', item: 'Industries', path: '/en-us/industries-en/' },

  // Careers
  { menu: 'Careers', item: 'Vacancies', path: '/en-us/vacancies-en/' },
  { menu: 'Careers', item: 'Culture', path: '/en-us/culture-en/' },
  { menu: 'Careers', item: 'Benefits', path: '/en-us/benefits-en/' },

  // Contact Us (no drop-down)
  { menu: 'Contact Us', path: '/en-us/contact-us/' },
];

// All expected values live here, not inside the tests.
export const pages = [
  { name: 'Home', path: '/', title: /TM Systems/ },
  { name: 'Contact Us', path: '/contactus/', title: /Contact Us/ },
  { name: 'Company', path: '/en-us/company-en/', title: /TM Systems/ },
  { name: 'ClubSoft', path: '/en-us/products-en-us/clubsoft/', title: /ClubSoft/i },
  { name: 'Agentic AI', path: '/en-us/services-en/agentic-ai/', title: /Agentic AI/i },
];

export const aboutUsSubmenu = [
  { name: 'Company', href: '/en-us/company-en/' },
  { name: 'Vision', href: '/en-us/vision-en/' },
  { name: 'Values', href: '/en-us/values-en/' },
  { name: 'Leadership', href: '/en-us/leadership-team-tm-systems/' },
  { name: 'Partners', href: '/en-us/partners-en/' },
];

export const contactDetails = {
  emailIndia: 'mailto:contact@tmspl.com',
  emailNetherlands: 'mailto:eu@tmspl.com',
  phoneIndia: 'tel:+917940504060',
  phoneNetherlands: 'tel:+31108998276',
};

export const socialLinks = [
  'https://www.linkedin.com/company/tmsystems/',
  'https://www.instagram.com/tmsystems/',
  'https://www.facebook.com/TMSystemsglobal',
  'https://x.com/tmsystemsglobal',
];

export const interestOptions = ['Select Service or Product', 'Service', 'Product'];

export const fieldLimits = { name: 400, message: 2000 };

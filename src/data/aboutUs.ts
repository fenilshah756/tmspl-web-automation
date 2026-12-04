// Expected content of the "About Us" pages (menu: About Us > ...).
// When the website text changes on purpose, update it here - not in the tests.

export type AboutKnownIssue = 'leader-photos-without-alt';

export type AboutPageData = {
  name: string; // menu item and H1
  path: string;
  title: RegExp;
  sectionHeadings: string[]; // H2/H3 headings that must be on the page
  translations: string[]; // the same page in the other languages (hreflang links)
  knownIssues?: AboutKnownIssue[];
};

export const aboutPages: AboutPageData[] = [
  {
    name: 'Company',
    path: '/en-us/company-en/',
    title: /^Company \| TM Systems$/,
    sectionHeadings: ['Built on trust, driven by results', 'Dedicated minds building the future',
      'Engineers', 'Designers', 'Managers', 'Strategists'],
    translations: ['/fr/entreprise/', '/nl/bedrijf/', '/es/empresa/', '/company/'],
  },
  {
    name: 'Vision',
    path: '/en-us/vision-en/',
    title: /^Vision & Mission \| TM Systems$/,
    sectionHeadings: ['Where we are headed', 'Our strategic pillars',
      'Technology Excellence', 'Client-First Culture', 'Global Reach', 'Continuous Innovation'],
    translations: ['/fr/vision-fr/', '/nl/visie/', '/es/vision-es/', '/vision/'],
  },
  {
    name: 'Values',
    path: '/en-us/values-en/',
    title: /^Our Values \| TM Systems$/,
    sectionHeadings: ['What drives everything we do',
      'Data-Supported Result', 'Consistency', 'Integrity', 'Information Confidentiality',
      'Client Comes First', 'Surpass Expectations'],
    translations: ['/fr/valeurs/', '/nl/waarden/', '/es/valores/', '/values/'],
  },
  {
    name: 'Leadership',
    path: '/en-us/leadership-team-tm-systems/',
    title: /^Leadership - TM Systems$/,
    sectionHeadings: ['Experience & vision'],
    translations: ['/fr/notre-equipe-de-direction/', '/nl/leiderschap/', '/es/liderazgo/', '/leadership/'],
    // 9 of the 14 leader photos have an empty alt text (screen readers skip them)
    knownIssues: ['leader-photos-without-alt'],
  },
  {
    name: 'Partners',
    path: '/en-us/partners-en/',
    title: /^Technology Partners \| TM Systems$/,
    sectionHeadings: [],
    translations: ['/fr/partenaires/', '/nl/partners-nl/', '/es/socios/', '/partners/'],
  },
];

// Leadership page: every person shown, with their job title
export const leaders = [
  { name: 'Saumil Shah', role: 'Chief Executive Officer' },
  { name: 'Shravan Shah', role: 'Director (Europe and Americas)' },
  { name: 'Sahil Shah', role: 'Director & CISO' },
  { name: 'Kunal Shah', role: 'Director - OT Security' },
  { name: 'Rohan Talati', role: 'Head – AI & Data Science' },
  { name: 'Adv. (Dr.) Swapnil Bangali', role: 'VP - Legal Services' },
  { name: 'Adv. (Dr.) Harita Shinde Bangali', role: 'Legal Head' },
  { name: 'Nehal Shah', role: 'Senior Manager – Client Relations' },
  { name: 'Rahul Yadav', role: 'Chief Technology Officer' },
  { name: 'Kuldeep Patel', role: 'Project Leader' },
  { name: 'Samiksha Chauhan', role: 'HR Manager' },
  { name: 'Kushal Shah', role: 'Business Lead - Europe' },
  { name: 'Boy Striker', role: 'Business Development Manager - Europe' },
  { name: 'Harish Rana', role: 'Head - IT Risk & Compliance' },
];

// Partners page: a few well-known partner logos that must be shown (by alt text),
// and the minimum number of logos (69 on 4 Dec 2026)
export const partners = {
  mustShow: ['Siemens Logo', 'google', 'ibm', 'dell', 'oracle', 'cisco', 'Gold Microsoft Partner', 'aws'],
  minimumLogos: 60,
};

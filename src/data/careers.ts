// Expected content of the "Careers" pages (menu: Careers > ...).
// Vacancies change often, so the tests read the jobs FROM THE PAGE and check every one of them.
// Only stable things (filters, e-mail, benefits) are listed here.

export type CareersKnownIssue =
  | 'no-h1' // page has no H1
  | 'counter-not-updated' // "N positions found" does not match the jobs shown
  | 'vacancy-no-meta-description'; // job detail pages have no meta description

export type CareersPageData = {
  name: string; // menu item
  path: string;
  title: RegExp;
  heading: string; // the H1 text (or the main title, when the page has no H1)
  sectionHeadings: string[];
  knownIssues?: CareersKnownIssue[];
};

export const careersPages: CareersPageData[] = [
  {
    name: 'Vacancies', path: '/en-us/vacancies-en/', title: /^Job Openings & Careers \| TM Systems$/,
    heading: 'Join our global team', sectionHeadings: [],
    // Counter always says "25 positions found" (5 jobs shown, also after filtering) - 4 Dec 2026
    // Job detail pages have no meta description - 4 Dec 2026
    knownIssues: ['counter-not-updated', 'vacancy-no-meta-description'],
  },
  {
    name: 'Culture', path: '/en-us/culture-en/', title: /^Work Culture \| TM Systems$/,
    heading: 'Culture', sectionHeadings: ['A culture built around purpose, enjoyment, and learning', 'An incredible culture'],
    // "Culture" is an H2; the page has no H1 - 4 Dec 2026
    knownIssues: ['no-h1'],
  },
  {
    name: 'Benefits', path: '/en-us/benefits-en/', title: /^Employee Benefits \| TM Systems$/,
    heading: 'Benefits', sectionHeadings: ['Your package at TM Systems'],
  },
];

export const vacancies = {
  minimumJobs: 1,
  detailPathStart: '/en-us/vacancies/',
  applyEmail: 'jobs@tmspl.com',
  applySubjectPrefix: 'Job Application: ',
  // Filter drop-downs: option value -> what the job card shows
  locations: [
    { value: 'india', label: 'India' },
    { value: 'netherlands', label: 'Netherlands' },
  ],
  types: [
    { value: 'permanent', label: 'Full-time' },
    { value: 'parttime', label: 'Part Time' },
  ],
};

export const benefits = [
  'Accident cover', 'Paid vacation days', 'Paternity leave', 'Religious leave', 'Birthday leave', 'Yearly bonus',
];

export const culturePerks = [
  'Flexible work hours', '5 days a week', 'Working from home policy', 'Monthly staff engagement activities',
];

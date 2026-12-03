// Expected values for the "What We Do" (services) module.
// To add a service: add one line to the list below - all checks apply automatically.

// Bugs we already know about. The test then checks that the bug is STILL there,
// so when the developers fix it the test tells you to remove it from this list.
export type KnownIssue = 'no-h1' | 'two-h1' | 'no-meta-description';

export type Service = {
  name: string;        // menu text = expected H1
  path: string;
  title: RegExp;
  knownIssues?: KnownIssue[];
};

export const services: Service[] = [
  { name: 'Agentic AI', path: '/en-us/services-en/agentic-ai/', title: /Agentic AI/ },
  { name: 'AI Services', path: '/en-us/services-en/ai-services/', title: /AI Services/ },
  { name: 'BIM & MEP', path: '/en-us/services-en/bim-mep/', title: /BIM & MEP/, knownIssues: ['two-h1'] },
  { name: 'Data Engineering', path: '/en-us/services-en/data-engineering/', title: /Data Engineering/ },
  { name: 'Data Science', path: '/en-us/services-en/data-science/', title: /Data Science/ },
  { name: 'DevOps Consulting', path: '/en-us/services-en/devops-consulting/', title: /DevOps Consulting/ },
  { name: 'Dynamics 365 & SharePoint', path: '/en-us/services-en/dynamics-365-sharepoint/', title: /Dynamics 365 & SharePoint/ },
  { name: 'DPDP Compliance', path: '/en-us/services-en/dpdp-compliance/', title: /DPDP Compliance/ },
  { name: 'GIS & Location Intelligence', path: '/en-us/services-en/gis-remote-sensing-location-intelligence/', title: /GIS/ },
  { name: 'IoT Product Development & Testing', path: '/en-us/services-en/iot-product-development-testing/', title: /IoT Product Development/ },
  { name: 'IT Cybersecurity', path: '/en-us/services-en/it-cybersecurity/', title: /IT Cybersecurity/ },
  { name: 'Machine Learning', path: '/en-us/services-en/machine-learning/', title: /Machine Learning/ },
  { name: 'Managed Infrastructure', path: '/en-us/services-en/managed-infrastructure/', title: /Managed Infrastructure/ },
  { name: 'Mobile App Development', path: '/en-us/services-en/mobile-app-development/', title: /Mobile App Development/ },
  { name: 'OT Cybersecurity', path: '/en-us/services-en/ot-cybersecurity/', title: /OT Cybersecurity/ },
  { name: 'Power BI', path: '/en-us/services-en/power-bi/', title: /Power BI/ },
  { name: 'Process Outsourcing', path: '/en-us/services-en/process-outsourcing/', title: /Process Outsourcing/ },
  { name: 'Software Engineering', path: '/en-us/services-en/software-engineering/', title: /Software Engineering/ },
  {
    name: 'Social Media Marketing',
    path: '/en-us/services-en/social-media-marketing/',
    title: /Social Media Marketing/,
    knownIssues: ['no-h1', 'no-meta-description'],
  },
  { name: 'UI/UX & Design Strategy', path: '/en-us/services-en/ui-ux-design-strategy/', title: /UI\/UX/ },
  { name: 'Website Development', path: '/en-us/services-en/website-development/', title: /Website Development/ },
];

// "Download One Pager" buttons on every service page.
// Clicking one opens a lead form (name + e-mail) for that PDF - tests never submit it.
// pdfIdEnding = how the site names the PDF it will send (e.g. agentic-ai-dutch)
export const onePagerLanguages = [
  { button: 'Download One Pager - English', pdfIdEnding: '-en' },
  { button: 'Download One Pager - Dutch', pdfIdEnding: '-dutch' },
  { button: 'Download One Pager - Spanish', pdfIdEnding: '-spanish' },
];

// Expected values for the Products module.
// When marketing adds/changes a product or brochure, update it here - not in the tests.

export type ProductDocument = {
  label: string;        // text on the download button
  contentType: RegExp;  // what the server must send back
};

export type Product = {
  name: string;         // also the expected H1
  path: string;
  title: RegExp;
  documents: ProductDocument[];
};

const pdf = /application\/pdf/;
const pptx = /presentationml/;

export const products: Product[] = [
  {
    name: 'ClubSoft',
    path: '/en-us/products-en-us/clubsoft/',
    title: /ClubSoft/,
    documents: [
      { label: 'Download Brochure', contentType: pdf },
      { label: 'Download Presentation', contentType: pptx },
    ],
  },
  {
    name: 'UniSys',
    path: '/en-us/products-en-us/unisys/',
    title: /UniSys/,
    documents: [{ label: 'Download Brochure', contentType: pdf }],
  },
  {
    name: 'GreenDots',
    path: '/en-us/products-en-us/greendots/',
    title: /GreenDots/,
    // Brochure in 4 languages
    documents: [
      { label: 'English', contentType: pdf },
      { label: 'मराठी', contentType: pdf },
      { label: 'ગુજરાતી', contentType: pdf },
      { label: 'हिंदी', contentType: pdf },
    ],
  },
  {
    name: 'Waste Hero',
    path: '/en-us/products-en-us/waste-hero/',
    title: /Waste Hero/,
    documents: [{ label: 'Download Brochure', contentType: pdf }],
  },
];

// TicketBoard is in the Products menu but lives on its own website
export const externalProducts = [
  { name: 'TicketBoard', url: 'https://ticketboard.eu/', title: /Ticket Board/i },
];

export const bookMeetingUrl = /^https:\/\/outlook\.office\.com\/bookwithme\//;

export const greenDotsRoles = [
  'Farmer App',
  'Office Admin',
  'Zone Supervisor/ Agri. Officer',
  'Harvest Supervisor',
];

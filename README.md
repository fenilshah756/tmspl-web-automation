# TM Systems Website – UI Automation

Playwright + TypeScript tests for **https://www.tmspl.com**.
This is a stand-alone project. It has nothing to do with Eco / Ecosoft.

---

## 1. What is in this project

```
tmspl-web-automation/
├── .env.example            # list of settings (no values) – committed
├── .env.prod               # real settings for the live site – NOT committed
├── .github/workflows/      # GitHub Actions: smoke on PRs, full run nightly
├── playwright.config.ts    # browsers, base URL, reports, retries
├── tsconfig.json           # TypeScript settings
├── src/
│   ├── data/               # ALL expected values (URLs, texts, limits)
│   │   ├── siteData.ts     #   general: pages, links, contact form
│   │   ├── products.ts     #   Products module
│   │   ├── services.ts     #   What We Do module (+ known issues per page)
│   │   ├── aboutUs.ts      #   About Us pages, leaders, partner logos
│   │   ├── showcase.ts     #   Showcase pages, filters, minimum counts, industries
│   │   ├── careers.ts      #   Careers pages, job filters, apply e-mail, benefits
│   │   ├── languages.ts    #   5 languages, translated menu, same page in every language
│   │   ├── accessibility.ts #  axe scan: WCAG level, skipped third-party parts, known issues per page
│   │   ├── footer.ts       #   footer per language: form labels, contact links, legal links, known issues
│   │   ├── links.ts        #   broken-link check: settings, skipped sites, sitemap known issues
│   │   └── navigation.ts   #   every menu journey (Home > menu > page)
│   ├── components/
│   │   ├── MainMenu.ts     # the header menu: desktop drop-downs + mobile ☰
│   │   ├── LanguageSwitcher.ts # language drop-down at the top right
│   │   └── Footer.ts       # the footer (read only: no submit, no Book a Meeting click)
│   ├── helpers/
│   │   └── linkChecker.ts  # reads links/images from a page and checks each address (read only)
│   └── pages/              # Page Objects: locators + actions per page
│       ├── BasePage.ts     # shared: open page, cookie banner, links,
│       │                   #   images without alt, console errors (own site only)
│       ├── HomePage.ts
│       ├── ContactPage.ts
│       ├── ProductPage.ts  # one object for all product pages
│       ├── ServicePage.ts  # one object for all service pages
│       ├── AboutPage.ts    # one object for all About Us pages
│       ├── ShowcasePage.ts # one object for all Showcase pages
│       └── CareersPage.ts  # Vacancies, Culture, Benefits + job pages
├── tests/
│   ├── smoke/              # @smoke  – quick checks, run on every change
│   │   ├── pages.spec.ts
│   │   └── home.spec.ts
│   ├── contact/            # @regression – full module checks
│   │   └── contact-form.spec.ts
│   ├── products/
│   │   └── products.spec.ts
│   ├── services/
│   │   └── services.spec.ts
│   ├── about/
│   │   └── about-us.spec.ts
│   ├── showcase/
│   │   └── showcase.spec.ts
│   ├── careers/
│   │   └── careers.spec.ts
│   ├── languages/
│   │   └── language-switcher.spec.ts
│   ├── accessibility/
│   │   └── accessibility.spec.ts     # axe-core WCAG 2.1 AA scan of every menu page + Home in 5 languages
│   ├── footer/
│   │   └── footer.spec.ts
│   ├── links/
│   │   └── broken-links.spec.ts      # every link + image on every menu/footer page, and the sitemap
│   ├── navigation/
│   │   └── menu-navigation.spec.ts   # one test per menu page
│   └── tour/
│       └── site-tour.spec.ts         # @tour – ONE test visiting every page in a row
└── reports/html/           # HTML report after a run (not committed)
```

**Golden rules**

1. Tests never contain URLs, texts or numbers → they come from `src/data`.
2. Tests never contain locators → they come from `src/pages`.
3. The base URL comes from `.env.<env>` → never typed in code.
4. Every test title starts with a case ID (`TC-CU-003 ...`).
5. **LIVE WEBSITE – tests only READ, they never create anything:**
   - never submit the Contact form or the One Pager download form (they e-mail the sales team);
   - never click **Book a Meeting** – only its link address is checked (it books a real Outlook appointment);
   - never click **Apply Now** – only its e-mail address is checked;
   - the One Pager pop-up is opened and closed with ×, never sent.
   (Forms are also protected by Cloudflare Turnstile, so real submits need a staging site.)
   Check before every commit: `git grep --untracked -nE "submit\(|requestSubmit" -- tests` must find nothing.
6. No `waitForTimeout` / sleeps – use `expect(...)` which waits automatically.

---

## 2. One-time setup on a new PC

Needs **Node.js 20+**, **Git**, **VS Code**.

```powershell
cd C:\Projects\tmspl-web-automation
npm install
copy .env.example .env.prod
```

Open `.env.prod` and set `BASE_URL=https://www.tmspl.com`.

Tests run in the **Google Chrome installed on the PC** (`BROWSER_CHANNEL=chrome`),
so no browser download is needed. Other choices for `BROWSER_CHANNEL`:
`msedge` (installed Edge) or `bundled` (Playwright's own browser – then also run
`npx playwright install chromium`).

In VS Code install the extension **Playwright Test for VSCode** (Microsoft).

---

## 3. Running tests

| Command | What it does |
|---|---|
| `npm run test:all` | **Everything in one go**: every module + site tour, desktop + mobile, 434 tests: 380 run, 54 skipped (~20 min). Then `npm run report` |
| `npm run test:all:desktop` | Everything in one go, desktop only (~5 min) |
| `npm test` | All tests, desktop + mobile (except the long site tour) |
| `npm run test:links` | **Broken-link check** only (desktop, ~6 min) |
| `npm run test:a11y` | **Accessibility scan** only (desktop, ~2.5 min). Open the report: each test has `axe-results.json` with every problem found |
| `npm run test:tour` | **Site tour**: one continuous visit of every page through the menu, in a visible Chrome (desktop, ~4 min) |
| `npm run test:tour:mobile` | Same tour on a phone-size screen using the ☰ menu |
| `npm run test:smoke` | Only `@smoke` tests |
| `npm run test:regression` | Only `@regression` tests |
| `npm run test:desktop` | Desktop browser only |
| `npm run test:headed` | Desktop, browser visible on screen |
| `npm run test:ui` | Interactive UI mode – best for learning and debugging |
| `npm run test:ui:show` | UI mode **plus a real Chrome window** you can watch, one test at a time |
| `npm run test:show` | Run desktop tests in a visible Chrome window, one at a time |
| `SLOW_MO=700` in `.env.prod` | Slow motion: pause 0.7 s after each action while watching (set back to 0 after) |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | Check the TypeScript code for mistakes |
| `npx playwright test tests/contact` | One folder |
| `npx playwright test -g "TC-CU-003"` | One test by its ID |
| `npx playwright codegen https://www.tmspl.com` | Record clicks to discover locators |

Another environment (when you get a staging site): create `.env.staging`, then

```powershell
$env:TEST_ENV='staging'; npm test
```

---

## 4. How to add a new test – step by step

Example: **"Careers page opens"**.

1. **Data** – add the expected values to `src/data/siteData.ts`:
   ```ts
   { name: 'Careers', path: '/careers/', title: /Careers/i },
   ```
   (Add it to the `pages` list – the smoke test picks it up automatically.)

Example: **a new page with its own checks** (e.g. the Careers form):

1. Explore the page: `npx playwright codegen https://www.tmspl.com/careers/`
2. Create `src/pages/CareersPage.ts`:
   ```ts
   import { BasePage } from './BasePage';

   export class CareersPage extends BasePage {
     readonly heading = this.page.getByRole('heading', { level: 1 });

     async goto() {
       return this.open('/careers/');
     }
   }
   ```
3. Put expected values in `src/data/siteData.ts`.
4. Create `tests/careers/careers.spec.ts`:
   ```ts
   import { test, expect } from '@playwright/test';
   import { CareersPage } from '../../src/pages/CareersPage';

   test.describe('Careers @regression', () => {
     test('TC-CR-001 heading is shown', async ({ page }) => {
       const careers = new CareersPage(page);
       await careers.goto();
       await expect(careers.heading).toBeVisible();
     });
   });
   ```
5. Run only that file: `npx playwright test tests/careers --project=desktop --headed`
6. When green, run everything: `npm test`

**Locator priority** (most stable first):
`getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByTestId` → CSS (`#id`, `a[href=...]`).

---

## 5. When a test fails

1. Read the error in the terminal – it shows the locator and what was expected.
2. `npm run report` → click the failed test → screenshot, video and error.
3. Re-run just that test in UI mode: `npx playwright test -g "TC-XX-000" --ui`
4. Decide: **bug in the site** (log it) or **test needs updating** (fix locator/data).
5. A test that fails only sometimes (slow network) is *flaky* – don't add sleeps;
   find what it waits for, or mark it `test.fixme()` and log a ticket.
6. Every failed test is **retried once automatically** (twice on CI). If the retry passes,
   the report shows it as **flaky** (orange), not failed. Example: on 4 Dec "Data Science"
   (mobile) failed with `page.goto: Test timeout of 60000ms exceeded` because the site did
   not answer in 60 s; it passed on re-run in 12 s. The same test flaky again and again = log it.

---

## 6. Test case list

| ID | Module | Title | Tag |
|---|---|---|---|
| TC-SM-001 | Smoke | Home, Contact Us, Company, ClubSoft, Agentic AI pages return 200 + correct title | @smoke |
| TC-HM-001 | Home | Page has exactly one H1 | @smoke |
| TC-HM-002 | Home | Download TMS Deck links to a PDF | @smoke |
| TC-HM-003 | Home | About Us sub-menu links point to the right pages | @smoke |
| TC-HM-004 | Home | Top-bar e-mail and phone links are correct | @smoke |
| TC-HM-005 | Home | Social media links are correct | @smoke |
| TC-CU-001 | Contact | All form fields visible | @regression |
| TC-CU-002 | Contact | Interest dropdown options | @regression |
| TC-CU-003 | Contact | Service choice shows Service list only | @regression |
| TC-CU-004 | Contact | Product choice shows Product list only | @regression |
| TC-CU-005 | Contact | Field types and max lengths | @regression |
| TC-CU-006 | Contact | Office e-mail and phone links | @regression |
| TC-PR-001 | Products | Page opens (200) with the right title – per product | @regression |
| TC-PR-002 | Products | Product name is the only H1 – per product | @regression |
| TC-PR-003 | Products | Meta description present (50+ chars) – per product | @regression |
| TC-PR-004 | Products | Brochure / presentation files download (200 + PDF/PPTX) – per product | @regression |
| TC-PR-005 | Products | Book a Meeting links to Outlook booking – per product | @regression |
| TC-PR-006 | Products | No browser console errors – per product | @regression |
| TC-PR-007 | Products | Every image has an alt attribute – per product | @regression |
| TC-PR-008 | Products | Products menu links to every product (incl. TicketBoard) | @regression |
| TC-PR-009 | Products | TicketBoard external site opens | @regression |
| TC-PR-010 | Products | GreenDots role tabs each show their content | @regression |

| TC-SV-001 | What We Do | Page opens (200) with the right title – per service | @regression |
| TC-SV-002 | What We Do | Service name is the only H1 – per service | @regression |
| TC-SV-003 | What We Do | Meta description present – per service | @regression |
| TC-SV-004 | What We Do | Book a Meeting links to Outlook booking – per service | @regression |
| TC-SV-005 | What We Do | One Pager EN / Dutch / Spanish opens the download pop-up for the right PDF (never submitted) – per service | @regression |
| TC-SV-006 | What We Do | Every image has an alt attribute – per service | @regression |
| TC-SV-007 | What We Do | No console errors from our own site – per service | @regression |
| TC-SV-008 | What We Do | Menu links to all 21 service pages | @regression |
| TC-AB-001 | About Us | Page opens (200) with the right title – per page (Company, Vision, Values, Leadership, Partners) | @regression |
| TC-AB-002 | About Us | Page name is the only H1 – per page | @regression |
| TC-AB-003 | About Us | Meta description present – per page | @regression |
| TC-AB-004 | About Us | Section headings shown (e.g. the 6 values, 4 vision pillars) – per page | @regression |
| TC-AB-005 | About Us | Page is `lang="en-US"` and links to its FR / NL / ES / EN-UK versions – per page | @regression |
| TC-AB-006 | About Us | Every translated version of the page opens (200) – per page | @regression |
| TC-AB-007 | About Us | Every image file exists (200) – per page | @regression |
| TC-AB-008 | About Us | Every image has an alt attribute – per page | @regression |
| TC-AB-009 | About Us | Breadcrumb "Home" stays in English-US (**known issue**) – per page | @regression |
| TC-AB-010 | About Us | No console errors from our own site – per page | @regression |
| TC-AB-011 | About Us | Leadership: all 14 leaders with job title + LinkedIn (new tab, noopener) | @regression |
| TC-AB-012 | About Us | Leadership: every photo has alt text (**known issue**) | @regression |
| TC-AB-013 | About Us | Partners: 60+ logos, key partners (Siemens, Google, IBM, Microsoft, AWS …) shown | @regression |
| TC-SC-001…005 | Showcase | Per page (Success Story, Blog, Events, Videos, Customers, Industries): opens (200) + title, one H1, meta description, lang en-US, no console errors | @regression |
| TC-SC-010 | Showcase | Success Story: 40+ story cards, each links to a story page | @regression |
| TC-SC-011 | Showcase | Success Story: service filter (Agentic AI, Power BI, Website Development) shows only matching stories; "All Services" resets | @regression |
| TC-SC-012 | Showcase | Success Story: every story page opens (200) | @regression |
| TC-SC-013 | Showcase | Success Story: 6 shown first, "Load More Stories" shows all, then disappears | @regression |
| TC-SC-020 | Showcase | Blog: 20+ posts, each with title, Read More and Facebook / X / LinkedIn share buttons | @regression |
| TC-SC-021 | Showcase | Blog: category filter (Cybersecurity, Artificial Intelligence) shows only matching posts; "All Blog" resets | @regression |
| TC-SC-022 | Showcase | Blog: every post opens (200) | @regression |
| TC-SC-023 | Showcase | Blog: 6 shown first, "Load More Blogs" shows all, then disappears | @regression |
| TC-SC-030 | Showcase | Events: "Where to find us" + at least one event shown | @regression |
| TC-SC-040 | Showcase | Videos: 10+ YouTube players with a YouTube address | @regression |
| TC-SC-050 | Showcase | Customers: 150+ logos; logo alt text (**known issue**) | @regression |
| TC-SC-060 | Showcase | Industries: all 17 industries listed | @regression |
| TC-CR-001…005 | Careers | Per page (Vacancies, Culture, Benefits): opens (200) + title, one H1 (Culture: **known issue**, no H1), meta description, lang en-US + section headings, no console errors | @regression |
| TC-CR-010 | Careers | Every job card: title → job page, View Details, department, location, job type, Apply Now = `mailto:jobs@tmspl.com` with "Job Application: <title>" (never clicked) | @regression |
| TC-CR-011 | Careers | Location filter (India, Netherlands) shows only jobs there; "All Locations" resets | @regression |
| TC-CR-012 | Careers | Job type filter (Full-time, Part Time) shows only jobs of that type; "All Types" resets | @regression |
| TC-CR-013 | Careers | "N positions found" counter matches the jobs shown (**known issue**) | @regression |
| TC-CR-014 | Careers | Every job page opens: H1 = job title, Apply Now e-mail, meta description (**known issue**) | @regression |
| TC-CR-020 | Careers | Benefits: all 6 benefits listed | @regression |
| TC-CR-021 | Careers | Culture: working conditions listed (flexible hours, 5 days, work from home, monthly activities) | @regression |
| TC-LS-001 | Languages | Switcher shows "English-US" and lists Français, Nederlands, Español, English-UK | @regression |
| TC-LS-002 | Languages | Per page (Home, Company, ClubSoft, Agentic AI, Vacancies, Contact Us): switch US → FR → NL → ES → UK → US; each time the same page in that language (address, `<html lang>`, switcher label, H1, menu translated). Home → English-UK = **known issue** | @regression |
| TC-LS-003 | Languages | Logo on a page in language X goes to the Home page in language X (**known issue** for US, FR, NL, ES) | @regression |
| TC-LS-004 | Languages | Dutch menu fully in Dutch (**known issue**: "Carrières") | @regression |
| TC-FT-001…010 | Footer | Per language (US, UK, FR, NL, ES): headings, Book a Meeting address (never clicked), enquiry form labels / required fields / e-mail + phone type / button (never submitted), Product + Service lists, WhatsApp / phone / e-mail links, social links, offices, Recent Insights in the same language, certification badges, legal links + © current year. **Known issues**: NL WhatsApp, NL + ES service list, FR + NL + ES e-mail field, Service not required | @regression |
| TC-FT-011 | Footer | Choosing Service / Product in the footer form shows the right list (choosing only) | @regression |
| TC-A11Y-001 | Accessibility | axe-core scan (WCAG 2.1 A + AA) of every menu page (40) + Home in 5 languages. Fails on any **new** problem (rule, impact, elements, help link in the message). Cookie banner + HubSpot chat skipped (third party). **Known issues** per page in `src/data/accessibility.ts` | @regression |
| TC-BL-001 | Broken links | Home page incl. top menu and footer: every link and image answers (no 404/500, page links do not open an image file) | @regression |
| TC-BL-002 | Broken links | One test per menu (About Us, Products, What We Do, Showcase, Careers, Contact Us): open every page, check every link and image in the page content | @regression |
| TC-BL-003 | Broken links | Pages linked only from the footer (privacy, cookies, terms, HTML site map, latest posts …) – read from the footer, so new footer links are included | @regression |
| TC-BL-004 | Broken links | Every address in `sitemap_index.xml` opens a page (**known issues**: 15 answer 404, 6 open an image) | @regression |
| TC-TOUR-001 | Site tour | One continuous visit: open tmspl.com → menu → page → Back → next page … all 41 pages, then logo check (known issue) | @tour |
| TC-NV | Navigation | **Journey per menu page:** open tmspl.com → click menu (desktop drop-down / mobile ☰) → click page → right URL, no error page, right H1 – 41 journeys: About Us (5), Products (4 + TicketBoard in new tab), What We Do (21), Showcase (6), Careers (3), Contact Us | @regression |

Products checked: ClubSoft, UniSys, GreenDots, Waste Hero (list in `src/data/products.ts`).
Services checked: all 21 in the What We Do menu (list in `src/data/services.ts`).
TC-SV-001…007 and TC-AB-001…013 are **steps inside one test per page** (open the HTML report to see each step).
Each test runs on **desktop** and **mobile** (Pixel 7) → 434 tests with `npm run test:all` (~20 min).
Broken-link and accessibility tests run on **desktop only** (their 54 mobile copies show as *skipped*: same result on a phone).

**Accessibility – how to read it:** axe-core checks each page against WCAG 2.1 AA (the European Accessibility Act / ADA level).
The test compares **rule names**, not counts (counts change with animations). A new rule on a page = failure, with a
link to Deque's explanation. A known rule that disappears = "KNOWN ISSUE seems FIXED" → remove it from the data file.
axe finds about half of all accessibility problems; keyboard use and screen-reader wording still need a manual check.

**Broken links – how they are judged** (settings in `src/data/links.ts`):
- Our site: any answer 400 or higher = broken; a page link that ends on an image/PDF = broken.
- Other websites: only 404/410 = broken. LinkedIn, Instagram, Google Maps … often refuse robots (403/429/999 or
  no answer) → shown as a `link unchecked` note in the report, **not** a failure. Check those by hand if needed.
- *Book a Meeting* (outlook.office.com) is never opened (live site). No link is ever clicked; addresses are only requested.
- Each address is tried twice before it counts as broken (the live site sometimes answers 502 for a moment).

**Known issues:** a page with a known bug lists it in its data file (`knownIssues`).
The test then checks the bug is *still there* and shows a "known issue" label in the report.
When developers fix it, that step fails with "seems FIXED … remove it" → delete it from the list.

**Console errors:** only errors coming from www.tmspl.com count. Third-party tools
(HubSpot chat, analytics, Cookiebot) log their own errors that our team cannot fix.

### Next modules to automate (backlog)

1. ~~Products~~ ✅ done 3 Dec 2026
2. ~~What We Do – all service pages~~ ✅ done 3 Dec 2026
3. ~~Menu navigation journeys (desktop + mobile ☰)~~ ✅ done 4 Dec 2026
4. ~~Continuous site tour (`@tour`)~~ ✅ done 4 Dec 2026
5. ~~About Us pages (Company, Vision, Values, Leadership, Partners)~~ ✅ done 4 Dec 2026
6. ~~Showcase (Success Story, Blog, Events, Videos, Customers, Industries)~~ ✅ done 4 Dec 2026
7. ~~Careers (Vacancies, Culture, Benefits)~~ ✅ done 4 Dec 2026
8. ~~Footer newsletter form~~ – the site has **no newsletter**; replaced by the Footer module ✅ done 7 Dec 2026
9. ~~Mobile hamburger menu~~ ✅ covered by menu navigation journeys (mobile)
10. ~~Language switcher (English-US, Français, Nederlands, Español, English-UK)~~ ✅ done 4 Dec 2026
11. ~~Broken-link check across all pages~~ ✅ done 4 Dec 2026
12. ~~Accessibility scan (`@axe-core/playwright`)~~ ✅ done 7 Dec 2026
13. Contact form submit + validation messages – **needs a staging site**

---

## 7. Known site observations (raise with developers)

- Cookie banner (Cookiebot) covers the page – tests click **Deny** first (`BasePage`).
- "About Us" top menu link has an empty `href`; clicking it reloads the home page,
  and the drop-down did not open in the automated browser.
- Contact form labels are read twice by screen readers ("Full Name* Full Name*").
- Contact form uses Cloudflare Turnstile → real submits from automation are blocked.
- `https://tmspl.com` (without www) did not load from the office network.
- Cookie banner "Show details" shows raw placeholder labels: `[#IABV2_LABEL_PURPOSES#]`,
  `[#IABV2_LABEL_FEATURES#]`, `[#IABV2_LABEL_PARTNERS#]` (Cookiebot IAB texts not configured).
- Page scripts start only after Cookiebot releases them, a moment after page load –
  e.g. GreenDots role tabs ignore clicks in the first second (tests retry the click).
- **Social Media Marketing** service page: no H1 and no meta description (SEO).
- **BIM & MEP** service page: two H1s ("BIM & MEP" and "MEP Engineering & Design").
- **Website Development** returned *502 Hosting Server Connect Timeout* (Sucuri firewall)
  once when 21 service pages were opened at the same time; fine on its own. Server may
  struggle under load – keep test workers at 4.
- One Pager download pop-up: Escape key is disabled and the × close button has no
  accessible name (keyboard / screen-reader users).
- One Pager PDF ids are named inconsistently: `-en` vs `-dutch` / `-spanish`.
- HubSpot chat widget logs CORS errors in the console (third-party, harmless).
- Menu top items (About Us, Products …) have an empty link (`href=""`): clicked before the
  page scripts start, they reload the page instead of opening the drop-down.
- Mobile ☰ menu button has no accessible name (screen readers announce nothing).
- **Logo switches language (English-US → English-UK)** – reproduced 4 Dec 2026, Chrome, fresh session:
  1. Open `https://www.tmspl.com/` → server redirects (302) to `/en-us/` – language shows *English-US*.
  2. Menu: About Us → Company (`/en-us/company-en/`).
  3. Click the TM Systems logo (its link is always `/`).
  4. Result: `https://www.tmspl.com/` is now served **without** the redirect → English-UK home,
     language shows *English-UK*; the menu then leads to UK pages (`/vision/`, `/products/clubsoft/` …).
  Expected: the logo keeps the visitor's language (`/en-us/`).
  Note: if the visit *starts* on an inner page (e.g. a product page), the logo click is redirected
  correctly – the language redirect only happens on the first visit to the home page.
  Evidence: `reports/bug-evidence/logo-bug-after-click.png`.
- The header "Contact Us" goes to `/en-us/contact-us/`, the Home "Get in Touch" to
  `/contactus/` – two different contact pages.
- About Us pages: the breadcrumb "Home" link is `https://www.tmspl.com` → English-UK home (same language bug as the logo).
- Leadership page: 9 of 14 leader photos have an empty alt text; the LinkedIn icons are named only "linkedin" (all 14 the same).
- Partners page: logo alt texts have typos ("paloato", "pholips", "Navidia", "adhua").
- **Customers** page: 180 of 185 customer logos have an empty alt text (screen readers skip them).
- **Events** page: the only event shown is *ONE Conference 2026, 6–7 Oct* – already past; two placeholder
  events ("Cybersecurity Summit 2026", "Cloud & DevOps Webinar") are in the page but hidden on every device.
- **Videos** page: YouTube players are blocked by Cookiebot until the visitor accepts *marketing* cookies –
  visitors who click Deny see no videos (only the title links to YouTube).
- **Numbers don't match**: Customers page says "12+ countries" and its meta description "200+ customers";
  the English-US Home counters say "22+ countries" and "1,000+ customers".
- **Blog**: 6 posts are in the "Uncategorized" category; Success Story has one story with no service
  (it does not appear under any filter).
- **Vacancies**: the counter always says "25 positions found" – only 5 jobs are listed, and the number
  does not change when filtering (e.g. Netherlands shows 2 jobs, counter still 25).
- **Vacancies**: filter "Part Time" shows an empty list with no message ("no positions found") –
  the visitor sees a blank area.
- **Vacancies**: "Databricks Engineer" and "Sales Development Executive" cards show an empty experience line.
- **Job pages** (`/en-us/vacancies/...`): no meta description (SEO).
- **Culture** page has no H1 ("Culture" is an H2) (SEO).
- **Language switcher on Home**: choosing *English-UK* does nothing – it links to `/`, which the server
  redirects (302) back to `/en-us/`. Visitors on the Home page cannot switch to English-UK. (Works on other pages.)
- **Logo in every language** links to `https://www.tmspl.com` (English-UK home): French, Dutch, Spanish and
  English-US visitors are switched to English when they click the logo.
- **Dutch menu** shows the French word **"Carrières"** (all other Dutch menu items are Dutch).
- Page titles use two styles: "Company | TM Systems" (English) vs "Entreprise - TM Systems" (FR/NL/ES).
- **Accessibility (axe, WCAG 2.1 AA) – on every page:** the dark-mode button and the accessibility button in the header have
  no name (a screen reader says only "button"); two blocks put `aria-label` on a plain `<div>`; small coloured texts have too
  little contrast (e.g. orange #ad6d00 on #fef4e4 = 3.9:1, needs 4.5:1); the Privacy Policy link in the footer form looks like
  normal text (1.4:1, needs 3:1).
- **Accessibility – Vacancies (critical):** the Location / Type filters have no label – a screen reader cannot tell what they are.
- **Accessibility – product pages:** two buttons with no text that contain another clickable element; ClubSoft video has no title.
- **Accessibility – 9 service pages:** the related-posts carousel image links have no text (Data Engineering, DevOps, Managed
  Infrastructure, Mobile App, Process Outsourcing, Software Engineering, Social Media, UI/UX, Website Development).
- **Accessibility – Blog:** "Load More" button's spoken name differs from its visible text.
- **Footer, Dutch: WhatsApp "+91 9909348410" goes to the wrong number** – the link is `phone=319909348410`
  (+31 Netherlands instead of +91 India). Dutch visitors who tap it reach a wrong / non-existing number.
- **Footer form, Dutch:** the service list has 19 services – *DPDP Compliance* and *Social Media Marketing* are missing.
- **Footer form, Spanish:** the service and product lists are in English ("Select a service", "Website Development Services" …).
- **Footer form, French:** the e-mail field is a plain text field (`type=text`): the browser does not check the e-mail format
  and phones do not show the @ keyboard.
- **Footer form, Dutch + Spanish:** the e-mail field is not marked as required, although its label has a *.
  (Whether the server still requires it can only be checked by sending the form – needs a staging site.)
- **Footer form, all languages:** "Which Service?*" has a * but is not marked as required.
- Footer form, FR/NL/ES: the options "Service" / "Product" in *I'm interested in* are not translated.
- Footer, French: the consent text link reads "Politique de confidentialité." (dot inside the link); Spanish bottom link
  says "Privacidad y Política" while the consent text says "Política de Privacidad".
- Footer Recent Insights differ per language: EN-US newest post is 8 Nov 2025, FR/NL/ES show it dated 25 May 2026, EN-UK shows 1 Jul 2026 posts.
- **Sitemap is out of date** (`/sitemap_index.xml`, made with a free online generator, lastmod 21 Jan 2025):
  of 86 addresses, 15 answer **404** (e.g. `/cybersecurity/`, `/mobile-apps/`, `/terms-conditions/`, 5 old events,
  6 success stories) and 6 **redirect to an image** instead of a page (e.g. `/bim-and-mep/` → `BIM-MEP.svg`,
  `/success-stories/rolex-rings/` → `Rolex-Rings.jpg`). 47 more only work through a redirect. Google reads this file,
  so it should be regenerated (Yoast can make it automatically). Full list in `src/data/links.ts`.
- Links inside the site itself: **no broken links found** (4 Dec 2026: ~870 links and images on 78 pages).
- Home "Our Services" section shows 20 services; the menu has 21 (DPDP Compliance missing on Home).

---

## 8. Git workflow

```powershell
git status                      # .env.prod must NOT appear
git add .
git commit -m "Describe what you added"
```

Push to GitHub/Azure DevOps later; for GitHub Actions add a repository secret
`BASE_URL` = `https://www.tmspl.com`.

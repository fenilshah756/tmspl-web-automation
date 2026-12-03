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
│   │   └── services.ts     #   What We Do module (+ known issues per page)
│   └── pages/              # Page Objects: locators + actions per page
│       ├── BasePage.ts     # shared: open page, cookie banner, links,
│       │                   #   images without alt, console errors (own site only)
│       ├── HomePage.ts
│       ├── ContactPage.ts
│       ├── ProductPage.ts  # one object for all product pages
│       └── ServicePage.ts  # one object for all service pages
├── tests/
│   ├── smoke/              # @smoke  – quick checks, run on every change
│   │   ├── pages.spec.ts
│   │   └── home.spec.ts
│   ├── contact/            # @regression – full module checks
│   │   └── contact-form.spec.ts
│   ├── products/
│   │   └── products.spec.ts
│   └── services/
│       └── services.spec.ts
└── reports/html/           # HTML report after a run (not committed)
```

**Golden rules**

1. Tests never contain URLs, texts or numbers → they come from `src/data`.
2. Tests never contain locators → they come from `src/pages`.
3. The base URL comes from `.env.<env>` → never typed in code.
4. Every test title starts with a case ID (`TC-CU-003 ...`).
5. **Live site:** never click *Submit* on a real form – it e-mails the sales team.
   (The form is also protected by Cloudflare Turnstile, so a real submit needs staging.)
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
| `npm test` | All tests, desktop + mobile |
| `npm run test:smoke` | Only `@smoke` tests |
| `npm run test:regression` | Only `@regression` tests |
| `npm run test:desktop` | Desktop browser only |
| `npm run test:headed` | Desktop, browser visible on screen |
| `npm run test:ui` | Interactive UI mode – best for learning and debugging |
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

Products checked: ClubSoft, UniSys, GreenDots, Waste Hero (list in `src/data/products.ts`).
Services checked: all 21 in the What We Do menu (list in `src/data/services.ts`).
TC-SV-001…007 are **steps inside one test per service** (open the HTML report to see each step).
Each test runs on **desktop** and **mobile** (Pixel 7) → 138 runs in total (~5 min).

**Known issues:** a page with a known bug lists it in its data file (`knownIssues`).
The test then checks the bug is *still there* and shows a "known issue" label in the report.
When developers fix it, that step fails with "seems FIXED … remove it" → delete it from the list.

**Console errors:** only errors coming from www.tmspl.com count. Third-party tools
(HubSpot chat, analytics, Cookiebot) log their own errors that our team cannot fix.

### Next modules to automate (backlog)

1. ~~Products~~ ✅ done 3 Dec 2026
2. ~~What We Do – all service pages~~ ✅ done 3 Dec 2026
3. Footer newsletter form – fields and validation (no submit on live)
4. Mobile hamburger menu
5. Language switcher (English-US, Français, Nederlands, Español, English-UK)
6. Broken-link check across all pages
7. Accessibility scan (`@axe-core/playwright`)
8. Contact form submit + validation messages – **needs a staging site**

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

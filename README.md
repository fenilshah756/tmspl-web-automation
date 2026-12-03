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
│   ├── data/siteData.ts    # ALL expected values (URLs, texts, limits)
│   └── pages/              # Page Objects: locators + actions per page
│       ├── BasePage.ts     # shared: open page, close cookie banner, links
│       ├── HomePage.ts
│       └── ContactPage.ts
├── tests/
│   ├── smoke/              # @smoke  – quick checks, run on every change
│   │   ├── pages.spec.ts
│   │   └── home.spec.ts
│   └── contact/            # @regression – full module checks
│       └── contact-form.spec.ts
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

Each test runs on **desktop** and **mobile** (Pixel 7) → 32 runs.

### Next modules to automate (backlog)

1. Products – each product page opens (ClubSoft, UniSys, GreenDots, Waste Hero; TicketBoard is an external site)
2. What We Do – all service pages open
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

---

## 8. Git workflow

```powershell
git status                      # .env.prod must NOT appear
git add .
git commit -m "Describe what you added"
```

Push to GitHub/Azure DevOps later; for GitHub Actions add a repository secret
`BASE_URL` = `https://www.tmspl.com`.

# TM Systems Website – UI Automation

Playwright + TypeScript tests for **https://www.tmspl.com**.
This is a stand-alone project. It has nothing to do with Eco / Ecosoft.

---

## 1. What is in this project

```
tmspl-web-automation/
├── .env.example            # list of settings (no values) – committed
├── .env.prod               # real settings for the live site – NOT committed
├── .github/workflows/      # GitHub Actions: not in use (site firewall blocks GitHub), see section 8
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
│   │   ├── translations.ts #   translated pages: language codes, known issues per page + language
│   │   ├── headerTools.ts  #   dark mode + accessibility toolbar: switches, colours, texts per language
│   │   ├── cookies.ts      #   cookie banner: buttons, categories, video page, language known issues
│   │   ├── contentPages.ts #   stories, posts, legal pages, 404 page: minimum words, known issues
│   │   ├── consoleErrors.ts #  console errors we do NOT fail on (third-party, blamed on our page)
│   │   ├── visual.ts       #   visual comparison: pages, masked/hidden moving parts, allowed difference
│   │   ├── seoSpeed.ts     #   SEO rules (title/description length), speed limits, known issues per page
│   │   └── navigation.ts   #   every menu journey (Home > menu > page)
│   ├── components/
│   │   ├── MainMenu.ts     # the header menu: desktop drop-downs + mobile ☰
│   │   ├── LanguageSwitcher.ts # language drop-down at the top right
│   │   ├── HeaderTools.ts  # dark-mode button + accessibility toolbar
│   │   ├── CookieBanner.ts # Cookiebot banner + the small cookie icon (consent widget)
│   │   └── Footer.ts       # the footer (read only: no submit, no Book a Meeting click)
│   ├── helpers/
│   │   ├── linkChecker.ts  # reads links/images from a page and checks each address (read only)
│   │   └── pageFacts.ts    # reads title, H1, description, share image, canonical … from a page's HTML
│   └── pages/              # Page Objects: locators + actions per page
│       ├── BasePage.ts     # shared: open page, cookie banner, links,
│       │                   #   images without alt, console errors (own site only,
│       │                   #   minus the known ones in data/consoleErrors.ts)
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
│   ├── translations/
│   │   └── translated-pages.spec.ts  # FR / NL / ES / UK version of every menu page
│   ├── header/
│   │   └── header-tools.spec.ts      # dark mode + accessibility toolbar
│   ├── cookies/
│   │   └── cookie-banner.spec.ts     # Deny / Allow selection / Allow all and what each one loads
│   ├── content/
│   │   └── content-pages.spec.ts     # every success story, blog post, legal page, 404 page
│   ├── seo/
│   │   └── seo-speed.spec.ts         # SEO basics of every menu page, robots.txt, speed per page
│   ├── visual/
│   │   ├── visual.spec.ts            # @visual – pictures of key pages compared with references
│   │   └── visual.spec.ts-snapshots/ #   the reference pictures (per page, screen, operating system)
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
| `npm run test:all` | **Everything in one go**: every module + site tour, desktop + mobile, + Edge smoke, 692 tests: 541 run, 151 skipped (~40 min). Then `npm run report` |
| `npm run test:all:desktop` | Everything in one go, desktop only (~5 min) |
| `npm test` | All tests, desktop + mobile + Edge smoke (except the long site tour and the visual comparison) |
| `npm run test:links` | **Broken-link check** only (desktop, ~6 min) |
| `npm run test:a11y` | **Accessibility scan** only (desktop, ~2.5 min). Open the report: each test has `axe-results.json` with every problem found |
| `npm run test:seo` | **SEO basics + page speed** only (desktop, ~1.5 min). Each speed test shows the measured times in the report |
| `npm run test:visual` | **Visual comparison** only (desktop + mobile, ~1 min). On a failure the report shows expected / actual / diff pictures |
| `npm run test:visual:update` | Make new reference pictures – only after an **intended** design change (look at them before committing) |
| `npm run test:browsers` | Smoke tests in **Microsoft Edge** (already on every Windows PC) |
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
| TC-AB-009 | About Us | Breadcrumb "Home" lands on the English-US home – per page | @regression |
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
| TC-LS-003 | Languages | Logo on a page in language X goes to the Home page in language X (**known issue** for FR, NL, ES, UK: they land on English-US) | @regression |
| TC-LS-004 | Languages | Dutch menu fully in Dutch (**known issue**: "Carrières") | @regression |
| TC-FT-001…010 | Footer | Per language (US, UK, FR, NL, ES): headings, Book a Meeting address (never clicked), enquiry form labels / required fields / e-mail + phone type / button (never submitted), Product + Service lists, WhatsApp / phone / e-mail links, social links, offices, Recent Insights in the same language, certification badges, legal links + © current year. **Known issues**: NL WhatsApp, NL + ES service list, FR + NL + ES e-mail field, Service not required | @regression |
| TC-FT-011 | Footer | Choosing Service / Product in the footer form shows the right list (choosing only) | @regression |
| TC-A11Y-001 | Accessibility | axe-core scan (WCAG 2.1 A + AA) of every menu page (40) + Home in 5 languages. Fails on any **new** problem (rule, impact, elements, help link in the message). Cookie banner + HubSpot chat skipped (third party). **Known issues** per page in `src/data/accessibility.ts` | @regression |
| TC-BL-001 | Broken links | Home page incl. top menu and footer: every link and image answers (no 404/500, page links do not open an image file) | @regression |
| TC-BL-002 | Broken links | One test per menu (About Us, Products, What We Do, Showcase, Careers, Contact Us): open every page, check every link and image in the page content | @regression |
| TC-BL-003 | Broken links | Pages linked only from the footer (privacy, cookies, terms, HTML site map, latest posts …) – read from the footer, so new footer links are included | @regression |
| TC-BL-004 | Broken links | Every address in `sitemap_index.xml` opens a page (**known issues**: 15 answer 404, 6 open an image) | @regression |
| TC-TR-001 | Translated pages | Per menu page (40) + Home: the French, Dutch, Spanish and English-UK version (found via `hreflang`) opens, has the right page language, switcher label and translated menu, one translated H1, a title and meta description, a link back to English-US, no broken images, no own-site console errors. **Known issues** in `src/data/translations.ts` | @regression |
| TC-HT-001 | Header tools | Dark mode switches on, the next page opens dark, switches off again | @regression |
| TC-HT-002 | Header tools | Accessibility toolbar opens and closes with × (**known issue**: Esc does not close it) | @regression |
| TC-HT-003 | Header tools | Every accessibility switch (keyboard, animations, contrast, bigger/smaller text, readable font, mark titles, underline links) changes the page and can be switched off | @regression |
| TC-HT-004 | Header tools | A switched-on option is remembered after reloading the page | @regression |
| TC-HT-005 | Header tools | Toolbar texts per language (**known issues**: FR "Contrast", NL + ES in English) | @regression |
| TC-CK-001…006 | Cookie banner | First visit shows the banner (3 buttons, 4 categories); **Deny** = only necessary cookies and videos stay blocked; **Allow all** = videos + chat load; **Allow selection** = only the chosen category; the cookie icon lets visitors change their choice; Details tab lists every cookie (**known issue**: 18 "Unclassified") | @regression |
| TC-CK-007 | Cookie banner | Banner language on FR / NL / ES pages (**known issue**: always English) | @regression |
| TC-CP-001 | Content | Every success story (read from the Success Story page): opens, one H1, description, share image, canonical, ≥ 120 words, images have alt | @regression |
| TC-CP-002 | Content | Every blog post (read from the Blog page): same checks, ≥ 300 words, publish date | @regression |
| TC-CP-003 | Content | Legal pages in 5 languages (site map, privacy, cookies, terms – from the footer data): open, right language, description, H1, real content | @regression |
| TC-CP-004 | Content | Cookie Policy shows Cookiebot's automatic cookie list (**known issue**: it does not) | @regression |
| TC-CP-005 | Content | "Page not found" in 5 languages: server answers 404, menu + footer, friendly message, button home (**known issues**: no H1, English only, button goes to /en-us/) | @regression |
| TC-SEO-001 | SEO | Every menu page (41): opens, not `noindex`, canonical = itself, title 10–60 characters, description 50–160, share image (og:image), one H1, images have alt. **Known issues** in `src/data/seoSpeed.ts` | @regression |
| TC-SEO-002 | SEO | `robots.txt` lets Google in and names the sitemap; the sitemap opens and lists pages | @regression |
| TC-SPD-001 | Speed | Per menu page, empty cache (first visit): server answers ≤ 4 s, loaded ≤ 8 s, ≤ 4 MB, ≤ 230 files. Measured values are shown in the report (**known issues**: Success Story 7 MB, Customers 5 MB) | @regression |
| TC-VIS-001 | Visual | Picture of the top of the page and of the footer for Home, Company, ClubSoft, Agentic AI, Vacancies, Contact Us, French Home, compared with the reference (max 2 % different pixels). Moving parts (carousels, counters, videos, Cloudflare box, Recent Insights, chat, cookie icon) are masked or hidden | @visual |
| TC-HM / TC-SM (edge) | Other browsers | The smoke tests also run in **Microsoft Edge**. Firefox + Safari (WebKit): see `playwright.config.ts` (one-time download needed) | @smoke |
| TC-TOUR-001 | Site tour | One continuous visit: open tmspl.com → menu → page → Back → next page … all 41 pages, then logo check (known issue) | @tour |
| TC-NV | Navigation | **Journey per menu page:** open tmspl.com → click menu (desktop drop-down / mobile ☰) → click page → right URL, no error page, right H1 – 41 journeys: About Us (5), Products (4 + TicketBoard in new tab), What We Do (21), Showcase (6), Careers (3), Contact Us | @regression |

Products checked: ClubSoft, UniSys, GreenDots, Waste Hero (list in `src/data/products.ts`).
Services checked: all 21 in the What We Do menu (list in `src/data/services.ts`).
TC-SV-001…007 and TC-AB-001…013 are **steps inside one test per page** (open the HTML report to see each step).
Each test runs on **desktop** and **mobile** (Pixel 7), smoke tests also on **Edge** → 692 tests with `npm run test:all` (~40 min).
The live site gets slow under this load: a few menu tests may fail with "drop-down opens" in the full run but pass when the folder is run alone (7 Dec 2026: 5 of 41 failed in the full run, 41/41 passed alone).
Broken-link, accessibility, translation, content and SEO/speed tests run on **desktop only** (their 151 mobile copies show as *skipped*: same result on a phone).

**Accessibility – how to read it:** axe-core checks each page against WCAG 2.1 AA (the European Accessibility Act / ADA level).
The test compares **rule names**, not counts (counts change with animations). A new rule on a page = failure, with a
link to Deque's explanation. A known rule that disappears = "KNOWN ISSUE seems FIXED" → remove it from the data file.
axe finds about half of all accessibility problems; keyboard use and screen-reader wording still need a manual check.
Before scanning, the test waits until every carousel is built (their arrows become buttons only 1.5–3 s after load).
The inside of embedded frames (Figma prototype, YouTube, HubSpot chat, Cloudflare, Cookiebot) is **not** scanned – other
companies make it; the frame itself is checked (e.g. ClubSoft: Figma frame has no title). Fixed 7 Dec 2026: ClubSoft was flaky.

**Visual comparison – how it works:** the first run (`npm run test:visual:update`) saves reference pictures in
`tests/visual/visual.spec.ts-snapshots/`. Every later run takes new pictures and compares them pixel by pixel; more than
2 % different = failure, and the report shows *expected / actual / diff* (changed pixels in red). Before the picture the test
switches off animations, shows all "fade in" parts, hides the chat bubble, cookie icon and sticky menu, and leaves out parts
that change by themselves (Cloudflare box, Recent Insights). Pictures depend on the operating system: Windows references
are used on Windows only. The visual test is **not** part of `npm test` (a design change would fail it) – run it on purpose.

**Speed – how to read it:** each test opens the page in a fresh browser (empty cache, like a first-time visitor on the
office network) and shows *first byte / loaded / MB / files* in the report. The limits are generous on purpose: they catch a
page that suddenly becomes much slower or heavier, not small day-to-day changes. For a full Google score use PageSpeed Insights.

**Broken links – how they are judged** (settings in `src/data/links.ts`):
- Our site: any answer 400 or higher = broken; a page link that ends on an image/PDF = broken.
- Other websites: only 404/410 = broken. LinkedIn, Instagram, Google Maps … often refuse robots (403/429/999 or
  no answer) → shown as a `link unchecked` note in the report, **not** a failure. Check those by hand if needed.
- LinkedIn links that refuse the quick check are opened in a separate browser tab, up to 4 tries 10 s apart on 429 (nothing is clicked):
  "Page not found" / 404 there = **broken** (e.g. a removed job post on Vacancies, 10 Dec 2026). Hosts in
  `linkCheck.browserRecheck` in `src/data/links.ts`.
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
13. ~~Translated pages (FR / NL / ES / UK of every menu page)~~ ✅ done 7 Dec 2026
14. ~~Header tools (dark mode, accessibility toolbar)~~ ✅ done 7 Dec 2026
15. ~~Cookie banner choices~~ ✅ done 7 Dec 2026
16. ~~Content pages (stories, posts, legal, 404)~~ ✅ done 7 Dec 2026
17. ~~Visual comparison of key pages~~ ✅ done 7 Dec 2026
18. ~~SEO basics + page speed~~ ✅ done 7 Dec 2026
19. ~~Other browsers~~ ✅ Edge done 7 Dec 2026 (Firefox / Safari ready, need a one-time download)
20. Contact form submit + validation messages – **needs a staging site**
21. Job pages, French / Dutch / Spanish blog posts and success stories – only English-US is checked in depth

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
  Note (re-checked 7 Dec 2026): if the visit *starts* on a language page (`/en-us/…`, `/fr/`, `/nl/`, `/es/`,
  English-UK `/company/`), `/` is redirected to `/en-us/`. So French, Dutch, Spanish and English-UK visitors
  land on the **English-US** home (TC-LS-003); English-US visitors land correctly.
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
- **Translated pages:** Spanish *Mobile App Development* has two H1s; Spanish *UI/UX* has no H1; *Social Media Marketing* has
  no meta description in French, Spanish and English-UK too; the English-UK Home is redirected to `/en-us/`.
- **Dark mode** is remembered, but switched on 1–3 s after each page loads → a white flash on every page for dark-mode visitors.
- **Accessibility toolbar:** Esc does not close it; French shows "Contrast" untranslated; Dutch and Spanish toolbars are fully English.
- **Cookie banner:** in English on every language (French, Dutch, Spanish visitors too); 18 cookies are "Unclassified" (should be
  given a category in Cookiebot); *Allow all* loads the YouTube videos and HubSpot chat; *Allow selection* and the
  "Change your consent" icon work correctly.
- **Cookie Policy** pages do not show Cookiebot's automatic cookie list, so the policy does not stay up to date by itself.
- **HTML site map** page has no H1 in French, Dutch and Spanish.
- **Page not found (404):** answers 404 correctly, but has no H1, is in English on every language, "Go to Homepage" always goes
  to `/en-us/` (also for UK / FR / NL / ES visitors), and says "Use the links below" with only one link.
- Success stories (47) and blog posts (27): all have a heading, description, share image and real content.
- **No share image (og:image)** on 16 menu pages – LinkedIn / Facebook show no picture when shared: Vision, Values, Data Engineering,
  Dynamics 365, DPDP Compliance, GIS, IT Cybersecurity, Managed Infrastructure, Power BI, Social Media Marketing, Success Story,
  Blog, Events, Videos, Industries, Vacancies.
- **OT Cybersecurity** meta description is 165 characters – Google cuts it off (about 160).
- **Page weight (first visit):** Success Story downloads **7.1 MB** and Customers **5.2 MB / 214 files** (other pages 1.3–3.6 MB).
  Home: server answers after about 3 s on a first visit (other pages 1–2.5 s).
- Page titles use two separators: "Company | TM Systems" and "Agentic AI - TM Systems".

---

## 8. Git workflow

```powershell
git status                      # .env.prod must NOT appear
git add .
git commit -m "Describe what you added"
git push                        # send the commits to GitHub
```

**Where tests run:** on the office PC (`npm test`, `npm run test:all` …). The code is stored on GitHub
(https://github.com/fenilshah756/tmspl-web-automation, **public**: no passwords or secrets in this project, ever).

**GitHub Actions is not used for testing:** the site's Sucuri firewall answers GitHub's servers (cloud, USA) with a
robot check (HTTP 307 *You are being redirected*), so tests that check the page answer fail there. The office PC gets
the real page. The workflow only runs when started by hand (*Actions > Playwright Tests > Run workflow*); its step
*How does the site answer GitHub?* shows whether the firewall still blocks GitHub. Testing on GitHub would need a
staging site without the firewall (also needed for the Contact-form submit tests).

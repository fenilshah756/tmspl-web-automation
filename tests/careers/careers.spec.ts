import { test, expect } from '@playwright/test';
import { CareersPage } from '../../src/pages/CareersPage';
import { careersPages, vacancies, benefits, culturePerks, CareersKnownIssue } from '../../src/data/careers';

// LIVE WEBSITE: these tests only READ the pages.
// "Apply Now" is an e-mail link - its address is checked, it is NEVER clicked.

const vacanciesPage = careersPages.find((p) => p.name === 'Vacancies')!;
const hasIssue = (issues: CareersKnownIssue[] | undefined, issue: CareersKnownIssue) => issues?.includes(issue) ?? false;

// ---------- Checks that every Careers page gets (one test per page, steps inside) ----------
for (const data of careersPages) {
  test(`Careers - ${data.name} @regression`, async ({ page }) => {
    const careers = new CareersPage(page);
    const consoleErrors = careers.collectConsoleErrors();

    await test.step('TC-CR-001 page opens with the right title', async () => {
      const response = await careers.goto(data.path);
      expect(response?.status(), 'HTTP status').toBe(200);
      await expect.soft(page).toHaveTitle(data.title);
    });

    await test.step('TC-CR-002 page has one H1 with the right text', async () => {
      if (hasIssue(data.knownIssues, 'no-h1')) {
        test.info().annotations.push({ type: 'known issue', description: `${data.name} page has no H1` });
        await expect.soft(careers.heading, `KNOWN ISSUE seems FIXED: ${data.name} now has an H1 - remove "no-h1" from src/data/careers.ts`)
          .toHaveCount(0);
        await expect.soft(careers.sectionHeading(data.heading), 'page title is shown').toBeVisible();
      } else {
        await expect.soft(careers.heading).toHaveCount(1);
        await expect.soft(careers.heading).toHaveText(data.heading);
      }
    });

    await test.step('TC-CR-003 meta description is present', async () => {
      await expect.soft(careers.metaDescription).toHaveAttribute('content', /.{50,}/);
    });

    await test.step('TC-CR-004 page is marked English-US and shows its sections', async () => {
      await expect.soft(page.locator('html')).toHaveAttribute('lang', 'en-US');
      for (const text of data.sectionHeadings) {
        await expect.soft(careers.sectionHeading(text), `heading "${text}"`).toBeVisible();
      }
    });

    await test.step('TC-CR-005 no browser console errors', async () => {
      expect.soft(consoleErrors, 'console errors').toEqual([]);
    });
  });
}

// ---------- Vacancies ----------
test.describe('Careers - Vacancies @regression', () => {
  let careers: CareersPage;

  test.beforeEach(async ({ page }) => {
    careers = new CareersPage(page);
    await careers.goto(vacanciesPage.path);
  });

  test('TC-CR-010 every job card shows title, department, location, type and links', async () => {
    const count = await careers.jobCards.count();
    expect(count, 'number of jobs').toBeGreaterThanOrEqual(vacancies.minimumJobs);

    for (let i = 0; i < count; i++) {
      const card = careers.jobCards.nth(i);
      const title = (await careers.jobTitleLink(card).innerText()).trim();
      await test.step(`Job "${title}"`, async () => {
        const detailHref = await careers.jobTitleLink(card).getAttribute('href');
        expect.soft(detailHref, 'title links to the job page').toContain(vacancies.detailPathStart);
        await expect.soft(careers.jobDetailsLink(card), 'View Details = same page').toHaveAttribute('href', detailHref!);
        await expect.soft(careers.jobDepartment(card), 'department').not.toBeEmpty();

        const locationValue = await card.getAttribute('data-location');
        const typeValue = await card.getAttribute('data-type');
        const location = vacancies.locations.find((l) => l.value === locationValue);
        const type = vacancies.types.find((t) => t.value === typeValue);
        expect.soft(location, 'location is a known filter value').toBeDefined();
        expect.soft(type, 'job type is a known filter value').toBeDefined();
        await expect.soft(careers.jobInfo(card).nth(0), 'location shown').toHaveText(location?.label ?? '?');
        await expect.soft(careers.jobInfo(card).nth(1), 'job type shown').toHaveText(type?.label ?? '?');

        // Apply Now opens the visitor's e-mail program - NOT clicked, only the address is checked.
        // The site leaves punctuation out of the subject (title "Identity and Access Analyst: L1" ->
        // subject "... Analyst L1", 14 Dec 2026), so the job name is compared on letters and numbers only.
        const applyHref = (await careers.jobApplyLink(card).getAttribute('href')) ?? '';
        const mailtoStart = `mailto:${vacancies.applyEmail}?subject=`;
        expect.soft(applyHref.startsWith(mailtoStart), `Apply Now e-mail goes to ${vacancies.applyEmail}: ${applyHref}`).toBe(true);
        const subject = decodeURIComponent(applyHref.slice(mailtoStart.length));
        expect.soft(subject.startsWith(vacancies.applySubjectPrefix), `Apply Now subject starts with "${vacancies.applySubjectPrefix}"`).toBe(true);
        const lettersAndNumbers = (text: string) => text.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
        expect.soft(lettersAndNumbers(subject.slice(vacancies.applySubjectPrefix.length)), 'Apply Now subject names this job')
          .toBe(lettersAndNumbers(title));
      });
    }
  });

  test('TC-CR-011 location filter shows only jobs in that location', async () => {
    const total = await careers.jobCards.count();
    for (const location of vacancies.locations) {
      await test.step(`Location "${location.label}"`, async () => {
        await expect(careers.locationFilter.locator(`option[value="${location.value}"]`)).toHaveText(location.label);
        const expected = await careers.jobCards.and(careers.page.locator(`[data-location="${location.value}"]`)).count();
        // Page scripts start a moment after load (Cookiebot), so retry until the filter works
        await expect(async () => {
          await careers.locationFilter.selectOption(location.value);
          await expect(careers.visibleJobCards).toHaveCount(expected, { timeout: 1_000 });
        }, `"${location.label}" filter is applied`).toPass({ timeout: 15_000 });
        const shown = await careers.attributeOfAll(careers.visibleJobCards, 'data-location');
        expect.soft(shown.every((l) => l === location.value), 'only jobs in this location').toBe(true);
      });
    }
    await test.step('"All Locations" shows every job again', async () => {
      await careers.locationFilter.selectOption('');
      await expect(careers.visibleJobCards).toHaveCount(total);
    });
  });

  test('TC-CR-012 job type filter shows only jobs of that type', async () => {
    const total = await careers.jobCards.count();
    for (const type of vacancies.types) {
      await test.step(`Type "${type.label}"`, async () => {
        await expect(careers.typeFilter.locator(`option[value="${type.value}"]`)).toHaveText(type.label);
        const expected = await careers.jobCards.and(careers.page.locator(`[data-type="${type.value}"]`)).count();
        await expect(async () => {
          await careers.typeFilter.selectOption(type.value);
          await expect(careers.visibleJobCards).toHaveCount(expected, { timeout: 1_000 });
        }, `"${type.label}" filter is applied`).toPass({ timeout: 15_000 });
      });
    }
    await test.step('"All Types" shows every job again', async () => {
      await careers.typeFilter.selectOption('');
      await expect(careers.visibleJobCards).toHaveCount(total);
    });
  });

  test('TC-CR-013 "positions found" counter matches the jobs shown', async () => {
    const shown = await careers.visibleJobCards.count();
    const counter = careers.resultCounter;
    if (hasIssue(vacanciesPage.knownIssues, 'counter-not-updated')) {
      test.info().annotations.push({ type: 'known issue', description: 'Counter does not match the jobs shown' });
      await expect.soft(counter, 'KNOWN ISSUE seems FIXED: counter now matches - remove "counter-not-updated" from src/data/careers.ts')
        .not.toHaveText(new RegExp(`^\\s*${shown} positions? found`));
    } else {
      await expect.soft(counter).toHaveText(new RegExp(`^\\s*${shown} positions? found`));
    }
  });

  test('TC-CR-014 every job page opens with its title and Apply Now', async ({ page }) => {
    const jobs: { title: string; href: string }[] = [];
    for (let i = 0; i < (await careers.jobCards.count()); i++) {
      const link = careers.jobTitleLink(careers.jobCards.nth(i));
      jobs.push({ title: (await link.innerText()).trim(), href: (await link.getAttribute('href'))! });
    }

    for (const job of jobs) {
      await test.step(`Job page "${job.title}"`, async () => {
        const response = await careers.goto(job.href);
        expect.soft(response?.status(), 'HTTP status').toBe(200);
        await expect.soft(careers.heading, 'H1').toHaveText(job.title);
        await expect.soft(page.locator('html')).toHaveAttribute('lang', 'en-US');
        // Only the address is checked - never clicked
        await expect.soft(page.locator('main a', { hasText: 'Apply Now' }).first(), 'Apply Now e-mail')
          .toHaveAttribute('href', new RegExp(`^mailto:${vacancies.applyEmail}\\?subject=`));
        if (hasIssue(vacanciesPage.knownIssues, 'vacancy-no-meta-description')) {
          test.info().annotations.push({ type: 'known issue', description: 'Job pages have no meta description' });
          await expect.soft(careers.metaDescription, 'KNOWN ISSUE seems FIXED: job page has a meta description - remove "vacancy-no-meta-description" from src/data/careers.ts')
            .toHaveCount(0);
        } else {
          await expect.soft(careers.metaDescription).toHaveAttribute('content', /.{50,}/);
        }
      });
    }
  });
});

// ---------- Culture and Benefits ----------
test('TC-CR-020 Benefits page lists every benefit @regression', async ({ page }) => {
  const careers = new CareersPage(page);
  await careers.goto(careersPages.find((p) => p.name === 'Benefits')!.path);
  for (const benefit of benefits) {
    await expect.soft(careers.listItems.filter({ hasText: benefit }), benefit).toBeVisible();
  }
});

test('TC-CR-021 Culture page lists the working conditions @regression', async ({ page }) => {
  const careers = new CareersPage(page);
  await careers.goto(careersPages.find((p) => p.name === 'Culture')!.path);
  for (const perk of culturePerks) {
    await expect.soft(careers.main.getByText(perk).first(), perk).toBeVisible();
  }
});

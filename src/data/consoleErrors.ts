// Browser console errors we already know about and have decided NOT to fail on.
//
// collectConsoleErrors() in src/pages/BasePage.ts already drops errors whose source
// file belongs to a third party (HubSpot, Google Analytics, Cookiebot ...).
// Some third-party errors still get through, because the browser blames OUR page
// for them: a blocked CORS call is reported against the page that made the call,
// not against the server that refused it. Those are the ones listed here.
//
// Only add an error our team cannot fix. Every entry must say WHY, and from WHEN,
// so a stale entry is easy to spot and remove later.
//
// Nothing is hidden: ignored errors are still collected and shown in the report as
// a "known console error" annotation on the test, so you can see when one stops
// happening - that is the moment to delete it from this list.

export type KnownConsoleError = {
  name: string; // short label shown in the test report
  match: RegExp; // tested against the whole collected line: "<message>  (at <source>)"
  reason: string; // why we do not fail on it
  seenSince: string; // first run it appeared in (YYYY-MM-DD)
};

export const knownConsoleErrors: KnownConsoleError[] = [
  {
    name: 'UserWay A/B beacon blocked by CORS',
    match: /api\.userway\.org\/api\/abn\/events/,
    reason:
      'The UserWay accessibility widget posts to its own A/B-testing endpoint, which answers ' +
      'the preflight without an Access-Control-Allow-Origin header. Chrome reports the blocked ' +
      'call against our page, so it looks like our error. Only UserWay can fix it. ' +
      'The beacon does not fire on every page load, which also made these tests flaky.',
    seenSince: '2026-12-14',
  },
];

// True when a collected console-error line matches one of the entries above.
export const matchKnownConsoleError = (line: string) =>
  knownConsoleErrors.find((known) => known.match.test(line));

import {
  test as base,
  type Browser,
  type BrowserContext,
  type Page,
  type TestInfo,
} from '@playwright/test';
import { BUILT_IN_DATE } from '../src/lib/currency';
import { EXAMPLE_TRIP } from '../src/lib/trip';

/*
 * The app asks a free rate service for today's rate. Tests never reach the
 * real service: every page gets a stand-in, so results don't depend on the internet or on
 * the day's rate. Without serveRates, the stand-in can't be reached, like a phone with a
 * bad connection, and the app uses its built-in rate.
 */

/** What each copy of the rate service answers: a rate, or 'down'. */
export interface FakeRates {
  first?: number | 'down';
  second?: number | 'down';
  /** The date in the rate file. The app ignores one older than its built-in rate. */
  date?: string;
}

interface RateWindow {
  fakeRates?: FakeRates;
  rateCalls?: string[];
}

/** Runs in the page before the app, and answers the app's requests for the rate. */
function standInForRateService() {
  const page = window as unknown as RateWindow;
  page.rateCalls = [];
  const realFetch = window.fetch.bind(window);

  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!url.includes('currency-api')) return realFetch(input, init);

    page.rateCalls?.push(url);
    const rates = page.fakeRates ?? {};
    const answer = url.includes('currency-api.pages.dev') ? rates.first : rates.second;
    if (answer === undefined || answer === 'down') {
      return Promise.reject(new TypeError('Failed to fetch'));
    }
    const file = { date: rates.date ?? '', inr: { usd: 0.0113, vnd: answer } };
    return Promise.resolve(
      new Response(JSON.stringify(file), { headers: { 'content-type': 'application/json' } }),
    );
  };
}

/** Runs in the page before the app, and puts documents on the phone once. */
function putOnPhone({ name, documents }: { name: string; documents: Record<string, unknown> }) {
  // Only on the first page, so what the app changes later isn't put back.
  if (localStorage.getItem(name) !== null) return;
  localStorage.setItem(name, 'yes');
  for (const [key, value] of Object.entries(documents))
    localStorage.setItem(`yatra.${key}`, JSON.stringify(value));
}

let puts = 0;

/** Puts documents on the phone, as if someone had typed them, before the next page opens. */
export async function onPhone(
  target: Page | BrowserContext,
  documents: Record<string, unknown>,
): Promise<void> {
  puts += 1;
  await target.addInitScript(putOnPhone, { name: `test.put-${puts}`, documents });
}

/** What the app has saved under a name, or null. */
export function saved<T = unknown>(page: Page, name: string): Promise<T | null> {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? 'null') as T | null,
    `yatra.${name}`,
  );
}

/** Switches the phone to the simple view. */
export async function useSimpleView(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('yatra.simple', 'yes'));
}

/**
 * Every phone starts with the Vietnam trip, from 5 to 17 December 2026, so tests can pick a day
 * of it. With `planned` off, it is a phone that has never opened the app.
 */
export const test = base.extend<{ planned: boolean }>({
  planned: [true, { option: true }],
  context: async ({ context, planned }, use) => {
    await context.addInitScript(standInForRateService);
    if (planned) await onPhone(context, { trip: EXAMPLE_TRIP });
    await use(context);
  },
});

/** Another phone in the same test, brand new. Close its context at the end of the test. */
export async function anotherPhone(browser: Browser, testInfo: TestInfo): Promise<BrowserContext> {
  const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, locale, baseURL } =
    testInfo.project.use;
  const context = await browser.newContext({
    ...(viewport ? { viewport } : {}),
    ...(userAgent ? { userAgent } : {}),
    ...(deviceScaleFactor ? { deviceScaleFactor } : {}),
    ...(isMobile !== undefined ? { isMobile } : {}),
    ...(hasTouch !== undefined ? { hasTouch } : {}),
    ...(locale ? { locale } : {}),
    ...(baseURL ? { baseURL } : {}),
  });
  await context.addInitScript(standInForRateService);
  return context;
}

/** Makes the stand-in rate service answer, from the next page this tab opens. */
export async function serveRates(page: Page, rates: FakeRates): Promise<void> {
  await page.addInitScript(
    (given) => {
      (window as unknown as RateWindow).fakeRates = given;
    },
    { date: BUILT_IN_DATE, ...rates },
  );
}

/** The addresses the app asked for the rate, since the page opened. */
export function rateCalls(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as RateWindow).rateCalls ?? []);
}

import { expect, type Page } from '@playwright/test';
import { EXAMPLE_DAYS } from '../src/content/example';
import { addDays } from '../src/lib/trip';
import { onPhone, serveRates, test } from './fixtures';
import { useGujarati } from './helpers';

// Takes the README's screenshots and puts them in docs/screenshots. It checks nothing by
// itself. Run it with: npm run screens. Every name, number, hotel and spend is made up. The
// phone numbers are from the range kept for films and books, so they reach nobody.

const IN_SAPA = new Date('2026-12-09T02:00:00Z');

const DAYS = Object.fromEntries(
  EXAMPLE_DAYS.map((plan, index) => [addDays('2026-12-05', index), plan]),
);

const spend = (
  at: number,
  date: string,
  note: string,
  category: string,
  local: number,
  payment = 'cash',
) => ({
  kind: 'spend',
  date,
  at,
  note,
  local,
  rate: 280,
  home: Math.round(local / 2.8) / 100,
  category,
  payment,
  before: false,
  receipt: false,
});

const PHONE = {
  days: DAYS,
  hotels: {
    sapa: { name: 'Example Mountain Lodge', address: '5 Example Road\nSa Pa, Lào Cai' },
  },
  contacts: {
    people: [
      { name: 'Asha', phone: '+44 7700 900111', helper: true },
      { name: 'Dev', phone: '+44 7700 900122', helper: true },
    ],
    backupName: 'Nila',
    backupPhone: '+44 7700 900133',
  },
  spend: {
    budget: 3_00_000,
    entries: {
      a: {
        kind: 'spend',
        date: '2026-11-08',
        at: 1,
        note: 'Flights',
        home: 1_10_000,
        category: 'travel',
        payment: 'card',
        before: true,
        receipt: false,
      },
      b: { kind: 'cash', date: '2026-12-05', at: 2, note: '', local: 8_000_000 },
      c: spend(3, '2026-12-05', 'Dinner', 'food', 620_000),
      d: spend(4, '2026-12-06', 'Cable car', 'tickets', 3_600_000, 'card'),
      e: spend(5, '2026-12-07', 'Lunch', 'food', 480_000),
      f: spend(6, '2026-12-08', 'Fruit and water', 'food', 140_000),
    },
  },
};

async function capture(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  // Long enough for the entrance animations to settle.
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `docs/screenshots/${name}.png` });
}

test.describe('@screens', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(IN_SAPA);
    await serveRates(page, { first: 280 });
  });

  for (const { name, path } of [
    { name: 'today', path: '/' },
    { name: 'card', path: '/show/vegetarian' },
    { name: 'money', path: '/money' },
    { name: 'help', path: '/help' },
    { name: 'spend', path: '/spend' },
  ]) {
    test(name, async ({ page }) => {
      await onPhone(page, PHONE);
      await page.goto(path);
      await capture(page, name);
    });
  }

  test('gujarati', async ({ page }) => {
    await onPhone(page, PHONE);
    await useGujarati(page);
    await page.goto('/');
    await capture(page, 'gujarati');
  });

  test.describe('a new phone', () => {
    test.use({ planned: false });

    test('new-trip and italy', async ({ page }) => {
      await page.goto('/trip/new');
      await page.getByLabel('Name of the trip').fill('Italy in winter');
      await page.getByRole('button', { name: 'Somewhere else' }).click();
      await page.locator('#stop-0-name').fill('Rome');
      await page.locator('#stop-0-from').fill('2026-12-08');
      await page.locator('#stop-0-to').fill('2026-12-12');
      await page.locator('#stop-0-to').blur();
      await page.evaluate(() => window.scrollTo(0, 0));
      await capture(page, 'new-trip');
      await page.getByRole('button', { name: 'Make the trip' }).click();
      await expect(page.locator('.hero__big')).toHaveText('Rome');
      await capture(page, 'italy');
    });
  });
});

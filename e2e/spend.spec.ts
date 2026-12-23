import { expect, type Page } from '@playwright/test';
import { onPhone, saved, serveRates, test, useSimpleView } from './fixtures';
import { sidewaysOverflow, useGujarati, wordsMatching } from './helpers';

// The spend log, kept on the phone. A rate of 250 dong a rupee keeps the sums easy to follow.

test.beforeEach(async ({ page }) => {
  // Before the trip, when the budget and the cash plan both look ahead.
  await page.clock.setFixedTime(new Date('2026-12-01T03:00:00Z'));
  await serveRates(page, { first: 250 });
  await onPhone(page, { spend: { entries: {}, budget: 5_00_000 } });
});

/** Opens the spend log and waits until it has loaded. */
async function openLog(page: Page): Promise<void> {
  await page.goto('/spend');
  await expect(page.locator('.cash-now')).toBeVisible();
}

async function typeAmount(page: Page, digits: string): Promise<void> {
  const keys = page.locator('.sheet__keys');
  for (const digit of digits) await keys.getByRole('button', { name: digit, exact: true }).click();
}

const saveButton = (page: Page) => page.locator('.sheet__save');
const chip = (page: Page, name: string) => page.locator('.chip', { hasText: name });

interface SavedLog {
  entries: Record<string, Record<string, unknown>>;
  budget?: number;
}

async function savedEntries(page: Page) {
  return Object.values((await saved<SavedLog>(page, 'spend'))?.entries ?? {});
}

/** A made-up log. */
const LOG = {
  entries: {
    lunch: {
      kind: 'spend',
      date: '2026-12-06',
      at: 2,
      note: 'Lunch',
      local: 250_000,
      rate: 250,
      home: 1_000,
      category: 'tickets',
      payment: 'card',
      before: false,
      receipt: true,
    },
    atm: { kind: 'cash', date: '2026-12-06', at: 1, note: '', local: 5_000_000 },
    flights: {
      kind: 'spend',
      date: '2026-11-08',
      at: 0,
      note: 'Flights',
      home: 1_20_000,
      category: 'travel',
      payment: 'card',
      before: true,
      receipt: false,
    },
  },
  budget: 5_00_000,
};

test('a spend is added from Money in a few taps, and the budget counts it', async ({ page }) => {
  await page.goto('/money');
  await expect(page.locator('.rate__value')).toHaveText('₹400');

  // The budget sits at the top of Money, above the price pad.
  const card = page.locator('.spend-card');
  await expect(card.locator('.budget__big')).toHaveText('₹0');
  await expect(card.locator('.budget__spent')).toContainText('spent of ₹5,00,000');
  const cardBox = await card.boundingBox();
  const padBox = await page.locator('.deck-card--price').boundingBox();
  expect(cardBox?.y ?? 0).toBeLessThan(padBox?.y ?? 0);

  await card.locator('.spend-card__add').click();
  await expect(page).toHaveURL(/\/spend\/add$/);
  await expect(page.locator('.sheet__title')).toHaveText('Add a spend');

  // Not ready until there is an amount and what it was for.
  await expect(saveButton(page)).toHaveAttribute('aria-disabled', 'true');
  await typeAmount(page, '250000');
  await expect(page.locator('.sheet__amount')).toHaveText('250.000 đ');
  await expect(page.locator('.sheet__equal')).toHaveText('About ₹1,000');
  await expect(saveButton(page)).toHaveAttribute('aria-disabled', 'true');
  await chip(page, 'Food').click();
  await expect(chip(page, 'Food')).toHaveAttribute('aria-pressed', 'true');
  // Cash is the usual way to pay, so it starts chosen.
  await expect(page.locator('.segmented__option', { hasText: 'Cash' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.locator('.sheet__note').fill('Lunch at the market');
  await page.locator('.sheet__check input').check();
  await saveButton(page).click();

  // Back on Money, the budget has it.
  await expect(page).toHaveURL(/\/money$/);
  await expect(card.locator('.budget__big')).toHaveText('₹1,000');
  await expect(card.locator('.budget__left')).toContainText('a day for the');

  expect(await savedEntries(page)).toEqual([
    expect.objectContaining({
      kind: 'spend',
      local: 250_000,
      rate: 250,
      home: 1_000,
      category: 'food',
      payment: 'cash',
      before: false,
      receipt: true,
      note: 'Lunch at the market',
    }),
  ]);
});

test('a spend can be changed and deleted, and a card spend adds the card fee', async ({ page }) => {
  await openLog(page);
  await expect(page.locator('.section__lead', { hasText: 'No spends yet.' })).toBeVisible();

  await page.locator('.body > .button--primary', { hasText: 'Add a spend' }).click();
  await typeAmount(page, '120000');
  await chip(page, 'Travel').click();
  await page.locator('.segmented__option', { hasText: 'Card' }).click();
  await saveButton(page).click();

  // Back to the log it was opened from.
  await expect(page).toHaveURL(/\/spend$/);
  const entry = page.locator('.day-log .entry');
  await expect(entry).toHaveCount(1);
  await expect(entry.locator('.entry__name')).toHaveText('Travel');
  await expect(entry.locator('.entry__sub')).toHaveText('Card');
  await expect(entry.locator('.entry__amount .vi')).toHaveText('120.000 đ');
  await expect(entry.locator('.entry__rupees')).toHaveText('₹480');

  // ₹480, and about 4.13% on top for the Indian card.
  const breakdown = page.locator('.breakdown');
  await expect(breakdown.locator('li', { hasText: 'On the trip' })).toContainText('₹480');
  await expect(breakdown.locator('li', { hasText: 'Card fees' })).toContainText('₹20');
  await expect(page.locator('.masthead .budget__big')).toHaveText('₹500');

  // Changing it.
  await entry.click();
  await expect(page).toHaveURL(/\/spend\/edit\/.+/);
  await expect(page.locator('.sheet__title')).toHaveText('Change a spend');
  await expect(page.locator('.sheet__amount')).toHaveText('120.000 đ');
  await expect(chip(page, 'Travel')).toHaveAttribute('aria-pressed', 'true');
  await chip(page, 'Tickets and tours').click();
  await saveButton(page).click();
  await expect(page).toHaveURL(/\/spend$/);
  await expect(entry.locator('.entry__name')).toHaveText('Tickets and tours');
  expect((await savedEntries(page))[0]?.category).toBe('tickets');

  // Deleting it takes a second tap, so a slip doesn't lose anything.
  await entry.click();
  const remove = page.locator('.sheet__delete');
  await remove.click();
  await expect(remove).toHaveText('Sure? Tap again to delete');
  await expect(page).toHaveURL(/\/spend\/edit\/.+/);
  await remove.click();
  await expect(page).toHaveURL(/\/spend$/);
  await expect(entry).toHaveCount(0);
  await expect(page.locator('.section__lead', { hasText: 'No spends yet.' })).toBeVisible();
  expect(await savedEntries(page)).toEqual([]);
});

test('cash in hand follows cash got, cash spends and a count', async ({ page }) => {
  await openLog(page);
  const cash = page.locator('.cash-now__amount');
  await expect(cash).toHaveText('0 đ');

  await page.locator('.cash-now .button', { hasText: 'Got cash' }).click();
  await expect(page.locator('.sheet__title')).toHaveText('Got cash');
  // Cash got isn't spending, so there's nothing to choose.
  await expect(page.locator('.chips')).toHaveCount(0);
  await typeAmount(page, '5000000');
  await saveButton(page).click();
  await expect(cash).toHaveText('5.000.000 đ');
  await expect(page.locator('.cash-now__rupees')).toHaveText('About ₹20,000');

  await page.locator('.body > .button--primary', { hasText: 'Add a spend' }).click();
  await typeAmount(page, '250000');
  await chip(page, 'Food').click();
  await saveButton(page).click();
  await expect(cash).toHaveText('4.750.000 đ');

  // A card spend leaves the cash alone.
  await page.locator('.body > .button--primary', { hasText: 'Add a spend' }).click();
  await typeAmount(page, '900000');
  await chip(page, 'Shopping').click();
  await page.locator('.segmented__option', { hasText: 'Card' }).click();
  await saveButton(page).click();
  await expect(cash).toHaveText('4.750.000 đ');

  // Counting puts it right, when some cash wasn't entered.
  await page.locator('.cash-now .button', { hasText: 'Count cash' }).click();
  await typeAmount(page, '4000000');
  await saveButton(page).click();
  await expect(cash).toHaveText('4.000.000 đ');

  // Money shows it too.
  await page.goto('/money');
  await expect(page.locator('.spend-card__cash')).toHaveText('Cash in hand: 4.000.000 đ (₹16,000)');

  // The plan for each city, from the estimate until two trip days are logged.
  await openLog(page);
  await expect(page.locator('.city-cash')).toHaveCount(3);
  await expect(page.locator('.city-cash', { hasText: 'Sapa' })).toContainText(
    "Bring all of Sapa's cash with you.",
  );
  await expect(page.locator('.section__lead', { hasText: 'Estimate:' })).toContainText(
    '2.000.000 đ of cash a day',
  );
});

test('payments before the trip are in rupees, and the budget can be changed', async ({ page }) => {
  await openLog(page);

  await page.locator('.button', { hasText: 'Add a payment before the trip' }).click();
  await expect(page.locator('.sheet__title')).toHaveText('Paid before the trip');
  // Paid from home in rupees, by card, so there's no currency or cash to choose.
  await expect(page.locator('.segmented')).toHaveCount(0);
  await typeAmount(page, '120000');
  await expect(page.locator('.sheet__amount')).toHaveText('₹1,20,000');
  await chip(page, 'Travel').click();
  await page.locator('.sheet__note').fill('Flights');
  await saveButton(page).click();

  await expect(page).toHaveURL(/\/spend$/);
  await expect(page.locator('.breakdown li', { hasText: 'Paid before the trip' })).toContainText(
    '₹1,20,000',
  );
  await expect(page.locator('.masthead .budget__big')).toHaveText('₹1,20,000');
  // It's listed with the payments before the trip, not with the days of the trip.
  await expect(page.locator('.day-log')).toHaveCount(0);
  await expect(page.locator('.entry', { hasText: 'Flights' })).toBeVisible();

  expect(await savedEntries(page)).toEqual([
    expect.objectContaining({ kind: 'spend', home: 1_20_000, before: true, payment: 'card' }),
  ]);
  expect((await savedEntries(page))[0]).not.toHaveProperty('local');

  // The budget, from 5 lakh to 6 lakh.
  await page.locator('.breakdown a', { hasText: 'Change' }).click();
  await expect(page.locator('.sheet__amount')).toHaveText('₹5,00,000');
  const keys = page.locator('.sheet__keys');
  for (let press = 0; press < 6; press += 1) {
    await keys.getByRole('button', { name: 'Delete' }).click();
  }
  await typeAmount(page, '600000');
  await saveButton(page).click();
  await expect(page).toHaveURL(/\/spend$/);
  await expect(page.locator('.masthead .budget__spent')).toContainText('spent of ₹6,00,000');
  expect((await saved<SavedLog>(page, 'spend'))?.budget).toBe(6_00_000);
});

test('the price pad sends a price straight into the log', async ({ page }) => {
  await page.goto('/money');
  await expect(page.locator('.spend-card .budget__big')).toHaveText('₹0');

  await page.locator('.deck-card--price').click();
  const keys = page.locator('.pad__keys');
  for (const digit of '300000') {
    await keys.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.locator('.pad__done').click();
  await page.locator('.fair__item', { hasText: 'Taxi: Hanoi Old Quarter' }).click();

  await page.locator('.again--log').click();
  await expect(page).toHaveURL(/\/spend\/add\?d=300000&for=taxi-hanoi$/);
  await expect(page.locator('.sheet__amount')).toHaveText('300.000 đ');
  await expect(chip(page, 'Travel')).toHaveAttribute('aria-pressed', 'true');
  await saveButton(page).click();

  // Back to Money, where the price pad was opened.
  await expect(page).toHaveURL(/\/money$/);
  await expect(page.locator('.spend-card .budget__big')).toHaveText('₹1,200');
});

test('the simple view has no spend log, even with entries in it', async ({ page }) => {
  await onPhone(page, { spend: LOG });
  await useSimpleView(page);
  await page.goto('/money');
  await expect(page.locator('.rate__value')).toHaveText('₹400');
  await expect(page.locator('.spend-card')).toHaveCount(0);
  await page.goto('/spend');
  await expect(page.locator('.section__lead')).toContainText('simple view');
  await expect(page.locator('.entry')).toHaveCount(0);
  await expect(page.getByText('₹')).toHaveCount(0);
  await page.goto('/show/price?d=300000&for=taxi-hanoi');
  await expect(page.locator('.verdict')).toBeVisible();
  await expect(page.locator('.again--log')).toHaveCount(0);
});

const LANGUAGES = [
  { name: 'English', setUp: async () => {}, foreign: /[઀-૿]/ },
  { name: 'Gujarati', setUp: useGujarati, foreign: /[A-Za-z]/ },
];

for (const { name, setUp, foreign } of LANGUAGES) {
  test(`the log and its forms fit the narrowest phone, all in ${name}`, async ({ page }) => {
    await onPhone(page, { spend: LOG });
    await setUp(page);
    await page.setViewportSize({ width: 360, height: 800 });

    const SCREENS = [
      { path: '/money', ready: '.spend-card .budget__big' },
      { path: '/spend', ready: '.day-log .entry' },
      { path: '/spend/add', ready: '.chips' },
      { path: '/spend/add?kind=before', ready: '.chips' },
      { path: '/spend/add?kind=cash', ready: '.sheet__keys' },
      { path: '/spend/add?kind=budget', ready: '.sheet__keys' },
      { path: '/spend/edit/lunch', ready: '.sheet__delete' },
      { path: '/show/price?d=300000&for=taxi-hanoi', ready: '.again--log' },
    ];
    for (const { path, ready } of SCREENS) {
      await page.goto(path);
      await expect(page.locator(ready).first(), path).toBeVisible();
      expect(await sidewaysOverflow(page), path).toBeLessThanOrEqual(0);
      expect(await wordsMatching(page, foreign), path).toEqual([]);
    }

    // Save is always in reach on the form, without scrolling to the end first.
    await page.goto('/spend/add');
    const save = await page.locator('.sheet__save').boundingBox();
    expect((save?.y ?? 0) + (save?.height ?? 0)).toBeLessThanOrEqual(800);
  });
}

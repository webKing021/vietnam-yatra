import { expect, type Page } from '@playwright/test';
import { BUILT_IN_DATE } from '../src/lib/currency';
import { onPhone, rateCalls, serveRates, test } from './fixtures';
import { sidewaysOverflow, useGujarati, waitForOfflineCopy, wordsMatching } from './helpers';

// Money. The live rupee-to-dong rate, the price pad the seller types on, the
// fair-price check and the usual prices. The rate service is a stand-in, see fixtures.ts.

/** The morning of the day the built-in rate is from. */
const MORNING = new Date(`${BUILT_IN_DATE}T03:00:00Z`);
const MINUTE = 60_000;

/** Playwright's WebKit for Windows crashes if the page moves on mid-animation. */
async function settled(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-morphing');
}

function key(page: Page, name: string) {
  return page.locator('.pad').getByRole('button', { name, exact: true });
}

/** Types a price on the pad, one key at a time, as a seller would. */
async function typePrice(page: Page, keys: string[]) {
  for (const name of keys) await key(page, name).tap();
}

const done = (page: Page) => page.locator('.pad').getByRole('button', { name: 'Xong' });
const fairItem = (page: Page, name: string) =>
  page.locator('.fair__item').filter({ hasText: name });

test.describe('the live rate', () => {
  test('Money shows the rate the service gives today', async ({ page }) => {
    await serveRates(page, { first: 250 });
    await page.goto('/money');
    await expect(page.locator('.rate__value')).toHaveText('₹400');
    await expect(page.locator('.rate__date')).toHaveText('Live rate, just updated');
    // The 5 lakh note at the same rate.
    await expect(page.locator('.note__rupees').last()).toHaveText('₹2,000');
    expect(await rateCalls(page)).toHaveLength(1);
  });

  test('uses the second copy when the first does not answer', async ({ page }) => {
    await serveRates(page, { first: 'down', second: 250 });
    await page.goto('/money');
    await expect(page.locator('.rate__value')).toHaveText('₹400');
    const calls = await rateCalls(page);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toContain('currency-api.pages.dev');
    expect(calls[1]).toContain('cdn.jsdelivr.net');
  });

  test('ignores a rate that makes no sense', async ({ page }) => {
    await serveRates(page, { first: 27_224, second: 250 });
    await page.goto('/money');
    await expect(page.locator('.rate__value')).toHaveText('₹400');
  });

  test('uses the built-in rate when the service cannot be reached', async ({ page }) => {
    await page.clock.setFixedTime(MORNING);
    await page.goto('/money');
    await expect(page.locator('.rate__value')).toHaveText('₹356');
    await expect(page.locator('.rate__date')).toHaveText('Rate from 23 December');
    await expect(page.locator('.rate__date--old')).toHaveCount(0);
  });

  test('warns in amber when the rate is days old during the trip', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-06T03:00:00Z'));
    await onPhone(page, {
      rate: {
        perHome: 250,
        date: '2026-11-08',
        home: 'INR',
        local: 'VND',
        checkedAt: Date.parse('2026-11-08T03:00:00Z'),
      },
    });
    await page.goto('/money');
    await expect(page.locator('.rate__date--old')).toHaveText(
      'Rate from 8 November. Open the app with internet to update it.',
    );
  });

  test('asks again only once the rate is an hour old', async ({ page }) => {
    await page.clock.setFixedTime(MORNING);
    await serveRates(page, { first: 250 });
    await page.goto('/money');
    await expect(page.locator('.rate__value')).toHaveText('₹400');

    // The service now has a new rate, but half an hour on the phone keeps its own.
    await serveRates(page, { first: 200 });
    await page.clock.setFixedTime(MORNING.getTime() + 30 * MINUTE);
    await page.reload();
    await expect(page.locator('.rate__date')).toHaveText('Live rate, updated 30 minutes ago');
    await expect(page.locator('.rate__value')).toHaveText('₹400');
    expect(await rateCalls(page)).toHaveLength(0);

    await page.clock.setFixedTime(MORNING.getTime() + 61 * MINUTE);
    await page.reload();
    await expect(page.locator('.rate__value')).toHaveText('₹500');
    await expect(page.locator('.rate__date')).toHaveText('Live rate, just updated');
  });

  test('keeps the last rate in airplane mode', async ({ page, context }) => {
    await serveRates(page, { first: 250 });
    await page.goto('/money');
    await expect(page.locator('.rate__value')).toHaveText('₹400');
    await waitForOfflineCopy(page);

    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('.rate__value')).toHaveText('₹400');
    expect(await rateCalls(page)).toHaveLength(0);

    await page.goto('/show/price?d=150000');
    await expect(page.locator('.price__rupees')).toHaveText('₹600');
  });

  test('Manage shows the rate and how fresh it is', async ({ page }) => {
    await serveRates(page, { first: 250 });
    await page.goto('/manage');
    const row = page.locator('.row').filter({ hasText: 'Exchange rate' });
    await expect(row).toContainText('Live rate, just updated');
    await expect(row).toContainText('100.000 đ = ₹400');
  });
});

test.describe('the price pad', () => {
  test.beforeEach(async ({ page }) => {
    await serveRates(page, { first: 250 });
  });

  test('the seller types a price in Vietnamese, and the family sees it in rupees', async ({
    page,
  }) => {
    await page.goto('/show/price');
    await expect(page.locator('.pad__ask .fullcard__vi')).toHaveText('Bao nhiêu tiền?');
    await expect(page.locator('.pad__ask .fullcard__detail')).toHaveText(
      'Vui lòng nhập giá vào đây.',
    );
    await expect(page.locator('.pad__amount')).toHaveText('0');
    await expect(page.locator('.reply')).toHaveCount(0);

    await typePrice(page, ['1', '5', '000']);
    await expect(page.locator('.pad__amount')).toHaveText('15.000');
    await typePrice(page, ['0']);
    await expect(page.locator('.pad__amount')).toHaveText('150.000');
    await page.locator('.pad').getByRole('button', { name: 'Xóa' }).tap();
    await expect(page.locator('.pad__amount')).toHaveText('15.000');
    await typePrice(page, ['0']);

    await done(page).tap();
    await expect(page).toHaveURL('/show/price?d=150000');
    await expect(page.locator('.price__rupees')).toHaveText('₹600');
    await expect(page.locator('.price__lakhs')).toHaveText('1.5 lakh dong');
    await expect(page.locator('.result__said')).toHaveText('Their price: 150.000 đ');
    await expect(page.locator('.fullcard--price')).toHaveClass(/fullcard--info/);
  });

  test('a price under 1.000 đ is refused with a hint in Vietnamese', async ({ page }) => {
    await page.goto('/show/price');
    await expect(done(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('.pad__hint')).toBeEmpty();

    await typePrice(page, ['5', '0']);
    // Greyed out, but a finger can still tap it, and the hint says why nothing happens.
    await done(page).tap({ force: true });
    await expect(page).toHaveURL('/show/price');
    await expect(page.locator('.pad__hint')).toHaveText(
      'Vui lòng nhập đủ giá, ví dụ 50.000 (không phải 50).',
    );

    await typePrice(page, ['000']);
    await expect(page.locator('.pad__hint')).toBeEmpty();
    await expect(done(page)).not.toHaveAttribute('aria-disabled');
    await done(page).tap();
    await expect(page).toHaveURL('/show/price?d=50000');
  });

  test('Type again and the back button both return to the pad', async ({ page }) => {
    await page.goto('/show');
    await page.getByRole('link', { name: /How much/ }).tap();
    await expect(page).toHaveURL('/show/price');
    await settled(page);

    await typePrice(page, ['9', '0', '000']);
    await done(page).tap();
    await expect(page.locator('.price__rupees')).toHaveText('₹360');
    await settled(page);
    await fairItem(page, 'Coffee or tea').tap();
    await expect(page).toHaveURL('/show/price?d=90000&for=coffee');

    await page.getByRole('button', { name: 'Type again' }).tap();
    await expect(page).toHaveURL('/show/price');
    await expect(page.locator('.pad__amount')).toHaveText('0');
    await settled(page);

    await typePrice(page, ['4', '0', '000']);
    await done(page).tap();
    await expect(page).toHaveURL('/show/price?d=40000');
    await settled(page);
    await page.goBack();
    await expect(page).toHaveURL('/show/price');
    await settled(page);
    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL('/show');
  });

  test('a price opened straight from its address types again on a fresh pad', async ({ page }) => {
    await page.goto('/show/price?d=150000');
    await page.getByRole('button', { name: 'Type again' }).tap();
    await expect(page).toHaveURL('/show/price');
    await expect(page.locator('.pad__amount')).toHaveText('0');
  });

  test('a broken price in the address shows the pad', async ({ page }) => {
    for (const price of ['50', 'abc', '15.000']) {
      await page.goto(`/show/price?d=${price}`);
      await expect(page.locator('.pad__amount'), price).toHaveText('0');
    }
  });

  test('Money opens the pad, and Back returns to Money', async ({ page }) => {
    await page.goto('/money');
    await page.getByRole('link', { name: /Ask the price/ }).tap();
    await expect(page).toHaveURL('/show/price');
    await settled(page);

    await typePrice(page, ['5', '0', '000']);
    await done(page).tap();
    await expect(page.locator('.price__rupees')).toHaveText('₹200');
    await settled(page);
    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL('/money');
  });

  test('the laundry answer leads to the pad', async ({ page }) => {
    await page.goto('/show/laundry?a=morning');
    await page.getByRole('link', { name: /Next card.*How much/ }).tap();
    await expect(page).toHaveURL('/show/price');
    await expect(page.locator('.pad__keys')).toBeVisible();
  });
});

test.describe('the fair-price check', () => {
  test.beforeEach(async ({ page }) => {
    await serveRates(page, { first: 250 });
  });

  for (const { dong, tone, words, next } of [
    { dong: 10_000, tone: 'yes', words: 'Cheaper than usual', next: 'Fine to pay.' },
    { dong: 30_000, tone: 'yes', words: 'A usual price', next: 'Fine to pay.' },
    {
      dong: 60_000,
      tone: 'check',
      words: 'A bit high',
      next: 'Ask for less, or try somewhere else.',
    },
    {
      dong: 90_000,
      tone: 'no',
      words: 'Too high',
      next: "Don't pay this much. Try somewhere else.",
    },
  ]) {
    test(`coffee at ${dong} đ: ${words}`, async ({ page }) => {
      await page.goto(`/show/price?d=${dong}`);
      await expect(page.locator('.verdict')).toHaveCount(0);
      await fairItem(page, 'Coffee or tea').tap();

      await expect(page).toHaveURL(`/show/price?d=${dong}&for=coffee`);
      await expect(page.locator('.fullcard--price')).toHaveClass(new RegExp(`fullcard--${tone}`));
      await expect(fairItem(page, 'Coffee or tea')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.verdict__words')).toHaveText(words);
      await expect(page.locator('.verdict__range')).toHaveText(
        'Usual price: 15.000–50.000 đ (₹60–200)',
      );
      await expect(page.locator('.verdict__next')).toHaveText(next);
      await expect(page.locator('.verdict')).toBeInViewport();
    });
  }

  test('says what a price is for, such as per kg', async ({ page }) => {
    await page.goto('/show/price?d=900000&for=taxi-hanoi');
    await expect(page.locator('.fullcard--price')).toHaveClass(/fullcard--no/);
    await expect(page.locator('.verdict__for')).toHaveText(
      'Taxi: Hanoi Old Quarter to the airport, 7-seater',
    );
    await expect(page.locator('.verdict__range')).toHaveText(
      'Usual price: 250.000–400.000 đ (₹1,000–1,600)',
    );

    await fairItem(page, 'Laundry at a shop').tap();
    await expect(page.locator('.verdict__for')).toHaveText('Laundry at a shop, per kg');
  });

  test('the verdict shows with the price above it', async ({ page }) => {
    await page.goto('/show/price?d=60000');
    await fairItem(page, 'Taxi: Hanoi Old Quarter').tap();
    await expect(page.locator('.verdict')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.price__rupees')).toBeInViewport({ ratio: 1 });
  });

  test('an unknown item shows the price without a verdict', async ({ page }) => {
    await page.goto('/show/price?d=150000&for=caviar');
    await expect(page.locator('.price__rupees')).toHaveText('₹600');
    await expect(page.locator('.verdict')).toHaveCount(0);
    await expect(page.locator('.fair__item[aria-pressed="true"]')).toHaveCount(0);
  });
});

test('Money lists the usual prices in dong and rupees', async ({ page }) => {
  await serveRates(page, { first: 250 });
  await page.goto('/money');
  const rows = page.locator('.usual__icon');
  await expect(rows).toHaveCount(11);
  const water = page.locator('.row').filter({ hasText: 'Bottle of water' });
  await expect(water).toContainText('5.000–15.000 đ');
  await expect(water.locator('.usual__rupees')).toHaveText('₹20–60');
  const laundry = page.locator('.row').filter({ hasText: 'Laundry at a shop' });
  await expect(laundry.locator('.usual__per')).toHaveText('per kg');
});

test('the note sizes say they are to scale', async ({ page }) => {
  await page.goto('/money');
  await expect(
    page.getByText(
      'Colours are approximate and sizes are to scale: bigger values are bigger notes.',
    ),
  ).toBeVisible();
});

test('in Gujarati, money is in Gujarati words and digits', async ({ page }) => {
  await useGujarati(page);
  await serveRates(page, { first: 250 });

  await page.goto('/money');
  await expect(page.locator('.rate__value')).toHaveText('₹૪૦૦');
  await expect(page.locator('.rate__date')).toHaveText('તાજો દર, હમણાં જ મળ્યો');
  await expect(page.locator('.deck-card--price')).toContainText('ભાવ પૂછો');
  expect(await wordsMatching(page, /[A-Za-z]/)).toEqual([]);

  await page.goto('/show/price');
  await expect(page.locator('.fullcard__meaning')).toHaveText('કેટલા પૈસા?');
  expect(await wordsMatching(page, /[A-Za-z]/)).toEqual([]);

  await page.goto('/show/price?d=150000&for=coffee');
  await expect(page.locator('.price__about')).toHaveText('આશરે');
  await expect(page.locator('.price__rupees')).toHaveText('₹૬૦૦');
  await expect(page.locator('.price__lakhs')).toHaveText('૧.૫ લાખ ડોંગ');
  await expect(page.locator('.result__said')).toContainText('તેમનો ભાવ:');
  await expect(page.locator('.verdict__words')).toHaveText('બહુ મોંઘું');
  await expect(page.getByRole('button', { name: 'ફરી ભાવ લખાવો' })).toBeVisible();
  expect(await wordsMatching(page, /[A-Za-z]/)).toEqual([]);

  await page.goto('/manage');
  await expect(page.locator('.row').filter({ hasText: 'વિનિમય દર' })).toContainText(
    '100.000 đ = ₹૪૦૦',
  );
});

test('the seller sees the whole pad without scrolling', async ({ page }) => {
  await page.goto('/show/price');
  await expect(done(page)).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.pad__display')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.pad__ask .fullcard__vi')).toBeInViewport({ ratio: 1 });
});

for (const fontSize of ['100%', '130%']) {
  test(`fits the narrowest phone with text at ${fontSize}`, async ({ page }) => {
    await serveRates(page, { first: 250 });
    await page.setViewportSize({ width: 360, height: 740 });
    const bigger = { content: `html { font-size: ${fontSize}; }` };

    await page.goto('/show/price');
    await page.addStyleTag(bigger);
    expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);
    for (const button of await page.locator('.pad__key, .pad__done').all()) {
      const box = await button.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(56);
      expect(box?.width).toBeGreaterThanOrEqual(80);
    }
    // The biggest price still fits on one line.
    await typePrice(page, ['9', '9', '9', '000', '000']);
    await expect(page.locator('.pad__amount')).toHaveText('999.000.000');
    const cut = await page
      .locator('.pad__display')
      .evaluate((display) => display.scrollWidth > display.clientWidth);
    expect(cut).toBe(false);

    await page.goto('/show/price?d=999000000&for=taxi-da-nang');
    await page.addStyleTag(bigger);
    expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);
    for (const item of await page.locator('.fair__item').all()) {
      const box = await item.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(48);
    }

    await page.goto('/money');
    await page.addStyleTag(bigger);
    expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);
  });
}

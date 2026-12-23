import { expect, type Page } from '@playwright/test';
import { test } from './fixtures';
import { sidewaysOverflow, useGujarati, waitForOfflineCopy } from './helpers';

// The Food screen. It opens short: the vegetarian card, the cards for the table, and four
// doors. Each door opens one page: places to eat in each city, dishes to order with a card the
// waiter answers, words to avoid and foods to watch out for, and the food the family carries.

/** Every place in each city, in the order shown: fully vegetarian first. */
const PLACES: Record<string, { tab: string; names: string[]; vegetarian: number }> = {
  'da-nang': {
    tab: 'Da Nang',
    names: [
      'Gujarat Indian Restaurant 3',
      'Anjana Pure Veg',
      'Loving Vegan',
      'Himalaya Indian Restaurant',
      'Rasoi Indian',
    ],
    vegetarian: 5,
  },
  sapa: {
    tab: 'Sapa',
    names: [
      'Gujarat Indian Restaurant Sapa',
      'Thong Dong Vegan Kitchen & Cafe',
      'Anhly Vegan',
      'Indian Kitchen Sapa',
    ],
    vegetarian: 3,
  },
  hanoi: {
    tab: 'Hanoi',
    names: [
      'Ram Krishna Vegetarian Indian Cuisine',
      'Southern Delights',
      'Katze Vegan & Vegetarian',
      'Ưu Đàm Chay',
    ],
    vegetarian: 4,
  },
};

const DISHES = [
  'Cơm rang chay (cơm chiên chay)',
  'Phở chay',
  'Bún chay',
  'Đậu phụ sốt cà chua',
  'Rau muống xào tỏi',
  'Rau củ xào chay',
  'Canh chay',
  'Nem rán chay (chả giò chay)',
  'Gỏi cuốn chay',
  'Lẩu nấm chay',
  'Bánh mì chay',
];

/** Food's own pages, by the door that opens each. */
const PAGES = [
  { door: 'Order a dish', path: '/food/dishes' },
  { door: 'Places to eat', path: '/food/places' },
  { door: 'Read a menu or sign', path: '/food/words' },
  { door: 'Our own food', path: '/food/own' },
];

/** Playwright's WebKit for Windows crashes if the page moves on mid-animation. */
async function settled(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-morphing');
}

function tab(page: Page, name: string) {
  return page.locator('.city-tab').filter({ hasText: name });
}

/** Opens the places to eat on a given day, in Vietnam's morning. */
async function placesOn(page: Page, date: string) {
  await page.clock.setFixedTime(new Date(`${date}T02:00:00Z`));
  await page.goto('/food/places');
}

test.describe('the Food screen', () => {
  test('opens short: the vegetarian card, the cards for the table, then four doors', async ({
    page,
  }) => {
    await page.goto('/food');
    await expect(page.locator('.deck-card--alone')).toHaveAttribute('href', '/show/vegetarian');
    await expect(page.locator('.section__title')).toHaveText(['At the table', 'More']);
    await expect(page.locator('.tile')).toHaveText([
      'Meat or egg in this dish?',
      'Point to vegetarian dishes',
      'Chilli, lime and salt',
      'The bill, please',
    ]);
    await expect(page.locator('.door__title')).toHaveText(PAGES.map((item) => item.door));

    // Nothing long is left on it: no restaurants, dishes or word lists.
    await expect(page.locator('.place, .dish, .warning')).toHaveCount(0);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    // Under two screens on a tall Android phone, and a little over on the shorter iPhone.
    expect(height).toBeLessThan(2.5 * (page.viewportSize()?.height ?? 0));
  });

  test('each door opens its page, which leads back to Food and keeps the Food button lit', async ({
    page,
  }) => {
    for (const { door, path } of PAGES) {
      await page.goto('/food');
      await page.locator('.door', { hasText: door }).tap();
      await expect(page).toHaveURL(path);
      await expect(page.locator('.masthead__title')).toHaveText(door);
      await expect(page.getByRole('link', { name: 'Food', exact: true }).last()).toHaveAttribute(
        'aria-current',
        'page',
      );

      await page.locator('.topbar__back').tap();
      await expect(page).toHaveURL('/food');
    }
  });

  test('the cards for the table open with one tap, and Back returns to Food', async ({ page }) => {
    await page.goto('/food');
    await page.getByRole('link', { name: 'The bill, please' }).tap();
    await expect(page).toHaveURL('/show/bill');
    await settled(page);
    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL('/food');
  });
});

test.describe('places to eat', () => {
  test('open on the city the family is in that day', async ({ page }) => {
    for (const [date, city] of [
      ['2026-11-07', 'Da Nang'],
      ['2026-12-06', 'Da Nang'],
      ['2026-12-09', 'Sapa'],
      ['2026-12-13', 'Hanoi'],
    ] as const) {
      await placesOn(page, date);
      await expect(page.locator('.city-tab[aria-pressed="true"]'), date).toContainText(city);
    }
  });

  test('mark the city the family is in, during the trip only', async ({ page }) => {
    await placesOn(page, '2026-11-07');
    await expect(page.locator('.city-tab__here')).toHaveCount(0);

    await placesOn(page, '2026-12-09');
    await expect(page.locator('.city-tab__here')).toHaveCount(1);
    await expect(tab(page, 'Sapa')).toContainText("You're here");
  });

  test('list every place in each city, fully vegetarian first', async ({ page }) => {
    await placesOn(page, '2026-11-07');
    for (const city of Object.values(PLACES)) {
      await tab(page, city.tab).tap();
      await expect(tab(page, city.tab)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.place__name'), city.tab).toHaveText(city.names);
      await expect(page.locator('.place:not(.place--mixed)'), city.tab).toHaveCount(
        city.vegetarian,
      );
      // Where nothing is fully vegetarian, the screen says so and points to the packed meals.
      await expect(page.locator('.food-note'), city.tab).toHaveCount(city.vegetarian ? 0 : 1);
    }
  });

  test('show the driver the address, then Back returns to the same city and spot', async ({
    page,
  }) => {
    await placesOn(page, '2026-11-07');
    const city = PLACES.hanoi;
    await tab(page, city?.tab ?? '').tap();
    const place = page.locator('.place').last();
    const driver = place.getByRole('link', { name: 'Show the driver' });
    // Mid-screen, clear of the tab bar, as a person would tap it. Under the tab bar,
    // Playwright would scroll again before tapping, and Back would return there instead.
    await driver.evaluate((button) =>
      button.scrollIntoView({ block: 'center', behavior: 'instant' }),
    );
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(300);

    await driver.tap();
    await expect(page).toHaveURL(/\/show\/go-/);
    await expect(page.locator('.fullcard__vi')).toHaveText('Xin đưa chúng tôi đến địa chỉ này.');
    await expect(page.locator('.address__name')).toHaveText(city?.names.at(-1) ?? '');
    // The Vietnamese address is on the driver's card, not in the family's list.
    await expect(page.locator('.address__street')).not.toBeEmpty();
    await settled(page);

    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL('/food/places');
    await expect(tab(page, city?.tab ?? '')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(before, -1);
  });

  test('open Google Maps, and say a map needs internet when there is none', async ({
    page,
    context,
  }) => {
    await page.goto('/food/places');
    const map = page.locator('.place__map').first();
    await expect(map).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\//);
    await expect(map).toHaveAttribute('target', '_blank');

    await context.setOffline(true);
    await expect(page.locator('.place__map--off').first()).toHaveText('Map needs internet');
    await expect(page.locator('a.place__map')).toHaveCount(0);
    await context.setOffline(false);
    await expect(page.locator('a.place__map').first()).toBeVisible();
  });
});

test.describe('dishes', () => {
  test('are all on the menu board', async ({ page }) => {
    await page.goto('/food/dishes');
    await expect(page.locator('.dish__vi')).toHaveText(DISHES);
  });

  test('each open a card the waiter can answer', async ({ page }) => {
    // Eleven cards opened one after another, so more than the usual half minute on a busy PC.
    test.setTimeout(90_000);
    for (const [index, dish] of DISHES.entries()) {
      await page.goto('/food/dishes');
      await page.locator('.dish').nth(index).tap();
      await expect(page.locator('.fullcard__vi'), dish).toHaveText(dish);
      await expect(page.locator('.fullcard__detail'), dish).toContainText('nấu chay');
      await expect(page.locator('.reply'), dish).toHaveText([
        'Có, nấu chay được',
        'Không nấu chay được',
        'Không có món này',
      ]);
      await settled(page);
    }
  });

  test('a yes is green, and "we don\'t have it" leads to the vegetarian dishes', async ({
    page,
  }) => {
    await page.goto('/food/dishes');
    await page.locator('.dish').filter({ hasText: 'Phở chay' }).tap();
    await settled(page);
    await page.locator('.reply').getByText('Có, nấu chay được', { exact: true }).tap();
    await expect(page.locator('.fullcard--answer')).toHaveClass(/fullcard--yes/);
    await expect(page.locator('.result__words')).toHaveText("They'll make it vegetarian");
    await settled(page);

    await page.getByRole('button', { name: 'Ask again' }).tap();
    await settled(page);
    await page.locator('.reply').getByText('Không có món này', { exact: true }).tap();
    await expect(page.locator('.fullcard--answer')).toHaveClass(/fullcard--no/);
    await expect(page.locator('.next-card')).toHaveAttribute('href', '/show/menu');
  });

  test('Back from a dish returns to the same spot on the menu board', async ({ page }) => {
    await page.goto('/food/dishes');
    const dish = page.locator('.dish').filter({ hasText: 'Lẩu nấm chay' });
    await dish.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(300);

    await dish.tap();
    await settled(page);
    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL('/food/dishes');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(before, -1);
  });

  test('Food opened from the tab bar starts at the top', async ({ page }) => {
    await page.goto('/food');
    await page.locator('.door').last().scrollIntoViewIfNeeded();
    await page.getByRole('link', { name: 'Show', exact: true }).tap();
    await page.getByRole('link', { name: 'Food', exact: true }).tap();
    await expect(page).toHaveURL('/food');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
});

test('words to avoid and foods to watch out for are listed', async ({ page }) => {
  await page.goto('/food/words');
  for (const word of ['nước mắm', 'trứng', 'pa tê', 'thịt', 'hải sản']) {
    await expect(page.locator('.row__main').getByText(word, { exact: true })).toBeVisible();
  }
  await expect(page.locator('.warning__vi')).toContainText([
    'Cà phê trứng',
    'Bánh flan',
    'Mì',
    'Nước chấm',
  ]);
  await expect(page.locator('.warning__ask')).toContainText('Nước tương (xì dầu)');
});

test('the packed meals page opens the cards for eating our own food', async ({ page }) => {
  await page.goto('/food/own');
  await expect(page.locator('.food-plan')).toContainText('travel days');
  for (const [title, id] of [
    ['May we eat our own food?', 'own-food'],
    ['Boiling water', 'water'],
    ['Heat this in a microwave', 'microwave'],
  ]) {
    await expect(page.locator(`.tile[href="/show/${id}"]`)).toHaveText(title ?? '');
  }

  await page.getByRole('link', { name: 'Boiling water' }).tap();
  await settled(page);
  await page.getByRole('link', { name: 'Back' }).tap();
  await expect(page).toHaveURL('/food/own');
});

test('in Gujarati, the places, dishes and warnings are in Gujarati', async ({ page }) => {
  await useGujarati(page);
  await placesOn(page, '2026-12-09');
  await expect(page.locator('.city-tab[aria-pressed="true"]')).toContainText('સાપા');
  await expect(page.locator('.city-tab__here')).toHaveText('અત્યારે અહીં');
  await expect(page.locator('.place__driver').first()).toHaveText('ડ્રાઇવરને બતાવો');
  await expect(page.locator('.topbar__back')).toHaveText('ખાવાનું');

  await page.goto('/food/dishes');
  await expect(page.locator('.dish__about').first()).toContainText('ભાત');
  await page.goto('/food/words');
  await expect(page.locator('.warning__ask')).toContainText('આ માગો:');
  await page.goto('/food');
  await expect(page.locator('.door__about').first()).toContainText('૧૧ વાનગી');
});

for (const fontSize of ['100%', '130%']) {
  test(`fits the narrowest phone with text at ${fontSize}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const city of Object.values(PLACES)) {
      await page.goto('/food/places');
      await page.addStyleTag({ content: `html { font-size: ${fontSize}; }` });
      await tab(page, city.tab).tap();
      expect(await sidewaysOverflow(page), city.tab).toBeLessThanOrEqual(0);

      for (const target of await page
        .locator('.topbar__back, .city-tab, .place__driver, .place__map')
        .all()) {
        const box = await target.boundingBox();
        expect(box?.height, city.tab).toBeGreaterThanOrEqual(48);
      }
    }

    // Everything to tap on Food and its other pages is big enough for a thumb.
    for (const path of ['/food', '/food/dishes', '/food/words', '/food/own']) {
      await page.goto(path);
      await page.addStyleTag({ content: `html { font-size: ${fontSize}; }` });
      expect(await sidewaysOverflow(page), path).toBeLessThanOrEqual(0);
      for (const target of await page.locator('.door, .tile, .dish, .deck-card').all()) {
        const box = await target.boundingBox();
        expect(box?.height, path).toBeGreaterThanOrEqual(48);
      }
    }

    // The driver card keeps the whole address on the screen.
    await page.goto('/food/places');
    await page.addStyleTag({ content: `html { font-size: ${fontSize}; }` });
    await page.locator('.place__driver').first().tap();
    await settled(page);
    expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);
    const cut = await page
      .locator('.address p')
      .evaluateAll((lines) => lines.filter((line) => line.scrollWidth > line.clientWidth).length);
    expect(cut).toBe(0);
  });
}

test('works in airplane mode', async ({ page, context }) => {
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);

  await page.goto('/food');
  await expect(page.locator('.door')).toHaveCount(4);

  await page.goto('/food/places');
  await expect(page.locator('.place').first()).toBeVisible();
  await page.locator('.place__driver').first().tap();
  await expect(page.locator('.address__street')).toBeVisible();
  await settled(page);

  await page.goto('/food/dishes');
  await page.locator('.dish').first().tap();
  await page.locator('.reply').first().tap();
  await expect(page.locator('.result__words')).toHaveText("They'll make it vegetarian");
});

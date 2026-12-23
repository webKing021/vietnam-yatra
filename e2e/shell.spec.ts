import { expect } from '@playwright/test';
import { serveRates, test, useSimpleView } from './fixtures';
import { sidewaysOverflow, useGujarati, wordsMatching } from './helpers';

const TABS = [
  { en: 'Today', gu: 'આજે', path: '/' },
  { en: 'Food', gu: 'ખાવાનું', path: '/food' },
  { en: 'Show', gu: 'બતાવો', path: '/show' },
  { en: 'Money', gu: 'પૈસા', path: '/money' },
  { en: 'Help', gu: 'મદદ', path: '/help' },
];

const SCREENS = [
  '/',
  '/food',
  '/show',
  '/show/vegetarian',
  '/show/dish',
  '/show/vegetarian?a=few',
  '/show/dish?a=unsure',
  '/show/toilet',
  '/show/toilet?a=down',
  '/show/laundry?a=afternoon',
  '/money',
  '/help',
  '/food/places',
  '/food/dishes',
  '/food/words',
  '/food/own',
  '/help/doctor',
  '/help/hospital',
  '/help/medicines',
  '/help/numbers',
  '/help/whatif',
  '/help/whatif/passport',
  '/show/lost',
  '/show/doctor-chest',
  '/manage',
  '/spend',
];

/** Food's and Help's own pages, each opened by a door. */
const PAGES = [
  '/food/places',
  '/food/dishes',
  '/food/words',
  '/food/own',
  '/help/doctor',
  '/help/hospital',
  '/help/medicines',
  '/help/numbers',
  '/help/whatif',
  '/help/whatif/phone',
];

/** Every screen, including every card and every answer a local can tap. */
const ALL_SCREENS = [
  ...SCREENS,
  '/show/menu',
  '/show/own-food',
  '/show/water',
  '/show/toilet',
  '/show/hotel',
  '/show/price',
  '/show/vegetarian?a=yes',
  '/show/vegetarian?a=no',
  '/show/dish?a=none',
  '/show/dish?a=has',
  '/show/menu?a=none',
  '/show/own-food?a=yes',
  '/show/own-food?a=no',
  '/show/microwave',
  '/show/chilli',
  '/show/bill',
  '/show/lift',
  '/show/photo',
  '/show/pharmacy',
  '/show/carsick',
  '/show/slower',
  '/show/meter',
  '/show/kettle',
  '/show/cold',
  '/show/shower',
  '/show/laundry',
  '/show/passports',
  '/show/water?a=paid',
  '/show/microwave?a=no',
  '/show/toilet?a=left',
  '/show/lift?a=up',
  '/show/pharmacy?a=none',
  '/show/carsick?a=soon',
  '/show/meter?a=no',
  '/show/kettle?a=room',
  '/show/cold?a=none',
  '/show/shower?a=switch',
  '/show/passports?a=checkout',
  '/show/walking',
  '/show/walking?a=little',
  '/show/walking?a=some',
  '/show/walking?a=lots',
  '/show/walking?a=ride',
  '/show/dish-pho',
  '/show/dish-pho?a=yes',
  '/show/dish-pho?a=cannot',
  '/show/dish-pho?a=none',
  '/show/dish-fried-rice',
  '/show/go-gujarat',
  '/show/go-loving-vegan',
  '/show/call-ambulance',
  '/show/call-ambulance?a=called',
  '/show/call-ambulance?a=taxi',
  '/show/call-police',
  '/show/call-police?a=station',
  '/show/doctor-fever',
  '/show/doctor-breathing',
  '/show/doctor-pressure',
  '/show/doctor-injury',
  '/show/doctor-fever?a=rest',
  '/show/doctor-fever?a=test',
  '/show/doctor-chest?a=hospital',
  '/show/go-vinmec-da-nang',
  '/show/go-sapa',
  '/show/go-lao-cai',
  '/show/go-viet-phap',
  '/show/go-viet-duc',
  '/manage/contacts',
  '/trip/new',
  '/trip/edit',
  '/trip/share',
  '/trip/open',
  '/trip/erase',
  '/manage/places',
  '/show/walk',
  '/manage/blocking',
  '/manage/medicines',
  '/manage/plan',
  '/manage/plan/2026-12-09',
  '/show/medicine?m=0',
  '/help/whatif/phone',
  '/help/whatif/group',
  '/help/whatif/card',
  '/help/whatif/bag',
  '/help/whatif/flight',
  '/help/whatif/sapa',
  '/help/whatif/flood',
  '/help/whatif/road',
  '/help/whatif/cable-car',
  '/help/whatif/tour',
];

const LANGUAGES = [
  { name: 'English', setUp: async () => {} },
  { name: 'Gujarati', setUp: useGujarati },
];

test.describe('language', () => {
  test('English is the default, and one tap switches every screen to Gujarati', async ({
    page,
  }) => {
    await page.goto('/food');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.masthead__title')).toHaveText('Food');

    await page.getByRole('button', { name: 'ગુજરાતી' }).tap();
    await expect(page.locator('html')).toHaveAttribute('lang', 'gu');
    await expect(page.locator('.masthead__title')).toHaveText('ખાવાનું');
    for (const tab of TABS) {
      await expect(page.getByRole('link', { name: tab.gu, exact: true })).toBeVisible();
    }

    // The next screen is already in Gujarati.
    await page.getByRole('link', { name: 'મદદ', exact: true }).tap();
    await expect(page.locator('.masthead__title')).toHaveText('મદદ');

    await page.getByRole('button', { name: 'English' }).tap();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.masthead__title')).toHaveText('Help');
  });

  test('the phone remembers Gujarati after the app is closed', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'ગુજરાતી' }).tap();
    await expect(page.locator('html')).toHaveAttribute('lang', 'gu');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'gu');
    await expect(page.getByRole('button', { name: 'English' })).toBeVisible();
  });

  test('the switch sits in the top corner of every screen, big enough to tap', async ({ page }) => {
    const width = page.viewportSize()?.width ?? 0;

    // Sixteen screens, so more than the usual half minute on a busy PC.
    test.setTimeout(90_000);
    for (const path of ['/', '/food', '/show', '/money', '/help', '/manage', ...PAGES]) {
      await page.goto(path);
      const box = await page.getByRole('button', { name: 'ગુજરાતી' }).boundingBox();
      expect(box, path).not.toBeNull();
      expect(box?.y, path).toBeLessThan(120);
      expect(width - ((box?.x ?? 0) + (box?.width ?? 0)), path).toBeLessThanOrEqual(24);
      expect(box?.height, path).toBeGreaterThanOrEqual(44);
    }
  });

  test('a full-screen card has no switch, so nothing distracts the reader', async ({ page }) => {
    await page.goto('/show/vegetarian');
    await expect(page.locator('.fullcard__vi')).toBeVisible();
    await expect(page.locator('.lang-switch')).toHaveCount(0);
  });

  test('no English is left on any screen in Gujarati', async ({ page }) => {
    // About a hundred and ten screens, so minutes rather than seconds on a busy PC.
    test.setTimeout(240_000);
    await useGujarati(page);

    for (const path of ALL_SCREENS) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'gu');
      expect(await wordsMatching(page, /[A-Za-z]/), path).toEqual([]);
    }
  });

  test('no Gujarati is left on any screen in English', async ({ page }) => {
    // About a hundred and ten screens, so minutes rather than seconds on a busy PC.
    test.setTimeout(240_000);
    for (const path of ALL_SCREENS) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      expect(await wordsMatching(page, /[઀-૿]/), path).toEqual([]);
    }
  });

  test('Gujarati uses Gujarati digits, and English uses ordinary digits', async ({ page }) => {
    await page.goto('/help');
    await expect(page.locator('.call__number').first()).toHaveText('115');

    await page.getByRole('button', { name: 'ગુજરાતી' }).tap();
    await expect(page.locator('.call__number').first()).toHaveText('૧૧૫');
  });
});

test('each of the five buttons opens its screen', async ({ page }) => {
  await page.goto('/');

  for (const { en, path } of TABS) {
    const tab = page.getByRole('link', { name: en, exact: true });
    await tab.tap();
    await expect(page).toHaveURL(path);
    await expect(tab).toHaveAttribute('aria-current', 'page');
  }
});

for (const language of LANGUAGES) {
  test.describe(`in ${language.name}`, () => {
    test.beforeEach(async ({ page }) => {
      await language.setUp(page);
    });

    test('the buttons are large enough to tap comfortably', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto('/');

      const tabs = await page.locator('.tab').all();
      expect(tabs).toHaveLength(5);
      for (const tab of tabs) {
        const box = await tab.boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(64);
        expect(box?.height).toBeGreaterThanOrEqual(64);
      }
    });

    for (const width of [360, 412]) {
      test(`no screen scrolls sideways at ${width}px wide`, async ({ page }) => {
        // About a hundred and ten screens, so minutes rather than seconds on a busy PC.
        test.setTimeout(240_000);
        await page.setViewportSize({ width, height: 800 });

        for (const path of ALL_SCREENS) {
          await page.goto(path);
          expect(await sidewaysOverflow(page), `${path} at ${width}px`).toBeLessThanOrEqual(0);
        }
      });
    }

    test('nothing scrolls sideways on the narrowest phone with larger text', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });

      test.setTimeout(90_000);
      for (const path of SCREENS) {
        await page.goto(path);
        await page.addStyleTag({ content: 'html { font-size: 130%; }' });
        expect(await sidewaysOverflow(page), `${path} with larger text`).toBeLessThanOrEqual(0);
      }
    });

    test('Today fits the narrowest phone at every stage of the trip', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });

      for (const date of ['2026-11-01', '2026-12-06', '2026-12-09', '2026-12-13', '2026-12-20']) {
        await page.clock.setFixedTime(new Date(`${date}T06:00:00Z`));
        await page.goto('/');
        expect(await sidewaysOverflow(page), date).toBeLessThanOrEqual(0);

        // The poster hides anything outside it, so a word too long would be cut off silently.
        const cut = await page
          .locator('.hero__big, .hero__label')
          .evaluateAll((lines) => lines.filter((line) => line.scrollWidth > line.clientWidth));
        expect(cut, date).toHaveLength(0);
      }
    });

    test('the end of every screen scrolls clear of the buttons', async ({ page }) => {
      // Sixteen screens, so more than the usual half minute on a busy PC.
      test.setTimeout(90_000);
      for (const path of ['/', '/food', '/show', '/money', '/help', '/manage', ...PAGES]) {
        await page.goto(path);
        // Passport photos adds its last part once the phone's photo store has answered, which
        // can take a moment on a busy PC.
        // Once the fonts are in, the lines have settled and the page has its final length.
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await expect
          .poll(() =>
            page.evaluate(
              () => document.documentElement.scrollHeight - window.innerHeight - window.scrollY < 1,
            ),
          )
          .toBe(true);

        const gap = await page.evaluate(() => {
          const lastItem = document.querySelector('.body')?.lastElementChild;
          const dock = document.querySelector('.dock__tabs');
          if (!lastItem || !dock) return -1;
          return dock.getBoundingClientRect().top - lastItem.getBoundingClientRect().bottom;
        });
        expect(gap, path).toBeGreaterThanOrEqual(0);
      }
    });

    test('the top corner never covers the screen title', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });

      // Sixteen screens, so more than the usual half minute on a busy PC.
      test.setTimeout(90_000);
      for (const path of ['/', '/food', '/show', '/money', '/help', '/manage', ...PAGES]) {
        await page.goto(path);
        const corner = await page.locator('.topbar').boundingBox();
        const title = await page.locator('.masthead__title, .hero__date').first().boundingBox();
        const cornerBottom = (corner?.y ?? 0) + (corner?.height ?? 0);
        expect((title?.y ?? 0) - cornerBottom, path).toBeGreaterThanOrEqual(0);
      }
    });
  });
}

test('Gujarati and Vietnamese use the bundled fonts', async ({ page }) => {
  await useGujarati(page);
  await page.goto('/food');
  await page.evaluate(() => document.fonts.ready);

  const loaded = await page.evaluate(() =>
    [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family),
  );
  expect(loaded.join()).toContain('Noto Sans Gujarati');
  expect(loaded.join()).toContain('Shrikhand');
  expect(loaded.join()).toContain('Be Vietnam Pro');
  await expect(page.getByText('Gia đình chúng tôi ăn chay trường.')).toBeVisible();
});

test('English uses real bold fonts, not faked ones', async ({ page }) => {
  // Today has both weights: the date and the trip legs are semi-bold, the countdown bold.
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  const weights = await page.evaluate(() =>
    [...document.fonts]
      .filter((face) => face.family.includes('Be Vietnam Pro') && face.status === 'loaded')
      .map((face) => face.weight),
  );
  // Labels are semi-bold (600) and bold (700), so both real weights must load.
  expect(weights).toContain('600');
  expect(weights).toContain('700');
});

test('the simple view leaves out Manage, the budget and the corner switch', async ({ page }) => {
  await useSimpleView(page);
  for (const path of ['/', '/food', '/show', '/money', '/help']) {
    await page.goto(path);
    await expect(page.locator('.tab').first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Manage' }), path).toHaveCount(0);
    await expect(page.locator('.topbar .lang-switch'), path).toHaveCount(0);
    await expect(page.locator('.spend-card'), path).toHaveCount(0);
  }
  await page.goto('/manage');
  await expect(page.locator('.section__lead')).toContainText('This phone is in the simple view');

  // The way out, and the language, are at the end of Help.
  await page.goto('/help');
  await page.getByRole('button', { name: 'Show the full app' }).click();
  await expect(page.locator('.topbar').getByRole('link', { name: 'Manage' })).toBeVisible();
  await expect(page.locator('.topbar .lang-switch')).toBeVisible();
});

test('emergency numbers can be tapped to call', async ({ page }) => {
  await page.goto('/help');
  await expect(page.getByRole('link', { name: /Ambulance/ })).toHaveAttribute('href', 'tel:115');
});

test('money shows rupees for the notes, with notes drawn to scale', async ({ page }) => {
  await serveRates(page, { first: 250 });
  await page.goto('/money');
  await expect(page.locator('.rate__value')).toHaveText('₹400');
  await expect(page.getByText('₹2,000').first()).toBeVisible();

  const widths = await page
    .locator('.notes:not(.notes--pair) .note')
    .evaluateAll((notes) => notes.map((note) => note.getBoundingClientRect().width));
  expect(widths).toHaveLength(6);
  expect(widths).toEqual([...widths].sort((a, b) => a - b));
  expect((widths[0] as number) / (widths[5] as number)).toBeCloseTo(132 / 152, 2);
});

test('money shows rupees in Gujarati digits in Gujarati', async ({ page }) => {
  await useGujarati(page);
  await serveRates(page, { first: 250 });
  await page.goto('/money');
  await expect(page.locator('.rate__value')).toHaveText('₹૪૦૦');
  await expect(page.getByText('₹૨,૦૦૦').first()).toBeVisible();
});

test('a card opens to fill the phone, and the back button returns', async ({ page }) => {
  await page.goto('/show');
  await page.getByRole('link', { name: /Where is the toilet/ }).tap();

  await expect(page).toHaveURL('/show/toilet');
  await expect(page.locator('.fullcard__vi')).toHaveText('Nhà vệ sinh ở đâu ạ?');
  await expect(page.locator('.fullcard__meaning')).toHaveText('Where is the toilet?');
  await expect(page.locator('.dock')).toHaveCount(0);

  await page.getByRole('link', { name: 'Back' }).tap();
  await expect(page).toHaveURL('/show');
  await expect(page.locator('.dock')).toHaveCount(1);
});

test('in Gujarati, a card keeps its Vietnamese and explains it in Gujarati', async ({ page }) => {
  await useGujarati(page);
  await page.goto('/show/toilet');
  await expect(page.locator('.fullcard__vi')).toHaveText('Nhà vệ sinh ở đâu ạ?');
  await expect(page.locator('.fullcard__meaning')).toHaveText('ટોઇલેટ ક્યાં છે?');
  await expect(page.getByRole('link', { name: 'પાછા' })).toBeVisible();
});

test('the phone back button also closes a card', async ({ page }) => {
  await page.goto('/food');
  await page.getByRole('link', { name: /Show the vegetarian card/ }).tap();
  await expect(page).toHaveURL('/show/vegetarian');
  // Playwright's WebKit for Windows crashes if Back is pressed while the card is still
  // opening. Chrome doesn't.
  await expect(page.locator('html')).not.toHaveAttribute('data-morphing');

  await page.goBack();
  await expect(page).toHaveURL('/food');
  await expect(page.locator('.tiles').first()).toBeVisible();
});

test('the vegetarian card says no eggs in Vietnamese', async ({ page }) => {
  await page.goto('/show/vegetarian');
  await expect(page.locator('.fullcard__detail')).toContainText('trứng');
});

test.describe('Today follows the calendar', () => {
  test('counts down before the trip', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-11-01T06:00:00Z'));
    await page.goto('/');
    await expect(page.locator('.hero__date')).toHaveText('Sunday, 1 November');
    await expect(page.locator('.hero__big')).toHaveText('34');
    await expect(page.locator('.hero__label')).toHaveText('days to go');
    await expect(page.locator('.poster')).toHaveCount(3);
  });

  test('puts the most-used cards one tap away, and Back returns to Today', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.tile')).toHaveText([
      'Vegetarian food',
      'How much?',
      "I'm lost",
      'Where is the toilet?',
    ]);
    // The first row shows without scrolling, on a small phone too.
    const first = await page.locator('.tile').first().boundingBox();
    expect(first?.y ?? 9999).toBeLessThan(page.viewportSize()?.height ?? 0);

    const toilet = page.getByRole('link', { name: 'Where is the toilet?' });
    await toilet.evaluate((tile) => tile.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await toilet.tap();
    await expect(page).toHaveURL('/show/toilet');
    await expect(page.locator('html')).not.toHaveAttribute('data-morphing');
    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL('/');
  });

  test('counts down in Gujarati', async ({ page }) => {
    await useGujarati(page);
    await page.clock.setFixedTime(new Date('2026-11-01T06:00:00Z'));
    await page.goto('/');
    await expect(page.locator('.hero__date')).toHaveText('રવિવાર, ૧ નવેમ્બર');
    await expect(page.locator('.hero__big')).toHaveText('૩૪');
    await expect(page.locator('.hero__label')).toHaveText('દિવસ બાકી');
  });

  test('shows the place and day during the trip', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-09T06:00:00Z'));
    await page.goto('/');
    await expect(page.locator('.hero__big')).toHaveText('Sapa');
    await expect(page.locator('.hero__label')).toHaveText('Day 5 of 13');
    await expect(page.locator('.poster.is-now')).toContainText('Sapa');
    await expect(page.locator('.poster.is-now')).toContainText('You are here');
    await expect(page.locator('.poster.is-done')).toContainText('Da Nang');
  });

  test('shows the place and day in Gujarati', async ({ page }) => {
    await useGujarati(page);
    await page.clock.setFixedTime(new Date('2026-12-09T06:00:00Z'));
    await page.goto('/');
    await expect(page.locator('.hero__big')).toHaveText('સાપા');
    await expect(page.locator('.hero__label')).toHaveText('દિવસ ૫ / ૧૩');
    await expect(page.locator('.poster.is-done')).toContainText('દા નાંગ');
  });

  test('welcomes the family home after the trip', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-20T06:00:00Z'));
    await page.goto('/');
    await expect(page.locator('.hero__big')).toHaveText('Welcome home');
  });
});

import { expect, type BrowserContext, type Page } from '@playwright/test';
import { onPhone, test } from './fixtures';
import { useGujarati, waitForOfflineCopy, wordsMatching } from './helpers';

// The walk-back arrow. From "I'm lost", one arrow and a distance lead back to the
// hotel or the meeting point, from the phone's own GPS and compass, with no internet. The test
// phone is told where it stands and which way it points. Every place here is made up.

const HOTEL = { lat: 16.0544, lng: 108.2022 };
/** About 111 metres for each thousandth of a degree. */
const south = (thousandths: number) => ({
  latitude: HOTEL.lat - thousandths / 1000,
  longitude: HOTEL.lng,
  accuracy: 8,
});

test.beforeEach(async ({ page }) => {
  // The same hotel at the first stop and the last, so the tests run on any day.
  const hotel = { name: 'Example Riverside Hotel', address: '12 Example Street', ...HOTEL };
  await onPhone(page, { hotels: { 'da-nang': hotel, hanoi: hotel } });
});

/** As if the person had tapped "Allow", standing at the given spot. */
async function standAt(
  context: BrowserContext,
  spot: { latitude: number; longitude: number; accuracy: number },
): Promise<void> {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(spot);
}

/** Opens the arrow. Phones that must be asked with a tap show Start first. */
async function openArrow(page: Page): Promise<void> {
  await page.goto('/show/walk');
  const first = page.locator('.walk__start, .walk__state[role]').first();
  await expect(first).toBeVisible();
  const start = page.locator('.walk__start');
  if (await start.isVisible()) await start.click();
}

/** Turns the test phone to face a compass heading, as an Android phone reports it. */
async function pointPhone(page: Page, heading: number): Promise<void> {
  await page.evaluate(
    async (alpha) => {
      for (let count = 0; count < 40; count += 1) {
        const reading = Object.assign(new Event('deviceorientationabsolute'), {
          alpha,
          absolute: true,
        });
        window.dispatchEvent(reading);
        await new Promise((done) => setTimeout(done, 20));
      }
    },
    (360 - heading) % 360,
  );
}

const turn = (page: Page) =>
  page
    .locator('.walk__state')
    .getAttribute('data-turn')
    .then((value) => (value === null ? undefined : Number(value)));

test('from "I\'m lost", the arrow leads back to the hotel and turns with the phone', async ({
  page,
  context,
}) => {
  await standAt(context, south(3));

  await page.goto('/show/lost');
  await page.getByRole('link', { name: /Walk back/ }).click();
  await expect(page).toHaveURL(/\/show\/walk$/);
  await expect(page.locator('.tab')).toHaveCount(0);
  const start = page.locator('.walk__start');
  await expect(page.locator('.walk__start, .walk__state[role]').first()).toBeVisible();
  if (await start.isVisible()) await start.click();

  await expect(page.locator('.walk__title')).toHaveText('Hotel');
  await expect(page.locator('.walk__name')).toHaveText('Example Riverside Hotel');
  await expect(page.locator('.walk__metres')).toHaveText('330 m');
  // Until the phone knows which way it points, it says so rather than guess.
  await expect(page.locator('.walk__words')).toHaveText('Walk a few steps');
  await expect(page.locator('.walk__hint')).toContainText('The place is to the north.');

  // Facing north, the hotel is straight ahead.
  await pointPhone(page, 0);
  await expect.poll(() => turn(page)).toBe(0);
  await expect(page.locator('.walk__arrow')).toBeVisible();
  await expect(page.locator('.walk__hint')).toContainText('Hold the phone flat');

  // Facing east, it is to the left. Facing west, to the right.
  await pointPhone(page, 90);
  await expect.poll(() => turn(page)).toBeLessThanOrEqual(-88);
  await pointPhone(page, 270);
  await expect.poll(() => turn(page)).toBeGreaterThanOrEqual(88);

  // Back leads to "I'm lost", with the family's numbers and the card for a local.
  await page.getByRole('link', { name: 'Back' }).click();
  await expect(page).toHaveURL(/\/show\/lost$/);
});

test('an iPhone compass works too, after the tap it insists on', async ({ page, context }) => {
  // Stands in for an iPhone, which only hands out compass readings after asking.
  await page.addInitScript(() => {
    const asked = { times: 0 };
    Object.assign(window, { asked });
    const stand = typeof DeviceOrientationEvent === 'undefined' ? Event : DeviceOrientationEvent;
    Object.assign(stand, {
      requestPermission: async () => {
        asked.times += 1;
        return 'granted';
      },
    });
    Object.assign(window, { DeviceOrientationEvent: stand });
  });
  await standAt(context, south(3));

  await page.goto('/show/walk');
  // Even with location already allowed, it waits for the tap.
  await expect(page.locator('.walk__start')).toBeVisible();
  expect(
    await page.evaluate(() => (window as unknown as { asked: { times: number } }).asked.times),
  ).toBe(0);
  await page.locator('.walk__start').click();
  await expect(page.locator('.walk__metres')).toHaveText('330 m');
  expect(
    await page.evaluate(() => (window as unknown as { asked: { times: number } }).asked.times),
  ).toBe(1);

  await page.evaluate(async () => {
    for (let count = 0; count < 40; count += 1) {
      window.dispatchEvent(
        Object.assign(new Event('deviceorientation'), { webkitCompassHeading: 90 }),
      );
      await new Promise((done) => setTimeout(done, 20));
    }
  });
  await expect.poll(() => turn(page)).toBeLessThanOrEqual(-88);
});

test('with no compass, the arrow follows the way the person walks', async ({ page, context }) => {
  await standAt(context, south(3));
  await openArrow(page);
  await expect(page.locator('.walk__words')).toHaveText('Walk a few steps');

  // About 30 metres east: now walking east, so the hotel to the north is on the left.
  await context.setGeolocation({ ...south(3), longitude: HOTEL.lng + 0.0003 });
  await expect.poll(() => turn(page)).toBeLessThanOrEqual(-80);
  await expect(page.locator('.walk__hint')).toContainText('Keep walking.');
});

test('it says when the hotel is reached, and when it is too far to walk', async ({
  page,
  context,
}) => {
  await standAt(context, south(0.1));
  await openArrow(page);
  await expect(page.locator('.walk__words')).toHaveText('You are here');
  await expect(page.locator('.walk__arrow')).toHaveCount(0);

  // About 5 km away: a taxi, and the card that shows the driver the address.
  await context.setGeolocation(south(45));
  await expect(page.locator('.walk__words')).toHaveText('Too far to walk');
  await expect(page.locator('.walk__metres')).toHaveText('5.0 km');
  await expect(page.locator('.walk__arrow')).toHaveCount(0);
  await page.getByRole('link', { name: 'The hotel card' }).click();
  await expect(page).toHaveURL(/\/show\/hotel$/);
  await expect(page.locator('.address__name')).toHaveText('Example Riverside Hotel');
});

test('a meeting point comes first, and the hotel is one tap away', async ({ page, context }) => {
  // About 220 metres north of the hotel, set a moment ago.
  await onPhone(page, {
    meeting: {
      name: 'Fountain by the bridge',
      lat: HOTEL.lat + 0.002,
      lng: HOTEL.lng,
      setAt: Date.now(),
    },
  });
  await standAt(context, south(3));
  await openArrow(page);

  await expect(page.locator('.walk__title')).toHaveText('Meeting point');
  await expect(page.locator('.walk__name')).toHaveText('Fountain by the bridge');
  await expect(page.locator('.walk__metres')).toHaveText('560 m');
  await expect(page.locator('.walk__choice')).toHaveText(['Meeting point', 'Hotel']);

  await page.getByRole('button', { name: 'Hotel' }).click();
  await expect(page.locator('.walk__title')).toHaveText('Hotel');
  await expect(page.locator('.walk__metres')).toHaveText('330 m');
});

test("yesterday's meeting point is not offered", async ({ page, context }) => {
  await onPhone(page, {
    meeting: {
      name: 'Old fountain',
      lat: HOTEL.lat + 0.002,
      lng: HOTEL.lng,
      setAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    },
  });
  await standAt(context, south(3));
  await openArrow(page);
  await expect(page.locator('.walk__title')).toHaveText('Hotel');
  await expect(page.locator('.walk__choice')).toHaveCount(0);
});

test('it is all in Gujarati, and works in airplane mode', async ({ page, context }) => {
  await useGujarati(page);
  await page.goto('/');
  await waitForOfflineCopy(page);

  await context.setOffline(true);
  await standAt(context, south(3));
  await openArrow(page);
  await expect(page.locator('.walk__metres')).toHaveText('૩૩૦ મીટર');
  await pointPhone(page, 0);
  await expect.poll(() => turn(page)).toBe(0);
  await expect(page.locator('.walk__title')).toHaveText('હોટેલ');
  expect(await wordsMatching(page, /[A-Za-z]/)).toEqual([]);
  // The map needs internet, so it isn't offered without it.
  await expect(page.locator('.walk__map')).toHaveCount(0);

  await context.setOffline(false);
  await expect(page.locator('.walk__map')).toHaveAttribute(
    'href',
    `https://www.google.com/maps/dir/?api=1&destination=${HOTEL.lat},${HOTEL.lng}&travelmode=walking`,
  );
});

test('a phone that refuses its location says what to do instead', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        watchPosition: (_done: unknown, failed: (error: unknown) => void) => {
          failed({ code: 1, PERMISSION_DENIED: 1 });
          return 1;
        },
        clearWatch: () => {},
      },
    });
  });
  await openArrow(page);
  await expect(page.locator('.walk__state[role="alert"]')).toContainText(
    'The phone refused to share its location. Call the family',
  );
});

test('without a hotel, it says where to add one', async ({ page }) => {
  // Sapa has no hotel saved.
  await page.clock.setFixedTime(new Date('2026-12-09T02:00:00Z'));
  await page.goto('/show/walk');
  await expect(page.locator('.walk__hint')).toHaveText(
    "Add the hotel's place on Manage, Places, and the arrow shows here.",
  );
  await expect(page.locator('.walk__start')).toHaveCount(0);
});

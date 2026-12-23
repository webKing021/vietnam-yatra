import { expect, type Page } from '@playwright/test';
import { onPhone, saved, test } from './fixtures';
import { useGujarati, waitForOfflineCopy } from './helpers';

// The places the family walks back to: the hotel at each stop, and a meeting point, typed on
// Manage. The "Take me to the hotel" card shows today's hotel, also in airplane mode. Every
// place here is made up.

const HOTEL = {
  name: 'Example Riverside Hotel',
  street: '12 Example Street',
  area: 'Example Ward, Đà Nẵng',
  spot: '16.05440, 108.20220',
};

/** A made-up spot the test phone says it is standing on. */
const HERE = { latitude: 16.0611, longitude: 108.2278, accuracy: 9 };

/** The boxes for one city's hotel. */
const hotelIn = (page: Page, city: string) => page.locator(`fieldset[data-city="${city}"]`);

const meetingBoxes = (page: Page) =>
  page.locator('fieldset', { has: page.locator('#meeting-name') });

test('a hotel saved on Manage shows on the hotel card for a driver', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-06T02:00:00Z'));
  await page.goto('/manage');
  await page.getByRole('link', { name: 'Places' }).click();
  await expect(page).toHaveURL(/\/manage\/places$/);
  const daNang = hotelIn(page, 'da-nang');
  await expect(daNang).toBeVisible();

  await daNang.getByLabel('Hotel name').fill(HOTEL.name);
  await daNang.getByLabel('Address, in Vietnamese').fill(`${HOTEL.street}\n${HOTEL.area}`);
  // A short share link has no coordinates in it, so it can't be used.
  await daNang.getByLabel('Coordinates').fill('https://maps.app.goo.gl/example');
  await page.getByRole('button', { name: 'Save the hotels' }).click();

  await expect(page.locator('.field__problem')).toHaveText([
    "These coordinates can't be read. Write them like 16.04710, 108.23770",
  ]);
  await expect(daNang.getByLabel('Coordinates')).toHaveAttribute('aria-invalid', 'true');
  expect(await saved(page, 'hotels')).toBeNull();

  await daNang.getByLabel('Coordinates').fill(HOTEL.spot);
  await page.getByRole('button', { name: 'Save the hotels' }).click();
  await expect(page.locator('.form__saved')).toBeVisible();
  expect(await saved(page, 'hotels')).toEqual({
    'da-nang': {
      name: HOTEL.name,
      address: `${HOTEL.street}\n${HOTEL.area}`,
      lat: 16.0544,
      lng: 108.2022,
    },
  });

  // Before the trip, and on the days in Da Nang, the card shows the Da Nang hotel.
  await page.goto('/show/hotel');
  await expect(page.locator('.fullcard__vi')).toHaveText('Xin đưa tôi về khách sạn này.');
  await expect(page.locator('.address__name')).toHaveText(HOTEL.name);
  await expect(page.locator('.address__street')).toHaveText(HOTEL.street);
  await expect(page.locator('.address__area')).toHaveText(HOTEL.area);
  await expect(page.locator('.fullcard__note')).toHaveText('Show this card to the driver.');

  // The form starts from what is saved.
  await page.goto('/manage/places');
  await expect(hotelIn(page, 'da-nang').getByLabel('Hotel name')).toHaveValue(HOTEL.name);
  await expect(hotelIn(page, 'da-nang').getByLabel('Coordinates')).toHaveValue(HOTEL.spot);
  await expect(hotelIn(page, 'sapa').getByLabel('Hotel name')).toHaveValue('');
});

test("the card shows that day's hotel, also in airplane mode", async ({ page, context }) => {
  await onPhone(page, {
    hotels: {
      'da-nang': { name: HOTEL.name, address: `${HOTEL.street}\n${HOTEL.area}` },
      sapa: { name: 'Example Mountain Lodge', address: '5 Example Road\nSa Pa, Lào Cai' },
    },
  });
  await useGujarati(page);
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);
  await page.clock.setFixedTime(new Date('2026-12-09T02:00:00Z'));
  await page.goto('/show/hotel');
  await expect(page.locator('.address__name')).toHaveText('Example Mountain Lodge');
  await expect(page.locator('.address__street')).toHaveText('5 Example Road');
  await expect(page.locator('.fullcard__meaning')).toHaveText('હોટેલ પર લઈ જાઓ');
  await expect(page.locator('.fullcard__note')).toHaveText('ડ્રાઇવરને આ કાર્ડ બતાવો.');

  // No hotel is saved for Hanoi yet, so the card says so.
  await page.clock.setFixedTime(new Date('2026-12-13T02:00:00Z'));
  await page.goto('/show/hotel');
  await expect(page.locator('.address')).toHaveCount(0);
  await expect(page.locator('.fullcard__note')).toBeVisible();
});

test('the meeting point is set from where the phone is, and cleared', async ({ page, context }) => {
  // As if someone had tapped "Allow" when the phone asked, standing at the made-up spot.
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(HERE);
  await page.goto('/manage/places');
  const meeting = meetingBoxes(page);
  await expect(meeting.locator('.meeting-now')).toHaveText('No meeting point is set.');

  // Without a name it isn't saved.
  await meeting.getByRole('button', { name: 'Use where I am now' }).click();
  await expect(meeting.getByLabel('Coordinates')).toHaveValue('16.06110, 108.22780');
  await expect(meeting.locator('.field__found')).toHaveText(
    'Found, to within about 9 m. Now save it.',
  );
  await page.getByRole('button', { name: 'Set the meeting point' }).click();
  await expect(meeting.locator('.field__problem')).toHaveText(['Add a name for the spot']);
  expect(await saved(page, 'meeting')).toBeNull();

  await meeting.getByLabel('Name of the spot').fill('Fountain by the bridge');
  await page.getByRole('button', { name: 'Set the meeting point' }).click();
  await expect(meeting.locator('.meeting-now__name')).toHaveText('Fountain by the bridge');
  await expect(meeting.locator('.meeting-now__when')).toContainText(
    'It clears at 4 in the morning.',
  );
  const spot = await saved<{ name: string; lat: number; lng: number; setAt: number }>(
    page,
    'meeting',
  );
  expect(spot).toMatchObject({ name: 'Fountain by the bridge', lat: 16.0611, lng: 108.2278 });
  expect(Math.abs(Date.now() - Number(spot?.setAt))).toBeLessThan(60_000);

  await page.getByRole('button', { name: 'Clear the meeting point' }).click();
  await expect(meeting.locator('.meeting-now')).toHaveText('No meeting point is set.');
  expect(await saved(page, 'meeting')).toBeNull();
});

test("yesterday's meeting point has cleared itself", async ({ page }) => {
  await onPhone(page, {
    meeting: {
      name: 'Old fountain',
      lat: 16.0611,
      lng: 108.2278,
      setAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    },
  });
  await page.goto('/manage/places');
  await expect(hotelIn(page, 'da-nang')).toBeVisible();
  await expect(page.locator('.meeting-now')).toHaveText('No meeting point is set.');
});

test('a phone that refuses to share its location says so, and typing still works', async ({
  page,
}) => {
  // Stands in for a phone whose owner tapped "Don't allow".
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_done: unknown, failed: (error: unknown) => void) =>
          failed({ code: 1, PERMISSION_DENIED: 1 }),
      },
    });
  });
  await page.goto('/manage/places');
  const sapa = hotelIn(page, 'sapa');
  await sapa.getByRole('button', { name: 'Use where I am now' }).click();
  await expect(sapa.locator('.field__finding')).toContainText(
    'The phone refused to share its location.',
  );
  await sapa.getByLabel('Coordinates').fill('22.3364, 103.8438');
  await expect(sapa.locator('.field__finding')).toHaveCount(0);
});

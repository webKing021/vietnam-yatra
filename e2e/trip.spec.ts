import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { anotherPhone, onPhone, saved, test, useSimpleView } from './fixtures';
import { sidewaysOverflow, waitForOfflineCopy } from './helpers';
import type { Trip } from '../src/lib/trip';

// Planning any trip: from an empty phone, by hand, from the example, or from a file another
// phone sent. Everything here is made up.

const IN_ROME = new Date('2027-04-29T09:00:00Z');

/** Fills in a week in Italy on the trip form. */
async function planItaly(page: Page): Promise<void> {
  await page.getByLabel('Name of the trip').fill('Italy in spring');
  await page.getByLabel('How many people').fill('3');
  await page.getByRole('button', { name: 'Somewhere else' }).click();
  await page.locator('#stop-0-name').fill('Rome');
  await page.locator('#stop-0-from').fill('2027-04-28');
  await page.locator('#stop-0-to').fill('2027-05-01');
  await page.getByRole('button', { name: 'Add another stop' }).click();
  // The next stop starts the day the one before it ends.
  await expect(page.locator('#stop-1-from')).toHaveValue('2027-05-01');
  await page.locator('#stop-1-name').fill('Florence');
  await page.locator('#stop-1-to').fill('2027-05-04');
  await page.locator('#stop-1-ride').selectOption('train');
  await page.locator('#trip-home').selectOption('GBP');
  await page.locator('#trip-local').selectOption('EUR');
  await page.locator('#trip-home-zone').selectOption('Europe/London');
  await page.locator('#trip-zone').selectOption('Europe/Rome');
}

test.describe('a new phone', () => {
  test.use({ planned: false });

  test('starts with three choices, and nothing else', async ({ page }) => {
    await page.goto('/food');
    await expect(page.getByRole('heading', { name: 'Yatra' })).toBeVisible();
    await expect(page.locator('.tab')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Manage' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Plan your trip' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Open a trip file/ })).toBeVisible();
    expect(await saved(page, 'trip')).toBeNull();
  });

  test('opens the example from today, with a plan for every day', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'See the example: Vietnam' }).click();
    await expect(page.locator('.hero__big')).toHaveText('Da Nang');
    await expect(page.locator('.hero__label')).toHaveText('Day 1 of 13');
    await expect(page.getByText('This is the example trip')).toBeVisible();
    await expect(page.locator('.plan-item').first()).toBeVisible();
    await expect(page.locator('.tab')).toHaveCount(5);
    expect(Object.keys((await saved<object>(page, 'days')) ?? {})).toHaveLength(13);
  });

  test('plans a trip to another country, which has no Vietnam guide', async ({ page }) => {
    test.setTimeout(60_000);
    await page.clock.setFixedTime(IN_ROME);
    await page.goto('/');
    await page.getByRole('link', { name: 'Plan your trip' }).click();
    await page.getByRole('button', { name: 'Make the trip' }).click();
    await expect(page.locator('#trip-name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#stop-0-from')).toHaveAttribute('aria-invalid', 'true');

    await planItaly(page);
    await page.getByRole('button', { name: 'Make the trip' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.locator('.hero__big')).toHaveText('Rome');
    await expect(page.locator('.hero__label')).toHaveText('Day 2 of 7');
    await expect(page.locator('.leg__title')).toHaveText([
      'Travel to Rome',
      'Travel to Florence',
      'Travel home',
    ]);
    await expect(page.locator('.tab')).toHaveCount(3);
    await expect(page.getByText('Most-used cards')).toHaveCount(0);
    // The guide's pages lead to Today instead.
    await page.goto('/food/places');
    await expect(page.locator('.hero__big')).toHaveText('Rome');

    await page.goto('/money');
    await expect(page.locator('.rate__value')).toContainText('£');
    await expect(page.locator('.deck-card--price')).toHaveCount(0);
    await page.getByLabel('Price in EUR').fill('0');
    await expect(page.locator('.converter')).toHaveText('£0');

    await page.goto('/spend/add');
    for (const key of ['1', '2', '.', '5', '0'])
      await page.locator('.sheet__keys').getByRole('button', { name: key, exact: true }).click();
    await expect(page.locator('.sheet__amount')).toHaveText('€12.50');
    await page.locator('.chip', { hasText: 'Food' }).click();
    await page.locator('.sheet__save').click();
    await page.goto('/spend');
    await expect(page.locator('.day-log .entry')).toContainText('€12.50');

    // Help has no Vietnamese cards or numbers, and asks for the local ones.
    await page.goto('/help');
    await expect(page.locator('.lost-button')).toHaveAttribute('href', '/show/walk');
    await expect(page.locator('body')).not.toContainText('115');
    await page.goto('/manage/contacts');
    await page.getByLabel('Ambulance there').fill('112');
    await page.getByRole('button', { name: 'Save' }).click();
    await page.goto('/help');
    await expect(page.locator('.call')).toHaveAttribute('href', 'tel:112');

    for (const path of [
      '/',
      '/money',
      '/help',
      '/help/whatif',
      '/manage',
      '/spend',
      '/trip/edit',
    ]) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      expect(await sidewaysOverflow(page), path).toBeLessThanOrEqual(0);
      await expect(page.locator('body'), path).not.toContainText(/Hanoi|Sapa|Da Nang| đ/);
    }
  });

  test('plans a trip in airplane mode', async ({ page, context }) => {
    await page.goto('/');
    await waitForOfflineCopy(page);
    await context.setOffline(true);
    await page.goto('/trip/new');
    await planItaly(page);
    await page.getByRole('button', { name: 'Make the trip' }).click();
    await expect(page.locator('.tab')).toHaveCount(3);
    await page.reload();
    await expect(page.locator('.tab')).toHaveCount(3);
  });
});

test('a new first day moves the day plans along, and spends lock the currencies', async ({
  page,
}) => {
  const items = [{ time: '09:00', what: 'Boat ride', kind: 'place' }];
  await onPhone(page, { days: { '2026-12-06': { items, weather: 'clear' } } });
  await page.goto('/manage');
  await page.getByRole('link', { name: 'Change the trip' }).click();
  await expect(page.locator('#stop-0-name')).toHaveValue('Da Nang');
  await page.locator('#stop-0-from').fill('2026-12-04');
  await page.getByRole('button', { name: 'Save the trip' }).click();
  await expect(page).toHaveURL('/manage');
  const days = await saved<Record<string, { items: { what: string }[] }>>(page, 'days');
  expect(days?.['2026-12-05']?.items[0]?.what).toBe('Boat ride');
  // Names nobody changed keep both languages.
  expect((await saved<Trip>(page, 'trip'))?.stops[0]?.gu).toBe('દા નાંગ');

  await page.goto('/spend/add?kind=cash');
  await page.locator('.sheet__keys').getByRole('button', { name: '5', exact: true }).click();
  await page.locator('.sheet__keys').getByRole('button', { name: '000', exact: true }).click();
  await page.locator('.sheet__save').click();
  await expect(page).not.toHaveURL(/add/);
  await page.goto('/trip/edit');
  await expect(page.locator('#trip-home')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Somewhere else' })).toBeDisabled();
});

test('a trip file carries the plan to another phone, without anything private', async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(60_000);
  // Without a share sheet, the file is downloaded.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: undefined });
  });
  await onPhone(page, {
    hotels: { sapa: { name: 'Example Lodge', address: '5 Example Road' } },
    contacts: { people: [{ name: 'Asha', phone: '+91 98765 43210', helper: true }] },
    medicines: { rows: [{ who: 'Asha', name: 'Examplamine', dose: '', use: 'fever' }] },
  });
  await page.goto('/trip/share');
  await expect(page.locator('input[type="checkbox"]:checked')).toHaveCount(0);
  const [plain] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Send the file' }).click(),
  ]);
  expect(plain.suggestedFilename()).toBe('Vietnam-family-trip.txt');
  const text = await readFile(await plain.path(), 'utf8');
  expect(text).toContain('Example Lodge');
  expect(text).not.toMatch(/Asha|98765|Examplamine/);

  await page.locator('#share-contacts').check();
  const [full] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Send the file' }).click(),
  ]);
  const withContacts = await readFile(await full.path());
  expect(withContacts.toString()).toContain('98765');

  const context = await anotherPhone(browser, testInfo);
  try {
    const other = await context.newPage();
    await other.goto('/trip/open');
    const upload = (name: string, buffer: Buffer) =>
      other.locator('#trip-file').setInputFiles({ name, mimeType: 'text/plain', buffer });
    await upload('shopping.txt', Buffer.from('milk, bread'));
    await expect(other.getByRole('alert')).toHaveText("This isn't a trip file, or it's damaged.");
    await expect(other.getByRole('button', { name: 'Use this trip' })).toHaveCount(0);

    await upload('trip.txt', withContacts);
    await expect(other.locator('.row')).toContainText('Vietnam family trip');
    // Nothing changes until someone says so.
    expect(await saved(other, 'trip')).toBeNull();
    await other.getByRole('button', { name: 'Use this trip' }).click();
    await expect(other.locator('.tab')).toHaveCount(5);
    expect(await saved(other, 'hotels')).toEqual(await saved(page, 'hotels'));
    expect(await saved(other, 'contacts')).toEqual(await saved(page, 'contacts'));
    expect(await saved(other, 'medicines')).toBeNull();
  } finally {
    await context.close();
  }
});

test('erasing removes everything typed, after a clear warning', async ({ page }) => {
  await onPhone(page, { contacts: { people: [{ name: 'Asha', phone: '+91 98765 43210' }] } });
  await page.goto('/manage');
  await page.getByRole('link', { name: 'Erase everything on this phone' }).click();
  await expect(page.locator('.section__lead')).toContainText("This can't be undone.");
  await page.getByRole('button', { name: 'Yes, erase everything' }).click();
  await expect(page.getByRole('heading', { name: 'Yatra' })).toBeVisible();
  for (const name of ['trip', 'days', 'contacts', 'spend']) {
    expect(await saved(page, name), name).toBeNull();
  }
});

test('a phone in the simple view can still open a newer trip file', async ({ page }) => {
  await useSimpleView(page);
  await page.goto('/help');
  await page.getByRole('link', { name: /Open a trip file/ }).click();
  await expect(page).toHaveURL('/trip/open');
  await expect(page.locator('#trip-file')).toBeVisible();
  await page.goto('/trip/edit');
  await expect(page.locator('form')).toHaveCount(0);
});

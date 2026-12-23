import { expect, type Page } from '@playwright/test';
import { onPhone, test, useSimpleView } from './fixtures';
import { waitForOfflineCopy } from './helpers';

// The help alert, which sends the family "I need help" with where the phone is, and the daily
// "we're fine" message to someone at home. Both open the phone's own WhatsApp or SMS with the
// words typed in. Every number and place here is made up.

const CONTACTS = {
  people: [
    { name: 'Asha', phone: '+91 98765 43210', helper: true },
    { name: 'Dev', phone: '+84 912 345 678', helper: true },
    { name: 'Meera', phone: '+91 90000 11111', helper: false },
  ],
  backupName: 'Nila',
  backupPhone: '+91 90000 33333',
};

const HERE = { latitude: 16.0544, longitude: 108.2022, accuracy: 14 };
/** Vietnam's morning on 9 Dec, in Sapa. */
const IN_SAPA = new Date('2026-12-09T02:00:00Z');

/**
 * The start of an SMS link to that number. An iPhone wants `&body=`, Android the standard
 * `?body=`, so each test phone expects its own.
 */
function smsTo(number: string): string {
  return `sms:${number}${test.info().project.name === 'iphone' ? '&' : '?'}body=`;
}

/** Keeps a tapped link from leaving the app, so the test never reaches WhatsApp itself. */
async function stayInApp(page: Page): Promise<void> {
  await page.evaluate(() =>
    document.addEventListener('click', (event) => event.preventDefault(), { capture: true }),
  );
}

test('the alert says where the phone is, on WhatsApp or by SMS', async ({ page, context }) => {
  await onPhone(page, { contacts: CONTACTS });
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(HERE);

  await page.goto('/help');
  await page.getByRole('button', { name: /Send my location to the family/ }).click();
  await expect(page.locator('.alert-status')).toHaveText(
    'Found where you are. Tap below, then tap Send.',
  );
  await expect(page.locator('.alert-send__who')).toHaveText(['Asha', 'Dev']);

  const text = encodeURIComponent(
    'I need help. I am here: https://maps.google.com/?q=16.054400,108.202200 (to within about 10 m)',
  );
  const asha = page.locator('.alert-send').first();
  await expect(asha.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
    'href',
    `https://wa.me/919876543210?text=${text}`,
  );
  await expect(asha.getByRole('link', { name: 'SMS' })).toHaveAttribute(
    'href',
    `${smsTo('+919876543210')}${text}`,
  );
});

test('without internet, the alert still goes by SMS', async ({ page, context }) => {
  await onPhone(page, { contacts: CONTACTS });
  await page.goto('/help');
  await waitForOfflineCopy(page);
  await context.setOffline(true);
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(HERE);
  await page.reload();
  await page.getByRole('button', { name: /Send my location to the family/ }).click();
  await expect(page.locator('.alert-send__sms')).toHaveCount(2);
  await expect(page.locator('.alert-send__chat')).toHaveCount(0);
});

test("a phone that can't find itself still sends for help", async ({ page }) => {
  await onPhone(page, { contacts: CONTACTS });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_found: unknown, failed: (error: unknown) => void) =>
          failed({ code: 1, PERMISSION_DENIED: 1 }),
      },
    });
  });
  await page.goto('/help');
  await page.getByRole('button', { name: /Send my location to the family/ }).click();
  await expect(page.locator('.alert-status')).toContainText(
    "The phone couldn't find where you are.",
  );
  await expect(page.locator('.alert-send__sms').first()).toHaveAttribute(
    'href',
    `${smsTo('+919876543210')}${encodeURIComponent("I need help. My phone couldn't find where I am. Please call me.")}`,
  );
});

test('without numbers, there is no alert button', async ({ page }) => {
  await page.goto('/help');
  await expect(page.locator('.numbers-note').first()).toBeVisible();
  await expect(page.locator('.alert-button')).toHaveCount(0);
});

test('Today sends "we\'re fine" home, once a day', async ({ page }) => {
  await onPhone(page, { contacts: CONTACTS });
  await page.clock.setFixedTime(IN_SAPA);
  await page.goto('/');

  const fine = page.locator('.fine');
  await expect(fine.locator('.fine__title')).toHaveText('Send "we\'re fine"');
  await expect(fine.locator('.fine__sub')).toHaveText('Nila, on WhatsApp');
  await expect(fine).toHaveAttribute(
    'href',
    `https://wa.me/919000033333?text=${encodeURIComponent('We are all fine. Today we are in Sapa.')}`,
  );

  await stayInApp(page);
  await fine.click();
  await expect(fine.locator('.fine__title')).toHaveText("Today's message is sent");
  // The tick is remembered on this phone for the rest of the day.
  await page.reload();
  await expect(page.locator('.fine__title')).toHaveText("Today's message is sent");
});

test('Today asks for a person at home, and the simple view never does', async ({ page }) => {
  await page.clock.setFixedTime(IN_SAPA);
  await page.goto('/');
  const ask = page.locator('.fine--empty');
  await expect(ask).toContainText('add a person at home');
  await ask.getByRole('link', { name: 'Add' }).click();
  await expect(page).toHaveURL('/manage/contacts');

  await useSimpleView(page);
  await page.goto('/');
  await expect(page.locator('.plan-tools, .tab').first()).toBeVisible();
  await expect(page.locator('.fine')).toHaveCount(0);
});

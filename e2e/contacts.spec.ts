import { expect } from '@playwright/test';
import { onPhone, saved, test, useSimpleView } from './fixtures';
import { waitForOfflineCopy } from './helpers';

// The family's numbers: typed on Manage, kept on the phone, and shown on Help and on the "I'm
// lost" card, also in airplane mode. All the numbers here are made up.

const ASHA = { name: 'Asha', phone: '+91 98765 43210', helper: true };
const DEV = { name: 'Dev', phone: '+84 912 345 678', helper: true };
const MEERA = { name: 'Meera', phone: '+91 90000 11111', helper: false };

test('contacts are typed on Manage, and Help shows them', async ({ page }) => {
  await page.goto('/manage');
  await page.getByRole('link', { name: 'Contacts' }).click();
  await expect(page).toHaveURL('/manage/contacts');

  for (const [index, person] of [ASHA, DEV, MEERA].entries()) {
    await page.locator(`#person-${index}-name`).fill(person.name);
    await page.locator(`#person-${index}-phone`).fill(person.phone);
  }
  // Without the country code, it would not dial from another country's phone.
  await page.locator('#person-1-phone').fill('912 345 678');
  await page.locator('#person-2-helper').uncheck();
  await page.getByLabel('Insurance company').fill('Example Insurance');
  await page.getByLabel('Insurance helpline').fill('+91 1800 000 000');
  await page.getByLabel('Policy number').fill('POL-12345');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.locator('.field__problem')).toHaveText([
    'Start with + and the country code, like +91',
  ]);
  await expect(page.locator('#person-1-phone')).toHaveAttribute('aria-invalid', 'true');
  expect(await saved(page, 'contacts')).toBeNull();

  await page.locator('#person-1-phone').fill(DEV.phone);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.form__saved')).toBeVisible();
  expect(await saved(page, 'contacts')).toEqual({
    people: [ASHA, DEV, MEERA],
    insurer: 'Example Insurance',
    insurancePhone: '+91 1800 000 000',
    policy: 'POL-12345',
  });

  // The family comes straight after "I'm lost", before anything else on Help.
  await page.goto('/help');
  await expect(
    page.locator('.body > .section').first().locator('.contact .contact__name'),
  ).toHaveText(['Asha', 'Dev', 'Meera']);

  await page.goto('/help/numbers');
  const insurance = page.locator('.contact', { hasText: 'Example Insurance' });
  await expect(insurance).toContainText('Policy number: POL-12345');
  await expect(insurance.getByRole('link', { name: 'Call' })).toHaveAttribute(
    'href',
    'tel:+911800000000',
  );
});

test('the numbers are on Help and the lost card, also in airplane mode', async ({
  page,
  context,
}) => {
  await onPhone(page, { contacts: { people: [ASHA, DEV, MEERA] } });
  await useSimpleView(page);
  await page.goto('/help');
  await waitForOfflineCopy(page);
  const asha = page.locator('.contact', { hasText: 'Asha' });
  await expect(asha.getByRole('link', { name: 'Call' })).toHaveAttribute(
    'href',
    'tel:+919876543210',
  );
  await expect(asha.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
    'href',
    'https://wa.me/919876543210',
  );

  await context.setOffline(true);
  await page.goto('/show/lost');
  await expect(page.locator('.fullcard__detail')).toHaveText(
    'Xin hãy giúp tôi gọi điện cho gia đình tôi.',
  );
  // Only the people ticked for it.
  await expect(page.locator('.lost-number__phone')).toHaveText([ASHA.phone, DEV.phone]);
  await expect(page.locator('.lost-number__who')).toHaveText(['Gia đình: Asha', 'Gia đình: Dev']);
  await expect(page.locator('.lost-number__call').first()).toHaveAttribute(
    'href',
    'tel:+919876543210',
  );
  // WhatsApp needs internet, so it steps aside.
  await expect(page.locator('.lost-number__chat')).toHaveCount(0);
});

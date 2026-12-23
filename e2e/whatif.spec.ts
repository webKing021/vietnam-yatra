import { expect, type Page } from '@playwright/test';
import { onPhone, saved, test, useSimpleView } from './fixtures';
import { sidewaysOverflow, useGujarati, waitForOfflineCopy, wordsMatching } from './helpers';

// "If something goes wrong". One door on Help leads to a short guide for each thing
// that can: steps for everyone first, then the steps for whoever plans the trip, which the
// simple view leaves out. Every number here is made up.

const GUIDES = [
  'Lost phone',
  'Lost passport',
  'Separated from a tour group',
  "Card doesn't work",
  'Lost bag',
  'Missed a flight',
  'Unwell in Sapa',
  'Flooding in Da Nang',
  'Road closed',
  'Cable car closed',
  'Tour cancelled',
];

/** Playwright's WebKit for Windows crashes if the page moves on mid-animation. */
async function settled(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-morphing');
}

async function tapInView(page: Page, name: string | RegExp) {
  const link = page.getByRole('link', { name }).first();
  await link.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  await link.tap();
}

test('Help leads to a guide for each thing that can go wrong', async ({ page }) => {
  await page.goto('/help');
  await tapInView(page, /^If something goes wrong/);
  await expect(page).toHaveURL('/help/whatif');
  await expect(page.locator('.masthead__title')).toHaveText('If something goes wrong');
  await expect(page.locator('.door__title')).toHaveText(GUIDES);
});

test('each guide opens with numbered steps, and leads back to the list', async ({ page }) => {
  // Eleven guides opened one after another, so more than the usual half minute on a busy PC.
  test.setTimeout(90_000);
  for (const name of GUIDES) {
    await page.goto('/help/whatif');
    await tapInView(page, new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    await expect(page.locator('.masthead__title'), name).toHaveText(name);
    await expect(page.locator('.section__title').first()).toHaveText('Do this');
    expect(await page.locator('.steps__item').count(), name).toBeGreaterThan(0);
    await expect(page.locator('.steps__number').first()).toHaveText('1');
    // The Help button stays lit, and nothing scrolls sideways.
    await expect(page.getByRole('link', { name: 'Help', exact: true }).last()).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(await sidewaysOverflow(page), name).toBeLessThanOrEqual(0);

    await page.locator('.topbar__back').tap();
    await expect(page).toHaveURL('/help/whatif');
  }
});

test('the simple view shows the steps for everyone, and leaves out the rest', async ({ page }) => {
  await useSimpleView(page);
  await page.goto('/help/whatif/passport');
  await expect(page.locator('.steps__item')).toHaveText([
    '1Tell the family at once.',
    '2Look in every bag and pocket, and ask at the hotel reception. Hotels often keep passports.',
    "3Don't go anywhere alone about it. Take someone with you.",
  ]);
  await expect(page.locator('.section__title', { hasText: 'plans the trip' })).toHaveCount(0);
  // The embassy and the police card are one tap away.
  await expect(page.locator('.door__title')).toHaveText(['Embassy and insurance']);
  await expect(page.locator('.tile__title')).toHaveText(['Please call the police']);
});

test('a card opened from a guide leads back to the guide', async ({ page }) => {
  await page.goto('/help/whatif/group');
  await page.locator('.tile', { hasText: "I'm lost" }).tap();
  await expect(page).toHaveURL(/\/show\/lost$/);
  await settled(page);
  await page.getByRole('link', { name: 'Back', exact: true }).tap();
  await expect(page).toHaveURL('/help/whatif/group');
});

test('the flood guide calls rescue and an ambulance in one tap', async ({ page }) => {
  await page.goto('/help/whatif/flood');
  const calls = page.locator('.call');
  await expect(calls).toHaveCount(2);
  await expect(calls.nth(0)).toHaveAttribute('href', 'tel:114');
  await expect(calls.nth(1)).toHaveAttribute('href', 'tel:115');
});

const CARDS = { what: 'Example Bank cards, Dev', phone: '+91 22 0000 0000' };
const SIM = { what: 'Example Mobile SIM, Asha', phone: '+91 90000 00000' };

test('the numbers to block are typed on Manage, with a check for the country code', async ({
  page,
}) => {
  await page.goto('/help/whatif/phone');
  await page.getByRole('link', { name: 'Add the numbers' }).click();
  await expect(page).toHaveURL('/manage/blocking');

  // One empty row to start, and another appears as each is filled in.
  await expect(page.locator('fieldset[data-row]')).toHaveCount(1);
  await page.locator('#block-0-what').fill(CARDS.what);
  await page.locator('#block-0-phone').fill('1800 000 000');
  await expect(page.locator('fieldset[data-row]')).toHaveCount(2);
  await page.locator('#block-1-what').fill(SIM.what);
  await page.locator('#block-1-phone').fill(SIM.phone);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.field__problem')).toHaveText(
    'Write the number for calling from abroad: + and the country code, like +91',
  );
  await page.locator('#block-0-phone').fill(CARDS.phone);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.form__saved')).toBeVisible();
  expect(await saved(page, 'blocking')).toEqual({ rows: [CARDS, SIM] });

  await page.goto('/help/whatif/phone');
  await expect(page.locator('.contact__name')).toHaveText([CARDS.what, SIM.what]);
  await expect(page.locator('.contact__call').first()).toHaveAttribute('href', 'tel:+912200000000');
  await expect(page.locator('.section__title')).toHaveText([
    'Do this',
    'Numbers to block',
    'For whoever plans the trip',
  ]);
  await expect(page.locator('.door__title')).toHaveText([
    'Find an Android phone',
    'Find an iPhone',
  ]);
});

test('the numbers to block show in airplane mode, in Gujarati', async ({ page, context }) => {
  await onPhone(page, { blocking: { rows: [CARDS, SIM] } });
  await useSimpleView(page);
  await useGujarati(page);
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);
  await page.goto('/help/whatif/phone');
  await expect(page.locator('.contact__name')).toHaveText([CARDS.what, SIM.what]);
  await expect(page.locator('.contact__number').first()).toHaveText('+૯૧ ૨૨ ૦૦૦૦ ૦૦૦૦');
  await expect(page.locator('.section__title')).toHaveText(['આ કરો', 'બ્લૉક કરવાના નંબર']);
  expect(await wordsMatching(page, /[A-Za-z]/)).toEqual([]);
});

test('an unknown guide shows the list instead', async ({ page }) => {
  await page.goto('/help/whatif/no-such-thing');
  await expect(page.locator('.masthead__title')).toHaveText('If something goes wrong');
});

test('the guides work in airplane mode', async ({ page, context }) => {
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);

  await page.goto('/help/whatif');
  await expect(page.locator('.door')).toHaveCount(GUIDES.length);
  await page.goto('/help/whatif/sapa');
  await expect(page.locator('.steps__item')).toHaveCount(6);
  await expect(page.locator('.tile__title')).toHaveText(['Where is a pharmacy?']);
});

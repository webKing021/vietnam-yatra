import { expect } from '@playwright/test';
import { onPhone, saved, test, useSimpleView } from './fixtures';
import { useGujarati, waitForOfflineCopy, wordsMatching } from './helpers';

// Each person's medicines, typed by their generic names on Manage. Help's "Our medicines" shows
// them, offline too, and each opens a card in Vietnamese for the pharmacist. Every medicine and
// person here is made up.

const FIRST = { who: 'Person A', name: 'Examplamine', dose: '500 mg', use: 'diabetes' };
const SECOND = { who: 'Person B', name: 'Testolol', dose: '5 mg', use: 'blood-pressure' };
const THIRD = { who: 'Person A', name: 'Sampleprazole', dose: '', use: 'stomach' };

test('medicines are added on Manage, and each opens a card for the pharmacist', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto('/help/medicines');
  await expect(page.locator('.numbers-note')).toHaveText('No medicines yet. Add the medicines');
  await page.getByRole('link', { name: 'Add the medicines' }).click();
  await expect(page).toHaveURL('/manage/medicines');

  await expect(page.locator('fieldset[data-row]')).toHaveCount(1);
  await page.locator('#medicine-0-name').fill(FIRST.name);
  await page.locator('#medicine-0-dose').fill(FIRST.dose);
  await page.locator('#medicine-0-use').selectOption('diabetes');
  await expect(page.locator('fieldset[data-row]')).toHaveCount(2);
  await page.locator('#medicine-1-who').fill(SECOND.who);
  await page.locator('#medicine-1-name').fill(SECOND.name);
  await page.locator('#medicine-1-dose').fill(SECOND.dose);
  await page.locator('#medicine-1-use').selectOption('blood-pressure');

  // Whose it is can't be left out.
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.field__problem')).toHaveText('Say whose medicine it is');
  await page.locator('#medicine-0-who').fill(FIRST.who);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.form__saved')).toBeVisible();
  expect(await saved(page, 'medicines')).toEqual({ rows: [FIRST, SECOND] });

  // Help lists them by person, with a way to change them.
  await page.goto('/help/medicines');
  await expect(page.locator('.medicine-group__who')).toHaveText(['Person A', 'Person B']);
  await expect(page.locator('.medicine-tile__name')).toHaveText([
    'Examplamine 500 mg',
    'Testolol 5 mg',
  ]);
  await expect(page.locator('.medicine-tile__use')).toHaveText(['Diabetes', 'Blood pressure']);
  await expect(page.getByRole('link', { name: 'Change the medicines' })).toBeVisible();

  // The card shows the generic name, the strength and the use in Vietnamese.
  await page.locator('.medicine-tile').nth(1).tap();
  await expect(page).toHaveURL('/show/medicine?m=1');
  await expect(page.locator('.fullcard__vi')).toHaveText(
    'Xin chào. Tôi cần mua thuốc có hoạt chất này.',
  );
  await expect(page.locator('.medicine__name')).toHaveText('Testolol');
  await expect(page.locator('.medicine__dose')).toHaveText('5 mg');
  await expect(page.locator('.medicine__use')).toHaveText('Huyết áp cao');
  await expect(page.locator('.fullcard__meaning')).toHaveText('I need this medicine');

  // The pharmacist answers, and the family sees it. The card still knows which medicine.
  await page.getByRole('button', { name: 'Không có' }).tap();
  await expect(page).toHaveURL('/show/medicine?m=1&a=none');
  await expect(page.locator('.result__words')).toHaveText("They don't have it");
  await expect(page.locator('.next-card__title')).toHaveText('Where is a pharmacy?');
  await page.getByRole('button', { name: 'Ask again' }).tap();
  await expect(page).toHaveURL('/show/medicine?m=1');
  await expect(page.locator('.medicine__name')).toHaveText('Testolol');

  // Back returns to the list.
  await page.getByRole('link', { name: 'Back', exact: true }).tap();
  await expect(page).toHaveURL('/help/medicines');
});

test('the medicines open in airplane mode, in Gujarati', async ({ page, context }) => {
  await onPhone(page, { medicines: { rows: [FIRST, SECOND, THIRD] } });
  await useSimpleView(page);
  await useGujarati(page);
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);
  await page.goto('/help/medicines');
  // Each person's medicines together, in the order first typed.
  await expect(page.locator('.medicine-group__who')).toHaveText(['Person A', 'Person B']);
  await expect(page.locator('.medicine-tile__name')).toHaveText([
    'Examplamine 500 mg',
    'Sampleprazole',
    'Testolol 5 mg',
  ]);
  await expect(page.locator('.medicine-tile__use')).toHaveText([
    'ડાયાબિટીસ',
    'ઍસિડિટી, પેટ',
    'બ્લડ પ્રેશર',
  ]);
  // The simple view has nothing to change.
  await expect(page.locator('.numbers-note')).toHaveCount(0);
  expect(await wordsMatching(page, /[A-Za-z]/)).toEqual([]);

  await page.locator('.medicine-tile').nth(1).tap();
  await expect(page).toHaveURL('/show/medicine?m=2');
  await expect(page.locator('.medicine__name')).toHaveText('Sampleprazole');
  await expect(page.locator('.medicine__dose')).toHaveCount(0);
  await expect(page.locator('.medicine__use')).toHaveText('Dạ dày, trào ngược axit');
  expect(await wordsMatching(page, /[A-Za-z]/)).toEqual([]);
});

test('a medicine card for a medicine this phone does not have says so', async ({ page }) => {
  await page.goto('/show/medicine?m=0');
  await expect(page.locator('.fullcard__note')).toHaveText(
    "This medicine isn't on this phone. Open Our medicines on Help.",
  );
  await expect(page.getByRole('link', { name: 'Back', exact: true })).toBeVisible();
});

test('Unwell in Sapa leads to the medicines', async ({ page }) => {
  await page.goto('/help/whatif/sapa');
  const door = page.getByRole('link', { name: /^Our medicines/ });
  await door.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  await door.tap();
  await expect(page).toHaveURL('/help/medicines');
});

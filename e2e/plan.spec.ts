import { expect, type Page } from '@playwright/test';
import { onPhone, saved, test, useSimpleView } from './fixtures';
import { useGujarati, waitForOfflineCopy, wordsMatching } from './helpers';

// Each day's plan, typed on Manage and shown on Today, offline too: what is next, the
// clear-weather or rain plan, how easy each place is, and what to wear. Every plan here is
// made up.

/** Vietnam's morning on 9 Dec, in Sapa: 9:00 there. */
const IN_SAPA = new Date('2026-12-09T02:00:00Z');
const DAY = '2026-12-09';

const BREAKFAST = {
  time: '08:00',
  what: 'Breakfast',
  where: '',
  kind: 'food',
  comfort: '',
  steps: false,
  toilets: false,
  which: 'both',
};
const WALK = {
  time: '09:30',
  what: 'Village walk',
  where: 'Example village',
  kind: 'place',
  comfort: 'hard',
  steps: true,
  toilets: false,
  which: 'clear',
};
const TEA = {
  time: '09:30',
  what: 'Tea at the hotel',
  where: '',
  kind: 'rest',
  comfort: 'easy',
  steps: false,
  toilets: true,
  which: 'rain',
};

interface SavedDay {
  items: unknown[];
  weather: string;
}

async function day(page: Page): Promise<SavedDay | undefined> {
  return (await saved<Record<string, SavedDay>>(page, 'days'))?.[DAY];
}

test('before the trip, Today shows the first day to look over', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-20T06:00:00Z'));
  await page.goto('/');
  const first = page.locator('.section', { hasText: 'The first day, Saturday, 5 December' });
  await expect(first.locator('.numbers-note')).toHaveText('No plan for this day yet. Add the plan');
  // What to wear in Da Nang, where the first day ends.
  const wear = page.locator('.section', { hasText: 'What to wear' });
  await expect(wear.locator('.section__lead')).toHaveText('Warm, about 20 to 25 degrees');
  await expect(wear.locator('.wear__item').first()).toHaveText('Light cotton clothes');
});

test('a day is planned on Manage, and Today shows what is next', async ({ page }) => {
  test.setTimeout(60_000);
  await page.clock.setFixedTime(IN_SAPA);
  await page.goto('/manage');
  await page.getByRole('link', { name: 'Day plans' }).click();
  await expect(page.locator('.row')).toHaveCount(13);
  await page.getByRole('link', { name: 'Day 5, Wednesday, 9 December, Sapa' }).click();
  await expect(page).toHaveURL(`/manage/plan/${DAY}`);

  // Typed out of order: the plan saves in time order.
  await page.locator('#item-0-time').fill(WALK.time);
  await page.locator('#item-0-what').fill(WALK.what);
  await page.locator('#item-0-where').fill(WALK.where);
  await page.locator('#item-0-comfort').selectOption('hard');
  await page.locator('#item-0-which').selectOption('clear');
  await page.locator('#item-0-steps').check();
  await page.locator('#item-1-time').fill(BREAKFAST.time);
  await page.locator('#item-1-kind').selectOption('food');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.field__problem')).toHaveText('Say what happens');
  await page.locator('#item-1-what').fill(BREAKFAST.what);
  await page.locator('#item-2-time').fill(TEA.time);
  await page.locator('#item-2-what').fill(TEA.what);
  await page.locator('#item-2-kind').selectOption('rest');
  await page.locator('#item-2-comfort').selectOption('easy');
  await page.locator('#item-2-which').selectOption('rain');
  await page.locator('#item-2-toilets').check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.form__saved')).toBeVisible();
  expect((await day(page))?.items).toEqual([BREAKFAST, WALK, TEA]);
  expect((await day(page))?.weather).toBe('clear');

  // Today, at 9 in the morning in Sapa.
  await page.goto('/');
  const today = page.locator('.section', { hasText: "Today's plan" });
  await expect(today.locator('.plan-weather')).toHaveText('Clear-weather plan');
  await expect(today.locator('.plan-next__label')).toHaveText('Next, 9:30 am');
  await expect(today.locator('.plan-next__what')).toHaveText('Village walk');
  await expect(today.locator('.plan-item__what')).toHaveText(['Breakfast', 'Village walk']);
  await expect(today.locator('.plan-item').first()).toHaveClass(/plan-item--now/);
  await expect(today.locator('.plan-item').nth(1).locator('.plan-item__marks')).toHaveText(
    'HardLots of steps or slopes',
  );
  await expect(today.locator('.plan-updated')).toContainText('Last changed');
  const wear = page.locator('.section', { hasText: 'What to wear' });
  await expect(wear.locator('.wear__item').first()).toHaveText('Thermals under a warm jacket');

  // Fog in the morning: one tap switches the day to the rain or fog plan.
  await today.getByRole('button', { name: 'Switch to the rain or fog plan' }).click();
  await expect(today.locator('.plan-weather')).toHaveText('Rain or fog plan');
  await expect(today.locator('.plan-item__what')).toHaveText(['Breakfast', 'Tea at the hotel']);
  await expect(wear.locator('.wear__item').nth(1)).toHaveText('A raincoat over the jacket');
  expect((await day(page))?.weather).toBe('rain');
});

test("the day's plan shows in airplane mode, in Gujarati", async ({ page, context }) => {
  await onPhone(page, { days: { [DAY]: { items: [BREAKFAST, WALK, TEA], weather: 'rain' } } });
  await useSimpleView(page);
  await useGujarati(page);
  await page.clock.setFixedTime(IN_SAPA);
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);
  await page.reload();
  const today = page.locator('.section', { hasText: 'આજનો કાર્યક્રમ' });
  await expect(today.locator('.plan-weather')).toHaveText('વરસાદ કે ધુમ્મસનો કાર્યક્રમ');
  await expect(today.locator('.plan-next__label')).toHaveText('હવે પછી, સવારે ૯:૩૦');
  await expect(today.locator('.plan-item__what')).toHaveText(['Breakfast', 'Tea at the hotel']);
  await expect(today.locator('.comfort')).toHaveText('સહેલું');
  // The simple view can't switch the plan or change it.
  await expect(page.locator('.plan-switch')).toHaveCount(0);
  await expect(page.locator('.plan-tools')).toHaveCount(0);
  expect(await wordsMatching(page, /[A-Za-z]/)).toEqual([]);
});

test('a day with one plan has nothing to switch, and a day without one says so', async ({
  page,
}) => {
  await onPhone(page, { days: { [DAY]: { items: [BREAKFAST], weather: 'clear' } } });
  await page.clock.setFixedTime(IN_SAPA);
  await page.goto('/');
  await expect(page.locator('.plan-item__what')).toHaveText(['Breakfast']);
  // No separate rain plan, so nothing to switch.
  await expect(page.locator('.plan-weather')).toHaveCount(0);

  await page.clock.setFixedTime(new Date('2026-12-10T02:00:00Z'));
  await page.reload();
  await expect(
    page.locator('.section', { hasText: "Today's plan" }).locator('.numbers-note'),
  ).toHaveText('No plan for this day yet. Add the plan');
});

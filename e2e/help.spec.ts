import { expect, type Page } from '@playwright/test';
import { test } from './fixtures';
import { sidewaysOverflow, waitForOfflineCopy } from './helpers';

// The Help screen. It opens short, in the order things are needed in a hurry: "I'm lost", the
// family's numbers, then cards a local reads before calling for the family and the emergency
// numbers. Doctor, hospital and embassy each have a door to their own page. All of it works
// offline. The family's own numbers are tested in contacts.spec.ts.

const DOCTOR = [
  'Fever',
  'Stomach pain',
  'Diarrhoea',
  'Vomiting',
  'Chest pain',
  'Trouble breathing',
  'Dizziness',
  'Cold and cough',
  'A fall or injury',
  'High blood pressure',
  'Diabetes',
];

/** Help's own pages, by the door that opens each. */
const PAGES = [
  { door: 'Doctor', path: '/help/doctor' },
  { door: 'Hospital', path: '/help/hospital' },
  { door: 'Our medicines', path: '/help/medicines' },
  { door: 'Embassy and insurance', path: '/help/numbers' },
  { door: 'If something goes wrong', path: '/help/whatif' },
];

/** Playwright's WebKit for Windows crashes if the page moves on mid-animation. */
async function settled(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-morphing');
}

/** Opens a page on a given day, in Vietnam's morning. */
async function on(page: Page, date: string, path = '/help') {
  await page.clock.setFixedTime(new Date(`${date}T02:00:00Z`));
  await page.goto(path);
}

/** Taps a link after bringing it to the middle of the screen, clear of the tab bar. */
async function tapInView(page: Page, name: string | RegExp) {
  const link = page.getByRole('link', { name }).first();
  await link.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  await link.tap();
}

function tab(page: Page, name: string) {
  return page.locator('.city-tab').filter({ hasText: name });
}

test('Help puts "I\'m lost" first, then the family, emergency, and doors to the rest', async ({
  page,
}) => {
  await page.goto('/help');
  await expect(page.locator('.section__title')).toHaveText([
    'Call the family',
    'Emergency',
    'More help',
  ]);
  await expect(page.locator('.door__title')).toHaveText(PAGES.map((item) => item.door));

  const lost = await page.locator('.lost-button').boundingBox();
  const first = await page.locator('.section').first().boundingBox();
  expect(lost?.y ?? 999).toBeLessThan(first?.y ?? 0);
  // Above the fold, so nobody has to scroll for it. So is where the family's numbers go.
  const fold = page.viewportSize()?.height ?? 0;
  expect((lost?.y ?? 999) + (lost?.height ?? 0)).toBeLessThan(fold);
  expect(first?.y ?? 999).toBeLessThan(fold);

  // Nothing long is left on it: no doctor's tiles, hospitals or embassy.
  await expect(page.locator('.tiles--compact, .place--hospital, .contact')).toHaveCount(0);
});

test('each door opens its page, which leads back to Help and keeps the Help button lit', async ({
  page,
}) => {
  for (const { door, path } of PAGES) {
    await page.goto('/help');
    await tapInView(page, new RegExp(`^${door}`));
    await expect(page).toHaveURL(path);
    await expect(page.locator('.masthead__title')).toHaveText(door);
    await expect(page.getByRole('link', { name: 'Help', exact: true }).last()).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(await sidewaysOverflow(page), path).toBeLessThanOrEqual(0);

    await page.locator('.topbar__back').tap();
    await expect(page).toHaveURL('/help');
  }
});

test('the emergency numbers can each be tapped to call', async ({ page }) => {
  await page.goto('/help');
  const calls = page.locator('.call');
  await expect(calls).toHaveCount(3);
  await expect(calls.nth(0)).toHaveAttribute('href', 'tel:115');
  await expect(calls.nth(1)).toHaveAttribute('href', 'tel:113');
  await expect(calls.nth(2)).toHaveAttribute('href', 'tel:114');
});

test.describe("I'm lost", () => {
  test('opens a card for a local, asking for help to call the family', async ({ page }) => {
    await page.goto('/help');
    await page.locator('.lost-button').tap();
    await expect(page).toHaveURL(/\/show\/lost$/);
    await expect(page.locator('.fullcard__vi')).toHaveText(
      'Tôi bị lạc. Tôi là khách du lịch và không nói được tiếng Việt.',
    );
    // No numbers on this phone yet, so it says how to add them.
    await expect(page.locator('.fullcard__detail')).toHaveText(
      'Xin hãy giúp tôi gọi điện cho gia đình tôi.',
    );
    await expect(page.locator('.lost-steps__item')).toHaveText([
      "1Stay where you are. Don't worry.",
      '2Call the family on a number below.',
      "3If you can't get through, go into a shop, café or hotel and show this card.",
    ]);
    await expect(page.locator('.lost-empty')).toContainText('Add contacts on Manage');
    await expect(page.locator('.tab')).toHaveCount(0);

    // The arrow back to the hotel is one tap away. It needs the hotel, so it says where to add it.
    await settled(page);
    await page.getByRole('link', { name: /Walk back/ }).tap();
    await expect(page).toHaveURL(/\/show\/walk$/);
    await expect(page.locator('.walk__hint')).toContainText("Add the hotel's place on Manage");
    await expect(page.locator('.walk__start')).toHaveCount(0);
    await settled(page);
    await page.getByRole('link', { name: 'Back', exact: true }).tap();
    await expect(page).toHaveURL(/\/show\/lost$/);

    await settled(page);
    await page.getByRole('link', { name: 'Back', exact: true }).tap();
    await expect(page).toHaveURL(/\/help$/);
  });
});

test.describe('asking a local to call', () => {
  test('the ambulance card can send the family by taxi to the hospital', async ({ page }) => {
    await on(page, '2026-12-09');
    await tapInView(page, 'Please call an ambulance');
    await expect(page.locator('.fullcard__vi')).toHaveText(
      'Xin hãy gọi xe cấp cứu 115 giúp chúng tôi.',
    );
    await settled(page);
    await page.getByRole('button', { name: 'Đi taxi đến bệnh viện sẽ nhanh hơn.' }).tap();
    await expect(page.locator('.result__words')).toHaveText('A taxi is faster');
    await expect(page.locator('.next-card')).toContainText('Take us to Sapa hospital');
  });

  test('the police card asks for 113', async ({ page }) => {
    await page.goto('/help');
    await tapInView(page, 'Please call the police');
    await expect(page.locator('.fullcard__vi')).toHaveText(
      'Xin hãy gọi công an 113 giúp chúng tôi.',
    );
    await expect(page.locator('.reply')).toHaveCount(2);
  });
});

test.describe('the doctor cards', () => {
  test('one for each problem, each asking the doctor what to do', async ({ page }) => {
    // Eleven cards opened one after another, so more than the usual half minute on a busy PC.
    test.setTimeout(90_000);
    await page.goto('/help/doctor');
    const tiles = page.locator('.tiles--compact .tile');
    await expect(tiles).toHaveText(DOCTOR);

    for (const name of DOCTOR) {
      await page.goto('/help/doctor');
      await tapInView(page, name);
      await expect(page).toHaveURL(/\/show\/doctor-[a-z-]+$/);
      await expect(page.locator('.fullcard__question')).toHaveText('Thưa bác sĩ, tôi nên làm gì?');
      await expect(page.locator('.reply'), name).toHaveText([
        'Không nghiêm trọng. Nghỉ ngơi và uống thuốc.',
        'Cần xét nghiệm, hoặc mua thuốc ở nhà thuốc.',
        'Nghiêm trọng. Cần đi bệnh viện ngay.',
      ]);
      // Chest pain and trouble breathing tell the family not to wait.
      const urgent = name === 'Chest pain' || name === 'Trouble breathing';
      await expect(page.locator('.urgent'), name).toHaveCount(urgent ? 1 : 0);
      await settled(page);
    }
  });

  test('Back from a doctor card returns to the doctor page', async ({ page }) => {
    await page.goto('/help/doctor');
    await tapInView(page, 'Fever');
    await expect(page).toHaveURL(/\/show\/doctor-fever$/);
    await settled(page);
    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL(/\/help\/doctor$/);
  });

  test('a serious one warns the family first, with 115 one tap away', async ({ page }) => {
    await page.goto('/show/doctor-chest');
    await expect(page.locator('.urgent')).toContainText("This can be serious. Don't wait");
    await expect(page.getByRole('link', { name: 'Call 115' })).toHaveAttribute('href', 'tel:115');
  });

  test('the doctor answers green, amber or red', async ({ page }) => {
    await page.goto('/show/doctor-fever');
    await settled(page);
    await page.locator('.reply').nth(0).tap();
    await expect(page.locator('.fullcard--yes .result__words')).toHaveText('Not serious');

    await page.goto('/show/doctor-fever?a=test');
    await expect(page.locator('.fullcard--check .result__words')).toHaveText(
      'Needs a test or medicine',
    );
    await expect(page.locator('.next-card')).toContainText('Where is a pharmacy?');

    await page.goto('/show/doctor-fever?a=hospital');
    await expect(page.locator('.fullcard--no .result__words')).toHaveText('Go to hospital now');
  });

  test("red leads to the driver card for that day's hospital", async ({ page }) => {
    for (const [date, hospital, name] of [
      ['2026-11-08', 'Vinmec Da Nang', 'Bệnh viện Đa khoa Quốc tế Vinmec Đà Nẵng'],
      ['2026-12-09', 'Sapa hospital', 'Bệnh viện Đa khoa số 4 tỉnh Lào Cai'],
      ['2026-12-13', 'Hanoi French Hospital', 'Bệnh viện Việt Pháp Hà Nội'],
    ] as const) {
      await on(page, date, '/show/doctor-stomach?a=hospital');
      const next = page.locator('.next-card');
      await expect(next, date).toContainText(`Take us to ${hospital}`);
      await settled(page);
      await next.tap();
      await expect(page.locator('.address__name'), date).toHaveText(name);
      await expect(page.locator('.fullcard__vi')).toHaveText(
        'Xin đưa chúng tôi đến bệnh viện này ngay.',
      );
    }
  });
});

test.describe('hospitals', () => {
  test('open on the city the family is in that day', async ({ page }) => {
    for (const [date, city] of [
      ['2026-11-08', 'Da Nang'],
      ['2026-12-06', 'Da Nang'],
      ['2026-12-09', 'Sapa'],
      ['2026-12-13', 'Hanoi'],
    ] as const) {
      await on(page, date, '/help/hospital');
      await expect(page.locator('.city-tab[aria-pressed="true"]'), date).toContainText(city);
    }
  });

  test('list each city with a way to call, a driver card and a map', async ({ page }) => {
    await on(page, '2026-11-08', '/help/hospital');
    const hospitals = page.locator('.place--hospital');

    await expect(hospitals.locator('.place__name')).toHaveText(['Vinmec Da Nang']);
    await expect(hospitals.locator('.place__call')).toHaveAttribute('href', 'tel:+84931121261');
    await expect(hospitals.getByRole('link', { name: 'Show the driver' })).toHaveAttribute(
      'href',
      '/show/go-vinmec-da-nang',
    );
    await expect(hospitals.getByRole('link', { name: 'Map' })).toHaveAttribute(
      'href',
      /google\.com\/maps\/search/,
    );

    await tab(page, 'Sapa').tap();
    await expect(hospitals.locator('.place__name')).toHaveText([
      'Sapa hospital',
      'Lao Cai hospital',
    ]);
    // No source agrees on the Sapa hospital's number, so it offers 115 instead.
    await expect(hospitals.first().locator('.place__call')).toHaveAttribute('href', 'tel:115');
    await expect(hospitals.first().locator('.place__note')).toContainText('call an ambulance');
    await expect(hospitals.nth(1).locator('.place__label')).toHaveText('If it is serious');

    await tab(page, 'Hanoi').tap();
    await expect(hospitals.locator('.place__name')).toHaveText([
      'Hanoi French Hospital',
      'Viet Duc Hospital',
    ]);
    await expect(hospitals.first().locator('.place__call')).toHaveAttribute(
      'href',
      'tel:+842435741111',
    );
  });

  test('Help and Food each keep their own city tab', async ({ page }) => {
    await on(page, '2026-12-06', '/help/hospital');
    await tab(page, 'Hanoi').tap();
    await page.goto('/food/places');
    await expect(page.locator('.city-tab[aria-pressed="true"]')).toContainText('Da Nang');
  });

  test('the driver card shows the address, and Back returns to the hospitals', async ({ page }) => {
    await on(page, '2026-12-13', '/help/hospital');
    await tapInView(page, 'Show the driver');
    await expect(page).toHaveURL(/\/show\/go-viet-phap$/);
    await expect(page.locator('.address__street')).toHaveText('1 Phương Mai');
    await settled(page);
    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL(/\/help\/hospital$/);
  });
});

test.describe('numbers', () => {
  test('the embassy can be called or sent a WhatsApp message', async ({ page }) => {
    await page.goto('/help/numbers');
    await expect(page.locator('.contact', { hasText: 'Embassy of India, Hanoi' })).toBeVisible();
    const embassy = page.locator('.contact').first();
    await expect(embassy).toContainText('Emergency number');
    await expect(embassy.getByRole('link', { name: 'Call' })).toHaveAttribute(
      'href',
      'tel:+84913089165',
    );
    await expect(embassy.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/84913089165',
    );
  });
});

test('Help and its cards work in airplane mode', async ({ page, context }) => {
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);

  await page.goto('/help');
  await expect(page.locator('.lost-button')).toBeVisible();
  await page.goto('/help/numbers');
  await expect(page.locator('.contact__chat--off').first()).toHaveText('WhatsApp needs internet');
  await page.goto('/help/hospital');
  await expect(page.locator('.place__map--off').first()).toHaveText('Map needs internet');
  await page.goto('/help/doctor');
  await expect(page.locator('.tiles--compact .tile')).toHaveCount(11);

  for (const [path, selector] of [
    ['/show/lost', '.lost-steps'],
    ['/show/doctor-chest', '.urgent'],
    ['/show/call-ambulance', '.fullcard__vi'],
    ['/show/go-vinmec-da-nang', '.address__name'],
  ] as const) {
    await page.goto(path);
    await expect(page.locator(selector), path).toBeVisible();
  }
});

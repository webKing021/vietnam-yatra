import { expect, type Page } from '@playwright/test';
import { test } from './fixtures';
import { sidewaysOverflow, useGujarati, waitForOfflineCopy } from './helpers';

// Two-way cards. A local taps an answer in Vietnamese, and the family sees
// it as a colour, a symbol and large words in their own language.

interface Expected {
  vi: string;
  id: string;
  tone: 'yes' | 'no' | 'check' | 'info';
  en: string;
  /** The next card the answer offers, if any. */
  next?: string;
  /** "Where is…?" answers show an arrow. */
  arrow?: boolean;
}

/** The answers to "where is…?", ending with "there isn't one". */
function ways(none: Expected, floors: boolean): Expected[] {
  return [
    { vi: 'Đi thẳng', id: 'ahead', tone: 'info', en: 'Straight ahead', arrow: true },
    { vi: 'Bên trái', id: 'left', tone: 'info', en: 'On the left', arrow: true },
    { vi: 'Bên phải', id: 'right', tone: 'info', en: 'On the right', arrow: true },
    ...(floors
      ? [
          { vi: 'Ở tầng trên', id: 'up', tone: 'info', en: 'Upstairs', arrow: true } as const,
          { vi: 'Ở tầng dưới', id: 'down', tone: 'info', en: 'Downstairs', arrow: true } as const,
        ]
      : []),
    none,
  ];
}

const READY = { tone: 'info', next: '/show/price' } as const;

/** Every answer on every card, in button order, and what the family should see. */
const ANSWERS: Record<string, Expected[]> = {
  vegetarian: [
    { vi: 'Được', id: 'yes', tone: 'yes', en: 'Yes, they can cook for you', next: '/show/dish' },
    { vi: 'Chỉ có vài món', id: 'few', tone: 'check', en: 'Only a few dishes', next: '/show/menu' },
    { vi: 'Không được', id: 'no', tone: 'no', en: "No, they can't" },
  ],
  dish: [
    { vi: 'Không có', id: 'none', tone: 'yes', en: 'Safe to eat' },
    { vi: 'Có', id: 'has', tone: 'no', en: "Don't eat it" },
    { vi: 'Không chắc', id: 'unsure', tone: 'check', en: "Not sure, so don't eat it" },
  ],
  menu: [
    {
      vi: 'Không có món chay',
      id: 'none',
      tone: 'no',
      en: 'Nothing vegetarian here',
      next: '/show/own-food',
    },
  ],
  'own-food': [
    { vi: 'Được', id: 'yes', tone: 'yes', en: 'Yes, you can eat it here', next: '/show/water' },
    { vi: 'Không được', id: 'no', tone: 'no', en: 'No, not here' },
  ],
  water: [
    { vi: 'Được', id: 'yes', tone: 'yes', en: "Yes, they'll bring it" },
    {
      vi: 'Được, nhưng có tính tiền',
      id: 'paid',
      tone: 'check',
      en: 'Yes, but it costs money',
      next: '/show/price',
    },
    { vi: 'Không có', id: 'no', tone: 'no', en: 'No boiling water here' },
  ],
  microwave: [
    { vi: 'Được', id: 'yes', tone: 'yes', en: "Yes, they'll heat it" },
    { vi: 'Không có lò vi sóng', id: 'no', tone: 'no', en: 'No microwave', next: '/show/water' },
  ],
  toilet: ways({ vi: 'Không có', id: 'none', tone: 'no', en: "There isn't one here" }, true),
  lift: ways({ vi: 'Không có thang máy', id: 'none', tone: 'no', en: 'No lift here' }, true),
  pharmacy: ways({ vi: 'Không có ở gần đây', id: 'none', tone: 'no', en: 'None nearby' }, false),
  walking: [
    { vi: 'Không nhiều', id: 'little', tone: 'yes', en: 'Not much walking' },
    { vi: 'Khá nhiều', id: 'some', tone: 'check', en: 'Quite a lot of walking' },
    { vi: 'Rất nhiều, nhiều bậc thang', id: 'lots', tone: 'no', en: 'A lot of walking and steps' },
    {
      vi: 'Có xe điện hoặc cáp treo',
      id: 'ride',
      tone: 'yes',
      en: "There's a buggy or cable car",
      next: '/show/price',
    },
  ],
  carsick: [
    { vi: 'Dừng ngay', id: 'now', tone: 'yes', en: "They're stopping now" },
    { vi: 'Vài phút nữa', id: 'soon', tone: 'info', en: 'Stopping in a few minutes' },
  ],
  meter: [
    { vi: 'Được', id: 'yes', tone: 'yes', en: 'Yes, the meter is on' },
    { vi: 'Giá cố định', id: 'fixed', tone: 'check', en: 'A fixed price', next: '/show/price' },
    { vi: 'Không', id: 'no', tone: 'no', en: "Don't take this taxi" },
  ],
  kettle: [
    { vi: 'Sẽ mang lên', id: 'bring', tone: 'yes', en: "They'll bring one up" },
    { vi: 'Có sẵn trong phòng', id: 'room', tone: 'yes', en: "There's one in your room" },
    { vi: 'Không có', id: 'none', tone: 'no', en: 'No kettle', next: '/show/water' },
  ],
  cold: [
    { vi: 'Sẽ mang lên', id: 'bring', tone: 'yes', en: "They'll bring it up" },
    { vi: 'Không có', id: 'none', tone: 'no', en: 'Nothing extra' },
  ],
  shower: [
    {
      vi: 'Bật bình nóng lạnh rồi chờ một lúc',
      id: 'switch',
      tone: 'info',
      en: 'Turn on the water heater, then wait',
    },
    { vi: 'Sẽ có người lên sửa', id: 'fix', tone: 'yes', en: 'Someone will come to fix it' },
  ],
  laundry: [
    { vi: 'Tối nay', id: 'tonight', en: 'Ready tonight', ...READY },
    { vi: 'Sáng mai', id: 'morning', en: 'Ready tomorrow morning', ...READY },
    { vi: 'Chiều mai', id: 'afternoon', en: 'Ready tomorrow afternoon', ...READY },
    { vi: 'Không giặt được', id: 'no', tone: 'no', en: "They can't wash them" },
  ],
  passports: [
    { vi: 'Đây ạ', id: 'here', tone: 'yes', en: 'Here they are' },
    { vi: 'Khi trả phòng', id: 'checkout', tone: 'info', en: 'At check-out' },
  ],
};

/** The food cards live on Food and its packed-meals page. Every other card is on Show. */
function homeOf(id: string): string {
  if (['own-food', 'water', 'microwave'].includes(id)) return '/food/own';
  if (['vegetarian', 'dish', 'menu', 'chilli', 'bill'].includes(id)) return '/food';
  return '/show';
}

/** Every card, by heading, in order. Food's are on the Food screen, the rest on Show. */
const GROUPS: { en: string; cards: [id: string, title: string][] }[] = [
  {
    en: 'Food',
    cards: [
      ['vegetarian', 'Vegetarian food'],
      ['dish', 'Meat or egg in this dish?'],
      ['menu', 'Point to vegetarian dishes'],
      ['own-food', 'May we eat our own food?'],
      ['water', 'Boiling water'],
      ['microwave', 'Heat this in a microwave'],
      ['chilli', 'Chilli, lime and salt'],
      ['bill', 'The bill, please'],
    ],
  },
  {
    en: 'Out and about',
    cards: [
      ['toilet', 'Where is the toilet?'],
      ['lift', 'Where is the lift?'],
      ['photo', 'Please take our photo'],
      ['pharmacy', 'Where is a pharmacy?'],
      ['walking', 'Lots of walking or steps?'],
      ['price', 'How much?'],
    ],
  },
  {
    en: 'In the car',
    cards: [
      ['carsick', 'Carsick, please stop'],
      ['slower', 'Please drive slower'],
      ['hotel', 'Take me to the hotel'],
      ['meter', 'Turn on the meter'],
    ],
  },
  {
    en: 'At the hotel',
    cards: [
      ['kettle', 'A kettle for our room'],
      ['cold', 'Our room is too cold'],
      ['shower', 'No hot water in our room'],
      ['laundry', 'Laundry, please'],
      ['passports', 'Our passports back, please'],
    ],
  },
];

/** Playwright's WebKit for Windows crashes if the page moves on mid-animation. */
async function settled(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-morphing');
}

function reply(page: Page, vi: string) {
  return page.locator('.reply').getByText(vi, { exact: true });
}

test.describe('answers', () => {
  for (const [card, answers] of Object.entries(ANSWERS)) {
    test(`${card}: every answer shows what it means`, async ({ page }) => {
      for (const answer of answers) {
        const where = `${card}?a=${answer.id}`;
        await page.goto(`/show/${card}`);
        await expect(page.locator('.reply'), card).toHaveText(answers.map((item) => item.vi));
        await reply(page, answer.vi).tap();

        await expect(page).toHaveURL(`/show/${where}`);
        await expect(page.locator('.fullcard--answer'), where).toHaveClass(
          new RegExp(`fullcard--${answer.tone}`),
        );
        await expect(page.getByRole('status'), where).toContainText(answer.en);
        await expect(page.locator('.result__words'), where).toHaveText(answer.en);
        await expect(page.locator('.result__next'), where).not.toBeEmpty();
        // The family can show the local what they understood.
        await expect(page.locator('.result__chip'), where).toHaveText(answer.vi);
        await expect(page.locator('.result__mark--way'), where).toHaveCount(answer.arrow ? 1 : 0);

        const nextCard = page.locator('.next-card');
        if (answer.next) await expect(nextCard, where).toHaveAttribute('href', answer.next);
        else await expect(nextCard, where).toHaveCount(0);
        await settled(page);
      }
    });
  }

  test('a next card opens with one tap', async ({ page }) => {
    await page.goto('/show/vegetarian');
    await reply(page, 'Chỉ có vài món').tap();
    await settled(page);

    await page.getByRole('link', { name: /Next card.*Point to vegetarian dishes/ }).tap();
    await expect(page).toHaveURL('/show/menu');
    await expect(page.locator('.fullcard__vi')).toHaveText(
      'Xin chỉ cho chúng tôi các món chay trong thực đơn.',
    );
  });

  test('in Gujarati, the answer and what to do next are in Gujarati', async ({ page }) => {
    await useGujarati(page);
    await page.goto('/show/dish');
    await expect(page.locator('.fullcard__meaning')).toHaveText('આમાં માંસ કે ઈંડું છે?');
    await reply(page, 'Không chắc').tap();

    await expect(page.locator('.result__words')).toHaveText('ખાતરી નથી, ન ખાશો');
    await expect(page.locator('.result__next')).toHaveText(
      'બીજી વાનગી પસંદ કરો, અથવા સાથે લાવેલું ખાવાનું ખાઓ.',
    );
    await expect(page.locator('.result__said')).toContainText('તેમનો જવાબ:');
    await expect(page.getByRole('button', { name: 'ફરી પૂછો' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'પાછા' })).toBeVisible();
  });

  test('an answer the card does not have shows the question instead', async ({ page }) => {
    await page.goto('/show/dish?a=maybe');
    await expect(page.locator('.reply')).toHaveCount(3);
    await expect(page.locator('.fullcard--answer')).toHaveCount(0);
  });
});

test.describe('asking', () => {
  test('the question card asks the local to tap one of the plain answer buttons', async ({
    page,
  }) => {
    await page.goto('/show/vegetarian');
    await expect(page.locator('.fullcard__detail')).toContainText('Hành, tỏi thì được.');
    await expect(page.locator('.fullcard__question')).toHaveText(
      'Ở đây có thể nấu món chay cho chúng tôi không?',
    );
    await expect(page.locator('.replies__hint')).toHaveText('Xin bấm vào câu trả lời.');
    await expect(page.locator('.reply')).toHaveText(['Được', 'Chỉ có vài món', 'Không được']);
    await expect(page.locator('.fullcard__note')).toHaveText(
      'Hand them the phone. They tap an answer, then you see it here.',
    );

    // All alike, so no colour nudges the local towards one answer.
    const looks = await page
      .locator('.reply')
      .evaluateAll((buttons) => buttons.map((button) => getComputedStyle(button).backgroundColor));
    expect(new Set(looks).size).toBe(1);
  });

  test('cards without a question have no answer buttons', async ({ page }) => {
    for (const id of ['chilli', 'bill', 'photo', 'price', 'slower', 'hotel']) {
      await page.goto(`/show/${id}`);
      await expect(page.locator('.fullcard__vi'), id).toBeVisible();
      await expect(page.locator('.reply'), id).toHaveCount(0);
    }
  });

  for (const fontSize of ['100%', '130%']) {
    test(`answer buttons are easy to tap on the narrowest phone, text at ${fontSize}`, async ({
      page,
    }) => {
      // Every answer on every card, so more than the usual half minute on a busy PC.
      test.setTimeout(90_000);
      await page.setViewportSize({ width: 360, height: 740 });

      for (const [card, answers] of Object.entries(ANSWERS)) {
        await page.goto(`/show/${card}`);
        await page.addStyleTag({ content: `html { font-size: ${fontSize}; }` });
        expect(await sidewaysOverflow(page), card).toBeLessThanOrEqual(0);

        // Arrow answers sit two to a row. Every other button takes the whole row.
        for (const button of await page.locator('.reply').all()) {
          const box = await button.boundingBox();
          const half = (await button.getAttribute('class'))?.includes('reply--way');
          expect(box?.height, card).toBeGreaterThanOrEqual(56);
          expect(box?.width, card).toBeGreaterThanOrEqual(half ? 140 : 280);
        }

        for (const { id } of answers) {
          await page.goto(`/show/${card}?a=${id}`);
          await page.addStyleTag({ content: `html { font-size: ${fontSize}; }` });
          expect(await sidewaysOverflow(page), `${card}?a=${id}`).toBeLessThanOrEqual(0);
          const again = await page.locator('.again').boundingBox();
          expect(again?.height, `${card}?a=${id}`).toBeGreaterThanOrEqual(56);
        }
      }
    });
  }
});

test.describe('going back', () => {
  test('Ask again returns to the question, and Back then returns to Food', async ({ page }) => {
    await page.goto('/food');
    await page.getByRole('link', { name: /Meat or egg in this dish/ }).tap();
    await expect(page).toHaveURL('/show/dish');
    await settled(page);

    await reply(page, 'Có').tap();
    await expect(page.locator('.result__words')).toHaveText("Don't eat it");
    await settled(page);

    await page.getByRole('button', { name: 'Ask again' }).tap();
    await expect(page).toHaveURL('/show/dish');
    await expect(page.locator('.reply')).toHaveCount(3);
    await settled(page);

    // The old answer is not waiting behind the question.
    await page.goBack();
    await expect(page).toHaveURL('/food');
    await expect(page.locator('.tiles').first()).toBeVisible();
  });

  test("the phone's back button goes from the answer to the question", async ({ page }) => {
    await page.goto('/food');
    await page.getByRole('link', { name: /Show the vegetarian card/ }).tap();
    await settled(page);
    await reply(page, 'Không được').tap();
    await expect(page).toHaveURL('/show/vegetarian?a=no');
    await settled(page);

    await page.goBack();
    await expect(page).toHaveURL('/show/vegetarian');
    await expect(page.locator('.reply')).toHaveCount(3);
  });

  test('an answer opened straight from its address still asks again', async ({ page }) => {
    await page.goto('/show/dish?a=has');
    await page.getByRole('button', { name: 'Ask again' }).tap();
    await expect(page).toHaveURL('/show/dish');
    await expect(page.locator('.reply')).toHaveCount(3);
  });

  test('the Food screen opens the vegetarian card, and Back returns to Food', async ({ page }) => {
    await page.goto('/food');
    const button = page.getByRole('link', { name: /Show the vegetarian card/ });
    // First on the screen, just under the rules.
    await expect(page.locator('.body > *').first()).toHaveClass(/deck-card--alone/);
    await button.tap();

    await expect(page).toHaveURL('/show/vegetarian');
    await settled(page);
    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL('/food');
    await expect(page.locator('.masthead__title')).toHaveText('Food');
  });

  test('a card opened from Show still goes back to Show', async ({ page }) => {
    await page.goto('/food');
    await page.getByRole('link', { name: 'Show', exact: true }).tap();
    await expect(page).toHaveURL('/show');
    await page.getByRole('link', { name: /Where is the toilet/ }).tap();
    await settled(page);
    await page.getByRole('link', { name: 'Back' }).tap();
    await expect(page).toHaveURL('/show');
  });
});

test.describe('the Show screen', () => {
  test('has every card but the food cards, in three groups of tiles', async ({ page }) => {
    await page.goto('/show');
    const [food, ...others] = GROUPS;
    // The food cards are on Food only, and a door leads there.
    for (const [id] of food?.cards ?? []) {
      await expect(page.locator(`a[href="/show/${id}"]`), id).toHaveCount(0);
    }
    await expect(page.locator('.door')).toHaveAttribute('href', '/food');

    await expect(page.locator('.group-title')).toHaveText([
      ...others.map((group) => group.en),
      'Say it yourself',
    ]);
    const tiles = page.locator('.tiles');
    for (const [index, group] of others.entries()) {
      await expect(tiles.nth(index).locator('.tile__title'), group.en).toHaveText(
        group.cards.map(([, title]) => title),
      );
    }
  });

  test('every card has one home, where it opens with one tap', async ({ page }) => {
    // Opens three screens and then every card in turn, so more than the usual half minute on a busy PC.
    test.setTimeout(90_000);
    const cards = GROUPS.flatMap((group) => group.cards);
    for (const screen of ['/show', '/food', '/food/own']) {
      await page.goto(screen);
      await expect(page.locator('.tile').first()).toBeVisible();
      for (const [id] of cards) {
        await expect(page.locator(`a[href="/show/${id}"]`), `${id} on ${screen}`).toHaveCount(
          screen === homeOf(id) ? 1 : 0,
        );
      }
    }
    for (const [id, title] of cards) {
      await page.goto(`/show/${id}`);
      await expect(page.locator('.fullcard__meaning'), id).toHaveText(title);
    }
  });

  test('the cards in a group share one colour, so a group is found by its colour', async ({
    page,
  }) => {
    await page.goto('/show');
    const tiles = page.locator('.tiles');
    const colours: string[] = [];
    for (const index of [0, 1, 2]) {
      const inGroup = await tiles
        .nth(index)
        .locator('.tile:not([href="/show/price"])')
        .evaluateAll((items) => [
          ...new Set(items.map((item) => getComputedStyle(item).backgroundColor)),
        ]);
      expect(inGroup, `group ${index}`).toHaveLength(1);
      colours.push(inGroup[0] ?? '');
    }
    expect(new Set(colours).size).toBe(3);
  });

  for (const fontSize of ['100%', '130%']) {
    test(`tiles are easy to tap and read on the narrowest phone, text at ${fontSize}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto('/show');
      await page.addStyleTag({ content: `html { font-size: ${fontSize}; }` });
      expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);

      for (const tile of await page.locator('.tile').all()) {
        const box = await tile.boundingBox();
        expect(box?.height).toBeGreaterThanOrEqual(88);
        expect(box?.width).toBeGreaterThanOrEqual(140);
      }
      // No title is cut off at the side of its tile.
      const cut = await page
        .locator('.tile__title')
        .evaluateAll((titles) =>
          titles.filter((title) => title.scrollWidth > title.clientWidth).map((t) => t.textContent),
        );
      expect(cut).toEqual([]);
    });
  }
});

test.describe('finding the way', () => {
  test('arrow buttons sit two to a row, with straight ahead and "none" across the row', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/show/toilet');
    await expect(page.locator('.replies--ways')).toBeVisible();

    const box = async (vi: string) => reply(page, vi).locator('xpath=..').boundingBox();
    const ahead = await box('Đi thẳng');
    const left = await box('Bên trái');
    const right = await box('Bên phải');
    const none = await box('Không có');
    expect(left?.y).toBe(right?.y);
    expect((left?.width ?? 0) * 2).toBeLessThan(ahead?.width ?? 0);
    expect(none?.width).toBe(ahead?.width);
    // Each direction button shows its arrow.
    await expect(page.locator('.reply--way .icon')).toHaveCount(5);
  });

  test('an arrow answer shows one straight arrow and the signs to look for', async ({ page }) => {
    await page.goto('/show/toilet?a=left');
    const mark = page.locator('.result__mark--way');
    await expect(mark).toBeVisible();
    await expect(page.locator('.result__words')).toHaveText('On the left');
    await expect(page.locator('.look__vi')).toHaveText(['Nam', 'Nữ', 'WC']);
    await expect(page.locator('.look__means')).toHaveText(['Men', 'Women', 'Toilet']);
    // Not tilted like the stamps, so the arrow points exactly the way to go.
    await expect
      .poll(() => mark.evaluate((element) => getComputedStyle(element).transform))
      .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });

  test('in Gujarati, the way and the sign words are explained in Gujarati', async ({ page }) => {
    await useGujarati(page);
    await page.goto('/show/pharmacy?a=right');
    await expect(page.locator('.result__words')).toHaveText('જમણી બાજુ');
    await expect(page.locator('.look__title')).toHaveText('આ શબ્દ શોધો:');
    await expect(page.locator('.look__vi')).toHaveText(['Nhà thuốc', 'Hiệu thuốc']);
    await expect(page.locator('.look__means').first()).toHaveText('દવાની દુકાન');
  });

  test('"there isn\'t one" has no arrow and no signs', async ({ page }) => {
    await page.goto('/show/lift?a=none');
    await expect(page.locator('.fullcard--answer')).toHaveClass(/fullcard--no/);
    await expect(page.locator('.result__mark--way')).toHaveCount(0);
    await expect(page.locator('.look')).toHaveCount(0);
  });

  test('a time answer shows a clock, and its next card asks the price', async ({ page }) => {
    await page.goto('/show/laundry');
    await expect(page.locator('.fullcard__question')).toHaveText('Khi nào xong ạ?');
    await reply(page, 'Sáng mai').tap();
    await expect(page.locator('.fullcard--answer')).toHaveClass(/fullcard--info/);
    await expect(page.locator('.result__words')).toHaveText('Ready tomorrow morning');
    await expect(page.locator('.result__next')).toContainText('before you leave this hotel');
    await settled(page);
    await page.getByRole('link', { name: /Next card.*How much/ }).tap();
    await expect(page).toHaveURL('/show/price');
  });
});

test('the screen stays on while a card is open, and is let go after', async ({ page }) => {
  // Stands in for the phone's real screen lock, counting what the app asks for.
  await page.addInitScript(() => {
    const held = { asked: 0, released: 0 };
    Object.assign(window, { held });
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: {
        request: async () => {
          held.asked += 1;
          const lock = {
            released: false,
            release: async () => {
              if (!lock.released) held.released += 1;
              lock.released = true;
            },
            addEventListener: () => {},
            removeEventListener: () => {},
          };
          return lock;
        },
      },
    });
  });
  const stillHeld = () =>
    page.evaluate(() => {
      const { held } = window as unknown as { held: { asked: number; released: number } };
      return held.asked - held.released;
    });

  await page.goto('/food');
  expect(await stillHeld()).toBe(0);

  await page.getByRole('link', { name: /Meat or egg in this dish/ }).tap();
  await expect.poll(stillHeld).toBe(1);
  await settled(page);

  // Still on while the answer shows.
  await reply(page, 'Không có').tap();
  await expect(page.locator('.result__words')).toHaveText('Safe to eat');
  await expect.poll(stillHeld).toBe(1);
  await settled(page);

  await page.getByRole('link', { name: 'Back' }).tap();
  await expect(page).toHaveURL('/food');
  await expect.poll(stillHeld).toBe(0);
});

test('a phone that cannot keep the screen on still shows the card', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: () => Promise.reject(new Error('Battery saver is on')) },
    });
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/show/dish');
  await reply(page, 'Có').tap();
  await expect(page.locator('.result__words')).toHaveText("Don't eat it");
  expect(errors).toEqual([]);
});

test('answers work in airplane mode', async ({ page, context }) => {
  await page.goto('/');
  await waitForOfflineCopy(page);
  await context.setOffline(true);

  await page.goto('/show/own-food');
  await reply(page, 'Được').tap();
  await expect(page.locator('.result__words')).toHaveText('Yes, you can eat it here');
  await settled(page);

  await page.getByRole('link', { name: /Next card/ }).tap();
  await expect(page).toHaveURL('/show/water');
  await expect(page.locator('.fullcard__vi')).toHaveText('Xin cho chúng tôi nước sôi.');
});

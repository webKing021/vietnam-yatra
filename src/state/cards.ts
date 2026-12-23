/**
 * The screens that open cards. A card's Back link goes to the one it was opened from: Today's
 * shortcuts, Show, Food and its pages, Money, and Help and its pages, including the medicines
 * and each "If something goes wrong" guide. The spend log's forms open from Money and the spend log.
 */
export const CARD_SCREENS: readonly string[] = [
  '/',
  '/show',
  '/food',
  '/food/places',
  '/food/dishes',
  '/food/own',
  '/money',
  '/spend',
  '/help',
  '/help/doctor',
  '/help/hospital',
  '/help/medicines',
  '/help/whatif',
];
/** Pages made one for each item, such as each guide, whose cards lead back to them. */
const CARD_SCREEN_FAMILIES: readonly string[] = ['/help/whatif/'];

export function isCardScreen(path: string): boolean {
  return (
    CARD_SCREENS.includes(path) || CARD_SCREEN_FAMILIES.some((start) => path.startsWith(start))
  );
}

let openedFrom = '/show';

export function noteScreen(path: string): void {
  if (isCardScreen(path)) openedFrom = path;
}

export function screenBeforeCard(): string {
  return openedFrom;
}

/**
 * The card whose answer was just tapped on this phone. "Ask again" then steps back in the
 * phone's history to the question, so the phone's own back button doesn't loop through
 * old answers.
 */
let answeredOn: string | undefined;

export function noteAnswer(cardId: string): void {
  answeredOn = cardId;
}

/** True once, when "Ask again" can go back to the question this phone just showed. */
export function takeAnswer(cardId: string): boolean {
  const mine = answeredOn === cardId;
  answeredOn = undefined;
  return mine;
}

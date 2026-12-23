import { toApp } from '../lib/base';
import { isCardScreen } from './cards';

/**
 * Screens that open cards remember where they were scrolled to. Coming back from a card, or
 * from one of a screen's own pages, returns to the same spot, so nobody has to find their
 * place again. Any other way in starts at the top.
 */
const saved = new Map<string, number>();
let previous = toApp(location.pathname);

window.addEventListener(
  'scroll',
  () => {
    const path = toApp(location.pathname);
    if (isCardScreen(path)) saved.set(path, window.scrollY);
  },
  { passive: true },
);

/** Called once the new screen is on the page. */
export function placeScreen(url: string): void {
  const path = url.split('?')[0] ?? url;
  const fromCard = previous.startsWith('/show/') || previous.startsWith('/spend/');
  const fromOwnPage = path !== '/' && previous.startsWith(`${path}/`);
  previous = path;
  window.scrollTo(0, (fromCard || fromOwnPage) && isCardScreen(path) ? (saved.get(path) ?? 0) : 0);
}

import { useLocation } from 'preact-iso';
import type { Card } from '../content/cards';
import { morph } from '../lib/morph';

/** The props that make a card open to fill the phone, growing out of where it sits. */
export function useOpenCard() {
  const { route } = useLocation();
  return (card: Card) => ({
    href: `/show/${card.id}`,
    style: {
      '--card': card.colour,
      '--on-card': card.onColour,
      viewTransitionName: `card-${card.id}`,
    },
    onClick: (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      morph(() => route(`/show/${card.id}`));
    },
  });
}

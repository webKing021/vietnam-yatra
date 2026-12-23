import type { ComponentType } from 'preact';
import { useLocation } from 'preact-iso';
import type { Tone } from '../content/cards';
import { morph } from '../lib/morph';
import { screenBeforeCard } from '../state/cards';
import { BackIcon, CheckIcon, ClockIcon, CrossIcon, QuestionIcon } from './Icons';
import { T } from './Language';

/** The symbol on an answer, read before any words. */
export const MARKS: Record<Tone, ComponentType> = {
  yes: CheckIcon,
  no: CrossIcon,
  check: QuestionIcon,
  info: ClockIcon,
};

/** Moves to another address with the card's shape-to-shape animation. */
export function useGo() {
  const { route } = useLocation();
  return (url: string) => morph(() => route(url));
}

/** Back to the screen the card was opened from. */
export function CardBack() {
  const go = useGo();
  const to = screenBeforeCard();
  return (
    <a
      class="fullcard__back"
      href={to}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        go(to);
      }}
    >
      <BackIcon />
      <T gu="પાછા" en="Back" />
    </a>
  );
}

/** Sets the colour the phone's status bar takes on, to match the card. */
export function setBarColour(colour: string): void {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour);
}

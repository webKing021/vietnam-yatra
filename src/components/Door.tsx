import type { ComponentChildren, ComponentType } from 'preact';
import type { Words } from '../lib/language';
import { ForwardIcon } from './Icons';
import { T } from './Language';

interface DoorProps {
  to: string;
  Icon: ComponentType;
  title: Words;
  /** What is behind the door, in a few words. */
  about: Words;
  /** A website, which opens in its own tab. */
  external?: boolean;
  /** Can't be opened now, such as a website without internet. Shown greyed, not as a link. */
  off?: boolean;
}

/**
 * A door to another page: a pale row with an arrow. It always looks like this, so it is never
 * mistaken for a card to show someone (a coloured tile) or a number to call.
 */
export function Door({ to, Icon, title, about, external = false, off = false }: DoorProps) {
  const inside = (
    <>
      <span class="door__icon">
        <Icon />
      </span>
      <span class="door__text">
        <span class="door__title">
          <T {...title} />
        </span>
        <span class="door__about">
          <T {...about} />
        </span>
      </span>
      {!off && <ForwardIcon />}
    </>
  );

  if (off) {
    return (
      <li>
        <span class="door door--off">{inside}</span>
      </li>
    );
  }
  return (
    <li>
      <a
        class="door"
        href={to}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {inside}
      </a>
    </li>
  );
}

export function Doors({ children }: { children: ComponentChildren }) {
  return <ul class="doors">{children}</ul>;
}

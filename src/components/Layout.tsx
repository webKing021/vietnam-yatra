import type { ComponentChildren, ComponentType } from 'preact';
import { useEffect } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import type { Words } from '../lib/language';
import { trip } from '../lib/trip';
import { isPlanner, simpleView } from '../state/view';
import { BackIcon } from './Icons';
import { LanguageSwitch, T } from './Language';

/** Every screen has its own colour, so it can be recognised without reading anything. */
export const TONES = {
  food: '#F0A81C',
  show: '#222C63',
  money: '#0F5C4A',
  help: '#B3261E',
  manage: '#1D1A16',
} as const;

export type Tone = keyof typeof TONES;

interface ScreenProps {
  en: string;
  /** The colour at the top of the screen, which the phone's status bar takes on. */
  theme: string;
  children: ComponentChildren;
}

export function Screen({ en, theme, children }: ScreenProps) {
  useEffect(() => {
    document.title = `${en} · Yatra`;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme);
  }, [en, theme]);

  return <div class="screen">{children}</div>;
}

function ManageLink() {
  const { path } = useLocation();
  if (!isPlanner.value || trip.value === undefined || path === '/manage') return null;
  return (
    <a class="manage-link" href="/manage">
      <T gu="આયોજન" en="Manage" />
    </a>
  );
}

/** Where a page inside Food or Help goes back to. */
export interface BackTo extends Words {
  to: string;
}

/**
 * The top corner of every screen: the language switch, and Manage. A page inside Food or Help
 * has its way back on the left instead of Manage. The simple view has neither: its switch is
 * at the end of Help, where it isn't tapped by mistake.
 */
export function TopBar({ back }: { back?: BackTo }) {
  return (
    <div class="topbar">
      {back !== undefined && (
        <a class="topbar__back" href={back.to}>
          <BackIcon />
          <T gu={back.gu} en={back.en} />
        </a>
      )}
      {back === undefined && <ManageLink />}
      {!simpleView.value && <LanguageSwitch />}
    </div>
  );
}

interface MastheadProps {
  tone: Tone;
  gu: string;
  en: string;
  art?: ComponentChildren;
  /** Leaves room for the first item below to overlap the colour. */
  overlap?: boolean;
  /** For a page inside Food or Help: a shorter header, with the way back in the corner. */
  back?: BackTo;
  children?: ComponentChildren;
}

export function Masthead({ tone, gu, en, art, overlap = false, back, children }: MastheadProps) {
  const classes = [
    'masthead',
    `masthead--${tone}`,
    overlap ? 'masthead--overlap' : '',
    back ? 'masthead--page' : '',
  ];
  return (
    <header class={classes.filter(Boolean).join(' ')}>
      {art !== undefined && (
        <div class="masthead__art" aria-hidden="true">
          {art}
        </div>
      )}
      <TopBar {...(back ? { back } : {})} />
      <h1 class="masthead__title">
        <T gu={gu} en={en} />
      </h1>
      {children}
    </header>
  );
}

interface SectionProps {
  gu: string;
  en: string;
  /** A symbol beside the heading, so a section can be found without reading. */
  Icon?: ComponentType;
  children: ComponentChildren;
}

export function Section({ gu, en, Icon, children }: SectionProps) {
  return (
    <section class="section">
      <h2 class={Icon ? 'section__title group-title' : 'section__title'}>
        {Icon && <Icon />}
        <T gu={gu} en={en} />
      </h2>
      {children}
    </section>
  );
}

interface RowProps {
  main: ComponentChildren;
  sub?: ComponentChildren;
  aside?: ComponentChildren;
  lead?: ComponentChildren;
}

export function Row({ main, sub, aside, lead }: RowProps) {
  return (
    <li class="row">
      {lead !== undefined && <div class="row__lead">{lead}</div>}
      <div class="row__text">
        <div class="row__main">{main}</div>
        {sub !== undefined && <div class="row__sub">{sub}</div>}
      </div>
      {aside !== undefined && <div class="row__aside">{aside}</div>}
    </li>
  );
}

export function Rows({ children }: { children: ComponentChildren }) {
  return <ul class="rows">{children}</ul>;
}

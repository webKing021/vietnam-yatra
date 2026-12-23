import type { ComponentType } from 'preact';
import { useLocation } from 'preact-iso';
import type { Words } from '../lib/language';
import { currentTrip, hasGuide } from '../lib/trip';
import { CashIcon, FoodIcon, HelpIcon, MoneyIcon, ShowIcon, TodayIcon } from './Icons';
import { T, t } from './Language';

interface Tab {
  path: string;
  label: Words;
  Icon: ComponentType;
  pill: string;
  onPill: string;
  /** Only on trips the guide covers: its cards are in Vietnamese. */
  guide?: true;
}

const TABS: readonly Tab[] = [
  {
    path: '/',
    label: { gu: 'આજે', en: 'Today' },
    Icon: TodayIcon,
    pill: '#12808C',
    onPill: '#FFFFFF',
  },
  {
    path: '/food',
    guide: true,
    label: { gu: 'ખાવાનું', en: 'Food' },
    Icon: FoodIcon,
    pill: '#F0A81C',
    onPill: '#1D1A16',
  },
  {
    path: '/show',
    guide: true,
    label: { gu: 'બતાવો', en: 'Show' },
    Icon: ShowIcon,
    pill: '#4F5BB5',
    onPill: '#FFFFFF',
  },
  {
    path: '/money',
    label: { gu: 'પૈસા', en: 'Money' },
    Icon: MoneyIcon,
    pill: '#17805F',
    onPill: '#FFFFFF',
  },
  {
    path: '/help',
    label: { gu: 'મદદ', en: 'Help' },
    Icon: HelpIcon,
    pill: '#D2392C',
    onPill: '#FFFFFF',
  },
];

export function TabBar() {
  const { path } = useLocation();
  // Food's and Help's own pages keep their button lit.
  const tabs = TABS.filter((tab) => !tab.guide || hasGuide());
  const activeIndex = tabs.findIndex(
    (tab) => tab.path === path || (tab.path !== '/' && path.startsWith(`${tab.path}/`)),
  );
  const active = tabs[activeIndex];

  // The next screen slides in from the side of the button that was pressed.
  function setDirection(target: number) {
    const offset = target === activeIndex ? '0px' : target > activeIndex ? '20px' : '-20px';
    document.documentElement.style.setProperty('--enter-x', offset);
  }

  return (
    <nav class="dock" aria-label={t({ gu: 'મુખ્ય મેનુ', en: 'Main menu' })}>
      <div
        class="dock__tabs"
        style={{
          '--tabs': tabs.length,
          '--active': Math.max(activeIndex, 0),
          '--pill': active?.pill ?? 'transparent',
          '--on-pill': active?.onPill ?? '#FFFFFF',
        }}
      >
        <span class="dock__pill" aria-hidden="true" />
        {tabs.map(({ path: tabPath, label, Icon }, index) => (
          <a
            key={tabPath}
            class="tab"
            href={tabPath}
            aria-current={index === activeIndex ? 'page' : undefined}
            onClick={() => setDirection(index)}
          >
            {tabPath === '/money' && currentTrip().home !== 'INR' ? <CashIcon /> : <Icon />}
            <span>
              <T {...label} />
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
}

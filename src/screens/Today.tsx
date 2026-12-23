import type { ComponentType } from 'preact';
import { useOpenCard } from '../components/CardLink';
import { DayPlanSections } from '../components/DayPlan';
import { FineMessage } from '../components/FineMessage';
import {
  BoatIcon,
  BusIcon,
  CarIcon,
  HomeIcon,
  MapPinIcon,
  PlaneIcon,
  ShowIcon,
  TrainIcon,
  WalkIcon,
} from '../components/Icons';
import { T, n } from '../components/Language';
import { Screen, Section, TopBar } from '../components/Layout';
import { SCENE_SKY, Scene, type SceneName } from '../components/Scenes';
import { findCard, type Card } from '../content/cards';
import { nights, type Words } from '../lib/language';
import {
  currentDate,
  currentTrip,
  daysBetween,
  formatDateEn,
  formatDateGu,
  formatRangeEn,
  formatRangeGu,
  hasGuide,
  stops,
  tripEnd,
  tripStart,
  tripStatus,
  type Leg,
  type Ride,
  type Stop,
  type TripDate,
  type TripStatus,
} from '../lib/trip';
import { now } from '../state/clock';
import { language } from '../state/language';
import { isPlanner } from '../state/view';

function sceneFor(status: TripStatus): SceneName {
  if (status.phase === 'before') return 'departure';
  if (status.phase === 'after') return 'home';
  return status.stop.scene;
}

function Headline({ status }: { status: TripStatus }) {
  if (status.phase === 'before') {
    return (
      <>
        <h1 class="hero__big">{n(status.daysLeft)}</h1>
        <p class="hero__label">
          <T gu="દિવસ બાકી" en={status.daysLeft === 1 ? 'day to go' : 'days to go'} />
        </p>
      </>
    );
  }

  if (status.phase === 'during') {
    return (
      <>
        <h1 class="hero__big hero__big--word">
          <T gu={status.stop.gu} en={status.stop.en} />
        </h1>
        <p class="hero__label">
          <T
            gu={`દિવસ ${n(status.day)} / ${n(status.totalDays)}`}
            en={`Day ${status.day} of ${status.totalDays}`}
          />
        </p>
      </>
    );
  }

  return (
    <>
      <h1 class="hero__big hero__big--word">
        <T gu="ઘરે સ્વાગત" en="Welcome home" />
      </h1>
      <p class="hero__label">
        <T gu="યાત્રા પૂરી થઈ" en="The trip is over" />
      </p>
    </>
  );
}

const RIDE_ICONS: Record<Ride, ComponentType> = {
  plane: PlaneIcon,
  car: CarIcon,
  train: TrainIcon,
  bus: BusIcon,
  boat: BoatIcon,
  walk: WalkIcon,
};

/** The words typed for a leg, or simply where it goes. */
function legWords(leg: Leg, stop?: Stop): Words {
  if (leg.en !== '') return leg;
  return stop
    ? { gu: `${stop.gu} જવાનું`, en: `Travel to ${stop.en}` }
    : { gu: 'ઘરે પાછા', en: 'Travel home' };
}

type Progress = 'done' | 'now' | 'next';

function progressOf(status: TripStatus, stopIndex: number): Progress {
  if (status.phase === 'before') return 'next';
  if (status.phase === 'after') return 'done';
  const current = stops().findIndex((stop) => stop.id === status.stop.id);
  if (stopIndex < current) return 'done';
  return stopIndex === current ? 'now' : 'next';
}

function LegRow({ words, date, Icon }: { words: Words; date: TripDate; Icon: ComponentType }) {
  return (
    <li class="leg">
      <span class="leg__icon">
        <Icon />
      </span>
      <div>
        <p class="leg__title">
          <T gu={words.gu} en={words.en} />
        </p>
        <p class="leg__when">
          <T gu={formatDateGu(date)} en={formatDateEn(date)} />
        </p>
      </div>
    </li>
  );
}

function Poster({ stop, progress }: { stop: Stop; progress: Progress }) {
  return (
    <li class={`poster poster--${stop.scene} is-${progress}`}>
      <div class="poster__art">
        <Scene name={stop.scene} />
        {progress === 'now' && (
          <span class="poster__now">
            <T gu="અત્યારે અહીં" en="You are here" />
          </span>
        )}
      </div>
      <div class="poster__band">
        <h3 class="poster__city">
          <T gu={stop.gu} en={stop.en} />
        </h3>
        <p class="poster__meta">
          <span>
            <T gu={formatRangeGu(stop.from, stop.to)} en={formatRangeEn(stop.from, stop.to)} />
          </span>
          {stop.to > stop.from && (
            <strong>{nights(language.value, daysBetween(stop.from, stop.to))}</strong>
          )}
        </p>
      </div>
    </li>
  );
}

/** The cards used most, in the order a thumb finds them: food and price on top. */
const QUICK_CARDS = ['vegetarian', 'price', 'lost', 'toilet'];

/** One tap from the first screen, so nobody has to remember which screen a card is on. */
function QuickCards() {
  const open = useOpenCard();
  const cards = QUICK_CARDS.flatMap((id): Card[] => {
    const card = findCard(id);
    return card ? [card] : [];
  });

  return (
    <ul class="tiles">
      {cards.map((card) => (
        <li key={card.id} class="tiles__item">
          <a class="tile" {...open(card)}>
            <span class="tile__icon">
              <card.Icon />
            </span>
            <span class="tile__title">
              <T gu={card.gu} en={card.en} />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Says plainly that this is the example, and how to make one's own. */
function ExampleNote() {
  if (currentTrip().example !== true || !isPlanner.value) return null;
  return (
    <p class="fine fine--empty">
      <T
        gu="આ નમૂનાનો પ્રવાસ છે, તારીખો આજથી ગણી છે."
        en="This is the example trip, with its dates counted from the day you opened it."
      />{' '}
      <a class="row__link" href="/trip/new">
        <T gu="તમારો પ્રવાસ બનાવો" en="Plan your own" />
      </a>
    </p>
  );
}

export function Today() {
  const date = currentDate(now.value);
  const status = tripStatus(now.value);
  const scene = sceneFor(status);

  return (
    <Screen en={formatDateEn(date)} theme={SCENE_SKY[scene]}>
      <header class={`hero hero--${scene}`}>
        <Scene name={scene} live />
        <TopBar />
        <div class="hero__text">
          <p class="hero__date">
            <T gu={formatDateGu(date)} en={formatDateEn(date)} />
          </p>
          <Headline status={status} />
        </div>
      </header>

      <div class="body">
        <ExampleNote />
        <FineMessage />

        {status.phase === 'during' && <DayPlanSections date={date} />}

        {hasGuide() && (
          <Section gu="સૌથી કામનાં કાર્ડ" en="Most-used cards" Icon={ShowIcon}>
            <QuickCards />
          </Section>
        )}

        <Section gu="આપણી યાત્રા" en="Our journey" Icon={MapPinIcon}>
          <ol class="journey">
            {stops().map((stop, index) => [
              <LegRow
                key={`to-${stop.id}`}
                words={legWords(stop.leg, stop)}
                date={stop.from}
                Icon={RIDE_ICONS[stop.leg.ride]}
              />,
              <Poster key={stop.id} stop={stop} progress={progressOf(status, index)} />,
            ])}
            <LegRow words={legWords(currentTrip().homeward)} date={tripEnd()} Icon={HomeIcon} />
          </ol>
        </Section>

        {/* Before the trip, the first day's plan, to look over at home. */}
        {status.phase === 'before' && <DayPlanSections date={tripStart()} first />}
      </div>
    </Screen>
  );
}

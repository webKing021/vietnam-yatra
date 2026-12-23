import {
  COMFORT_WORDS,
  KINDS,
  STEPS_WORDS,
  TOILETS_WORDS,
  WEATHER_PLANS,
  timeWords,
} from '../content/plan';
import { wearOn } from '../content/wear';
import type { Words } from '../lib/language';
import {
  familyTime,
  hasRainPlan,
  itemsFor,
  whereNow,
  type DayPlan,
  type PlanItem,
} from '../lib/plan';
import { currentDate, formatDateEn, formatDateGu, type TripDate } from '../lib/trip';
import { now } from '../state/clock';
import { dayPlan, switchWeather } from '../state/plan';
import { isPlanner } from '../state/view';
import { ShirtIcon, ToiletIcon, UpstairsIcon } from './Icons';
import { T } from './Language';
import { Section } from './Layout';

function PlanNote({ words, link }: { words: Words; link?: { to: string; words: Words } }) {
  return (
    <p class="numbers-note">
      <T {...words} />
      {link !== undefined && (
        <>
          {' '}
          <a class="row__link" href={link.to}>
            <T {...link.words} />
          </a>
        </>
      )}
    </p>
  );
}

/** One thing in the day: when, what and where, and how easy it is. */
function Item({ item, state }: { item: PlanItem; state: 'done' | 'now' | 'later' }) {
  const kind = KINDS[item.kind];
  return (
    <li class={`plan-item plan-item--${state}`}>
      <p class="plan-item__time">
        {item.time === '' ? <span aria-hidden="true">·</span> : <T {...timeWords(item.time)} />}
      </p>
      <div class="plan-item__body">
        <p class="plan-item__what">
          <span class="plan-item__icon">
            <kind.Icon />
          </span>
          <span class="verbatim" translate={false}>
            {item.what}
          </span>
        </p>
        {item.where !== '' && (
          <p class="plan-item__where verbatim" translate={false}>
            {item.where}
          </p>
        )}
        {(item.comfort !== '' || item.steps || item.toilets) && (
          <ul class="plan-item__marks">
            {item.comfort !== '' && (
              <li class={`comfort comfort--${item.comfort}`}>
                <T {...COMFORT_WORDS[item.comfort]} />
              </li>
            )}
            {item.steps && (
              <li class="plan-mark">
                <UpstairsIcon />
                <T {...STEPS_WORDS} />
              </li>
            )}
            {item.toilets && (
              <li class="plan-mark">
                <ToiletIcon />
                <T {...TOILETS_WORDS} />
              </li>
            )}
          </ul>
        )}
      </div>
    </li>
  );
}

/** When the day was last changed, so two phones' plans can be compared. */
function LastChanged({ day }: { day: DayPlan }) {
  if (day.updatedAt === undefined) return null;
  const at = new Date(day.updatedAt);
  const date = currentDate(at);
  const time = timeWords(familyTime(at));
  return (
    <p class="plan-updated">
      <T
        gu={`છેલ્લો ફેરફાર: ${formatDateGu(date)}, ${time.gu}`}
        en={`Last changed ${formatDateEn(date)}, ${time.en}`}
      />
    </p>
  );
}

/** Switches the day between the clear-weather plan and the rain or fog plan. */
function WeatherSwitch({ date, day }: { date: TripDate; day: DayPlan }) {
  const other = day.weather === 'clear' ? 'rain' : 'clear';
  return (
    <button type="button" class="plan-switch" onClick={() => void switchWeather(date, other)}>
      {other === 'rain' ? (
        <T gu="વરસાદ કે ધુમ્મસનો કાર્યક્રમ ચાલુ કરો" en="Switch to the rain or fog plan" />
      ) : (
        <T gu="ચોખ્ખા હવામાનનો કાર્યક્રમ ચાલુ કરો" en="Switch to the clear-weather plan" />
      )}
    </button>
  );
}

function Items({ date }: { date: TripDate }) {
  const day = dayPlan(date);
  const items = itemsFor(day);
  const manage = `/manage/plan/${date}`;
  if (items.length === 0) {
    return isPlanner.value ? (
      <PlanNote
        words={{ gu: 'આ દિવસનો કાર્યક્રમ હજી નથી.', en: 'No plan for this day yet.' }}
        link={{ to: manage, words: { gu: 'કાર્યક્રમ ઉમેરો', en: 'Add the plan' } }}
      />
    ) : (
      <PlanNote
        words={{
          gu: 'આ દિવસનો કાર્યક્રમ આ ફોનમાં હજી નથી.',
          en: "This day's plan isn't on this phone yet.",
        }}
      />
    );
  }

  // Only today's plan says what is happening now.
  const isToday = date === currentDate(now.value);
  const time = familyTime(now.value);
  const { now: current, next } = isToday ? whereNow(items, time) : {};
  const weather = WEATHER_PLANS[day.weather];

  return (
    <>
      {hasRainPlan(day) && (
        <p class={`plan-weather plan-weather--${day.weather}`}>
          <weather.Icon />
          <T gu={weather.gu} en={weather.en} />
        </p>
      )}
      {next !== undefined && (
        <div class="plan-next">
          <p class="plan-next__label">
            <T gu="હવે પછી" en="Next" />
            {', '}
            <T {...timeWords(next.time)} />
          </p>
          <p class="plan-next__what verbatim" translate={false}>
            {next.what}
          </p>
        </div>
      )}
      <ol class="plan">
        {items.map((item, index) => {
          let itemState: 'done' | 'now' | 'later' = 'later';
          if (isToday && item.time !== '' && item.time <= time) {
            itemState = item === current ? 'now' : 'done';
          }
          return <Item key={`${index}-${item.time}-${item.what}`} item={item} state={itemState} />;
        })}
      </ol>
      <LastChanged day={day} />
      {isPlanner.value && (
        <div class="plan-tools">
          {hasRainPlan(day) && <WeatherSwitch date={date} day={day} />}
          <a class="row__link" href={manage}>
            <T gu="કાર્યક્રમ બદલો" en="Change the plan" />
          </a>
        </div>
      )}
    </>
  );
}

/** What to wear in that day's city, for the plan that is on. */
function Wear({ date }: { date: TripDate }) {
  const advice = wearOn(date, dayPlan(date).weather);
  if (advice === undefined) return null;
  return (
    <Section gu="શું પહેરવું" en="What to wear" Icon={ShirtIcon}>
      <p class="section__lead">
        <T {...advice.feel} />
      </p>
      <ul class="wear">
        {advice.items.map((item) => (
          <li key={item.en} class="wear__item">
            <T {...item} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/**
 * The day's plan on Today: the plan that is on, what is next, and what to wear.
 * `first` means the trip hasn't started, so it shows the first day, for a rehearsal at home.
 */
export function DayPlanSections({ date, first = false }: { date: TripDate; first?: boolean }) {
  const title = first
    ? { gu: `પહેલો દિવસ, ${formatDateGu(date)}`, en: `The first day, ${formatDateEn(date)}` }
    : { gu: 'આજનો કાર્યક્રમ', en: "Today's plan" };
  return (
    <>
      <Section {...title} Icon={KINDS.place.Icon}>
        <Items date={date} />
      </Section>
      <Wear date={date} />
    </>
  );
}

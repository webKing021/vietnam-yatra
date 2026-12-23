import { useState } from 'preact/hooks';
import { useRoute } from 'preact-iso';
import { T, n, t } from '../components/Language';
import { Masthead, Row, Rows, Screen, TONES, type BackTo } from '../components/Layout';
import { PlannerOnly, SavedNote } from '../components/PlannerOnly';
import { COMFORT_WORDS, KINDS, WEATHER_PLANS, WHICH_WORDS } from '../content/plan';
import type { Words } from '../lib/language';
import {
  COMFORTS,
  PLAN_KINDS,
  WHAT_LIMIT,
  WHERE_LIMIT,
  WHICH_PLAN,
  checkItems,
  dayDocument,
  planDates,
  withEmptyItem,
  type Comfort,
  type ItemProblem,
  type PlanItem,
  type PlanKind,
  type Weather,
  type WhichPlan,
} from '../lib/plan';
import { formatDateEn, formatDateGu, stopOn, type TripDate } from '../lib/trip';
import { dayPlan, saveDay } from '../state/plan';

const PROBLEMS: Record<ItemProblem, Words> = {
  time: { gu: 'સમય ૧૪:૩૦ જેવો લખો', en: 'Write the time like 14:30' },
  what: { gu: 'શું છે તે લખો', en: 'Say what happens' },
};

const BACK_TO_DAYS: BackTo = { to: '/manage/plan', gu: 'દિવસો', en: 'Days' };

function dayWords(index: number): Words {
  return { gu: `દિવસ ${n(index + 1)}`, en: `Day ${index + 1}` };
}

/** /manage/plan: every day of the trip, each opening its plan. */
export function PlanDays() {
  return (
    <Screen en="Day plans" theme={TONES.manage}>
      <Masthead tone="manage" gu="દરરોજનો કાર્યક્રમ" en="Day plans" />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            <T
              gu="દરેક દિવસે શું, ક્યારે અને ક્યાં. ચોખ્ખા હવામાન અને વરસાદ કે ધુમ્મસ માટે અલગ વસ્તુઓ રાખી શકાય. આજે સ્ક્રીન પર તે દિવસનો કાર્યક્રમ દેખાય છે."
              en="What happens each day, when and where. Items can be kept apart for clear weather and for rain or fog. Today shows the plan for that day."
            />
          </p>
          <Rows>
            {planDates().map((date, index) => {
              const day = dayPlan(date);
              const stop = stopOn(date);
              return (
                <Row
                  key={date}
                  main={
                    <a class="row__link" href={`/manage/plan/${date}`}>
                      <T
                        gu={`${dayWords(index).gu}, ${formatDateGu(date)}, ${stop.gu}`}
                        en={`${dayWords(index).en}, ${formatDateEn(date)}, ${stop.en}`}
                      />
                    </a>
                  }
                  aside={
                    <T
                      gu={day.items.length === 0 ? 'ખાલી' : `${n(day.items.length)} વસ્તુ`}
                      en={
                        day.items.length === 0
                          ? 'Empty'
                          : `${day.items.length} ${day.items.length === 1 ? 'item' : 'items'}`
                      }
                    />
                  }
                />
              );
            })}
          </Rows>
        </div>
      </PlannerOnly>
    </Screen>
  );
}

function Choice<V extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: Words;
  value: V;
  options: readonly { value: V; words: Words }[];
  onChange: (value: V) => void;
}) {
  return (
    <div class="field">
      <label class="field__label" for={id}>
        <T {...label} />
      </label>
      <select
        id={id}
        class="field__input field__select"
        value={value}
        onChange={(event) => onChange(event.currentTarget.value as V)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.words)}
          </option>
        ))}
      </select>
    </div>
  );
}

const KIND_OPTIONS = PLAN_KINDS.map((value) => ({ value, words: KINDS[value] }));
const COMFORT_OPTIONS: { value: Comfort | ''; words: Words }[] = [
  { value: '', words: { gu: 'કહ્યું નથી', en: 'Not rated' } },
  ...COMFORTS.map((value) => ({ value, words: COMFORT_WORDS[value] })),
];
const WHICH_OPTIONS = WHICH_PLAN.map((value) => ({ value, words: WHICH_WORDS[value] }));

function DayForm({ date }: { date: TripDate }) {
  const start = dayPlan(date);
  const [rows, setRows] = useState(() => withEmptyItem(start.items));
  const [weather, setWeather] = useState<Weather>(start.weather);
  const [problems, setProblems] = useState<Map<number, ItemProblem>>(new Map());
  const [saved, setSaved] = useState<boolean | undefined>(undefined);

  const change = <K extends keyof PlanItem>(index: number, key: K, value: PlanItem[K]) => {
    setRows((current) =>
      withEmptyItem(current.map((row, at) => (at === index ? { ...row, [key]: value } : row))),
    );
    setSaved(undefined);
  };

  const save = (event: Event) => {
    event.preventDefault();
    const found = checkItems(rows);
    setProblems(found);
    if (found.size > 0) {
      setSaved(undefined);
      return;
    }
    const document = dayDocument(rows, weather);
    setSaved(saveDay(date, document));
    // The form shows the items in time order, as Today will.
    setRows(withEmptyItem(document.items));
  };

  return (
    <form class="form" onSubmit={save} noValidate>
      <fieldset class="form__group">
        <legend class="form__legend">
          <T gu="આજે કયો કાર્યક્રમ ચાલુ છે" en="Which plan is on" />
        </legend>
        <div class="chips">
          {(['clear', 'rain'] as const).map((choice) => {
            const words = WEATHER_PLANS[choice];
            return (
              <button
                key={choice}
                type="button"
                class="chip"
                aria-pressed={weather === choice}
                onClick={() => {
                  setWeather(choice);
                  setSaved(undefined);
                }}
              >
                <words.Icon />
                <T gu={words.gu} en={words.en} />
              </button>
            );
          })}
        </div>
      </fieldset>

      {rows.map((row, index) => {
        const problem = problems.get(index);
        const id = `item-${index}`;
        return (
          <fieldset key={index} class="form__group" data-row={index}>
            <legend class="form__legend">
              <T gu={`વસ્તુ ${n(index + 1)}`} en={`Item ${index + 1}`} />
            </legend>
            <div class="field">
              <label class="field__label" for={`${id}-time`}>
                <T gu="ત્યાંનો સમય (ખાલી પણ ચાલે)" en="Local time (can be empty)" />
              </label>
              <input
                id={`${id}-time`}
                class="field__input"
                type="time"
                value={row.time}
                aria-invalid={problem === 'time' ? 'true' : undefined}
                onInput={(event) => change(index, 'time', event.currentTarget.value)}
              />
            </div>
            <div class="field">
              <label class="field__label" for={`${id}-what`}>
                <T gu="શું" en="What" />
              </label>
              <input
                id={`${id}-what`}
                class="field__input"
                type="text"
                autoComplete="off"
                maxLength={WHAT_LIMIT}
                value={row.what}
                aria-invalid={problem === 'what' ? 'true' : undefined}
                onInput={(event) => change(index, 'what', event.currentTarget.value)}
              />
            </div>
            <div class="field">
              <label class="field__label" for={`${id}-where`}>
                <T gu="ક્યાં (ખાલી પણ ચાલે)" en="Where (can be empty)" />
              </label>
              <input
                id={`${id}-where`}
                class="field__input"
                type="text"
                autoComplete="off"
                maxLength={WHERE_LIMIT}
                value={row.where}
                onInput={(event) => change(index, 'where', event.currentTarget.value)}
              />
            </div>
            <Choice<PlanKind>
              id={`${id}-kind`}
              label={{ gu: 'પ્રકાર', en: 'Kind' }}
              value={row.kind}
              options={KIND_OPTIONS}
              onChange={(value) => change(index, 'kind', value)}
            />
            <Choice<Comfort | ''>
              id={`${id}-comfort`}
              label={{ gu: 'ચાલવામાં કેટલું સહેલું', en: 'How easy it is on the legs' }}
              value={row.comfort}
              options={COMFORT_OPTIONS}
              onChange={(value) => change(index, 'comfort', value)}
            />
            <Choice<WhichPlan>
              id={`${id}-which`}
              label={{ gu: 'કયા કાર્યક્રમમાં', en: 'Which plan' }}
              value={row.which}
              options={WHICH_OPTIONS}
              onChange={(value) => change(index, 'which', value)}
            />
            <label class="sheet__check">
              <input
                id={`${id}-steps`}
                type="checkbox"
                checked={row.steps}
                onChange={(event) => change(index, 'steps', event.currentTarget.checked)}
              />
              <T gu="ઘણાં પગથિયાં કે ઢાળ" en="Lots of steps or slopes" />
            </label>
            <label class="sheet__check">
              <input
                id={`${id}-toilets`}
                type="checkbox"
                checked={row.toilets}
                onChange={(event) => change(index, 'toilets', event.currentTarget.checked)}
              />
              <T gu="ત્યાં શૌચાલય છે" en="Toilets there" />
            </label>
            {problem !== undefined && (
              <span class="field__problem">
                <T {...PROBLEMS[problem]} />
              </span>
            )}
          </fieldset>
        );
      })}

      <button type="submit" class="button button--primary">
        <T gu="સાચવો" en="Save" />
      </button>
      <SavedNote saved={saved} />
    </form>
  );
}

/** /manage/plan/:date: one day's plan. */
export function PlanDayScreen() {
  const { params } = useRoute();
  const date = params.date ?? '';
  const index = planDates().indexOf(date);
  if (index < 0) return <PlanDays />;

  const stop = stopOn(date);
  return (
    <Screen en={`Plan for ${formatDateEn(date)}`} theme={TONES.manage}>
      <Masthead
        tone="manage"
        gu={`${dayWords(index).gu}, ${stop.gu}`}
        en={`${dayWords(index).en}, ${stop.en}`}
        back={BACK_TO_DAYS}
      />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            <T gu={formatDateGu(date)} en={formatDateEn(date)} />
          </p>
          {/* A new form for each day, filled in from that day's plan. */}
          <DayForm key={date} date={date} />
        </div>
      </PlannerOnly>
    </Screen>
  );
}

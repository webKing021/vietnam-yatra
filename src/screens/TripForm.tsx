import { useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { FormGroup, SelectField, TextField } from '../components/Fields';
import { PlusIcon } from '../components/Icons';
import { T, n } from '../components/Language';
import { Masthead, Screen, TONES } from '../components/Layout';
import { PlannerOnly, SavedNote } from '../components/PlannerOnly';
import { CURRENCIES } from '../lib/currency';
import type { Words } from '../lib/language';
import {
  GUIDE_CITIES,
  GUIDE_CITY_NAMES,
  LEG_LIMIT,
  MOST_STOPS,
  NAME_LIMIT,
  RIDES,
  currentTrip,
  guideFor,
  trip,
  type Ride,
  type StopScene,
} from '../lib/trip';
import {
  checkTrip,
  emptyForm,
  formFromTrip,
  newStop,
  tripFromForm,
  type StopForm,
  type TripForm,
  type TripProblem,
} from '../lib/tripform';
import { language } from '../state/language';
import { spendLog } from '../state/spend';
import { changeTrip, startTrip } from '../state/trip';

const PROBLEMS: Record<TripProblem, Words> = {
  name: { gu: 'નામ લખો', en: 'Add a name' },
  travellers: { gu: '૧ થી ૨૦ વચ્ચે લખો', en: 'Between 1 and 20' },
  from: { gu: 'પહેલો દિવસ પસંદ કરો', en: 'Pick the first day' },
  to: { gu: 'પહેલા દિવસે કે પછીનો દિવસ પસંદ કરો', en: 'Pick a day on or after the first' },
  order: {
    gu: 'આ તારીખ આગલી જગ્યા પૂરી થાય તે પહેલાંની છે',
    en: 'This is before the last stop ends',
  },
  long: { gu: 'પ્રવાસ ૧૨૦ દિવસ સુધીનો હોઈ શકે', en: 'A trip can be up to 120 days' },
};

const RIDE_WORDS: Record<Ride, Words> = {
  plane: { gu: 'વિમાન', en: 'Plane' },
  car: { gu: 'ગાડી', en: 'Car' },
  train: { gu: 'ટ્રેન', en: 'Train' },
  bus: { gu: 'બસ', en: 'Bus' },
  boat: { gu: 'હોડી', en: 'Boat' },
  walk: { gu: 'ચાલીને', en: 'On foot' },
};
const RIDE_OPTIONS = RIDES.map((value) => ({ value, words: RIDE_WORDS[value] }));

const SCENES: readonly { value: StopScene; words: Words }[] = [
  { value: 'departure', words: { gu: 'આકાશ અને વિમાન', en: 'Sky and plane' } },
  { value: 'da-nang', words: { gu: 'દરિયાકિનારો', en: 'Coast' } },
  { value: 'sapa', words: { gu: 'પહાડ', en: 'Mountains' } },
  { value: 'hanoi', words: { gu: 'તળાવ અને ફાનસ', en: 'Lake and lanterns' } },
];

const CURRENCY_OPTIONS = CURRENCIES.map(({ code, name }) => ({
  value: code,
  words: { gu: `${code}, ${name}`, en: `${code}, ${name}` },
}));

/** Every time zone the phone knows, with the ones already picked, which it may name otherwise. */
function zoneOptions(...picked: string[]) {
  const known = Intl.supportedValuesOf?.('timeZone') ?? [];
  return [...new Set([...picked, ...known])].sort().map((zone) => {
    const name = zone.replaceAll('_', ' ');
    return { value: zone, words: { gu: name, en: name } };
  });
}

function problemWords(problem: TripProblem | undefined): Words | undefined {
  return problem && PROBLEMS[problem];
}

function StopFields({
  stop,
  index,
  vietnam,
  problems,
  onChange,
  onRemove,
}: {
  stop: StopForm;
  index: number;
  vietnam: boolean;
  problems: ReadonlyMap<string, TripProblem>;
  onChange: (change: Partial<StopForm>) => void;
  onRemove: (() => void) | undefined;
}) {
  const id = `stop-${index}`;
  const guide = vietnam ? guideFor(stop.name) : undefined;
  return (
    <FormGroup legend={{ gu: `જગ્યા ${n(index + 1)}`, en: `Stop ${index + 1}` }}>
      <TextField
        id={`${id}-name`}
        label={{ gu: 'શહેર કે ગામ', en: 'City or town' }}
        value={stop.name}
        limit={NAME_LIMIT}
        {...(vietnam ? { list: 'guide-cities' } : {})}
        problem={problemWords(problems.get(`${index}-name`))}
        onChange={(name) => onChange({ name })}
      />
      <div class="field-pair">
        <TextField
          id={`${id}-from`}
          label={{ gu: 'પહેલો દિવસ', en: 'First day' }}
          type="date"
          value={stop.from}
          limit={10}
          problem={problemWords(problems.get(`${index}-from`))}
          onChange={(from) => onChange({ from })}
        />
        <TextField
          id={`${id}-to`}
          label={{ gu: 'નીકળવાનો દિવસ', en: 'Leaving day' }}
          type="date"
          value={stop.to}
          min={stop.from}
          limit={10}
          problem={problemWords(problems.get(`${index}-to`))}
          onChange={(to) => onChange({ to })}
        />
      </div>
      <SelectField
        id={`${id}-ride`}
        label={{ gu: 'ત્યાં કેવી રીતે જશો', en: 'Getting there by' }}
        value={stop.ride}
        options={RIDE_OPTIONS}
        onChange={(ride) => onChange({ ride })}
      />
      <TextField
        id={`${id}-leg`}
        label={{ gu: 'મુસાફરી, જરૂર હોય તો', en: 'The journey, if needed' }}
        hint={{ gu: 'જેમ કે: રાતની ટ્રેન, પછી ટૅક્સી', en: 'Like: Night train, then a taxi' }}
        value={stop.leg}
        limit={LEG_LIMIT}
        onChange={(leg) => onChange({ leg })}
      />
      {guide === undefined && (
        <SelectField
          id={`${id}-scene`}
          label={{ gu: 'પોસ્ટર', en: 'Poster' }}
          value={stop.scene}
          options={SCENES}
          onChange={(scene) => onChange({ scene })}
        />
      )}
      {onRemove !== undefined && (
        <button type="button" class="button button--quiet" onClick={onRemove}>
          <T gu="આ જગ્યા કાઢો" en="Remove this stop" />
        </button>
      )}
    </FormGroup>
  );
}

function Form({ start, fresh }: { start: TripForm; fresh: boolean }) {
  const { route } = useLocation();
  const [form, setForm] = useState(start);
  const [problems, setProblems] = useState<ReadonlyMap<string, TripProblem>>(new Map());
  const [refused, setRefused] = useState(false);
  const vietnam = form.country === 'vietnam';
  // Spends are counted in both currencies, so changing one would make old entries wrong.
  const locked = !fresh && spendLog.value.entries.length > 0;

  const change = (next: Partial<TripForm>) => setForm((now) => ({ ...now, ...next }));
  const changeStop = (index: number, next: Partial<StopForm>) =>
    setForm((now) => ({
      ...now,
      stops: now.stops.map((stop, at) => (at === index ? { ...stop, ...next } : stop)),
    }));

  const save = (event: Event) => {
    event.preventDefault();
    const found = checkTrip(form);
    setProblems(found);
    if (found.size > 0) return;
    const next = tripFromForm(form);
    if (fresh ? startTrip(next) : changeTrip(next)) route(fresh ? '/' : '/manage');
    else setRefused(true);
  };

  return (
    <form class="form" onSubmit={save} noValidate>
      <datalist id="guide-cities">
        {GUIDE_CITIES.map((city) => (
          <option key={city} value={GUIDE_CITY_NAMES[city][language.value]} />
        ))}
      </datalist>

      <FormGroup legend={{ gu: 'પ્રવાસ', en: 'The trip' }}>
        <TextField
          id="trip-name"
          label={{ gu: 'પ્રવાસનું નામ', en: 'Name of the trip' }}
          value={form.name}
          limit={NAME_LIMIT}
          problem={problemWords(problems.get('name'))}
          onChange={(name) => change({ name })}
        />
        <TextField
          id="trip-travellers"
          label={{ gu: 'કેટલા જણ', en: 'How many people' }}
          value={form.travellers}
          limit={2}
          inputMode="numeric"
          problem={problemWords(problems.get('travellers'))}
          onChange={(travellers) => change({ travellers })}
        />
        <div class="field">
          <span class="field__label" id="trip-where">
            <T gu="ક્યાં" en="Where to" />
          </span>
          <div class="segmented" role="group" aria-labelledby="trip-where">
            <button
              type="button"
              class="segmented__option"
              aria-pressed={vietnam}
              disabled={locked}
              onClick={() => change({ country: 'vietnam' })}
            >
              <T gu="વિયેતનામ" en="Vietnam" />
            </button>
            <button
              type="button"
              class="segmented__option"
              aria-pressed={!vietnam}
              disabled={locked}
              onClick={() => change({ country: 'other' })}
            >
              <T gu="બીજે ક્યાંક" en="Somewhere else" />
            </button>
          </div>
          <span class="field__hint">
            {vietnam ? (
              <T
                gu="વિયેતનામ માટે એપમાં ગાઇડ છે: વિયેતનામીમાં કાર્ડ, શાકાહારી ખાવાનું, ભાવ અને હૉસ્પિટલ."
                en="Vietnam comes with a guide: cards in Vietnamese, vegetarian food, usual prices and hospitals."
              />
            ) : (
              <T
                gu="બીજા દેશ માટે પ્લાન, હોટેલ, પૈસા અને મદદ ચાલે છે. કાર્ડ અને ખાવાની ગાઇડ ફક્ત વિયેતનામ માટે છે."
                en="Elsewhere you get the plan, hotels, money and help. The cards and the food guide are only for Vietnam."
              />
            )}
          </span>
        </div>
      </FormGroup>

      {form.stops.map((stop, index) => (
        <StopFields
          key={stop.id}
          stop={stop}
          index={index}
          vietnam={vietnam}
          problems={problems}
          onChange={(next) => changeStop(index, next)}
          onRemove={
            form.stops.length > 1
              ? () => {
                  setForm((now) => ({
                    ...now,
                    stops: now.stops.filter((other) => other.id !== stop.id),
                  }));
                  setProblems(new Map());
                }
              : undefined
          }
        />
      ))}
      {form.stops.length < MOST_STOPS && (
        <button
          type="button"
          class="button"
          onClick={() =>
            setForm((now) => ({
              ...now,
              stops: [...now.stops, newStop(now.stops[now.stops.length - 1]?.to)],
            }))
          }
        >
          <PlusIcon />
          <T gu="બીજી જગ્યા ઉમેરો" en="Add another stop" />
        </button>
      )}

      <FormGroup legend={{ gu: 'ઘરે પાછા', en: 'Going home' }}>
        <SelectField
          id="home-ride"
          label={{ gu: 'ઘરે કેવી રીતે જશો', en: 'Going home by' }}
          value={form.homewardRide}
          options={RIDE_OPTIONS}
          onChange={(homewardRide) => change({ homewardRide })}
        />
        <TextField
          id="home-leg"
          label={{ gu: 'મુસાફરી, જરૂર હોય તો', en: 'The journey, if needed' }}
          value={form.homeward}
          limit={LEG_LIMIT}
          onChange={(homeward) => change({ homeward })}
        />
      </FormGroup>

      <FormGroup
        legend={{ gu: 'પૈસા અને સમય', en: 'Money and time' }}
        {...(locked
          ? {
              hint: {
                gu: 'ખર્ચની નોંધમાં ખર્ચ છે, એટલે દેશ અને ચલણ હવે બદલી શકાતાં નથી.',
                en: 'The spend log has entries, so the country and currencies can no longer change.',
              },
            }
          : {})}
      >
        <SelectField
          id="trip-home"
          label={{ gu: 'તમારું ચલણ', en: 'Your home currency' }}
          value={form.home}
          options={CURRENCY_OPTIONS}
          disabled={locked}
          onChange={(home) => change({ home })}
        />
        {!vietnam && (
          <SelectField
            id="trip-local"
            label={{ gu: 'ત્યાંનું ચલણ', en: 'The currency there' }}
            value={form.local}
            options={CURRENCY_OPTIONS}
            disabled={locked}
            onChange={(local) => change({ local })}
          />
        )}
        <SelectField
          id="trip-home-zone"
          label={{ gu: 'ઘરનો ટાઇમ ઝોન', en: 'Time zone at home' }}
          value={form.homeZone}
          options={zoneOptions(form.homeZone)}
          onChange={(homeZone) => change({ homeZone })}
        />
        {!vietnam && (
          <SelectField
            id="trip-zone"
            label={{ gu: 'ત્યાંનો ટાઇમ ઝોન', en: 'Time zone there' }}
            value={form.zone}
            options={zoneOptions(form.zone)}
            onChange={(zone) => change({ zone })}
          />
        )}
      </FormGroup>

      <button type="submit" class="button button--primary">
        {fresh ? (
          <T gu="પ્રવાસ બનાવો" en="Make the trip" />
        ) : (
          <T gu="પ્રવાસ સાચવો" en="Save the trip" />
        )}
      </button>
      {problems.size > 0 && (
        <p class="field__problem" role="alert">
          <T gu="ઉપર લાલ અક્ષરે લખેલું સુધારો." en="Fix what is marked in red above." />
        </p>
      )}
      {refused && <SavedNote saved={false} />}
    </form>
  );
}

/** The country the phone is set to, such as IN. Its currency's code starts the same way. */
function phoneRegion(): string | undefined {
  try {
    return new Intl.Locale(navigator.language).region;
  } catch {
    return undefined;
  }
}

/** /trip/new: a trip from nothing. */
export function NewTripScreen() {
  const [start] = useState(() =>
    emptyForm(new Intl.DateTimeFormat().resolvedOptions().timeZone, phoneRegion()),
  );
  const replacing = trip.value !== undefined;
  return (
    <Screen en="Plan a trip" theme={TONES.manage}>
      <Masthead
        tone="manage"
        gu="પ્રવાસ બનાવો"
        en="Plan a trip"
        back={{ to: replacing ? '/manage' : '/', gu: 'પાછા', en: 'Back' }}
      />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            {replacing ? (
              <T
                gu="નવો પ્રવાસ બનાવો એટલે અત્યારનો પ્રવાસ, તેના કાર્યક્રમ, હોટેલ અને ખર્ચ આ ફોનમાંથી નીકળી જશે. સંપર્કો અને દવાઓ રહેશે."
                en="Making a new trip removes the current one from this phone, with its day plans, hotels and spend log. Contacts and medicines stay."
              />
            ) : (
              <T
                gu="ક્યાં અને ક્યારે. બાકીનું પછી ઉમેરી શકાય. બધું આ ફોનમાં જ રહે છે."
                en="Where and when. The rest can come later. Everything stays on this phone."
              />
            )}
          </p>
          <Form start={start} fresh />
        </div>
      </PlannerOnly>
    </Screen>
  );
}

/** /trip/edit: the trip on this phone. */
export function EditTripScreen() {
  const [start] = useState(() => formFromTrip(currentTrip(), language.value));
  return (
    <Screen en="Change the trip" theme={TONES.manage}>
      <Masthead
        tone="manage"
        gu="પ્રવાસ બદલો"
        en="Change the trip"
        back={{ to: '/manage', gu: 'આયોજન', en: 'Manage' }}
      />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            <T
              gu="પહેલો દિવસ બદલો, તો દરરોજના કાર્યક્રમ પણ સાથે ખસે છે."
              en="If the first day changes, the day plans move along with it."
            />
          </p>
          <Form start={start} fresh={false} />
        </div>
      </PlannerOnly>
    </Screen>
  );
}

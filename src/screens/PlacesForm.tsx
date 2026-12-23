import { useState } from 'preact/hooks';
import { MapPinIcon } from '../components/Icons';
import { T, n } from '../components/Language';
import { Masthead, Screen, TONES } from '../components/Layout';
import { PlannerOnly, SavedNote } from '../components/PlannerOnly';
import type { Words } from '../lib/language';
import { locate } from '../lib/locate';
import {
  ADDRESS_LIMIT,
  NAME_LIMIT,
  SPOT_LIMIT,
  checkHotels,
  checkMeeting,
  formatSpot,
  hotelsFormFrom,
  type HotelForm,
  type HotelsForm,
  type Meeting,
  type MeetingProblem,
} from '../lib/places';
import { currentTrip, hasGuide, stops } from '../lib/trip';
import { clearMeeting, currentMeeting, hotelsData, saveHotels, saveMeeting } from '../state/places';

const SPOT_PROBLEM: Words = {
  gu: 'આ કોઓર્ડિનેટ વંચાતા નથી. આવા લખો: 16.04710, 108.23770',
  en: "These coordinates can't be read. Write them like 16.04710, 108.23770",
};

const NAME_PROBLEM: Words = { gu: 'જગ્યાનું નામ લખો', en: 'Add a name for the spot' };

/** What "Use where I am now" is doing, or why it couldn't. */
type Finding =
  | { state: 'idle' }
  | { state: 'looking' }
  | { state: 'found'; accuracyMetres: number }
  | { state: 'denied' | 'unavailable' | 'unsupported' };

function findingWords(finding: Finding): Words | undefined {
  switch (finding.state) {
    case 'idle':
      return undefined;
    case 'looking':
      return { gu: 'તમે ક્યાં છો તે શોધે છે…', en: 'Finding where you are…' };
    case 'found': {
      const metres = Math.max(1, Math.round(finding.accuracyMetres));
      return {
        gu: `મળ્યું, આશરે ${n(metres)} મીટરની અંદર. હવે સાચવો.`,
        en: `Found, to within about ${metres} m. Now save it.`,
      };
    }
    case 'denied':
      return {
        gu: 'ફોને લોકેશન વાપરવાની ના પાડી. ફોનના સેટિંગમાં આ એપ માટે લોકેશન ચાલુ કરો.',
        en: "The phone refused to share its location. Turn on location for this app in the phone's settings.",
      };
    case 'unavailable':
      return {
        gu: 'લોકેશન મળ્યું નથી. ખુલ્લામાં જઈને ફરી પ્રયત્ન કરો.',
        en: "Couldn't find the location. Step outside and try again.",
      };
    case 'unsupported':
      return { gu: 'આ ફોનમાં લોકેશન નથી ચાલતું.', en: "This phone can't share its location." };
  }
}

interface SpotFieldProps {
  id: string;
  value: string;
  problem: boolean;
  onChange: (value: string) => void;
}

/** Coordinates, typed or pasted from Google Maps, or taken from where the phone is now. */
function SpotField({ id, value, problem, onChange }: SpotFieldProps) {
  const [finding, setFinding] = useState<Finding>({ state: 'idle' });
  const words = findingWords(finding);

  const useHere = async () => {
    setFinding({ state: 'looking' });
    const found = await locate();
    if (found.ok) {
      onChange(formatSpot(found.spot));
      setFinding({ state: 'found', accuracyMetres: found.accuracyMetres });
    } else {
      setFinding({ state: found.why });
    }
  };

  return (
    <div class="field">
      <label class="field__label" for={id}>
        <T gu="કોઓર્ડિનેટ" en="Coordinates" />
      </label>
      <input
        id={id}
        class="field__input"
        type="text"
        inputMode="text"
        autoComplete="off"
        maxLength={SPOT_LIMIT}
        value={value}
        aria-invalid={problem ? 'true' : undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        onInput={(event) => {
          onChange(event.currentTarget.value);
          setFinding({ state: 'idle' });
        }}
      />
      {problem && (
        <span id={`${id}-problem`} class="field__problem">
          <T {...SPOT_PROBLEM} />
        </span>
      )}
      <button
        type="button"
        class="button button--here"
        disabled={finding.state === 'looking'}
        onClick={() => void useHere()}
      >
        <MapPinIcon />
        <T gu="અત્યારે જ્યાં છું તે વાપરો" en="Use where I am now" />
      </button>
      {words !== undefined && (
        <p
          class={finding.state === 'found' ? 'field__found' : 'field__finding'}
          role="status"
          data-finding={finding.state}
        >
          <T {...words} />
        </p>
      )}
    </div>
  );
}

/** The time at the destination, on a 24-hour clock, whatever the phone's own settings say. */
function timeThere(at: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: currentTrip().zone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(at));
}

function MeetingNow({ meeting }: { meeting: Meeting | undefined }) {
  if (meeting === undefined) {
    return (
      <p class="numbers-note meeting-now">
        <T gu="અત્યારે કોઈ મળવાની જગ્યા નથી." en="No meeting point is set." />
      </p>
    );
  }

  const time = timeThere(meeting.setAt);
  return (
    <div class="numbers-note meeting-now">
      <p class="meeting-now__label">
        <T gu="અત્યારની મળવાની જગ્યા" en="Meeting point now" />
      </p>
      <p class="meeting-now__name verbatim" translate={false}>
        {meeting.name}
      </p>
      <p class="meeting-now__when">
        <T
          gu={`ત્યાંના સમય પ્રમાણે ${n(time)} વાગ્યે સેટ થઈ. સવારે ૪ વાગ્યે નીકળી જશે.`}
          en={`Set at ${time}, local time. It clears at 4 in the morning.`}
        />
      </p>
      <button type="button" class="button button--quiet" onClick={() => clearMeeting()}>
        <T gu="મળવાની જગ્યા કાઢી નાખો" en="Clear the meeting point" />
      </button>
    </div>
  );
}

/** Set on the spot, where the family agrees to meet if anyone gets separated. */
function MeetingForm() {
  const [name, setName] = useState('');
  const [spot, setSpot] = useState('');
  const [problems, setProblems] = useState<readonly MeetingProblem[]>([]);
  const [refused, setRefused] = useState(false);

  const save = (event: Event) => {
    event.preventDefault();
    const found = checkMeeting(name, spot);
    setProblems(found);
    if (found.length > 0) return;
    if (!saveMeeting(name, spot)) {
      setRefused(true);
      return;
    }
    setRefused(false);
    setName('');
    setSpot('');
  };

  return (
    <form class="form" onSubmit={save} noValidate>
      <fieldset class="form__group">
        <legend class="form__legend">
          <T gu="મળવાની જગ્યા" en="Meeting point" />
        </legend>
        <p class="form__hint">
          <T
            gu="જ્યાં મળવાનું નક્કી કરો ત્યાં ઊભા રહીને સેટ કરો. ત્યાંના સમય પ્રમાણે સવારે ૪ વાગ્યે આપમેળે નીકળી જશે."
            en="Set it standing where you all agree to meet. It clears itself at 4 in the morning, local time."
          />
        </p>
        <MeetingNow meeting={currentMeeting.value} />

        <div class="field">
          <label class="field__label" for="meeting-name">
            <T gu="જગ્યાનું નામ" en="Name of the spot" />
          </label>
          <input
            id="meeting-name"
            class="field__input"
            type="text"
            autoComplete="off"
            maxLength={NAME_LIMIT}
            value={name}
            aria-invalid={problems.includes('name') ? 'true' : undefined}
            aria-describedby={problems.includes('name') ? 'meeting-name-problem' : undefined}
            onInput={(event) => setName(event.currentTarget.value)}
          />
          {problems.includes('name') && (
            <span id="meeting-name-problem" class="field__problem">
              <T {...NAME_PROBLEM} />
            </span>
          )}
        </div>
        <SpotField
          id="meeting-spot"
          value={spot}
          problem={problems.includes('spot')}
          onChange={setSpot}
        />
      </fieldset>

      <button type="submit" class="button button--primary">
        <T gu="મળવાની જગ્યા સેટ કરો" en="Set the meeting point" />
      </button>
      {refused && <SavedNote saved={false} />}
    </form>
  );
}

const EMPTY_HOTEL: HotelForm = { name: '', address: '', spot: '' };

function HotelsFormView({ start }: { start: HotelsForm }) {
  const [form, setForm] = useState(start);
  const [problems, setProblems] = useState<readonly string[]>([]);
  const [saved, setSaved] = useState<boolean | undefined>(undefined);

  const change = (city: string, part: keyof HotelForm, value: string) => {
    setForm((current) => ({
      ...current,
      [city]: { ...EMPTY_HOTEL, ...current[city], [part]: value },
    }));
    setSaved(undefined);
  };

  const save = (event: Event) => {
    event.preventDefault();
    const found = checkHotels(form);
    setProblems(found);
    if (found.length > 0) {
      setSaved(undefined);
      return;
    }
    setSaved(saveHotels(form));
  };

  return (
    <form class="form" onSubmit={save} noValidate>
      <p class="form__hint">
        <T
          gu="ગૂગલ મૅપ્સમાં હોટેલ પર આંગળી દબાવી રાખો, પછી બે આંકડા પર ટૅપ કરીને કૉપિ કરો. તે આવા દેખાય: 16.04710, 108.23770. ટૂંકી શેર લિંક નહીં ચાલે."
          en="In Google Maps, press and hold on the hotel, then tap the two numbers to copy them. They look like 16.04710, 108.23770. A short share link won't work."
        />
      </p>
      {stops().map(({ id: city, gu, en }) => (
        <fieldset key={city} class="form__group" data-city={city}>
          <legend class="form__legend">
            <T gu={`${gu}ની હોટેલ`} en={`Hotel in ${en}`} />
          </legend>

          <div class="field">
            <label class="field__label" for={`hotel-${city}-name`}>
              <T gu="હોટેલનું નામ" en="Hotel name" />
            </label>
            <input
              id={`hotel-${city}-name`}
              class="field__input"
              type="text"
              autoComplete="off"
              maxLength={NAME_LIMIT}
              value={form[city]?.name ?? ''}
              onInput={(event) => change(city, 'name', event.currentTarget.value)}
            />
          </div>

          <div class="field">
            <label class="field__label" for={`hotel-${city}-address`}>
              {hasGuide() ? (
                <T gu="સરનામું, વિયેતનામીમાં" en="Address, in Vietnamese" />
              ) : (
                <T gu="સરનામું, ત્યાંની ભાષામાં" en="Address, in the local language" />
              )}
            </label>
            <textarea
              id={`hotel-${city}-address`}
              class="field__input field__input--lines"
              rows={2}
              autoComplete="off"
              maxLength={ADDRESS_LIMIT}
              value={form[city]?.address ?? ''}
              aria-describedby={`hotel-${city}-address-hint`}
              onInput={(event) => change(city, 'address', event.currentTarget.value)}
            />
            <span id={`hotel-${city}-address-hint`} class="field__hint">
              <T
                gu="પહેલી લીટીમાં રસ્તો, બીજીમાં વિસ્તાર અને શહેર."
                en="The street on the first line, the area and city on the second."
              />
            </span>
          </div>

          <SpotField
            id={`hotel-${city}-spot`}
            value={form[city]?.spot ?? ''}
            problem={problems.includes(city)}
            onChange={(value) => change(city, 'spot', value)}
          />
        </fieldset>
      ))}

      <button type="submit" class="button button--primary">
        <T gu="હોટેલ સાચવો" en="Save the hotels" />
      </button>
      <SavedNote saved={saved} />
    </form>
  );
}

/** /manage/places: the meeting point, and the hotel at each stop. */
export function PlacesScreen() {
  return (
    <Screen en="Places" theme={TONES.manage}>
      <Masthead tone="manage" gu="જગ્યાઓ" en="Places" />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            <T
              gu="મળવાની જગ્યા અને દરેક જગ્યાની હોટેલ. પાછા ચાલવાનું તીર આ વાપરે છે, ઇન્ટરનેટ વગર પણ. બધું આ ફોનમાં જ રહે છે."
              en="The meeting point, and the hotel at each stop. The walk-back arrow uses them, offline too. They stay on this phone."
            />
          </p>
          <MeetingForm />
          <HotelsFormView start={hotelsFormFrom(hotelsData.value)} />
        </div>
      </PlannerOnly>
    </Screen>
  );
}

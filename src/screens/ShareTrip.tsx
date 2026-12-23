import { useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { T } from '../components/Language';
import { Masthead, Row, Rows, Screen, TONES, type BackTo } from '../components/Layout';
import { PlannerOnly, SavedNote } from '../components/PlannerOnly';
import type { Words } from '../lib/language';
import {
  LARGEST_FILE,
  OPTIONAL_PARTS,
  fileName,
  readTripFile,
  type OptionalPart,
  type TripFile,
} from '../lib/share';
import { currentTrip, formatRangeEn, formatRangeGu, trip, type Trip } from '../lib/trip';
import { clearsSpendLog, openTripFile, tripFileText } from '../state/share';
import { eraseEverything } from '../state/store';
import { simpleView } from '../state/view';

const BACK_TO_MANAGE: BackTo = { to: '/manage', gu: 'આયોજન', en: 'Manage' };

const PARTS: Record<OptionalPart, Words> = {
  contacts: {
    gu: 'સંપર્કો, વીમો અને બ્લૉક કરવાના નંબર',
    en: 'Contacts, insurance and numbers to block',
  },
  medicines: { gu: 'દવાઓ', en: 'Medicines' },
  spend: { gu: 'ખર્ચની નોંધ અને બજેટ', en: 'Spend log and budget' },
};

/** Hands the file to the phone's own share sheet, or saves it where there isn't one. */
async function send(file: File): Promise<'sent' | 'saved' | 'stopped'> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'sent';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'stopped';
      // Refused for another reason: save it instead.
    }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  return 'saved';
}

/** /trip/share: makes a trip file for another phone. */
export function ShareTripScreen() {
  const [include, setInclude] = useState<readonly OptionalPart[]>([]);
  const [saved, setSaved] = useState(false);

  const share = async () => {
    const file = new File([tripFileText(include)], fileName(currentTrip()), {
      type: 'text/plain',
    });
    setSaved((await send(file)) === 'saved');
  };

  return (
    <Screen en="Share the trip" theme={TONES.manage}>
      <Masthead tone="manage" gu="પ્રવાસ મોકલો" en="Share the trip" back={BACK_TO_MANAGE} />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            <T
              gu="પ્રવાસ, દરરોજના કાર્યક્રમ અને હોટેલની એક ફાઇલ બને છે. પરિવારને મોકલો, અને તેઓ આ એપમાં ખોલે. પછી કંઈ બદલો, તો નવી ફાઇલ મોકલો."
              en="This makes one file with the trip, the day plans and the hotels. Send it to the family, and they open it in this app. If you change something later, send a new file."
            />
          </p>
          <fieldset class="form__group">
            <legend class="form__legend">
              <T gu="આ પણ ઉમેરવું છે?" en="Add these too?" />
            </legend>
            <p class="form__hint">
              <T
                gu="આ ખાનગી છે. ફાઇલ જેની પાસે હોય તે વાંચી શકે, એટલે ફક્ત પરિવારને મોકલો."
                en="These are private. Anyone who has the file can read it, so send it only to the family."
              />
            </p>
            {OPTIONAL_PARTS.map((part) => (
              <label key={part} class="sheet__check">
                <input
                  id={`share-${part}`}
                  type="checkbox"
                  checked={include.includes(part)}
                  onChange={(event) => {
                    const on = event.currentTarget.checked;
                    setInclude((now) =>
                      on ? [...now, part] : now.filter((other) => other !== part),
                    );
                    setSaved(false);
                  }}
                />
                <T {...PARTS[part]} />
              </label>
            ))}
          </fieldset>
          <button type="button" class="button button--primary" onClick={() => void share()}>
            <T gu="ફાઇલ મોકલો" en="Send the file" />
          </button>
          {saved && (
            <p class="form__saved" role="status">
              <T
                gu="ફાઇલ ડાઉનલોડમાં સચવાઈ ગઈ. ત્યાંથી મોકલો."
                en="The file is in your downloads. Send it from there."
              />
            </p>
          )}
        </div>
      </PlannerOnly>
    </Screen>
  );
}

function TripLine({ of }: { of: Trip }) {
  const from = of.stops[0]?.from ?? '';
  const to = of.stops[of.stops.length - 1]?.to ?? '';
  return (
    <Row
      main={
        <span class="verbatim" translate={false}>
          {of.name}
        </span>
      }
      sub={<T gu={formatRangeGu(from, to)} en={formatRangeEn(from, to)} />}
    />
  );
}

/** /trip/open: puts the trip from a file on this phone, once someone has looked at it. */
export function OpenTripScreen() {
  const { route } = useLocation();
  const [file, setFile] = useState<TripFile | 'unreadable' | undefined>(undefined);
  const [refused, setRefused] = useState(false);
  const replacing = trip.value !== undefined;

  const read = async (picked: File | undefined) => {
    setRefused(false);
    if (picked === undefined) return;
    const text = picked.size > LARGEST_FILE ? '' : await picked.text();
    setFile(readTripFile(text) ?? 'unreadable');
  };

  const open = () => {
    if (file === undefined || file === 'unreadable') return;
    if (openTripFile(file)) route('/');
    else setRefused(true);
  };

  const back: BackTo = !replacing
    ? { to: '/', gu: 'પાછા', en: 'Back' }
    : simpleView.value
      ? { to: '/help', gu: 'મદદ', en: 'Help' }
      : BACK_TO_MANAGE;

  return (
    <Screen en="Open a trip file" theme={TONES.manage}>
      <Masthead tone="manage" gu="પ્રવાસની ફાઇલ ખોલો" en="Open a trip file" back={back} />
      <div class="body">
        <p class="section__lead">
          <T
            gu="પરિવારમાંથી કોઈએ મોકલેલી ફાઇલ પહેલાં ફોનમાં સાચવો, પછી અહીં પસંદ કરો."
            en="Save the file someone sent you on this phone first, then pick it here."
          />
        </p>
        <div class="field">
          <label class="field__label" for="trip-file">
            <T gu="પ્રવાસની ફાઇલ" en="Trip file" />
          </label>
          <input
            id="trip-file"
            class="field__input"
            type="file"
            accept=".txt,.json,text/plain,application/json"
            onChange={(event) => void read(event.currentTarget.files?.[0])}
          />
        </div>

        {file === 'unreadable' && (
          <p class="field__problem" role="alert">
            <T
              gu="આ પ્રવાસની ફાઇલ નથી, કે બગડેલી છે."
              en="This isn't a trip file, or it's damaged."
            />
          </p>
        )}
        {file !== undefined && file !== 'unreadable' && (
          <>
            <Rows>
              <TripLine of={file.trip} />
            </Rows>
            {replacing && (
              <p class="numbers-note">
                {clearsSpendLog(file) ? (
                  <T
                    gu="આ ફોનના અત્યારના પ્રવાસની જગ્યાએ આવશે. તેનું ચલણ જુદું છે, એટલે આ ફોનની ખર્ચની નોંધ પણ નીકળી જશે."
                    en="This replaces the trip on this phone. It uses other currencies, so this phone's spend log goes too."
                  />
                ) : (
                  <T
                    gu="આ ફોનના અત્યારના પ્રવાસ, કાર્યક્રમ અને હોટેલની જગ્યાએ આવશે."
                    en="This replaces the trip, day plans and hotels on this phone."
                  />
                )}
              </p>
            )}
            <button type="button" class="button button--primary" onClick={open}>
              <T gu="આ પ્રવાસ વાપરો" en="Use this trip" />
            </button>
          </>
        )}
        {refused && <SavedNote saved={false} />}
      </div>
    </Screen>
  );
}

/** /trip/erase: clears the phone, after saying what goes. */
export function EraseScreen() {
  const { route } = useLocation();
  const [refused, setRefused] = useState(false);
  return (
    <Screen en="Erase everything" theme={TONES.manage}>
      <Masthead tone="manage" gu="બધું ભૂંસો" en="Erase everything" back={BACK_TO_MANAGE} />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            <T
              gu="પ્રવાસ, કાર્યક્રમ, હોટેલ, સંપર્કો, દવાઓ, બ્લૉક કરવાના નંબર અને ખર્ચ આ ફોનમાંથી નીકળી જશે. પાછું નહીં આવે. બીજા ફોન પર કંઈ બદલાતું નથી."
              en="The trip, day plans, hotels, contacts, medicines, numbers to block and spend log are removed from this phone. This can't be undone. Other phones don't change."
            />
          </p>
          <button
            type="button"
            class="button button--danger"
            onClick={() => {
              if (eraseEverything()) route('/');
              else setRefused(true);
            }}
          >
            <T gu="હા, બધું ભૂંસો" en="Yes, erase everything" />
          </button>
          {refused && <SavedNote saved={false} />}
        </div>
      </PlannerOnly>
    </Screen>
  );
}

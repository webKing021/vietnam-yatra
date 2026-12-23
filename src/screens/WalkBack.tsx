import { useEffect, useState } from 'preact/hooks';
import { setBarColour, useGo } from '../components/CardParts';
import {
  BackIcon,
  CheckIcon,
  ForwardIcon,
  HotelIcon,
  MapPinIcon,
  WarningIcon,
} from '../components/Icons';
import { T, t } from '../components/Language';
import { HOTEL_CARD_ID } from '../content/cards';
import { useScreenOn } from '../lib/awake';
import type { Words } from '../lib/language';
import { compassWord, formatDistance, type Spot } from '../lib/places';
import { useWalkSensors, type LocationProblem } from '../lib/sensors';
import { hasGuide } from '../lib/trip';
import { walkView, walkingMapLink, type WalkView } from '../lib/walk';
import { language } from '../state/language';
import { useOnline } from '../state/online';
import { currentMeeting, todaysHotel } from '../state/places';
import { isPlanner } from '../state/view';

/** The blue of every "which way?" answer, so the arrow is known at a glance. */
const WALK_COLOUR = '#1C4D8C';
const ON_WALK_COLOUR = '#FFF8EA';

interface Target {
  id: 'meeting' | 'hotel';
  /** What it is, for the family. */
  title: Words;
  /** The name as typed, such as the hotel's. */
  name: string | undefined;
  spot: Spot;
}

/** Where the arrow can lead: the meeting point first, when one is set, then today's hotel. */
function targets(): Target[] {
  const found: Target[] = [];
  const meeting = currentMeeting.value;
  if (meeting !== undefined) {
    found.push({
      id: 'meeting',
      title: { gu: 'મળવાની જગ્યા', en: 'Meeting point' },
      name: meeting.name,
      spot: meeting.spot,
    });
  }
  const hotel = todaysHotel.value;
  if (hotel?.spot !== undefined) {
    found.push({
      id: 'hotel',
      title: { gu: 'હોટેલ', en: 'Hotel' },
      name: hotel.name,
      spot: hotel.spot,
    });
  }
  return found;
}

/** Why there is nowhere to point to yet, in words for whoever holds the phone. */
function nowhereWords(): Words {
  return isPlanner.value
    ? {
        gu: 'આયોજનમાં "જગ્યાઓ" પર હોટેલની જગ્યા ઉમેરો, પછી અહીં તીર દેખાશે.',
        en: "Add the hotel's place on Manage, Places, and the arrow shows here.",
      }
    : {
        gu: 'આ ફોનમાં હોટેલની જગ્યા હજી નથી.',
        en: "The hotel's place isn't on this phone yet.",
      };
}

const PROBLEMS: Record<LocationProblem, Words> = {
  denied: {
    gu: 'ફોને લોકેશન વાપરવાની ના પાડી. પરિવારને ફોન કરો, અથવા પાછા જઈને કાર્ડ કોઈને બતાવો.',
    en: 'The phone refused to share its location. Call the family, or go back and show the card to someone.',
  },
  unavailable: {
    gu: 'ફોનને જગ્યા મળતી નથી. ખુલ્લામાં, ઊંચાં મકાનોથી દૂર ઊભા રહો.',
    en: "The phone can't find where it is. Stand in the open, away from tall buildings.",
  },
  unsupported: {
    gu: 'આ ફોનમાં તીર નથી ચાલતું. પરિવારને ફોન કરો.',
    en: "The arrow doesn't work on this phone. Call the family.",
  },
};

/** One fat arrow pointing up the screen, turned by however far the person should turn. */
function Arrow({ turn }: { turn: number }) {
  return (
    <div class="walk__dial" aria-hidden="true">
      <svg
        class="walk__arrow"
        viewBox="0 0 100 100"
        style={{ transform: `rotate(${turn.toFixed(1)}deg)` }}
      >
        <path d="M50 6 86 60H63v34H37V60H14Z" />
      </svg>
    </div>
  );
}

function Distance({ metres, label }: { metres: number; label: Words }) {
  return (
    <p class="walk__distance">
      <span class="walk__metres">{formatDistance(metres, language.value)}</span>
      <span class="walk__away">
        <T {...label} />
      </span>
    </p>
  );
}

const AWAY: Words = { gu: 'દૂર', en: 'away' };

function Showing({ view, target }: { view: WalkView; target: Target }) {
  const go = useGo();

  switch (view.kind) {
    case 'waiting':
      return (
        <div class="walk__state" role="status">
          <p class="walk__words">
            <T gu="તમે ક્યાં છો તે શોધે છે…" en="Finding where you are…" />
          </p>
          <p class="walk__hint">
            <T
              gu="ખુલ્લામાં, ઊંચાં મકાનોથી દૂર ઊભા રહો. અડધી મિનિટ લાગી શકે."
              en="Stand in the open, away from tall buildings. It can take half a minute."
            />
          </p>
        </div>
      );

    case 'arrived':
      return (
        <div class="walk__state" role="status">
          <span class="walk__dial walk__dial--here">
            <CheckIcon />
          </span>
          <p class="walk__words">
            <T gu="તમે પહોંચી ગયા" en="You are here" />
          </p>
          <p class="walk__hint">
            <T
              gu="આસપાસ જુઓ. જગ્યા થોડાં જ પગલાં દૂર છે."
              en="Look around. It is a few steps away."
            />
          </p>
        </div>
      );

    case 'too-far':
      return (
        <div class="walk__state" role="status">
          <Distance metres={view.metres} label={AWAY} />
          <p class="walk__words">
            <T gu="ચાલવા માટે બહુ દૂર છે" en="Too far to walk" />
          </p>
          <p class="walk__hint">
            {target.id === 'hotel' && hasGuide() ? (
              <T
                gu="ટેક્સી કરો, અને ડ્રાઇવરને હોટેલનું કાર્ડ બતાવો."
                en="Take a taxi, and show the driver the hotel card."
              />
            ) : (
              <T
                gu="પરિવારને ફોન કરો, અથવા ટેક્સી કરીને હોટેલ જાઓ."
                en="Call the family, or take a taxi to the hotel."
              />
            )}
          </p>
          {hasGuide() && (
            <a
              class="walk__next"
              href={`/show/${HOTEL_CARD_ID}`}
              onClick={(event) => {
                event.preventDefault();
                go(`/show/${HOTEL_CARD_ID}`);
              }}
            >
              <HotelIcon />
              <T gu="હોટેલનું કાર્ડ" en="The hotel card" />
              <ForwardIcon />
            </a>
          )}
        </div>
      );

    case 'no-compass':
      return (
        <div class="walk__state" role="status">
          <Distance metres={view.metres} label={AWAY} />
          <p class="walk__words">
            <T gu="થોડાં પગલાં ચાલો" en="Walk a few steps" />
          </p>
          <p class="walk__hint">
            <T
              gu={`પછી તીર રસ્તો બતાવશે. જગ્યા ${compassWord(view.bearing).gu} તરફ છે.`}
              en={`Then the arrow shows the way. The place is to the ${compassWord(view.bearing).en}.`}
            />
          </p>
        </div>
      );

    case 'arrow':
      return (
        <div class="walk__state" role="status" data-turn={Math.round(view.turn)}>
          <Arrow turn={view.turn} />
          <Distance metres={view.metres} label={AWAY} />
          <p class="walk__hint">
            {view.from === 'compass' ? (
              <T
                gu="ફોન સીધો, સામેની તરફ રાખો. તીર બતાવે તે તરફ જતા રસ્તે ચાલો."
                en="Hold the phone flat, pointing ahead. Walk along streets that go the way the arrow points."
              />
            ) : (
              <T
                gu="ચાલતા રહો. તીર તમે જે તરફ ચાલો છો તે પ્રમાણે ફરે છે."
                en="Keep walking. The arrow turns with the way you walk."
              />
            )}
          </p>
          {view.weak && (
            <p class="walk__weak">
              <WarningIcon />
              <T
                gu="લોકેશન નબળું છે, એટલે તીર થોડું ખોટું હોઈ શકે. ખુલ્લામાં જાઓ."
                en="The location is weak, so the arrow may be a little off. Move into the open."
              />
            </p>
          )}
        </div>
      );
  }
}

/**
 * /show/walk: one arrow and a distance, leading back to the hotel or the meeting point. It
 * fills the phone like a card, keeps the screen on, and works in airplane mode.
 */
export function WalkBack() {
  const go = useGo();
  // Back to "I'm lost", which has the numbers and the card for a local, or to Help without it.
  const back = hasGuide() ? '/show/lost' : '/help';
  const online = useOnline();
  const sensors = useWalkSensors();
  const choices = targets();
  const [picked, setPicked] = useState<Target['id'] | undefined>(undefined);
  const target = choices.find((choice) => choice.id === picked) ?? choices[0];
  useScreenOn(true);

  useEffect(() => {
    document.title = 'Walk back · Yatra';
    setBarColour(WALK_COLOUR);
  }, []);

  let main;
  if (target === undefined) {
    main = (
      <div class="walk__state">
        <p class="walk__hint walk__hint--alone">
          <T {...nowhereWords()} />
        </p>
      </div>
    );
  } else if (!sensors.started && sensors.needsTap === undefined) {
    // A moment while the phone says whether it must be asked first.
    main = <div class="walk__state" />;
  } else if (!sensors.started) {
    main = (
      <div class="walk__state">
        <p class="walk__hint walk__hint--alone">
          <T
            gu="ફોન લોકેશન વાપરવાની રજા માગશે. હા પાડો. તમારી જગ્યા ફોનની બહાર ક્યાંય જતી નથી."
            en="The phone will ask to use your location. Say yes. Where you are never leaves the phone."
          />
        </p>
        <button type="button" class="walk__start" onClick={sensors.start}>
          <T gu="શરૂ કરો" en="Start" />
        </button>
      </div>
    );
  } else if (sensors.sideways) {
    main = (
      <div class="walk__state" role="alert">
        <p class="walk__words">
          <T gu="ફોન ઊભો રાખો" en="Hold the phone upright" />
        </p>
        <p class="walk__hint">
          <T
            gu="ફોન આડો હોય ત્યારે તીર ખોટી દિશા બતાવી શકે છે."
            en="On its side, the arrow could point the wrong way."
          />
        </p>
      </div>
    );
  } else if (sensors.problem !== undefined && sensors.fix === undefined) {
    main = (
      <div class="walk__state" role="alert">
        <p class="walk__hint walk__hint--alone">
          <T {...PROBLEMS[sensors.problem]} />
        </p>
      </div>
    );
  } else {
    main = (
      <Showing
        target={target}
        view={walkView({
          target: target.spot,
          fix: sensors.fix,
          heading: sensors.heading,
          course: sensors.course,
        })}
      />
    );
  }

  return (
    <article
      class="fullcard fullcard--walk"
      style={{ '--card': WALK_COLOUR, '--on-card': ON_WALK_COLOUR }}
    >
      <a
        class="fullcard__back"
        href={back}
        onClick={(event) => {
          event.preventDefault();
          go(back);
        }}
      >
        <BackIcon />
        <T gu="પાછા" en="Back" />
      </a>

      {target !== undefined && (
        <header class="walk__where">
          <p class="walk__to">
            <T gu="પાછા ચાલો" en="Walk back to" />
          </p>
          <h1 class="walk__title">
            <T {...target.title} />
          </h1>
          {target.name !== undefined && (
            <p class="walk__name verbatim" translate={false}>
              {target.name}
            </p>
          )}
          {choices.length > 1 && (
            <div
              class="walk__choices"
              role="group"
              aria-label={t({ gu: 'ક્યાં જવું', en: 'Where to' })}
            >
              {choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  class="walk__choice"
                  aria-pressed={choice.id === target.id}
                  onClick={() => setPicked(choice.id)}
                >
                  <T {...choice.title} />
                </button>
              ))}
            </div>
          )}
        </header>
      )}

      <div class="walk__main">{main}</div>

      {target !== undefined && online && (
        <a
          class="walk__map"
          href={walkingMapLink(target.spot)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MapPinIcon />
          <T gu="નકશામાં રસ્તો" en="Route on the map" />
        </a>
      )}
    </article>
  );
}

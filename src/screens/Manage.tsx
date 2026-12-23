import { T, n } from '../components/Language';
import { Masthead, Row, Rows, Screen, Section, TONES } from '../components/Layout';
import { homeMoney } from '../components/Budget';
import { PlannerOnly } from '../components/PlannerOnly';
import { useRateWords } from '../components/Rate';
import type { Words } from '../lib/language';
import { formatMoney, toHome } from '../lib/money';
import { roundLocal } from './Money';
import { currentTrip, formatRangeEn, formatRangeGu, tripEnd, tripStart } from '../lib/trip';
import { language } from '../state/language';
import { rate } from '../state/rate';
import { offlineState, storageKept, updateWaiting, type OfflineState } from '../state/offline';
import { useOnline } from '../state/online';
import { setSimpleView } from '../state/view';
import { APP_VERSION } from '../version';

const OFFLINE_LABELS: Record<OfflineState, Words> = {
  ready: { gu: 'તૈયાર', en: 'Ready' },
  preparing: { gu: 'તૈયાર થાય છે, ઇન્ટરનેટ ચાલુ રાખો', en: 'Downloading, keep internet on' },
  unsupported: { gu: 'આ બ્રાઉઝરમાં નહીં ચાલે', en: 'Not on this browser' },
  failed: { gu: 'ન થયું, ઇન્ટરનેટ સાથે ફરી ખોલો', en: 'Setup failed, reopen online' },
};

function Status({ on, words }: { on: boolean; words: Words }) {
  return (
    <span class={on ? 'status status--on' : 'status'}>
      <T {...words} />
    </span>
  );
}

function storageStatus(kept: boolean | undefined) {
  if (kept === undefined) return <Status on={false} words={{ gu: 'ખબર નથી', en: 'Unknown' }} />;
  return kept ? (
    <Status on words={{ gu: 'હા', en: 'Yes' }} />
  ) : (
    <Status on={false} words={{ gu: 'ખાતરી નથી', en: 'Not promised' }} />
  );
}

/** Today's rate, and how fresh it is. The phone gets it by itself, so nobody types it. */
function RateRow() {
  const { words, outOfDate } = useRateWords();
  const { home, local } = currentTrip();
  if (home === local) return null;
  const amount = local === 'VND' ? 100_000 : roundLocal(rate.value.perHome);
  const line = `${formatMoney(amount, local, language.value)} = ${homeMoney(toHome(amount, rate.value, home))}`;
  return (
    <Row
      main={<T gu="વિનિમય દર" en="Exchange rate" />}
      sub={
        <span class={outOfDate ? 'status' : 'status status--on'}>
          <T {...words} />
        </span>
      }
      aside={line}
    />
  );
}

/** The trip's own tools. */
const TOOLS: readonly { gu: string; en: string; to: string }[] = [
  { gu: 'દરરોજનો કાર્યક્રમ', en: 'Day plans', to: '/manage/plan' },
  { gu: 'જગ્યાઓ', en: 'Places', to: '/manage/places' },
  { gu: 'સંપર્કો', en: 'Contacts', to: '/manage/contacts' },
  { gu: 'દવાઓ', en: 'Medicines', to: '/manage/medicines' },
  { gu: 'બ્લૉક કરવાના નંબર', en: 'Numbers to block', to: '/manage/blocking' },
  { gu: 'ખર્ચની નોંધ', en: 'Spend log', to: '/spend' },
];

function ToolRow({ to, gu, en }: { to: string; gu: string; en: string }) {
  return (
    <Row
      main={
        <a class="row__link" href={to}>
          <T gu={gu} en={en} />
        </a>
      }
      aside={<T gu="ખોલો" en="Open" />}
    />
  );
}

/** The trip, and what can be done with the whole of it. */
function TripSection() {
  const { name, example } = currentTrip();
  return (
    <Section gu="પ્રવાસ" en="The trip">
      <Rows>
        <Row
          main={
            <span class="verbatim" translate={false}>
              {name}
            </span>
          }
          sub={
            <T
              gu={formatRangeGu(tripStart(), tripEnd())}
              en={formatRangeEn(tripStart(), tripEnd())}
            />
          }
          {...(example ? { aside: <T gu="નમૂનો" en="Example" /> } : {})}
        />
        {!example && <ToolRow to="/trip/edit" gu="પ્રવાસ બદલો" en="Change the trip" />}
        <ToolRow to="/trip/new" gu="નવો પ્રવાસ બનાવો" en="Plan a new trip" />
        <ToolRow to="/trip/share" gu="પ્રવાસ મોકલો" en="Share the trip" />
        <ToolRow to="/trip/open" gu="પ્રવાસની ફાઇલ ખોલો" en="Open a trip file" />
      </Rows>
    </Section>
  );
}

function ThisPhone() {
  return (
    <Section gu="આ ફોન" en="This phone">
      <p class="section__lead">
        <T
          gu="સાદો દેખાવ ફક્ત પ્લાન, કાર્ડ અને મદદ બતાવે છે. જેને કંઈ બદલવાનું નથી તેના ફોન માટે. મદદના છેડેથી આખી એપ પાછી આવે છે."
          en="The simple view shows only the plan, the cards and help, for someone who has nothing to change. The full app comes back from the end of Help."
        />
      </p>
      <a class="button" href="/" onClick={() => setSimpleView(true)}>
        <T gu="આ ફોનમાં સાદો દેખાવ" en="Use the simple view on this phone" />
      </a>
      <a class="button button--quiet" href="/trip/erase">
        <T gu="આ ફોનમાંથી બધું ભૂંસો" en="Erase everything on this phone" />
      </a>
    </Section>
  );
}

export function Manage() {
  const online = useOnline();

  return (
    <Screen en="Manage" theme={TONES.manage}>
      <Masthead tone="manage" gu="આયોજન" en="Manage" />

      <PlannerOnly>
        <div class="body">
          <TripSection />
          <Section gu="સાધનો" en="Tools">
            <Rows>
              {TOOLS.map((tool) => (
                <ToolRow key={tool.to} {...tool} />
              ))}
            </Rows>
          </Section>

          <Section gu="સ્થિતિ" en="Status">
            <Rows>
              <Row
                main={<T gu="ઇન્ટરનેટ" en="Internet" />}
                aside={
                  <Status
                    on={online}
                    words={online ? { gu: 'ચાલુ', en: 'On' } : { gu: 'બંધ', en: 'Off' }}
                  />
                }
              />
              <Row
                main={<T gu="ઇન્ટરનેટ વગર" en="Works offline" />}
                aside={
                  <Status
                    on={offlineState.value === 'ready'}
                    words={OFFLINE_LABELS[offlineState.value]}
                  />
                }
              />
              <Row
                main={<T gu="ફોન સાચવી રાખશે" en="Phone keeps saved data" />}
                aside={storageStatus(storageKept.value)}
              />
              <RateRow />
              <Row main={<T gu="એપ આવૃત્તિ" en="App version" />} aside={n(APP_VERSION)} />
              {updateWaiting.value && (
                <Row
                  main={<T gu="નવી આવૃત્તિ" en="New version" />}
                  aside={<Status on words={{ gu: 'ફરી ખોલતાં', en: 'On next opening' }} />}
                />
              )}
            </Rows>
          </Section>
          <ThisPhone />
        </div>
      </PlannerOnly>
    </Screen>
  );
}

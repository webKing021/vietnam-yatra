import type { ComponentChildren } from 'preact';
import {
  BudgetLines,
  LocalAndHome,
  LocalMoney,
  homeMoney,
  useSpendNumbers,
  type SpendNumbers,
} from '../components/Budget';
import { useGo } from '../components/CardParts';
import { CashIcon, PlusIcon, WarningIcon } from '../components/Icons';
import { T, n } from '../components/Language';
import { Masthead, Screen, Section, TONES } from '../components/Layout';
import { PlannerOnly } from '../components/PlannerOnly';
import { CASH_HABITS, CASH_TIPS, ESTIMATED_CASH_PER_PERSON, findCategory } from '../content/spend';
import { formatMoney, toHome } from '../lib/money';
import {
  cardFee,
  cashPerDay,
  cashPlan,
  newestFirst,
  type CityCash,
  type LogEntry,
  type Spend,
} from '../lib/spend';
import {
  currentDate,
  currentTrip,
  formatDateEn,
  formatDateGu,
  hasGuide,
  stopOn,
  tripEnd,
  tripStart,
} from '../lib/trip';
import { now } from '../state/clock';
import { rate } from '../state/rate';
import { isPlanner } from '../state/view';

/** A link that opens a form with the card animation. */
function FormLink({
  to,
  primary = false,
  children,
}: {
  to: string;
  primary?: boolean;
  children: ComponentChildren;
}) {
  const go = useGo();
  return (
    <a
      class={primary ? 'button button--primary' : 'button'}
      href={to}
      onClick={(event) => {
        event.preventDefault();
        go(to);
      }}
    >
      {children}
    </a>
  );
}

function Breakdown({ numbers }: { numbers: SpendNumbers }) {
  const { sums } = numbers;
  return (
    <ul class="breakdown">
      <li>
        <T gu="પ્રવાસ પહેલાં ચૂકવેલું" en="Paid before the trip" />
        <span>{homeMoney(sums.before)}</span>
      </li>
      <li>
        <T gu="પ્રવાસમાં" en="On the trip" />
        <span>{homeMoney(sums.trip)}</span>
      </li>
      {cardFee() > 0 && (
        <li>
          <T gu="કાર્ડ ફી, આશરે ૪%" en="Card fees, about 4%" />
          <span>{homeMoney(sums.cardFees)}</span>
        </li>
      )}
      <li>
        <T gu="બજેટ" en="Budget" />
        <span>
          {sums.budget !== undefined && <>{homeMoney(sums.budget)} </>}
          <a class="row__link" href="/spend/add?kind=budget">
            {sums.budget === undefined ? (
              <T gu="નક્કી કરો" en="Set one" />
            ) : (
              <T gu="બદલો" en="Change" />
            )}
          </a>
        </span>
      </li>
    </ul>
  );
}

/** One line of the log, which opens the form to change it. */
function EntryRow({ entry }: { entry: LogEntry }) {
  const go = useGo();
  const category = entry.kind === 'spend' ? findCategory(entry.category) : undefined;
  const Icon = category?.Icon ?? CashIcon;
  const to = `/spend/edit/${entry.id}`;

  let name: ComponentChildren;
  let amount: ComponentChildren;
  let how: ComponentChildren = null;
  if (entry.kind === 'spend') {
    name = category ? <T gu={category.gu} en={category.en} /> : null;
    amount =
      entry.local !== undefined ? (
        <>
          <LocalMoney amount={entry.local} />
          <span class="entry__rupees">{homeMoney(entry.home)}</span>
        </>
      ) : (
        homeMoney(entry.home)
      );
    how =
      entry.payment === 'cash' && entry.local !== undefined ? (
        <T gu="રોકડ" en="Cash" />
      ) : (
        <T gu="કાર્ડ" en="Card" />
      );
  } else {
    name =
      entry.kind === 'cash' ? (
        <T gu="રોકડ લીધી" en="Got cash" />
      ) : (
        <T gu="રોકડ ગણી" en="Counted cash" />
      );
    amount = (
      <>
        {entry.kind === 'cash' ? '+' : '='} <LocalMoney amount={entry.local} />
      </>
    );
  }

  return (
    <li>
      <a
        class="entry"
        href={to}
        onClick={(event) => {
          event.preventDefault();
          go(to);
        }}
      >
        <span class="entry__icon">
          <Icon />
        </span>
        <span class="entry__text">
          <span class="entry__name">{name}</span>
          {entry.note !== '' && (
            <span class="entry__note verbatim" translate={false}>
              {entry.note}
            </span>
          )}
          <span class="entry__sub">
            {how}
            {entry.kind === 'spend' && entry.receipt && (
              <>
                {' · '}
                <T gu="બિલ સાચવ્યું" en="Receipt kept" />
              </>
            )}
          </span>
        </span>
        <span class="entry__amount">{amount}</span>
      </a>
    </li>
  );
}

function Entries({ entries }: { entries: LogEntry[] }) {
  return (
    <ul class="entries">
      {entries.map((entry) => (
        <EntryRow key={entry.id} entry={entry} />
      ))}
    </ul>
  );
}

/** The trip's entries, a day at a time, newest first. */
function ByDay({ numbers }: { numbers: SpendNumbers }) {
  const onTrip = newestFirst(numbers.entries).filter(
    (entry) => entry.kind !== 'spend' || !entry.before,
  );
  if (onTrip.length === 0) {
    return (
      <p class="section__lead">
        <T gu="હજી કોઈ ખર્ચ નથી." en="No spends yet." />
      </p>
    );
  }

  const days = new Map<string, LogEntry[]>();
  for (const entry of onTrip) days.set(entry.date, [...(days.get(entry.date) ?? []), entry]);

  return (
    <>
      {[...days].map(([date, entries]) => {
        const spent = entries
          .filter((entry): entry is Spend => entry.kind === 'spend')
          .reduce((sum, entry) => sum + entry.home, 0);
        // The city only on trip days. Spends at home before the trip have none.
        const stop = date >= tripStart() && date <= tripEnd() ? stopOn(date) : undefined;
        return (
          <div key={date} class="day-log">
            <h3 class="day-log__title">
              <span>
                <T gu={formatDateGu(date)} en={formatDateEn(date)} />
                {stop && (
                  <span class="day-log__city">
                    {' · '}
                    <T gu={stop.gu} en={stop.en} />
                  </span>
                )}
              </span>
              <span class="day-log__total">{homeMoney(spent)}</span>
            </h3>
            <Entries entries={entries} />
          </div>
        );
      })}
    </>
  );
}

function CityRow({ city, next }: { city: CityCash; next: CityCash | undefined }) {
  const { local } = currentTrip();
  const tip = CASH_TIPS.find((item) => item.city === city.stop.guide);
  const nextTip = next && CASH_TIPS.find((item) => item.city === next.stop.guide);
  const bringNext = city.now && next !== undefined && nextTip?.bringIn === true;

  return (
    <li class={city.now ? 'city-cash city-cash--now' : 'city-cash'}>
      <p class="city-cash__head">
        <span class="city-cash__name">
          <T gu={city.stop.gu} en={city.stop.en} />
        </span>
        {city.now && (
          <span class="city-cash__badge">
            <T gu="અત્યારે અહીં" en="You are here" />
          </span>
        )}
      </p>
      {city.done ? (
        <p class="city-cash__need">
          <T gu="પૂરું થયું" en="Done" />
        </p>
      ) : (
        <p class="city-cash__need">
          <T
            gu={`${n(city.days)} દિવસ માટે આશરે`}
            en={`For ${city.days} ${city.days === 1 ? 'day' : 'days'}, about`}
          />{' '}
          <LocalAndHome amount={city.need} />
        </p>
      )}
      {bringNext && next && (
        <p class="city-cash__bring">
          <WarningIcon />
          <T
            gu={`${next.stop.gu} જતાં પહેલાં ત્યાંના પણ આશરે ${formatMoney(next.need, local, 'gu')} સાથે રાખો.`}
            en={`Before leaving for ${next.stop.en}, have its ${formatMoney(next.need, local, 'en')} too.`}
          />
        </p>
      )}
      {tip && !city.done && (
        <p class="city-cash__tip">
          <T {...tip.where} />
        </p>
      )}
    </li>
  );
}

function CashPlan({ numbers }: { numbers: SpendNumbers }) {
  const today = currentDate(now.value);
  const { home, local, travellers } = currentTrip();
  const estimate = hasGuide() ? ESTIMATED_CASH_PER_PERSON * travellers : undefined;
  const perDay = cashPerDay(numbers.entries, today, estimate);
  const lasts =
    perDay && perDay.local > 0 ? Math.floor(Math.max(0, numbers.cash) / perDay.local) : 0;
  const daily = perDay && {
    gu: formatMoney(perDay.local, local, 'gu'),
    en: formatMoney(perDay.local, local, 'en'),
  };
  const habits = CASH_HABITS.filter(
    (habit) => habit.from === undefined || (habit.from === 'india') === (home === 'INR'),
  );

  return (
    <>
      <div class="cash-now">
        <p class="cash-now__label">
          <T gu="હાથમાં રોકડ" en="Cash in hand" />
        </p>
        <p class="cash-now__amount">
          <LocalMoney amount={numbers.cash} />
        </p>
        {home !== local && (
          <p class="cash-now__rupees">
            <T gu="આશરે" en="About" /> {homeMoney(toHome(numbers.cash, rate.value, home))}
          </p>
        )}
        {numbers.cash < 0 && (
          <p class="cash-now__warning">
            <WarningIcon />
            <T
              gu="અમુક રોકડ નોંધાઈ નથી. રોકડ ગણીને સુધારો."
              en="Some cash wasn't entered. Count the cash to put it right."
            />
          </p>
        )}
        <div class="cash-now__buttons">
          <FormLink to="/spend/add?kind=cash">
            <T gu="રોકડ લીધી" en="Got cash" />
          </FormLink>
          <FormLink to="/spend/add?kind=count">
            <T gu="રોકડ ગણો" en="Count cash" />
          </FormLink>
        </div>
      </div>

      <p class="section__lead">
        {perDay === undefined || daily === undefined ? (
          <T
            gu="બે દિવસના ખર્ચ નોંધાય પછી, દરેક જગ્યા માટે કેટલી રોકડ જોઈએ તે અહીં દેખાશે."
            en="After two days of entries, this shows how much cash each stop needs."
          />
        ) : perDay.fromLog ? (
          <T
            gu={`તમારા રોજના આશરે ${daily.gu} રોકડ ખર્ચ પ્રમાણે, આ રોકડ આશરે ${n(lasts)} દિવસ ચાલશે.`}
            en={`At your own cash spending, about ${daily.en} a day, this lasts about ${lasts} ${lasts === 1 ? 'day' : 'days'}.`}
          />
        ) : (
          <T
            gu={`અંદાજ: ${n(travellers)} જણ માટે રોજના આશરે ${daily.gu} રોકડ. બે દિવસના ખર્ચ નોંધાય પછી તમારા ખરા ખર્ચ પ્રમાણે ગણાશે.`}
            en={`Estimate: about ${daily.en} of cash a day for ${travellers} ${travellers === 1 ? 'person' : 'people'}. After two days of entries, it uses your real cash spending.`}
          />
        )}
      </p>

      {perDay !== undefined && (
        <ul class="city-cash-list">
          {cashPlan(perDay.local, today).map((city, index, plan) => (
            <CityRow key={city.stop.id} city={city} next={plan[index + 1]} />
          ))}
        </ul>
      )}

      {hasGuide() && (
        <ul class="habits">
          {habits.map((habit) => (
            <li key={habit.en}>
              <T {...habit} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Before({ numbers }: { numbers: SpendNumbers }) {
  const before = newestFirst(numbers.entries).filter(
    (entry) => entry.kind === 'spend' && entry.before,
  );
  return (
    <>
      {before.length === 0 ? (
        <p class="section__lead">
          <T
            gu="ફ્લાઇટ, હોટેલ અને વીમાના પૈસા અહીં ઉમેરો, જેથી બજેટ આખો ખર્ચ ગણે."
            en="Add flights, hotels and insurance here, so the budget counts everything."
          />
        </p>
      ) : (
        <Entries entries={before} />
      )}
      <FormLink to="/spend/add?kind=before">
        <PlusIcon />
        <T gu="પ્રવાસ પહેલાંનો ખર્ચ ઉમેરો" en="Add a payment before the trip" />
      </FormLink>
    </>
  );
}

/** /spend: the spend log. */
export function SpendLogScreen() {
  const numbers = useSpendNumbers();

  return (
    <Screen en="Spend log" theme={TONES.manage}>
      <Masthead tone="manage" gu="ખર્ચની નોંધ" en="Spend log">
        {isPlanner.value && <BudgetLines sums={numbers.sums} />}
      </Masthead>

      <PlannerOnly>
        <div class="body">
          <FormLink to="/spend/add" primary>
            <PlusIcon />
            <T gu="ખર્ચ ઉમેરો" en="Add a spend" />
          </FormLink>

          <Section gu="બજેટ" en="Budget">
            <Breakdown numbers={numbers} />
          </Section>

          <Section gu="રોકડ" en="Cash">
            <CashPlan numbers={numbers} />
          </Section>

          <Section gu="રોજનો ખર્ચ" en="Day by day">
            <ByDay numbers={numbers} />
          </Section>

          <Section gu="પ્રવાસ પહેલાં ચૂકવેલું" en="Paid before the trip">
            <Before numbers={numbers} />
          </Section>
        </div>
      </PlannerOnly>
    </Screen>
  );
}

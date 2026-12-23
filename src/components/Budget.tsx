import { formatMoney, toHome } from '../lib/money';
import { cashLeft, totals, type LogEntry, type Totals } from '../lib/spend';
import { currentDate, currentTrip } from '../lib/trip';
import { now } from '../state/clock';
import { language } from '../state/language';
import { rate } from '../state/rate';
import { spendLog } from '../state/spend';
import { isPlanner } from '../state/view';
import { useGo } from './CardParts';
import { PlusIcon, WarningIcon } from './Icons';
import { T, Vi, n } from './Language';

/** Money in the home currency, in the phone's language. Big sums drop the cents. */
export function homeMoney(amount: number): string {
  const shown = Math.abs(amount) >= 1000 ? Math.round(amount) : amount;
  return formatMoney(shown, currentTrip().home, language.value);
}

/** Money as the destination writes it. */
export function LocalMoney({ amount }: { amount: number }) {
  const { local } = currentTrip();
  const shown = formatMoney(amount, local, language.value);
  return local === 'VND' ? <Vi>{shown}</Vi> : <>{shown}</>;
}

/** Local money, with roughly what it is at home today. */
export function LocalAndHome({ amount }: { amount: number }) {
  const { home, local } = currentTrip();
  return (
    <>
      <LocalMoney amount={amount} />
      {home !== local && (
        <>
          {' '}
          <span class="budget__rupees">({homeMoney(toHome(amount, rate.value, home))})</span>
        </>
      )}
    </>
  );
}

export interface SpendNumbers {
  entries: LogEntry[];
  sums: Totals;
  cash: number;
}

/** The log's numbers for today. */
export function useSpendNumbers(): SpendNumbers {
  const { entries, budget } = spendLog.value;
  return {
    entries,
    sums: totals(entries, budget, currentDate(now.value)),
    cash: cashLeft(entries),
  };
}

/** Spent against the budget, a bar, and what's left for each day to come. */
export function BudgetLines({ sums }: { sums: Totals }) {
  const { budget, left } = sums;
  if (budget === undefined || left === undefined) {
    return (
      <div class="budget">
        <p class="budget__spent">
          <span class="budget__big">{homeMoney(sums.spent)}</span>{' '}
          <T gu="અત્યાર સુધીનો ખર્ચ" en="spent so far" />
        </p>
        <p class="budget__left">
          <a class="row__link" href="/spend/add?kind=budget">
            <T gu="બજેટ નક્કી કરો" en="Set a budget" />
          </a>
        </p>
      </div>
    );
  }
  const share = Math.min(1, sums.spent / budget);
  const over = left < 0;

  return (
    <div class="budget">
      <p class="budget__spent">
        <span class="budget__big">{homeMoney(sums.spent)}</span>{' '}
        <T gu={`ખર્ચ, ${homeMoney(budget)}માંથી`} en={`spent of ${homeMoney(budget)}`} />
      </p>
      <div
        class={over ? 'budget__bar budget__bar--over' : 'budget__bar'}
        role="presentation"
        style={{ '--share': share }}
      />
      <p class={over ? 'budget__left budget__left--over' : 'budget__left'}>
        {over ? (
          <>
            <WarningIcon />
            <T
              gu={`બજેટ કરતાં ${homeMoney(-left)} વધારે`}
              en={`Over budget by ${homeMoney(-left)}`}
            />
          </>
        ) : sums.perDay === undefined ? (
          <T gu={`${homeMoney(left)} બાકી`} en={`${homeMoney(left)} left`} />
        ) : (
          <T
            gu={`બાકીના ${n(sums.daysLeft)} દિવસ માટે રોજના ${homeMoney(sums.perDay)}`}
            en={`${homeMoney(sums.perDay)} a day for the ${sums.daysLeft} ${
              sums.daysLeft === 1 ? 'day' : 'days'
            } left`}
          />
        )}
      </p>
    </div>
  );
}

/** At the top of Money, except in the simple view: the budget, cash in hand, and Add a spend. */
export function SpendCard() {
  const go = useGo();
  const numbers = useSpendNumbers();
  if (!isPlanner.value) return null;

  return (
    <section class="spend-card">
      <div class="spend-card__head">
        <h2 class="spend-card__title">
          <T gu="બજેટ" en="Budget" />
        </h2>
        <a
          class="spend-card__more"
          href="/spend"
          onClick={(event) => {
            event.preventDefault();
            go('/spend');
          }}
        >
          <T gu="ખર્ચની નોંધ" en="Spend log" />
        </a>
      </div>

      <BudgetLines sums={numbers.sums} />
      <p class="spend-card__cash">
        <T gu="હાથમાં રોકડ:" en="Cash in hand:" /> <LocalAndHome amount={numbers.cash} />
      </p>

      <a
        class="button spend-card__add"
        href="/spend/add"
        onClick={(event) => {
          event.preventDefault();
          go('/spend/add');
        }}
      >
        <PlusIcon />
        <T gu="ખર્ચ ઉમેરો" en="Add a spend" />
      </a>
    </section>
  );
}

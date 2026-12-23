import { useEffect, useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { homeMoney } from '../components/Budget';
import { setBarColour } from '../components/CardParts';
import { BackIcon, CashIcon, CardIcon, DeleteKeyIcon } from '../components/Icons';
import { T, t } from '../components/Language';
import { TONES } from '../components/Layout';
import { PlannerOnly, SavedNote } from '../components/PlannerOnly';
import { findUsualPrice } from '../content/prices';
import { CATEGORIES, findCategory } from '../content/spend';
import { decimalsOf } from '../lib/currency';
import type { Words } from '../lib/language';
import { LOWEST_PRICE, formatMoney, pressKey, toHome, type PadKey } from '../lib/money';
import { morph } from '../lib/morph';
import { homeFor, type CategoryId, type LogEntry, type Payment } from '../lib/spend';
import { currentDate, currentTrip, hasGuide } from '../lib/trip';
import { screenBeforeCard } from '../state/cards';
import { now } from '../state/clock';
import { language } from '../state/language';
import { rate } from '../state/rate';
import { removeLogEntry, saveBudget, saveLogEntry, spendLog } from '../state/spend';

/** What the form enters. A spend paid before the trip is a spend too, in home money. */
type FormKind = 'spend' | 'before' | 'cash' | 'count' | 'budget';
type Currency = 'local' | 'home';

/** Money with cents needs a point. Money without them runs to big numbers. */
/** Currency codes are Latin letters, so in Gujarati the common ones are words. */
const GUJARATI_NAMES: Readonly<Record<string, string>> = { INR: 'રૂપિયા', VND: 'ડોંગ' };

function currencyWord(code: string): string {
  return t({ gu: GUJARATI_NAMES[code] ?? code, en: code });
}

function keysFor(code: string): readonly PadKey[] {
  const extra = decimalsOf(code) === 0 ? '000' : '.';
  return ['1', '2', '3', '4', '5', '6', '7', '8', '9', extra, '0', 'delete'];
}

const TITLES: Record<FormKind, { add: Words; change: Words }> = {
  spend: {
    add: { gu: 'ખર્ચ ઉમેરો', en: 'Add a spend' },
    change: { gu: 'ખર્ચ બદલો', en: 'Change a spend' },
  },
  before: {
    add: { gu: 'પ્રવાસ પહેલાં ચૂકવેલું', en: 'Paid before the trip' },
    change: { gu: 'પ્રવાસ પહેલાંનો ખર્ચ બદલો', en: 'Change a payment before the trip' },
  },
  cash: {
    add: { gu: 'રોકડ લીધી', en: 'Got cash' },
    change: { gu: 'લીધેલી રોકડ બદલો', en: 'Change cash got' },
  },
  count: {
    add: { gu: 'રોકડ ગણો', en: 'Count cash' },
    change: { gu: 'ગણેલી રોકડ બદલો', en: 'Change a cash count' },
  },
  budget: {
    add: { gu: 'બજેટ', en: 'Budget' },
    change: { gu: 'બજેટ', en: 'Budget' },
  },
};

const HINTS: Partial<Record<FormKind, Words>> = {
  before: {
    gu: 'ઘરેથી ચૂકવેલાં ફ્લાઇટ, હોટેલ, વીમો અને ટૂર.',
    en: 'Flights, hotels, insurance and tours paid from home.',
  },
  cash: {
    gu: 'એટીએમમાંથી કે પૈસા બદલાવીને મળેલી રોકડ, ત્યાંના ચલણમાં.',
    en: 'Local cash from an ATM, or from changing money.',
  },
  count: {
    gu: 'હાથમાં અત્યારે જેટલી રોકડ છે તે. આનાથી બાકી રોકડ સુધરી જશે.',
    en: 'The local cash in hand right now. This puts the cash left right.',
  },
  budget: {
    gu: 'આખા પ્રવાસનું બજેટ, તમારા ચલણમાં.',
    en: 'The budget for the whole trip, in your home currency.',
  },
};

function readKind(value: string | undefined): FormKind {
  return value === 'before' || value === 'cash' || value === 'count' || value === 'budget'
    ? value
    : 'spend';
}

function kindOf(entry: LogEntry): FormKind {
  if (entry.kind === 'spend') return entry.before ? 'before' : 'spend';
  return entry.kind;
}

/** The form's starting values: an entry to change, or a new one, maybe from the price pad. */
interface Start {
  kind: FormKind;
  entry?: LogEntry;
  typed: string;
  currency: Currency;
  category?: CategoryId;
}

/** Where the form goes back to: Money when opened from there, otherwise the spend log. */
function formOpenedFrom(): string {
  const from = screenBeforeCard();
  return from === '/money' ? from : '/spend';
}

/** Back to where the form was opened from. Saving replaces the form in the phone's history. */
function useLeave() {
  const { route } = useLocation();
  return (replace: boolean) => {
    const to = formOpenedFrom();
    morph(() => route(to, replace));
  };
}

function Form({ start }: { start: Start }) {
  const leave = useLeave();
  const { kind, entry } = start;
  const [typed, setTyped] = useState(start.typed);
  const [currency, setCurrency] = useState<Currency>(start.currency);
  const [category, setCategory] = useState<CategoryId | undefined>(start.category);
  const [payment, setPayment] = useState<Payment>(entry?.kind === 'spend' ? entry.payment : 'cash');
  const [note, setNote] = useState(entry?.note ?? '');
  const [receipt, setReceipt] = useState(entry?.kind === 'spend' && entry.receipt);
  const [deleting, setDeleting] = useState(false);
  const [refused, setRefused] = useState(false);

  useEffect(() => setBarColour(TONES.manage), []);

  const amount = typed === '' ? 0 : Number(typed);
  const inLocal = currency === 'local';
  const trip = currentTrip();
  const code = inLocal ? trip.local : trip.home;
  const needsCategory = kind === 'spend' || kind === 'before';
  const ready =
    (code === 'VND' ? amount >= LOWEST_PRICE : amount > 0) &&
    (!needsCategory || category !== undefined);
  const dayRate =
    entry?.kind === 'spend' && entry.rate !== undefined ? entry.rate : rate.value.perHome;
  const lang = language.value;

  const save = () => {
    if (!ready) return;
    let saved: boolean;
    const today = currentDate(now.value);
    const logged = {
      date: entry?.date ?? today,
      at: entry?.at ?? Date.now(),
      note: note.trim().slice(0, 200),
    };
    if (kind === 'budget') {
      saved = saveBudget(amount);
    } else if (kind === 'cash' || kind === 'count') {
      saved = saveLogEntry(entry?.id, { ...logged, kind, local: amount });
    } else {
      const paid = inLocal
        ? { local: amount, rate: dayRate, home: homeFor(amount, dayRate) }
        : { home: amount };
      saved = saveLogEntry(entry?.id, {
        ...logged,
        kind: 'spend',
        ...paid,
        category,
        payment: inLocal && kind === 'spend' ? payment : 'card',
        before: kind === 'before',
        receipt,
      });
    }
    if (saved) leave(true);
    else setRefused(true);
  };

  const remove = () => {
    if (!entry) return;
    if (!deleting) {
      setDeleting(true);
      return;
    }
    // Leave first, so the form never shows the entry as gone.
    leave(true);
    removeLogEntry(entry.id);
  };

  const title = entry ? TITLES[kind].change : TITLES[kind].add;
  const hint = HINTS[kind];

  return (
    <article class="fullcard sheet" style={{ '--card': TONES.manage, '--on-card': '#FFF8EA' }}>
      <a
        class="fullcard__back"
        href={formOpenedFrom()}
        onClick={(event) => {
          event.preventDefault();
          leave(false);
        }}
      >
        <BackIcon />
        <T gu="પાછા" en="Back" />
      </a>

      <h1 class="sheet__title">
        <T {...title} />
      </h1>
      {hint && (
        <p class="sheet__hint">
          <T {...hint} />
        </p>
      )}

      {/* The amount has the whole width, so a big one still fits the narrowest phone. */}
      <output class={amount > 0 ? 'sheet__amount' : 'sheet__amount sheet__amount--empty'}>
        {typed.endsWith('.')
          ? `${formatMoney(amount, code, lang)}.`
          : formatMoney(amount, code, lang)}
      </output>
      {(kind === 'spend' || inLocal) && (
        <div class="sheet__under">
          {kind === 'spend' && trip.home !== trip.local && (
            <div
              class="segmented segmented--small"
              role="group"
              aria-label={t({ gu: 'ચલણ', en: 'Currency' })}
            >
              <button
                type="button"
                class="segmented__option"
                aria-pressed={inLocal}
                onClick={() => setCurrency('local')}
              >
                {currencyWord(trip.local)}
              </button>
              <button
                type="button"
                class="segmented__option"
                aria-pressed={!inLocal}
                onClick={() => setCurrency('home')}
              >
                {currencyWord(trip.home)}
              </button>
            </div>
          )}
          {inLocal && amount > 0 && trip.home !== trip.local && (
            <p class="sheet__equal">
              <T gu="આશરે" en="About" />{' '}
              {homeMoney(toHome(amount, { perHome: dayRate, date: '' }, trip.home))}
            </p>
          )}
        </div>
      )}

      <div class="pad__keys sheet__keys">
        {keysFor(code).map((key) => (
          <button
            key={key}
            type="button"
            class={key === 'delete' ? 'pad__key pad__key--delete' : 'pad__key'}
            aria-label={
              key === 'delete' ? t({ gu: 'છેલ્લો આંકડો ભૂંસો', en: 'Delete' }) : undefined
            }
            onClick={() => setTyped((current) => pressKey(current, key))}
          >
            {key === 'delete' ? <DeleteKeyIcon /> : key}
          </button>
        ))}
      </div>

      {needsCategory && (
        <fieldset class="sheet__group">
          <legend class="sheet__label">
            <T gu="શાના માટે?" en="What for?" />
          </legend>
          <div class="chips">
            {CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                class="chip"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
              >
                <item.Icon />
                <T gu={item.gu} en={item.en} />
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {kind === 'spend' && inLocal && (
        <fieldset class="sheet__group">
          <legend class="sheet__label">
            <T gu="કેવી રીતે ચૂકવ્યા?" en="Paid with" />
          </legend>
          <div class="segmented" role="group">
            <button
              type="button"
              class="segmented__option"
              aria-pressed={payment === 'cash'}
              onClick={() => setPayment('cash')}
            >
              <CashIcon />
              <T gu="રોકડ" en="Cash" />
            </button>
            <button
              type="button"
              class="segmented__option"
              aria-pressed={payment === 'card'}
              onClick={() => setPayment('card')}
            >
              <CardIcon />
              <T gu="કાર્ડ" en="Card" />
            </button>
          </div>
        </fieldset>
      )}

      {kind !== 'budget' && (
        <label class="sheet__group">
          <span class="sheet__label">
            <T gu="નોંધ, જરૂર હોય તો" en="Note, if needed" />
          </span>
          <input
            class="sheet__note"
            type="text"
            maxLength={200}
            value={note}
            onInput={(event) => setNote(event.currentTarget.value)}
          />
        </label>
      )}

      {needsCategory && (
        <label class="sheet__check">
          <input
            type="checkbox"
            checked={receipt}
            onChange={(event) => setReceipt(event.currentTarget.checked)}
          />
          <T gu="વીમા માટે બિલ સાચવ્યું છે" en="Receipt kept for insurance" />
        </label>
      )}

      {entry && (
        <button type="button" class="button button--quiet sheet__delete" onClick={remove}>
          {deleting ? (
            <T gu="ખાતરી છે? ફરી દબાવો એટલે ભૂંસાશે" en="Sure? Tap again to delete" />
          ) : (
            <T gu="આ નોંધ ભૂંસો" en="Delete this entry" />
          )}
        </button>
      )}

      {/* Save stays at the bottom of the screen, so a spend goes in without scrolling. */}
      <div class="sheet__bar">
        {refused && <SavedNote saved={false} />}
        <button
          type="button"
          class="pad__done sheet__save"
          aria-disabled={ready ? undefined : 'true'}
          onClick={save}
        >
          <T gu="સાચવો" en="Save" />
        </button>
      </div>
    </article>
  );
}

function startFor(entry: LogEntry): Start {
  const kind = kindOf(entry);
  if (entry.kind === 'spend') {
    const inLocal = entry.local !== undefined;
    return {
      kind,
      entry,
      typed: String(inLocal ? entry.local : entry.home),
      currency: inLocal ? 'local' : 'home',
      category: entry.category,
    };
  }
  return { kind, entry, typed: String(entry.local), currency: 'local' };
}

/** /spend/add?kind=…, with the price pad's d= and for= when it comes from How much?. */
export function SpendAdd() {
  const { query } = useLocation();
  const kind = readKind(query.kind);
  const { budget } = spendLog.value;
  // The price pad is in dong, so only a trip with the guide can send a price here.
  const price =
    hasGuide() && query.d !== undefined && /^[1-9]\d{0,8}$/.test(query.d) ? query.d : '';
  const fromPad = findCategory(findUsualPrice(query.for)?.spendAs);

  const start: Start = {
    kind,
    typed: kind === 'budget' ? String(budget ?? '') : price,
    currency: kind === 'before' || kind === 'budget' ? 'home' : 'local',
    ...(fromPad ? { category: fromPad.id } : {}),
  };
  return (
    <PlannerOnly>
      <Form key={`${kind}-${start.typed}`} start={start} />
    </PlannerOnly>
  );
}

/** /spend/edit/:id */
export function SpendEdit({ id }: { id?: string }) {
  const entry = spendLog.value.entries.find((item) => item.id === id);
  if (!entry) {
    return (
      <div class="body">
        <p class="section__lead">
          <T gu="આ નોંધ હવે નથી." en="This entry isn't there any more." />
        </p>
        <a class="button" href="/spend">
          <T gu="ખર્ચની નોંધ" en="Spend log" />
        </a>
      </div>
    );
  }
  return (
    <PlannerOnly>
      <Form key={entry.id} start={startFor(entry)} />
    </PlannerOnly>
  );
}

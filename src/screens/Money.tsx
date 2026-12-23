import { useEffect, useState } from 'preact/hooks';
import { MoneyArt } from '../components/Art';
import { SpendCard, homeMoney } from '../components/Budget';
import { useOpenCard } from '../components/CardLink';
import { CashIcon, PriceIcon, TicketIcon, WarningIcon } from '../components/Icons';
import { T, Vi, n, t } from '../components/Language';
import { Masthead, Row, Rows, Screen, Section, TONES } from '../components/Layout';
import { homeRange, useRateWords } from '../components/Rate';
import { findCard } from '../content/cards';
import { USUAL_PRICES } from '../content/prices';
import {
  LARGEST_NOTE_MM,
  NOTES,
  countsInLakhs,
  formatDong,
  formatMoney,
  toHome,
  type Note,
} from '../lib/money';
import { currentTrip, hasGuide } from '../lib/trip';
import { language } from '../state/language';
import { checkRate, rate } from '../state/rate';

function noteStyle(note: Note) {
  return {
    '--note': note.paper,
    '--note-ink': note.ink,
    '--note-height': note.heightMm,
    width: `${(note.widthMm / LARGEST_NOTE_MM) * 100}%`,
  };
}

function Banknote({ note }: { note: Note }) {
  const { home } = currentTrip();
  const english = countsInLakhs(home) ? note.en : (note.plain ?? note.en);
  return (
    <li class="note" style={noteStyle(note)}>
      <div class="note__face">
        <span class="note__value">
          <Vi>{formatDong(note.value)}</Vi>
        </span>
        <span class="note__name">
          <T gu={note.gu} en={english} />
        </span>
      </div>
      <span class="note__rupees">{homeMoney(toHome(note.value, rate.value, home))}</span>
    </li>
  );
}

const BLUE_NOTES = NOTES.filter((note) => note.value === 20_000 || note.value === 500_000);

/** How fresh the rate is, so nobody trusts an old one by mistake. */
function RateWhen() {
  const { words, outOfDate } = useRateWords();
  return (
    <p class={outOfDate ? 'rate__date rate__date--old' : 'rate__date'}>
      {outOfDate && <WarningIcon />}
      <T {...words} />
    </p>
  );
}

/** At a stall this is wanted first, so the price pad is one tap away. */
function AskThePrice() {
  const open = useOpenCard();
  const card = findCard('price');
  if (!card) return null;

  return (
    <a class="deck-card deck-card--alone deck-card--price" {...open(card)}>
      <span class="deck-card__icon">
        <PriceIcon />
      </span>
      <span class="deck-card__title">
        <T gu="ભાવ પૂછો" en="Ask the price" />
      </span>
      <span class="deck-card__vi">
        <Vi>{card.vi}</Vi>
      </span>
    </a>
  );
}

function UsualPrices() {
  const lang = language.value;
  return (
    <Rows>
      {USUAL_PRICES.map((item) => (
        <Row
          key={item.id}
          lead={
            <span class="usual__icon">
              <item.Icon />
            </span>
          }
          main={
            <>
              <T gu={item.gu} en={item.en} />
              {item.per !== undefined && (
                <span class="usual__per">
                  {' '}
                  <T {...item.per} />
                </span>
              )}
            </>
          }
          sub={
            <Vi>
              {formatDong(item.low)}–{formatDong(item.high)} đ
            </Vi>
          }
          aside={<span class="usual__rupees">{homeRange(item.low, item.high, lang)}</span>}
        />
      ))}
    </Rows>
  );
}

/** A round amount of local money that is worth at least one unit at home: 100,000 dong, 10 baht. */
export function roundLocal(perHome: number): number {
  return 10 ** Math.max(0, Math.ceil(Math.log10(perHome) + 0.3));
}

/** Local money as the masthead writes it: "1 lakh dong" for those who count that way. */
function RateLine() {
  const { home, local } = currentTrip();
  const lang = language.value;
  const amount = local === 'VND' ? 100_000 : roundLocal(rate.value.perHome);
  const lakhs = local === 'VND' && countsInLakhs(home);
  const shown = formatMoney(amount, local, lang);
  return (
    <div class="rate">
      <p class="rate__label">
        <T
          gu={`${local === 'VND' ? '૧ લાખ ડોંગ' : shown} એટલે આશરે`}
          en={`${lakhs ? '1 lakh dong' : shown} is about`}
        />
      </p>
      <p class="rate__value">{homeMoney(toHome(amount, rate.value, home))}</p>
      <RateWhen />
    </div>
  );
}

/** Any price, in the family's own money. Trips with the guide have the price pad instead. */
function Converter() {
  const { home, local } = currentTrip();
  const [typed, setTyped] = useState('');
  const amount = Number(typed.replace(',', '.'));
  const known = typed.trim() !== '' && Number.isFinite(amount) && amount >= 0;

  return (
    <Section gu="ભાવ બદલો" en="Convert a price" Icon={PriceIcon}>
      <div class="field">
        <label class="field__label" for="convert">
          <T gu={`ભાવ, ${local} માં`} en={`Price in ${local}`} />
        </label>
        <input
          id="convert"
          class="field__input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={12}
          value={typed}
          onInput={(event) => setTyped(event.currentTarget.value)}
        />
      </div>
      <output class="converter" for="convert" aria-label={t({ gu: 'તમારા ચલણમાં', en: 'At home' })}>
        {known ? homeMoney(toHome(amount, rate.value, home)) : n('–')}
      </output>
    </Section>
  );
}

export function Money() {
  const { home, local } = currentTrip();
  const guide = hasGuide();
  // Money is where a rate is read, so make sure it's today's.
  useEffect(() => void checkRate(), []);

  return (
    <Screen en="Money" theme={TONES.money}>
      <Masthead tone="money" gu="પૈસા" en="Money" {...(guide ? { art: <MoneyArt /> } : {})}>
        {home !== local && <RateLine />}
      </Masthead>

      <div class="body">
        <SpendCard />
        {guide ? <AskThePrice /> : home !== local && <Converter />}
        {guide && <VietnamMoney />}
      </div>
    </Screen>
  );
}

/** What things cost in Vietnam, and its banknotes. */
function VietnamMoney() {
  return (
    <>
      <Section gu="સામાન્ય ભાવ" en="Usual prices" Icon={TicketIcon}>
        <p class="section__lead">
          <T
            gu="સામાન્ય રીતે આટલા પૈસા થાય. ફરવાની જાણીતી જગ્યાએ ભાવ વધારે હોય છે."
            en="What things usually cost. Famous sights and tourist spots charge more."
          />
        </p>
        <UsualPrices />
      </Section>

      <Section gu="નોટ ઓળખો" en="Know your notes" Icon={CashIcon}>
        <ul class="notes">
          {NOTES.map((note) => (
            <Banknote key={note.value} note={note} />
          ))}
        </ul>
        <p class="fine-print">
          <T
            gu="નોટના રંગ આશરે છે. માપ સાચા પ્રમાણમાં છે: મોટી રકમની નોટ મોટી હોય છે."
            en="Colours are approximate and sizes are to scale: bigger values are bigger notes."
          />
        </p>
      </Section>

      <aside class="caution">
        <h2 class="caution__title">
          <WarningIcon />
          <T gu="સાચવજો" en="Careful" />
        </h2>
        <p class="caution__text">
          <T
            gu="આ બે નોટ બંને વાદળી છે. આપતાં પહેલાં છાપેલો આંકડો જુઓ."
            en="These two notes are both blue. Check the printed number before paying."
          />
        </p>
        <ul class="notes notes--pair">
          {BLUE_NOTES.map((note) => (
            <Banknote key={note.value} note={note} />
          ))}
        </ul>
      </aside>
    </>
  );
}

import { useEffect, useRef, useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { CardBack, MARKS, setBarColour, useGo } from '../components/CardParts';
import { AgainIcon, DeleteKeyIcon, MoneyIcon, PlusIcon } from '../components/Icons';
import { T, Vi } from '../components/Language';
import { homeRange } from '../components/Rate';
import { ANSWER_COLOURS, PRICE_PAD, type Card, type Tone } from '../content/cards';
import { USUAL_PRICES, findUsualPrice, judgePrice, type UsualPrice } from '../content/prices';
import type { Words } from '../lib/language';
import {
  LOWEST_PRICE,
  dongInWords,
  countsInLakhs,
  formatDong,
  formatMoney,
  pressKey,
  readPrice,
  toHome,
  type PadKey,
} from '../lib/money';
import { currentTrip } from '../lib/trip';
import { noteAnswer, takeAnswer } from '../state/cards';
import { language } from '../state/language';
import { checkRate, rate } from '../state/rate';
import { isPlanner } from '../state/view';

const KEYS: readonly PadKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'delete'];

/** The seller's side: the question in Vietnamese, the price as they type it, and the keys. */
function Pad({ card }: { card: Card }) {
  const go = useGo();
  const [typed, setTyped] = useState('');
  // The hint shows only after Done is tapped too soon, so it doesn't flash while typing 50.000.
  const [tooSmall, setTooSmall] = useState(false);
  const dong = typed === '' ? 0 : Number(typed);
  const ready = dong >= LOWEST_PRICE;

  useEffect(() => setBarColour(card.colour), [card]);

  const press = (key: PadKey) => {
    setTyped((current) => pressKey(current, key));
    setTooSmall(false);
  };

  const done = () => {
    if (!ready) {
      setTooSmall(true);
      return;
    }
    noteAnswer(card.id);
    go(`/show/${card.id}?d=${dong}`);
  };

  return (
    <article
      class="fullcard fullcard--pad"
      style={{
        '--card': card.colour,
        '--on-card': card.onColour,
        viewTransitionName: `card-${card.id}`,
      }}
    >
      <CardBack />

      <div class="pad" lang="vi">
        <div class="pad__ask">
          <p class="fullcard__vi">{card.vi}</p>
          {card.viDetail !== undefined && <p class="fullcard__detail">{card.viDetail}</p>}
        </div>

        <output class={ready ? 'pad__display' : 'pad__display pad__display--empty'}>
          <span class="pad__amount">{typed === '' ? '0' : formatDong(dong)}</span>
          <span class="pad__unit">đ</span>
        </output>
        <p class="pad__hint" role="status">
          {tooSmall ? PRICE_PAD.tooSmall : ''}
        </p>

        <div class="pad__keys">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              class={key === 'delete' ? 'pad__key pad__key--delete' : 'pad__key'}
              aria-label={key === 'delete' ? PRICE_PAD.delete : undefined}
              onClick={() => press(key)}
            >
              {key === 'delete' ? <DeleteKeyIcon /> : key}
            </button>
          ))}
        </div>

        <button
          type="button"
          class="pad__done"
          aria-disabled={ready ? undefined : 'true'}
          onClick={done}
        >
          {PRICE_PAD.done}
        </button>
      </div>

      <footer class="fullcard__foot">
        <p class="fullcard__meaning">
          <T gu={card.gu} en={card.en} />
        </p>
        {card.note !== undefined && (
          <p class="fullcard__note">
            <T {...card.note} />
          </p>
        )}
      </footer>
    </article>
  );
}

/** What a price means, in the words of the card answers: green, amber or red. */
function verdictWords(dong: number, item: UsualPrice, tone: Tone): { result: Words; next: Words } {
  if (tone === 'no') {
    return {
      result: { gu: 'બહુ મોંઘું', en: 'Too high' },
      next: { gu: 'આટલા પૈસા ન આપો. બીજે જુઓ.', en: "Don't pay this much. Try somewhere else." },
    };
  }
  if (tone === 'check') {
    return {
      result: { gu: 'થોડું મોંઘું', en: 'A bit high' },
      next: {
        gu: 'ઓછા ભાવે માગો, અથવા બીજે જુઓ.',
        en: 'Ask for less, or try somewhere else.',
      },
    };
  }
  return {
    result:
      dong < item.low
        ? { gu: 'સામાન્ય કરતાં સસ્તું', en: 'Cheaper than usual' }
        : { gu: 'સામાન્ય ભાવ', en: 'A usual price' },
    next: { gu: 'આપી શકાય.', en: 'Fine to pay.' },
  };
}

function Verdict({ dong, item, tone }: { dong: number; item: UsualPrice; tone: Tone }) {
  const words = verdictWords(dong, item, tone);
  const lang = language.value;
  const box = useRef<HTMLDivElement>(null);

  // The verdict sits under the price, above the item just tapped. Bring it into view with
  // as much of the price above it as fits, so both are read together.
  useEffect(() => {
    const verdict = box.current;
    if (!verdict) return;
    const price = document.querySelector('.price__rupees') ?? verdict;
    const { bottom } = verdict.getBoundingClientRect();
    if (price.getBoundingClientRect().top < 0 || bottom > window.innerHeight) {
      verdict.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }
  }, [item.id]);

  return (
    <div ref={box} class="verdict" role="status">
      <p class="verdict__for">
        <span class="verdict__icon">
          <item.Icon />
        </span>
        <span>
          <T gu={item.gu} en={item.en} />
          {item.per !== undefined && (
            <>
              , <T {...item.per} />
            </>
          )}
        </span>
      </p>
      <p class="verdict__words">
        <T {...words.result} />
      </p>
      <p class="verdict__range">
        <T gu="સામાન્ય ભાવ:" en="Usual price:" />{' '}
        <span class="verdict__amount">
          <Vi>
            {formatDong(item.low)}–{formatDong(item.high)} đ
          </Vi>
        </span>{' '}
        <span class="verdict__amount">({homeRange(item.low, item.high, lang)})</span>
      </p>
      <p class="verdict__next">
        <T {...words.next} />
      </p>
    </div>
  );
}

/** The family's side: the price in their own money, and whether it's fair. */
function PriceResult({
  card,
  dong,
  item,
}: {
  card: Card;
  dong: number;
  item: UsualPrice | undefined;
}) {
  const { route } = useLocation();
  const go = useGo();
  const lang = language.value;
  const { home } = currentTrip();
  const tone = item ? judgePrice(dong, item) : undefined;
  const logUrl = `/spend/add?d=${dong}${item ? `&for=${item.id}` : ''}`;
  const colours = ANSWER_COLOURS[tone ?? 'info'];
  const Mark = tone ? MARKS[tone] : MoneyIcon;

  useEffect(() => setBarColour(colours.colour), [colours.colour]);

  const typeAgain = () => {
    // Back to the pad in the phone's history, so the back button stays simple.
    if (takeAnswer(card.id)) history.back();
    else route(`/show/${card.id}`, true);
  };

  return (
    <article
      class={`fullcard fullcard--answer fullcard--price fullcard--${tone ?? 'info'}`}
      style={{
        '--card': colours.colour,
        '--on-card': colours.onColour,
        viewTransitionName: `card-${card.id}`,
      }}
    >
      <CardBack />

      <div class="result" role="status">
        <span class="result__badge">
          <span class="result__mark">
            <Mark />
          </span>
        </span>
        <p class="price__about">
          <T gu="આશરે" en="About" />
        </p>
        {/* Plain reading face: money must never be misread. */}
        <p class="result__words price__rupees">
          {formatMoney(toHome(dong, rate.value, home), home, lang)}
        </p>
        <p class="result__next price__lakhs">{dongInWords(dong, lang, countsInLakhs(home))}</p>
        <p class="result__said">
          <T gu="તેમનો ભાવ:" en="Their price:" />{' '}
          <span class="result__chip">
            <Vi>{formatDong(dong)} đ</Vi>
          </span>
        </p>
      </div>

      {item && tone && <Verdict dong={dong} item={item} tone={tone} />}

      <section class="fair">
        <h2 class="fair__title">
          <T
            gu="શાના પૈસા છે? દબાવો, એટલે ભાવ બરાબર છે કે નહીં તે દેખાશે."
            en="What is it for? Tap one to check the price is fair."
          />
        </h2>
        <ul class="fair__items">
          {USUAL_PRICES.map((usual) => (
            <li key={usual.id}>
              <button
                type="button"
                class="fair__item"
                aria-pressed={usual.id === item?.id}
                onClick={() => route(`/show/${card.id}?d=${dong}&for=${usual.id}`, true)}
              >
                <span class="fair__icon">
                  <usual.Icon />
                </span>
                <span class="fair__name">
                  <T gu={usual.gu} en={usual.en} />
                  {usual.per !== undefined && (
                    <span class="fair__per">
                      <T {...usual.per} />
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div class="result__actions">
        {isPlanner.value && (
          <a
            class="again again--log"
            href={logUrl}
            onClick={(event) => {
              event.preventDefault();
              go(logUrl);
            }}
          >
            <PlusIcon />
            <T gu="ખર્ચની નોંધમાં ઉમેરો" en="Add to spend log" />
          </a>
        )}
        <button type="button" class="again" onClick={typeAgain}>
          <AgainIcon />
          <T gu="ફરી ભાવ લખાવો" en="Type again" />
        </button>
      </div>
    </article>
  );
}

/**
 * How much?: the seller types a price on a number pad, and the family sees it in their own
 * money, and whether it's a usual price. The price goes in the address (?d=150000), and what
 * it is for too (&for=coffee), so the phone's back button returns to the pad.
 */
export function PriceCard({ card }: { card: Card }) {
  const { query } = useLocation();
  const dong = readPrice(query.d);

  // A price is about to be read in home money, so make sure the rate is today's.
  useEffect(() => void checkRate(), []);

  return dong === undefined ? (
    <Pad card={card} />
  ) : (
    <PriceResult card={card} dong={dong} item={findUsualPrice(query.for)} />
  );
}

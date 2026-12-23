import type { ComponentChildren, ComponentType } from 'preact';
import { useEffect } from 'preact/hooks';
import { useLocation, useRoute } from 'preact-iso';
import { CardBack, MARKS, setBarColour, useGo } from '../components/CardParts';
import {
  AgainIcon,
  AheadIcon,
  BackIcon,
  DownstairsIcon,
  ForwardIcon,
  PhoneIcon,
  UpstairsIcon,
  WarningIcon,
} from '../components/Icons';
import { T, Vi } from '../components/Language';
import {
  ANSWER_COLOURS,
  HOTEL_CARD_ID,
  TAP_AN_ANSWER,
  findCard,
  type Address,
  type Answer,
  type Arrow,
  type Card,
} from '../content/cards';
import { MedicineBlock, MissingMedicine } from '../components/MedicineParts';
import { useScreenOn } from '../lib/awake';
import { medicineAt } from '../lib/medicines';
import { noteAnswer, takeAnswer } from '../state/cards';
import { linkedCard } from '../state/help';
import { medicines } from '../state/medicines';
import { hotelForCard } from '../state/places';
import { LostCard } from './LostCard';
import { PriceCard } from './PriceCard';
import { Show } from './Show';

const ARROWS: Record<Arrow, ComponentType> = {
  ahead: AheadIcon,
  left: BackIcon,
  right: ForwardIcon,
  up: UpstairsIcon,
  down: DownstairsIcon,
};

const HAND_OVER = {
  gu: 'ફોન તેમને આપો. તેઓ જવાબ દબાવશે, પછી તમને અહીં દેખાશે.',
  en: 'Hand them the phone. They tap an answer, then you see it here.',
};

/** Where to go, large and plain, so a driver can read it at a glance. */
function AddressBlock({ address }: { address: Address }) {
  return (
    <div class="address" lang="vi">
      {address.name !== '' && <p class="address__name">{address.name}</p>}
      {address.lines.map((line, index) => (
        <p key={line} class={index === 0 ? 'address__street' : 'address__area'}>
          {line}
        </p>
      ))}
      {address.phone !== undefined && (
        <p class="address__phone">
          <PhoneIcon />
          {address.phone}
        </p>
      )}
    </div>
  );
}

/**
 * The card as the local sees it: the Vietnamese, and answer buttons when it asks something.
 * `extra` goes under the sentence, and `keep` stays in the address when an answer is tapped,
 * such as which medicine the card shows (m=2&).
 */
function Ask({ card, extra, keep = '' }: { card: Card; extra?: ComponentChildren; keep?: string }) {
  const go = useGo();
  const answers = card.answers ?? [];
  // The hotel's name and address are typed on Manage.
  const hotel = card.id === HOTEL_CARD_ID ? hotelForCard() : undefined;
  const address = card.address ?? hotel?.address;
  const note = hotel?.note ?? card.note ?? (answers.length > 0 ? HAND_OVER : undefined);
  // "Where is…?" answers sit two to a row, each with its arrow, so the local finds theirs fast.
  const ways = answers.some((answer) => answer.arrow !== undefined);

  return (
    <article
      class={[
        'fullcard',
        answers.length > 0 ? 'fullcard--ask' : '',
        address ? 'fullcard--address' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        '--card': card.colour,
        '--on-card': card.onColour,
        viewTransitionName: `card-${card.id}`,
      }}
    >
      <CardBack />

      {card.urgent !== undefined && (
        <div class="urgent" role="alert">
          <p class="urgent__words">
            <WarningIcon />
            <T {...card.urgent} />
          </p>
          <a class="urgent__call" href="tel:115">
            <PhoneIcon />
            <T gu="૧૧૫ પર ફોન કરો" en="Call 115" />
          </a>
        </div>
      )}

      <div class="fullcard__main">
        <p class="fullcard__vi">
          <Vi>{card.vi}</Vi>
        </p>
        {card.viDetail !== undefined && (
          <p class="fullcard__detail">
            <Vi>{card.viDetail}</Vi>
          </p>
        )}
        {extra}
        {address !== undefined && <AddressBlock address={address} />}
        {card.question !== undefined && (
          <p class="fullcard__question">
            <Vi>{card.question}</Vi>
          </p>
        )}
      </div>

      {answers.length > 0 && (
        <div class={ways ? 'replies replies--ways' : 'replies'}>
          <p class="replies__hint">
            <Vi>{TAP_AN_ANSWER}</Vi>
          </p>
          {/* Plain buttons, all alike, so nothing nudges the local towards one answer. */}
          {answers.map((answer) => {
            const Way = answer.arrow === undefined ? undefined : ARROWS[answer.arrow];
            return (
              <button
                key={answer.id}
                type="button"
                class={Way ? `reply reply--way reply--${answer.arrow}` : 'reply'}
                onClick={() => {
                  noteAnswer(card.id);
                  go(`/show/${card.id}?${keep}a=${answer.id}`);
                }}
              >
                {Way && <Way />}
                <Vi>{answer.vi}</Vi>
              </button>
            );
          })}
        </div>
      )}

      <footer class="fullcard__foot">
        <p class="fullcard__meaning">
          <T gu={card.gu} en={card.en} />
        </p>
        {note !== undefined && (
          <p class="fullcard__note">
            <T {...note} />
          </p>
        )}
      </footer>
    </article>
  );
}

/** What the local answered, for the family: colour and symbol first, then large words. */
function Result({ card, answer, keep = '' }: { card: Card; answer: Answer; keep?: string }) {
  const go = useGo();
  const { route } = useLocation();
  const colours = ANSWER_COLOURS[answer.tone];
  const Mark =
    answer.arrow === undefined ? (answer.mark ?? MARKS[answer.tone]) : ARROWS[answer.arrow];
  const nextCard = linkedCard(answer.card);
  const signs = answer.arrow === undefined ? [] : (card.lookFor ?? []);

  const askAgain = () => {
    // Back to the question in the phone's history, so the back button stays simple.
    if (takeAnswer(card.id)) history.back();
    else route(`/show/${card.id}${keep === '' ? '' : `?${keep.slice(0, -1)}`}`, true);
  };

  return (
    <article
      class={`fullcard fullcard--answer fullcard--${answer.tone}`}
      style={{
        '--card': colours.colour,
        '--on-card': colours.onColour,
        viewTransitionName: `card-${card.id}`,
      }}
    >
      <CardBack />

      <div class="result" role="status">
        {/* The stamp sits in a burst of rays, like an old travel poster's sun. */}
        <span class="result__badge">
          {/* An arrow stays straight, so it points exactly the way to go. */}
          <span class={answer.arrow ? 'result__mark result__mark--way' : 'result__mark'}>
            <Mark />
          </span>
        </span>
        <p class="result__words">
          <T {...answer.result} />
        </p>
        <p class="result__next">
          <T {...answer.next} />
        </p>
        {signs.length > 0 && (
          <div class="look">
            <p class="look__title">
              <T gu="આ શબ્દ શોધો:" en="Look for:" />
            </p>
            <ul class="look__words">
              {signs.map((sign) => (
                <li key={sign.vi} class="look__word">
                  <span class="look__vi">
                    <Vi>{sign.vi}</Vi>
                  </span>
                  <span class="look__means">
                    <T gu={sign.gu} en={sign.en} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p class="result__said">
          <T gu="તેમનો જવાબ:" en="Their answer:" />{' '}
          <span class="result__chip">
            <Vi>{answer.vi}</Vi>
          </span>
        </p>
      </div>

      <div class="result__actions">
        {nextCard !== undefined && (
          <a
            class="next-card"
            href={`/show/${nextCard.id}`}
            style={{ '--card': nextCard.colour, '--on-card': nextCard.onColour }}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              go(`/show/${nextCard.id}`);
            }}
          >
            <span class="next-card__icon">
              <nextCard.Icon />
            </span>
            <span class="next-card__text">
              <span class="next-card__label">
                <T gu="આગળનું કાર્ડ" en="Next card" />
              </span>
              <span class="next-card__title">
                <T gu={nextCard.gu} en={nextCard.en} />
              </span>
            </span>
            <ForwardIcon />
          </a>
        )}
        <button type="button" class="again" onClick={askAgain}>
          <AgainIcon />
          <T gu="ફરી પૂછો" en="Ask again" />
        </button>
      </div>
    </article>
  );
}

/**
 * One card filling the whole phone, large enough for a local to read at arm's length.
 * The Vietnamese never changes. Only the meaning underneath follows the chosen language.
 * The answer a local taps goes in the address (?a=), so the phone's back button returns
 * to the question.
 */
export function CardView() {
  const { params } = useRoute();
  const { query } = useLocation();
  const card = findCard(params.id);
  const answer = card?.answers?.find((item) => item.id === query.a);
  useScreenOn(card !== undefined);

  useEffect(() => {
    if (!card) return;
    document.title = `${card.en} · Yatra`;
    // The price card sets its own colour, which follows the fair-price check.
    if (card.pad) return;
    setBarColour(answer ? ANSWER_COLOURS[answer.tone].colour : card.colour);
  }, [card, answer]);

  if (!card) return <Show />;
  if (card.pad) return <PriceCard card={card} />;
  if (card.lost) return <LostCard card={card} />;
  if (card.medicine) {
    // Which of the family's medicines: /show/medicine?m=2
    const found = medicineAt(medicines.value, query.m);
    if (found === undefined) return <MissingMedicine card={card} />;
    const keep = `m=${found.index}&`;
    return answer ? (
      <Result card={card} answer={answer} keep={keep} />
    ) : (
      <Ask card={card} keep={keep} extra={<MedicineBlock medicine={found.medicine} />} />
    );
  }
  return answer ? <Result card={card} answer={answer} /> : <Ask card={card} />;
}

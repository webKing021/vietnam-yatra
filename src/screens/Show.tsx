import type { ComponentType } from 'preact';
import { ShowArt } from '../components/Art';
import { useOpenCard } from '../components/CardLink';
import { Door, Doors } from '../components/Door';
import { CarIcon, ChatIcon, FoodIcon, HotelIcon, PersonIcon } from '../components/Icons';
import { T, Vi } from '../components/Language';
import { Masthead, Row, Rows, Screen, Section, TONES } from '../components/Layout';
import { CARDS, GROUPS, type Group, type ShowCard } from '../content/cards';

/** How to say a word, spelt in the reader's own script. */
const PHRASES = [
  { vi: 'Xin chào', sayGu: 'સિન ચાઓ', sayEn: 'sin chow', gu: 'નમસ્તે', en: 'Hello' },
  { vi: 'Cảm ơn', sayGu: 'ગામ અન', sayEn: 'gahm un', gu: 'આભાર', en: 'Thank you' },
  { vi: 'Ăn chay', sayGu: 'આન ચાય', sayEn: 'an chai', gu: 'શાકાહારી', en: 'Vegetarian' },
];

/** A symbol beside each heading, so a group can be found without reading. */
const GROUP_ICONS: Record<Group, ComponentType> = {
  food: FoodIcon,
  out: PersonIcon,
  car: CarIcon,
  hotel: HotelIcon,
};

function cardsIn(group: Group): readonly ShowCard[] {
  return CARDS.filter((card) => card.group === group);
}

/** Two tiles to a row, and one colour for each group, so a group is found by its colour. */
function Tiles({ cards }: { cards: readonly ShowCard[] }) {
  const open = useOpenCard();

  return (
    <ul class="tiles">
      {cards.map((card) => (
        <li key={card.id} class="tiles__item">
          <a class="tile" {...open(card)}>
            <span class="tile__icon">
              <card.Icon />
            </span>
            <span class="tile__title">
              <T gu={card.gu} en={card.en} />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Cards for everywhere but the table: out and about, in the car, and at the hotel. Every food
 * card lives on Food, so nobody has to wonder which screen has it.
 */
export function Show() {
  const groups = GROUPS.filter((group) => group.id !== 'food');

  return (
    <Screen en="Show" theme={TONES.show}>
      <Masthead tone="show" gu="બતાવો" en="Show" art={<ShowArt />}>
        <p class="masthead__lead">
          <T
            gu="કાર્ડ દબાવો અને સ્થાનિક વ્યક્તિને બતાવો."
            en="Tap a card and show it to a local."
          />
        </p>
      </Masthead>

      <div class="body">
        {groups.map((group) => (
          <Section key={group.id} gu={group.gu} en={group.en} Icon={GROUP_ICONS[group.id]}>
            <Tiles cards={cardsIn(group.id)} />
          </Section>
        ))}

        <Doors>
          <Door
            to="/food"
            Icon={FoodIcon}
            title={{ gu: 'ખાવાનાં કાર્ડ', en: 'Food cards' }}
            about={{
              gu: 'બધાં ખાવાનું સ્ક્રીનમાં છે',
              en: 'They are all on the Food screen',
            }}
          />
        </Doors>

        <Section gu="જાતે બોલો" en="Say it yourself" Icon={ChatIcon}>
          <Rows>
            {PHRASES.map((phrase) => (
              <Row
                key={phrase.vi}
                main={<T gu={phrase.sayGu} en={phrase.sayEn} />}
                sub={<Vi>{phrase.vi}</Vi>}
                aside={<T gu={phrase.gu} en={phrase.en} />}
              />
            ))}
          </Rows>
        </Section>
      </div>
    </Screen>
  );
}

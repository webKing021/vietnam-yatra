import { FoodArt } from '../components/Art';
import { useOpenCard } from '../components/CardLink';
import { CityTabs } from '../components/CityTabs';
import { Door, Doors } from '../components/Door';
import {
  CarIcon,
  CheckIcon,
  ClockIcon,
  CrossIcon,
  DotsIcon,
  FoodIcon,
  ForwardIcon,
  MapPinIcon,
  MenuIcon,
  PlateIcon,
  ShowIcon,
  TiffinIcon,
  WarningIcon,
} from '../components/Icons';
import { T, Vi, n } from '../components/Language';
import { Masthead, Screen, Section, TONES, type BackTo } from '../components/Layout';
import { findCard, type Card } from '../content/cards';
import {
  DISHES,
  HIDDEN,
  MEAT,
  WATCH_OUT,
  dishCardId,
  driverCardId,
  mapLink,
  placesIn,
  type City,
  type FoodWord,
  type Place,
} from '../content/food';
import { digits } from '../lib/language';
import { foodCity, pickedCity } from '../state/food';
import { useOnline } from '../state/online';

const RULES = [
  { ok: true, gu: 'શાકાહારી', en: 'Vegetarian' },
  { ok: false, gu: 'ઈંડાં નહીં', en: 'No eggs' },
  { ok: true, gu: 'ડુંગળી-લસણ ચાલે', en: 'Onion and garlic are fine' },
];

const SIGNS = [
  { vi: 'QUÁN CHAY', gu: 'શાકાહારી રેસ્ટોરન્ટ', en: 'Vegetarian restaurant', style: 'red' },
  { vi: 'CƠM CHAY', gu: 'શાકાહારી ભોજન', en: 'Vegetarian rice meal', style: 'blue' },
];

/** Cards for the table, once the vegetarian card has been shown. */
const AT_THE_TABLE = ['dish', 'menu', 'chilli', 'bill'];

/** Cards for eating the food the family carries. */
const OWN_FOOD = ['own-food', 'water', 'microwave'];

/** Food's own pages each lead back to Food. */
const BACK: BackTo = { to: '/food', gu: 'ખાવાનું', en: 'Food' };

function cards(ids: readonly string[]): Card[] {
  return ids.flatMap((id) => {
    const card = findCard(id);
    return card ? [card] : [];
  });
}

/** At a restaurant this comes first, so the vegetarian card is one tap away. */
function ShowVegetarianCard() {
  const open = useOpenCard();
  const card = findCard('vegetarian');
  if (!card) return null;

  return (
    <a class="deck-card deck-card--alone" {...open(card)}>
      <span class="deck-card__icon">
        <ShowIcon />
      </span>
      <span class="deck-card__title">
        <T gu="શાકાહારી કાર્ડ બતાવો" en="Show the vegetarian card" />
      </span>
      <span class="deck-card__vi">
        <Vi>{card.vi}</Vi>
      </span>
    </a>
  );
}

function PlaceItem({ place }: { place: Place }) {
  const open = useOpenCard();
  const online = useOnline();
  const driver = findCard(driverCardId(place));

  return (
    <li class={place.vegetarian ? 'place' : 'place place--mixed'}>
      <div class="place__top">
        <h3 class="place__name verbatim">{place.name}</h3>
        <span class="place__badge">
          {place.vegetarian ? <CheckIcon /> : <WarningIcon />}
          {place.vegetarian ? (
            <T gu="૧૦૦% શાકાહારી" en="100% vegetarian" />
          ) : (
            <T gu="માંસ પણ બને છે" en="Also cooks meat" />
          )}
        </span>
      </div>
      <p class="place__kind">
        <T {...place.kind} />
      </p>
      <p class="place__near">
        <T {...place.near} />
      </p>
      {place.hours !== undefined && (
        <p class="place__hours">
          <ClockIcon />
          {n(place.hours)}
        </p>
      )}
      {place.note !== undefined && (
        <p class="place__note">
          <T {...place.note} />
        </p>
      )}
      <div class="place__actions">
        {driver && (
          <a class="place__driver" {...open(driver)}>
            <CarIcon />
            <T gu="ડ્રાઇવરને બતાવો" en="Show the driver" />
          </a>
        )}
        {online ? (
          <a class="place__map" href={mapLink(place)} target="_blank" rel="noopener noreferrer">
            <MapPinIcon />
            <T gu="નકશો" en="Map" />
          </a>
        ) : (
          <span class="place__map place__map--off">
            <MapPinIcon />
            <T gu="નકશા માટે ઇન્ટરનેટ જોઈએ" en="Map needs internet" />
          </span>
        )}
      </div>
    </li>
  );
}

function Places({ city }: { city: City }) {
  const places = placesIn(city);
  const anyVegetarian = places.some((place) => place.vegetarian);

  return (
    <>
      {!anyVegetarian && (
        <p class="food-note">
          <WarningIcon />
          <span>
            <T
              gu="અહીં પૂરેપૂરું શાકાહારી રેસ્ટોરન્ટ મળ્યું નથી. આ જગ્યાએ માંસ પણ બને છે: શાકાહારી કાર્ડ બતાવો, અને સાથે લાવેલું ખાવાનું વાપરો."
              en="No fully vegetarian restaurant was found here. These places also cook meat: show the vegetarian card, and use the packed meals."
            />
          </span>
        </p>
      )}
      <ul class="places">
        {places.map((place) => (
          <PlaceItem key={place.id} place={place} />
        ))}
      </ul>
    </>
  );
}

/** The dishes, like a menu board. Tap one and show the waiter. */
function MenuBoard() {
  const open = useOpenCard();

  return (
    <ul class="menu-board">
      {DISHES.map((dish) => {
        const card = findCard(dishCardId(dish));
        if (!card) return null;
        return (
          <li key={dish.id} class="menu-board__item">
            <a class="dish" {...open(card)}>
              <span class="dish__text">
                <span class="dish__vi">
                  <Vi>{dish.vi}</Vi>
                </span>
                <span class="dish__about">
                  <T {...dish.about} />
                </span>
              </span>
              <ForwardIcon />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function WordList({ words }: { words: readonly FoodWord[] }) {
  return (
    <ul class="rows">
      {words.map((word) => (
        <li key={word.vi} class="row">
          <div class="row__lead">
            <span class="no-mark">
              <CrossIcon />
            </span>
          </div>
          <div class="row__text">
            <div class="row__main">
              <Vi>{word.vi}</Vi>
            </div>
          </div>
          <div class="row__aside">
            <T gu={word.gu} en={word.en} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function WatchOut() {
  return (
    <ul class="warnings">
      {WATCH_OUT.map((item) => (
        <li key={item.vi} class="warning">
          <span class="warning__mark">
            <WarningIcon />
          </span>
          <div class="warning__text">
            <p class="warning__vi">
              <Vi>{item.vi}</Vi>
            </p>
            <p class="warning__about">
              <T gu={item.gu} en={item.en} />
            </p>
            {item.ask !== undefined && (
              <p class="warning__ask">
                <T gu="આ માગો:" en="Ask for:" />{' '}
                <strong>
                  <Vi>{item.ask}</Vi>
                </strong>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Cards to show someone, two to a row: the same shape on every screen. */
function CardTiles({ ids }: { ids: readonly string[] }) {
  const open = useOpenCard();

  return (
    <ul class="tiles">
      {cards(ids).map((card) => (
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

function OwnFood() {
  return (
    <>
      <p class="food-plan">
        <TiffinIcon />
        <span>
          <T
            gu="સાથે લાવેલું ખાવાનું મુસાફરીના દિવસો માટે અને જ્યાં શાકાહારી ઓછું મળે ત્યાં માટે રાખો."
            en="Keep packed meals for travel days, and for places with little vegetarian food."
          />
        </span>
      </p>
      <CardTiles ids={OWN_FOOD} />
      <p class="food-tip">
        <T
          gu="સર્કલ કે જેવી નાની દુકાનોમાં નૂડલ્સ માટે ગરમ પાણી મળે છે."
          en="Convenience stores such as Circle K have hot water for instant noodles."
        />
      </p>
    </>
  );
}

/**
 * Food opens short: the vegetarian card, the cards for the table, and four doors. Each door
 * opens one page with one job, so nobody scrolls past restaurants to reach the dishes.
 */
export function Food() {
  return (
    <Screen en="Food" theme={TONES.food}>
      <Masthead tone="food" gu="ખાવાનું" en="Food" art={<FoodArt />}>
        <ul class="rules">
          {RULES.map((rule) => (
            <li key={rule.en} class={rule.ok ? 'rule' : 'rule rule--no'}>
              <span class="rule__mark">{rule.ok ? <CheckIcon /> : <CrossIcon />}</span>
              <span>
                <T gu={rule.gu} en={rule.en} />
              </span>
            </li>
          ))}
        </ul>
      </Masthead>

      <div class="body">
        <ShowVegetarianCard />

        <Section gu="ટેબલ પર" en="At the table" Icon={FoodIcon}>
          <p class="section__lead">
            <T gu="કાર્ડ દબાવો અને વેઇટરને બતાવો." en="Tap a card and show it to the waiter." />
          </p>
          <CardTiles ids={AT_THE_TABLE} />
          <Doors>
            <Door
              to="/food/dishes"
              Icon={PlateIcon}
              title={{ gu: 'વાનગી મંગાવો', en: 'Order a dish' }}
              about={{
                gu: `${digits('gu', DISHES.length)} વાનગી, વેઇટરને બતાવવા માટે`,
                en: `${DISHES.length} dishes to show the waiter`,
              }}
            />
          </Doors>
        </Section>

        <Section gu="વધુ" en="More" Icon={DotsIcon}>
          <Doors>
            <Door
              to="/food/places"
              Icon={MapPinIcon}
              title={{ gu: 'ક્યાં ખાવું', en: 'Places to eat' }}
              about={{
                gu: 'દરેક શહેરનાં શાકાહારી રેસ્ટોરન્ટ',
                en: 'Vegetarian restaurants in each city',
              }}
            />
            <Door
              to="/food/words"
              Icon={MenuIcon}
              title={{ gu: 'મેનુ અને બોર્ડ વાંચો', en: 'Read a menu or sign' }}
              about={{
                gu: 'કયા શબ્દ હોય તો ન ખાવું',
                en: "The words that mean don't eat",
              }}
            />
            <Door
              to="/food/own"
              Icon={TiffinIcon}
              title={{ gu: 'સાથે લાવેલું ખાવાનું', en: 'Our own food' }}
              about={{
                gu: 'ગરમ પાણી, માઇક્રોવેવ અને ક્યારે ખાવું',
                en: 'Hot water, a microwave, and when to eat it',
              }}
            />
          </Doors>
        </Section>
      </div>
    </Screen>
  );
}

/** Places to eat, open on the city the family is in that day. */
export function FoodPlaces() {
  const city = foodCity();

  return (
    <Screen en="Places to eat" theme={TONES.food}>
      <Masthead tone="food" gu="ક્યાં ખાવું" en="Places to eat" back={BACK} />

      <div class="body">
        <section class="section">
          <CityTabs
            city={city}
            onPick={(picked) => {
              pickedCity.value = picked;
            }}
          />
          <Places city={city} />
        </section>
      </div>
    </Screen>
  );
}

/** The dishes, each a card the waiter answers. */
export function FoodDishes() {
  return (
    <Screen en="Order a dish" theme={TONES.food}>
      <Masthead tone="food" gu="વાનગી મંગાવો" en="Order a dish" back={BACK} />

      <div class="body">
        <section class="section">
          <p class="section__lead">
            <T gu="વાનગી દબાવો અને વેઇટરને બતાવો." en="Tap a dish and show it to the waiter." />
          </p>
          <MenuBoard />
        </section>
      </div>
    </Screen>
  );
}

/** Reading a menu or a shop sign: the words to look for, and the words to avoid. */
export function FoodWords() {
  return (
    <Screen en="Read a menu or sign" theme={TONES.food}>
      <Masthead tone="food" gu="મેનુ અને બોર્ડ વાંચો" en="Read a menu or sign" back={BACK} />

      <div class="body">
        <Section gu="આવું બોર્ડ શોધો" en="Look for a sign like this" Icon={CheckIcon}>
          <div class="signs">
            {SIGNS.map((sign) => (
              <figure key={sign.vi} class={`sign sign--${sign.style}`}>
                <div class="sign__board">
                  <Vi>{sign.vi}</Vi>
                </div>
                <figcaption class="sign__caption">
                  <T gu={sign.gu} en={sign.en} />
                </figcaption>
              </figure>
            ))}
          </div>
          <p class="key-word">
            <strong>
              <Vi>CHAY</Vi>
            </strong>{' '}
            <T gu="એટલે શાકાહારી" en="means vegetarian" />
          </p>
          <p class="key-word">
            <strong>
              <Vi>MÓN CHAY</Vi>
            </strong>{' '}
            <T gu="એટલે મેનુમાં શાકાહારી વાનગીઓ" en="means the vegetarian dishes on a menu" />
          </p>
        </Section>

        <Section gu="આ હોય તો ન ખાશો" en="Don't eat if it has these" Icon={CrossIcon}>
          <h3 class="subhead">
            <T gu="ચટણી, સૂપ અને પૂરણમાં છુપાયેલું" en="Hidden in sauces, soups and fillings" />
          </h3>
          <WordList words={HIDDEN} />
          <h3 class="subhead">
            <T gu="વાનગીના નામમાં માંસ" en="Meat in dish names" />
          </h3>
          <WordList words={MEAT} />
          <p class="key-word">
            <T gu="નામ પછી" en="If the name ends with" />{' '}
            <strong>
              <Vi>CHAY</Vi>
            </strong>
            <T gu=", તો તે શાકાહારી વાનગી છે, જેમ કે" en=", it's the vegetarian version, such as" />{' '}
            <strong>
              <Vi>chả giò chay</Vi>
            </strong>
            .
          </p>
        </Section>

        <Section gu="ધ્યાન રાખો" en="Watch out" Icon={WarningIcon}>
          <WatchOut />
        </Section>
      </div>
    </Screen>
  );
}

/** The food the family carries, and the cards for eating it. */
export function FoodOwn() {
  return (
    <Screen en="Our own food" theme={TONES.food}>
      <Masthead tone="food" gu="સાથે લાવેલું ખાવાનું" en="Our own food" back={BACK} />

      <div class="body">
        <section class="section">
          <OwnFood />
        </section>
      </div>
    </Screen>
  );
}

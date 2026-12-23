import type { ComponentChildren } from 'preact';
import { HelpArt } from '../components/Art';
import { useOpenCard } from '../components/CardLink';
import { CityTabs } from '../components/CityTabs';
import { Door, Doors } from '../components/Door';
import { SendLocation } from '../components/SendLocation';
import {
  AmbulanceIcon,
  CarIcon,
  ChatIcon,
  DotsIcon,
  AheadIcon,
  ForwardIcon,
  MapPinIcon,
  PassportIcon,
  PersonIcon,
  PharmacyIcon,
  PhoneIcon,
  QuestionIcon,
  ShieldIcon,
  ThermometerIcon,
  WarningIcon,
} from '../components/Icons';
import { LanguageSwitch, T, Vi, n } from '../components/Language';
import { Masthead, Screen, Section, TONES, type BackTo } from '../components/Layout';
import { findCard, type Card } from '../content/cards';
import { mapLink, type City } from '../content/food';
import {
  CALL_CARD_IDS,
  DOCTOR_CARD_IDS,
  EMBASSY,
  EMERGENCY_NUMBERS,
  LOST_CARD_ID,
  NO_NUMBER,
  hospitalCardId,
  hospitalsIn,
  type Hospital,
} from '../content/help';
import { telLink, whatsAppLink } from '../lib/contacts';
import type { Words } from '../lib/language';
import { currentTrip, hasGuide } from '../lib/trip';
import { contacts } from '../state/contacts';
import { helpCity, pickedHelpCity } from '../state/help';
import { useOnline } from '../state/online';
import { isPlanner, setSimpleView, simpleView } from '../state/view';

function cards(ids: readonly string[]): Card[] {
  return ids.flatMap((id) => {
    const card = findCard(id);
    return card ? [card] : [];
  });
}

/** The first thing on the screen, big and yellow like a road sign. */
function LostButton() {
  const open = useOpenCard();
  const card = findCard(LOST_CARD_ID);
  if (!card) return null;

  return (
    <a class="lost-button" {...open(card)}>
      <span class="lost-button__icon">
        <card.Icon />
      </span>
      <span class="lost-button__text">
        <span class="lost-button__title">
          <T gu={card.gu} en={card.en} />
        </span>
        <span class="lost-button__sub">
          <T gu="દબાવો, પછી કાર્ડ કોઈને બતાવો" en="Tap, then show the card to someone" />
        </span>
      </span>
      <ForwardIcon />
    </a>
  );
}

/** Without the guide's cards: the arrow back to the hotel comes first. */
function WalkBackDoor() {
  return (
    <a class="lost-button" href="/show/walk">
      <span class="lost-button__icon">
        <AheadIcon />
      </span>
      <span class="lost-button__text">
        <span class="lost-button__title">
          <T gu="પાછા ચાલો" en="Walk back" />
        </span>
        <span class="lost-button__sub">
          <T gu="તીર હોટેલનો રસ્તો બતાવશે" en="An arrow shows the way to the hotel" />
        </span>
      </span>
      <ForwardIcon />
    </a>
  );
}

export function CardTiles({ ids, compact = false }: { ids: readonly string[]; compact?: boolean }) {
  const open = useOpenCard();

  return (
    <ul class={compact ? 'tiles tiles--compact' : 'tiles'}>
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

function EmergencyCalls() {
  return (
    <ul class="calls">
      {EMERGENCY_NUMBERS.map(({ number, gu, en, Icon }) => (
        <li key={number}>
          <a class="call" href={telLink(number)}>
            <span class="call__icon">
              <Icon />
            </span>
            <span class="call__label">
              <T gu={gu} en={en} />
            </span>
            <span class="call__number">{n(number)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function HospitalItem({ hospital }: { hospital: Hospital }) {
  const open = useOpenCard();
  const online = useOnline();
  const driver = findCard(hospitalCardId(hospital));

  return (
    <li class="place place--hospital">
      {hospital.label !== undefined && (
        <p class="place__label">
          <T {...hospital.label} />
        </p>
      )}
      <h3 class="place__name">
        <T gu={hospital.gu} en={hospital.en} />
      </h3>
      <p class="place__kind">
        <T {...hospital.about} />
      </p>
      <p class="place__near">
        <T {...hospital.near} />
      </p>
      <p class="place__address">
        <Vi>{[hospital.name, ...hospital.address].join(', ')}</Vi>
      </p>
      {hospital.emergency === undefined && (
        <p class="place__note">
          <T {...NO_NUMBER} />
        </p>
      )}
      <div class="place__actions">
        {hospital.emergency !== undefined ? (
          <a class="place__call" href={telLink(hospital.emergency)}>
            <PhoneIcon />
            <span>
              <T gu="ઇમરજન્સીમાં ફોન કરો" en="Call the emergency line" />
              <span class="place__call-number">{n(hospital.emergency)}</span>
            </span>
          </a>
        ) : (
          <a class="place__call" href={telLink('115')}>
            <PhoneIcon />
            <T gu="૧૧૫ પર ઍમ્બ્યુલન્સ" en="Ambulance on 115" />
          </a>
        )}
        {driver && (
          <a class="place__driver" {...open(driver)}>
            <CarIcon />
            <T gu="ડ્રાઇવરને બતાવો" en="Show the driver" />
          </a>
        )}
        {online ? (
          <a class="place__map" href={mapLink(hospital)} target="_blank" rel="noopener noreferrer">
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

function Hospitals({ city }: { city: City }) {
  return (
    <ul class="places">
      {hospitalsIn(city).map((hospital) => (
        <HospitalItem key={hospital.id} hospital={hospital} />
      ))}
    </ul>
  );
}

interface ContactProps {
  name: ComponentChildren;
  about?: Words;
  phone: string;
  /** Also reachable on WhatsApp. */
  chat: boolean;
  extra?: ComponentChildren;
}

export function ContactItem({ name, about, phone, chat, extra }: ContactProps) {
  const online = useOnline();

  return (
    <li class="contact">
      <p class="contact__name">{name}</p>
      {about !== undefined && (
        <p class="contact__about">
          <T {...about} />
        </p>
      )}
      <p class="contact__number">{n(phone)}</p>
      {extra}
      <div class="contact__actions">
        <a class="contact__call" href={telLink(phone)}>
          <PhoneIcon />
          <T gu="ફોન કરો" en="Call" />
        </a>
        {chat &&
          (online ? (
            <a
              class="contact__chat"
              href={whatsAppLink(phone)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ChatIcon />
              <T gu="વૉટ્સઍપ" en="WhatsApp" />
            </a>
          ) : (
            <span class="contact__chat contact__chat--off">
              <ChatIcon />
              <T gu="વૉટ્સઍપ માટે ઇન્ટરનેટ જોઈએ" en="WhatsApp needs internet" />
            </span>
          ))}
      </div>
    </li>
  );
}

export function Note({ words, link }: { words: Words; link?: { to: string; words: Words } }) {
  return (
    <p class="numbers-note">
      <T {...words} />
      {link !== undefined && (
        <>
          {' '}
          <a class="row__link" href={link.to}>
            <T {...link.words} />
          </a>
        </>
      )}
    </p>
  );
}

const ADD_DETAILS = {
  to: '/manage/contacts',
  words: { gu: 'સંપર્કો ભરો', en: 'Fill in the contacts' },
};

/** The family's own numbers, as typed on Manage. */
function FamilyNumbers() {
  const { people } = contacts.value;
  if (people.length === 0) {
    return isPlanner.value ? (
      <Note words={{ gu: 'હજી કોઈ નંબર નથી.', en: 'No numbers yet.' }} link={ADD_DETAILS} />
    ) : (
      <Note
        words={{ gu: 'આ ફોનમાં હજી કોઈ નંબર નથી.', en: 'There are no numbers on this phone yet.' }}
      />
    );
  }

  return (
    <ul class="contacts">
      {people.map((person) => (
        <ContactItem
          key={person.phone}
          name={
            <span class="verbatim" translate={false}>
              {person.name}
            </span>
          }
          phone={person.phone}
          chat
        />
      ))}
    </ul>
  );
}

function Insurance() {
  const { insurer, insurancePhone, policy } = contacts.value;
  const heading = (
    <h3 class="subhead">
      <T gu="વીમો" en="Insurance" />
    </h3>
  );

  if (insurancePhone === undefined) {
    return (
      <>
        {heading}
        <Note
          words={
            policy === undefined
              ? {
                  gu: 'વીમો લીધા પછી તેની હેલ્પલાઇન અને પૉલિસી નંબર અહીં દેખાશે.',
                  en: 'Once the travel insurance is bought, its helpline and policy number show here.',
                }
              : {
                  gu: 'વીમાની હેલ્પલાઇન હજી ઉમેરી નથી.',
                  en: "The insurance helpline isn't added yet.",
                }
          }
          {...(isPlanner.value ? { link: ADD_DETAILS } : {})}
        />
      </>
    );
  }

  return (
    <>
      {heading}
      <ul class="contacts">
        <ContactItem
          name={
            insurer === undefined ? (
              <T gu="પ્રવાસ વીમો" en="Travel insurance" />
            ) : (
              <span class="verbatim" translate={false}>
                {insurer}
              </span>
            )
          }
          about={{ gu: 'વીમાની હેલ્પલાઇન', en: 'Insurance helpline' }}
          phone={insurancePhone}
          chat={false}
          extra={
            policy !== undefined && (
              <p class="contact__extra">
                <T gu="પૉલિસી નંબર:" en="Policy number:" />{' '}
                <span class="verbatim" translate={false}>
                  {policy}
                </span>
              </p>
            )
          }
        />
      </ul>
    </>
  );
}

/** India's embassy in Hanoi for a family from India in Vietnam. For others, the number typed. */
function Embassy() {
  const { embassyPhone } = contacts.value;
  const indian = hasGuide() && currentTrip().home === 'INR';
  if (!indian && embassyPhone === undefined) {
    return (
      <Note
        words={{
          gu: 'તમારા દેશના દૂતાવાસનો નંબર હજી ઉમેર્યો નથી.',
          en: "Your country's embassy isn't added yet.",
        }}
        {...(isPlanner.value ? { link: ADD_DETAILS } : {})}
      />
    );
  }
  return (
    <ul class="contacts">
      {embassyPhone !== undefined && (
        <ContactItem
          name={<T gu="તમારા દેશનું દૂતાવાસ" en="Your country's embassy" />}
          phone={embassyPhone}
          chat={false}
        />
      )}
      {indian && (
        <>
          <ContactItem
            name={<T gu="ભારતીય દૂતાવાસ, હનોઈ" en="Embassy of India, Hanoi" />}
            about={{
              gu: 'ઇમરજન્સી નંબર: દિવસ-રાત, વૉટ્સઍપ પર પણ. પાસપોર્ટ ખોવાય ત્યારે પણ.',
              en: 'Emergency number: day and night, also on WhatsApp. Also for a lost passport.',
            }}
            phone={EMBASSY.emergency}
            chat
          />
          <ContactItem
            name={<T gu="ભારતીય દૂતાવાસની ઑફિસ" en="Embassy of India, office" />}
            about={{ gu: 'સોમથી શુક્ર, ઑફિસના સમયે', en: 'Monday to Friday, office hours' }}
            phone={EMBASSY.office}
            chat={false}
            extra={
              <p class="contact__extra">
                <Vi>{EMBASSY.address.join(', ')}</Vi>
              </p>
            }
          />
        </>
      )}
    </ul>
  );
}

/** Emergency numbers for a country the guide doesn't cover, as typed on Manage. */
function OwnEmergencyCalls() {
  const { ambulance, police } = contacts.value;
  const calls = [
    { number: ambulance, words: { gu: 'ઍમ્બ્યુલન્સ', en: 'Ambulance' }, Icon: AmbulanceIcon },
    { number: police, words: { gu: 'પોલીસ', en: 'Police' }, Icon: ShieldIcon },
  ];
  if (ambulance === undefined && police === undefined) {
    return (
      <Note
        words={{
          gu: 'ત્યાંના ઍમ્બ્યુલન્સ અને પોલીસના નંબર હજી ઉમેર્યા નથી.',
          en: "The country's ambulance and police numbers aren't added yet.",
        }}
        {...(isPlanner.value ? { link: ADD_DETAILS } : {})}
      />
    );
  }
  return (
    <ul class="calls">
      {calls.map(
        ({ number, words, Icon }) =>
          number !== undefined && (
            <li key={words.en}>
              <a class="call" href={telLink(number)}>
                <span class="call__icon">
                  <Icon />
                </span>
                <span class="call__label">
                  <T {...words} />
                </span>
                <span class="call__number">{n(number)}</span>
              </a>
            </li>
          ),
      )}
    </ul>
  );
}

/** At the end of Help: the simple view's language switch, and the way out of it. */
function ThisPhone() {
  if (!simpleView.value) return null;
  return (
    <Section gu="આ ફોન" en="This phone" Icon={PersonIcon}>
      <div class="language-row">
        <span class="language-row__label">
          <T gu="ભાષા બદલો" en="Change language" />
        </span>
        <LanguageSwitch />
      </div>
      <Doors>
        <Door
          to="/trip/open"
          Icon={ForwardIcon}
          title={{ gu: 'પ્રવાસની ફાઇલ ખોલો', en: 'Open a trip file' }}
          about={{ gu: 'પરિવારે મોકલેલો નવો પ્લાન', en: 'A newer plan the family sent you' }}
        />
      </Doors>
      <button type="button" class="button button--quiet" onClick={() => setSimpleView(false)}>
        <T gu="આખી એપ બતાવો" en="Show the full app" />
      </button>
    </Section>
  );
}

/** Help's own pages each lead back to Help. */
const BACK: BackTo = { to: '/help', gu: 'મદદ', en: 'Help' };

/**
 * Help opens short, with what is needed in a hurry in the order it is needed: "I'm lost", the
 * family's numbers, then the emergency numbers. Doctor, hospital and embassy each have a door
 * to their own page.
 */
export function Help() {
  const guide = hasGuide();
  return (
    <Screen en="Help" theme={TONES.help}>
      <Masthead tone="help" gu="મદદ" en="Help" art={<HelpArt />} overlap>
        <p class="masthead__lead">
          <T gu="ગભરાશો નહીં. મદદ એક ટૅપ દૂર છે." en="Stay calm. Help is one tap away." />
        </p>
      </Masthead>

      <div class="body body--overlap">
        {guide ? <LostButton /> : <WalkBackDoor />}

        <Section gu="પરિવારને ફોન કરો" en="Call the family" Icon={PhoneIcon}>
          <SendLocation />
          <FamilyNumbers />
        </Section>

        <Section gu="ઇમરજન્સી" en="Emergency" Icon={WarningIcon}>
          {guide ? (
            <>
              <p class="section__lead">
                <T
                  gu="ફોન પર ફક્ત વિયેતનામી બોલાય છે. બને તો કોઈ સ્થાનિકને કાર્ડ બતાવો, એટલે તેઓ ફોન કરી આપશે."
                  en="The people answering speak only Vietnamese. If you can, show a local the card and they will call for you."
                />
              </p>
              <CardTiles ids={CALL_CARD_IDS} />
              <EmergencyCalls />
            </>
          ) : (
            <OwnEmergencyCalls />
          )}
        </Section>

        <Section gu="વધુ મદદ" en="More help" Icon={DotsIcon}>
          <Doors>
            {guide && (
              <>
                <Door
                  to="/help/doctor"
                  Icon={ThermometerIcon}
                  title={{ gu: 'ડૉક્ટર', en: 'Doctor' }}
                  about={{
                    gu: 'શું તકલીફ છે તે ડૉક્ટરને બતાવો',
                    en: "Show the doctor what's wrong",
                  }}
                />
                <Door
                  to="/help/hospital"
                  Icon={AmbulanceIcon}
                  title={{ gu: 'હૉસ્પિટલ', en: 'Hospital' }}
                  about={{
                    gu: 'દરેક શહેરની હૉસ્પિટલ, ફોન અને સરનામું',
                    en: 'In each city, with its phone and address',
                  }}
                />
              </>
            )}
            <Door
              to="/help/medicines"
              Icon={PharmacyIcon}
              title={{ gu: 'અમારી દવાઓ', en: 'Our medicines' }}
              about={
                guide
                  ? { gu: 'દવાની દુકાન માટે, વિયેતનામીમાં', en: 'For the pharmacy, in Vietnamese' }
                  : { gu: 'દવાનાં મૂળ નામ', en: 'Their generic names, for a pharmacy' }
              }
            />
            <Door
              to="/help/numbers"
              Icon={PassportIcon}
              title={{ gu: 'દૂતાવાસ અને વીમો', en: 'Embassy and insurance' }}
              about={{
                gu: 'પાસપોર્ટ ખોવાય કે મોટી મુશ્કેલી હોય ત્યારે',
                en: 'For a lost passport or serious trouble',
              }}
            />
            <Door
              to="/help/whatif"
              Icon={QuestionIcon}
              title={{ gu: 'કંઈ ગરબડ થાય તો', en: 'If something goes wrong' }}
              about={{
                gu: 'ફોન, પાસપોર્ટ કે બૅગ ખોવાય, ફ્લાઇટ છૂટે, વગેરે',
                en: 'A lost phone, passport or bag, a missed flight, and more',
              }}
            />
          </Doors>
        </Section>

        <ThisPhone />
      </div>
    </Screen>
  );
}

/** Cards a doctor answers with a tap. */
export function HelpDoctor() {
  return (
    <Screen en="Doctor" theme={TONES.help}>
      <Masthead tone="help" gu="ડૉક્ટર" en="Doctor" back={BACK} />

      <div class="body">
        <section class="section">
          <p class="section__lead">
            <T
              gu="શું તકલીફ છે તે દબાવો અને ડૉક્ટરને બતાવો. ડૉક્ટર જવાબ દબાવશે."
              en="Tap what's wrong and show the doctor. The doctor taps an answer."
            />
          </p>
          <CardTiles ids={DOCTOR_CARD_IDS} compact />
        </section>
      </div>
    </Screen>
  );
}

/** The hospitals, open on the city the family is in that day. */
export function HelpHospital() {
  const city = helpCity();

  return (
    <Screen en="Hospital" theme={TONES.help}>
      <Masthead tone="help" gu="હૉસ્પિટલ" en="Hospital" back={BACK} />

      <div class="body">
        <section class="section">
          <CityTabs
            city={city}
            onPick={(picked) => {
              pickedHelpCity.value = picked;
            }}
          />
          <Hospitals city={city} />
        </section>
      </div>
    </Screen>
  );
}

/** The embassy, and the travel insurance. */
export function HelpNumbers() {
  return (
    <Screen en="Embassy and insurance" theme={TONES.help}>
      <Masthead tone="help" gu="દૂતાવાસ અને વીમો" en="Embassy and insurance" back={BACK} />

      <div class="body">
        <section class="section">
          <h3 class="subhead">
            <T gu="દૂતાવાસ" en="Embassy" />
          </h3>
          <Embassy />
          <Insurance />
        </section>
      </div>
    </Screen>
  );
}

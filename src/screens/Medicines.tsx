import { useLocation } from 'preact-iso';
import { ForwardIcon, PharmacyIcon } from '../components/Icons';
import { T } from '../components/Language';
import { Masthead, Screen, Section, TONES, type BackTo } from '../components/Layout';
import { MEDICINE_CARD, MEDICINE_CARD_ID, USE_WORDS } from '../content/medicines';
import { byPerson, type Medicine } from '../lib/medicines';
import { morph } from '../lib/morph';
import { hasGuide } from '../lib/trip';
import { medicines } from '../state/medicines';
import { isPlanner } from '../state/view';
import { Note } from './Help';

const BACK: BackTo = { to: '/help', gu: 'મદદ', en: 'Help' };

const CHANGE = {
  to: '/manage/medicines',
  words: { gu: 'દવાઓ બદલો', en: 'Change the medicines' },
};

export function medicinePath(index: number): string {
  return `/show/${MEDICINE_CARD_ID}?m=${index}`;
}

/** The generic name and strength, as typed, in the Latin letters printed on the strip. */
export function MedicineName({ medicine }: { medicine: Medicine }) {
  return (
    <span class="verbatim" translate={false}>
      {medicine.dose === '' ? medicine.name : `${medicine.name} ${medicine.dose}`}
    </span>
  );
}

/** One medicine: a coloured tile, because it opens a card to show the pharmacist. */
function MedicineTile({ medicine, index }: { medicine: Medicine; index: number }) {
  const { route } = useLocation();
  const to = medicinePath(index);
  if (!hasGuide()) {
    // No card in the local language, so the name itself is what to show.
    return (
      <li>
        <p
          class="medicine-tile"
          style={{ '--card': MEDICINE_CARD.colour, '--on-card': MEDICINE_CARD.onColour }}
        >
          <span class="medicine-tile__icon">
            <PharmacyIcon />
          </span>
          <span class="medicine-tile__text">
            <span class="medicine-tile__name">
              <MedicineName medicine={medicine} />
            </span>
            <span class="medicine-tile__use">
              <T {...USE_WORDS[medicine.use]} />
            </span>
          </span>
        </p>
      </li>
    );
  }
  return (
    <li>
      <a
        class="medicine-tile"
        href={to}
        style={{ '--card': MEDICINE_CARD.colour, '--on-card': MEDICINE_CARD.onColour }}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          // Only the tapped tile grows into the card, so each name is used once.
          event.currentTarget.style.viewTransitionName = `card-${MEDICINE_CARD_ID}`;
          morph(() => route(to));
        }}
      >
        <span class="medicine-tile__icon">
          <PharmacyIcon />
        </span>
        <span class="medicine-tile__text">
          <span class="medicine-tile__name">
            <MedicineName medicine={medicine} />
          </span>
          <span class="medicine-tile__use">
            <T {...USE_WORDS[medicine.use]} />
          </span>
        </span>
        <ForwardIcon />
      </a>
    </li>
  );
}

function MedicineList() {
  const groups = byPerson(medicines.value);
  if (groups.length === 0) {
    return isPlanner.value ? (
      <Note
        words={{ gu: 'હજી કોઈ દવા નથી.', en: 'No medicines yet.' }}
        link={{ to: CHANGE.to, words: { gu: 'દવાઓ ઉમેરો', en: 'Add the medicines' } }}
      />
    ) : (
      <Note
        words={{
          gu: 'આ ફોનમાં હજી કોઈ દવા નથી.',
          en: 'There are no medicines on this phone yet.',
        }}
      />
    );
  }

  return (
    <>
      {groups.map((group) => (
        <div key={group.who} class="medicine-group">
          <h3 class="medicine-group__who verbatim" translate={false}>
            {group.who}
          </h3>
          <ul class="medicine-tiles">
            {group.items.map(({ medicine, index }) => (
              <MedicineTile key={index} medicine={medicine} index={index} />
            ))}
          </ul>
        </div>
      ))}
      {isPlanner.value && <Note words={{ gu: 'નવી દવા?', en: 'A new medicine?' }} link={CHANGE} />}
    </>
  );
}

/**
 * /help/medicines: each person's daily medicines by their generic names. Tapping one opens a
 * card for the pharmacist, in Vietnamese, with buttons for their answer.
 */
export function Medicines() {
  return (
    <Screen en="Our medicines" theme={TONES.help}>
      <Masthead tone="help" gu="અમારી દવાઓ" en="Our medicines" back={BACK} />

      <div class="body">
        <Section gu="દવાની દુકાનમાં" en="At a pharmacy" Icon={PharmacyIcon}>
          <p class="section__lead">
            {hasGuide() ? (
              <T
                gu="દવા પર દબાવો અને ફોન દવાવાળાને બતાવો. વિયેતનામમાં બીજા દેશનાં બ્રાન્ડ નામ કોઈ જાણતું નથી, એટલે કાર્ડ દવાનું મૂળ નામ વિયેતનામીમાં બતાવે છે."
                en="Tap a medicine and show the phone to the pharmacist. Brand names from other countries aren't known in Vietnam, so the card shows the medicine's generic name, in Vietnamese."
              />
            ) : (
              <T
                gu="દવાવાળાને આ મૂળ નામ બતાવો. બ્રાન્ડ નામ દરેક દેશમાં જુદાં હોય છે."
                en="Show the pharmacist these generic names. Brand names differ from country to country."
              />
            )}
          </p>
          <MedicineList />
        </Section>
      </div>
    </Screen>
  );
}

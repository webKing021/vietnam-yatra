import { MEDICINE_WORDS, USE_WORDS } from '../content/medicines';
import type { Card } from '../content/cards';
import type { Medicine } from '../lib/medicines';
import { CardBack } from './CardParts';
import { T } from './Language';

/** The medicine on the card, for the pharmacist: generic name, strength and what it treats. */
export function MedicineBlock({ medicine }: { medicine: Medicine }) {
  const use = USE_WORDS[medicine.use].vi;
  return (
    <dl class="medicine" lang="vi">
      <div class="medicine__row">
        <dt class="medicine__label">{MEDICINE_WORDS.name}</dt>
        <dd class="medicine__name verbatim" translate={false}>
          {medicine.name}
        </dd>
      </div>
      {medicine.dose !== '' && (
        <div class="medicine__row">
          <dt class="medicine__label">{MEDICINE_WORDS.dose}</dt>
          <dd class="medicine__dose verbatim" translate={false}>
            {medicine.dose}
          </dd>
        </div>
      )}
      {use !== undefined && (
        <div class="medicine__row">
          <dt class="medicine__label">{MEDICINE_WORDS.use}</dt>
          <dd class="medicine__use">{use}</dd>
        </div>
      )}
    </dl>
  );
}

/** The card opened for a medicine this phone doesn't have, such as an old link. */
export function MissingMedicine({ card }: { card: Card }) {
  return (
    <article
      class="fullcard"
      style={{
        '--card': card.colour,
        '--on-card': card.onColour,
        viewTransitionName: `card-${card.id}`,
      }}
    >
      <CardBack />
      <div class="fullcard__main">
        <p class="fullcard__note fullcard__note--alone">
          <T
            gu="આ દવા આ ફોનમાં નથી. મદદમાં 'અમારી દવાઓ' ખોલો."
            en="This medicine isn't on this phone. Open Our medicines on Help."
          />
        </p>
      </div>
    </article>
  );
}

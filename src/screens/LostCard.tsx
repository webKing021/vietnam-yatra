import { CardBack, useGo } from '../components/CardParts';
import { AheadIcon, ChatIcon, ForwardIcon, PhoneIcon } from '../components/Icons';
import { T, Vi, n } from '../components/Language';
import type { Card } from '../content/cards';
import { LOST } from '../content/help';
import { telLink, whatsAppLink } from '../lib/contacts';
import { contacts } from '../state/contacts';
import { useOnline } from '../state/online';
import { isPlanner } from '../state/view';

/** Before any number is on this phone: how to add one. */
function NoNumbers() {
  return (
    <p class="lost-empty">
      {isPlanner.value ? (
        <T
          gu="આયોજનમાં સંપર્કો ઉમેરો, એટલે નંબર અહીં મોટા અક્ષરે દેખાશે."
          en="Add contacts on Manage, and their numbers show here in big print."
        />
      ) : (
        <T gu="આ ફોનમાં હજી કોઈ નંબર નથી." en="There are no numbers on this phone yet." />
      )}
    </p>
  );
}

/** Opens the arrow that leads back to the hotel or the meeting point. */
function WalkBackButton() {
  const go = useGo();
  return (
    <a
      class="walk-button"
      href="/show/walk"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        go('/show/walk');
      }}
    >
      <span class="walk-button__icon">
        <AheadIcon />
      </span>
      <span class="walk-button__text">
        <span class="walk-button__title">
          <T gu="પાછા ચાલો" en="Walk back" />
        </span>
        <span class="walk-button__sub">
          <T gu="તીર હોટેલનો રસ્તો બતાવશે" en="An arrow shows the way to the hotel" />
        </span>
      </span>
      <ForwardIcon />
    </a>
  );
}

/**
 * "I'm lost": what to do, for the family, then a card for any local to read, with the family's
 * numbers large enough to dial from. Everything is on the phone, so it works in airplane mode.
 */
export function LostCard({ card }: { card: Card }) {
  const online = useOnline();
  const { helpers } = contacts.value;

  return (
    <article
      class="fullcard fullcard--lost"
      style={{
        '--card': card.colour,
        '--on-card': card.onColour,
        viewTransitionName: `card-${card.id}`,
      }}
    >
      <CardBack />

      <ol class="lost-steps">
        {LOST.steps.map((step, index) => (
          <li key={step.en} class="lost-steps__item">
            <span class="lost-steps__number">{n(index + 1)}</span>
            <span>
              <T {...step} />
            </span>
          </li>
        ))}
      </ol>

      <WalkBackButton />

      <div class="fullcard__main">
        <p class="fullcard__vi">
          <Vi>{card.vi}</Vi>
        </p>
        <p class="fullcard__detail">
          <Vi>{LOST.callFamily}</Vi>
        </p>

        {helpers.length > 0 ? (
          <ul class="lost-numbers">
            {helpers.map((person) => (
              <li key={person.phone} class="lost-number">
                <p class="lost-number__who">
                  <Vi>{LOST.family}:</Vi>{' '}
                  <span class="verbatim" translate={false}>
                    {person.name}
                  </span>
                </p>
                {/* Ordinary digits, so whoever helps can dial them on their own phone. */}
                <p class="lost-number__phone verbatim" translate={false}>
                  {person.phone}
                </p>
                <div class="lost-number__actions">
                  <a class="lost-number__call" href={telLink(person.phone)}>
                    <PhoneIcon />
                    <T gu="ફોન કરો" en="Call" />
                  </a>
                  {online && (
                    <a
                      class="lost-number__chat"
                      href={whatsAppLink(person.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ChatIcon />
                      <T gu="વૉટ્સઍપ" en="WhatsApp" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <NoNumbers />
        )}
      </div>

      <footer class="fullcard__foot">
        <p class="fullcard__meaning">
          <T {...LOST.meaning} />
        </p>
      </footer>
    </article>
  );
}

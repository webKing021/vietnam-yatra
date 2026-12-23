import { useRoute } from 'preact-iso';
import { Door, Doors } from '../components/Door';
import { CheckIcon, PersonIcon, PhoneIcon } from '../components/Icons';
import { T, n } from '../components/Language';
import { Masthead, Screen, Section, TONES, type BackTo } from '../components/Layout';
import { findGuide, guidesFor, type Guide, type GuideLink } from '../content/whatif';
import { telLink } from '../lib/contacts';
import type { Words } from '../lib/language';
import { hasGuide } from '../lib/trip';
import { blockNumbers } from '../state/blocking';
import { useOnline } from '../state/online';
import { isPlanner } from '../state/view';
import { CardTiles, ContactItem, Note } from './Help';

const BACK_TO_HELP: BackTo = { to: '/help', gu: 'મદદ', en: 'Help' };
const BACK_TO_LIST: BackTo = { to: '/help/whatif', gu: 'પાછા', en: 'Back' };

const TITLE = { gu: 'કંઈ ગરબડ થાય તો', en: 'If something goes wrong' };

export function guidePath(guide: { id: string }): string {
  return `/help/whatif/${guide.id}`;
}

/** /help/whatif: one door for each thing that can go wrong. */
export function WhatIfList() {
  return (
    <Screen en={TITLE.en} theme={TONES.help}>
      <Masthead tone="help" {...TITLE} back={BACK_TO_HELP} />

      <div class="body">
        <section class="section">
          <p class="section__lead">
            <T
              gu="શું થયું છે તે દબાવો. પહેલાં શું કરવું તે દેખાશે."
              en="Tap what has happened, to see what to do first."
            />
          </p>
          <Doors>
            {guidesFor(hasGuide()).map((guide) => (
              <Door
                key={guide.id}
                to={guidePath(guide)}
                Icon={guide.Icon}
                title={{ gu: guide.gu, en: guide.en }}
                about={guide.about}
              />
            ))}
          </Doors>
        </section>
      </div>
    </Screen>
  );
}

/** Numbered steps, in the order to do them. */
function Steps({ steps, planner = false }: { steps: readonly Words[]; planner?: boolean }) {
  return (
    <ol class={planner ? 'steps steps--planner' : 'steps'}>
      {steps.map((step, index) => (
        <li key={step.en} class="steps__item">
          <span class="steps__number">{n(index + 1)}</span>
          <span>
            <T {...step} />
          </span>
        </li>
      ))}
    </ol>
  );
}

/** What helps: cards to show as tiles, pages and websites as doors, numbers to call. */
function Links({ links }: { links: readonly GuideLink[] }) {
  const online = useOnline();
  const cards = links.flatMap((link) => (link.kind === 'card' ? [link.id] : []));
  const doors = links.filter((link) => link.kind === 'page' || link.kind === 'web');
  const calls = links.flatMap((link) => (link.kind === 'call' ? [link] : []));

  return (
    <div class="guide-links">
      {cards.length > 0 && <CardTiles ids={cards} />}
      {doors.length > 0 && (
        <Doors>
          {doors.map((link) =>
            link.kind === 'page' ? (
              <Door
                key={link.to}
                to={link.to}
                Icon={link.Icon}
                title={link.title}
                about={link.about}
              />
            ) : link.kind === 'web' ? (
              <Door
                key={link.href}
                to={link.href}
                Icon={link.Icon}
                title={link.title}
                about={online ? link.about : { gu: 'ઇન્ટરનેટ જોઈએ', en: 'Needs internet' }}
                external
                off={!online}
              />
            ) : null,
          )}
        </Doors>
      )}
      {calls.length > 0 && (
        <ul class="calls">
          {calls.map((call) => (
            <li key={call.number}>
              <a class="call" href={telLink(call.number)}>
                <span class="call__icon">
                  <call.Icon />
                </span>
                <span class="call__label">
                  <T {...call.words} />
                </span>
                <span class="call__number">{n(call.number)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const CHANGE_NUMBERS = {
  to: '/manage/blocking',
  words: { gu: 'નંબર બદલો', en: 'Change the numbers' },
};

/** The family's own numbers to block cards, bank accounts and SIMs, from abroad. */
function BlockList() {
  const numbers = blockNumbers.value;
  if (numbers.length === 0) {
    return isPlanner.value ? (
      <Note
        words={{ gu: 'હજી કોઈ નંબર નથી.', en: 'No numbers yet.' }}
        link={{ to: CHANGE_NUMBERS.to, words: { gu: 'નંબર ઉમેરો', en: 'Add the numbers' } }}
      />
    ) : (
      <Note
        words={{
          gu: 'આ ફોનમાં હજી કોઈ નંબર નથી.',
          en: 'There are no numbers on this phone yet.',
        }}
      />
    );
  }

  return (
    <>
      <ul class="contacts">
        {numbers.map((number) => (
          <ContactItem
            key={`${number.what}${number.phone}`}
            name={
              <span class="verbatim" translate={false}>
                {number.what}
              </span>
            }
            phone={number.phone}
            chat={false}
          />
        ))}
      </ul>
      {isPlanner.value && (
        <Note
          words={{ gu: 'નવું કાર્ડ કે સિમ?', en: 'A new card or SIM?' }}
          link={CHANGE_NUMBERS}
        />
      )}
    </>
  );
}

function GuidePage({ guide }: { guide: Guide }) {
  return (
    <Screen en={guide.en} theme={TONES.help}>
      <Masthead tone="help" gu={guide.gu} en={guide.en} back={BACK_TO_LIST} />

      <div class="body">
        <Section gu="આ કરો" en="Do this" Icon={CheckIcon}>
          <Steps steps={guide.steps} />
          {guide.links !== undefined && <Links links={guide.links} />}
        </Section>

        {guide.blockNumbers === true && (
          <Section gu="બ્લૉક કરવાના નંબર" en="Numbers to block" Icon={PhoneIcon}>
            <p class="section__lead">
              <T
                gu="વિદેશથી લાગતા નંબર. ફોનના પૈસા થાય તો પણ તરત કરો."
                en="Numbers that work from abroad. The call may cost money, but call at once."
              />
            </p>
            <BlockList />
          </Section>
        )}

        {isPlanner.value && guide.planner !== undefined && (
          <Section gu="આયોજન કરનાર માટે" en="For whoever plans the trip" Icon={PersonIcon}>
            <Steps steps={guide.planner} planner />
            {guide.plannerLinks !== undefined && <Links links={guide.plannerLinks} />}
          </Section>
        )}
      </div>
    </Screen>
  );
}

/** /help/whatif/:id: what to do, step by step. An unknown address shows the list. */
export function WhatIfGuide() {
  const { params } = useRoute();
  const guide = findGuide(params.id ?? '', hasGuide());
  return guide === undefined ? <WhatIfList /> : <GuidePage guide={guide} />;
}

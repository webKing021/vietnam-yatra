import { signal } from '@preact/signals';
import { fineMessage, isApple, smsMessage, whatsAppMessage } from '../lib/alert';
import { currentDate, tripStatus, type TripDate } from '../lib/trip';
import { now } from '../state/clock';
import { contacts } from '../state/contacts';
import { language } from '../state/language';
import { useOnline } from '../state/online';
import { isPlanner } from '../state/view';
import { ChatIcon, CheckIcon, HomeIcon } from './Icons';
import { T } from './Language';

const SENT_KEY = 'yatra.fine-sent';

function readSent(): TripDate | undefined {
  try {
    return localStorage.getItem(SENT_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

/** The day the message was last sent from this phone, so Today can say it's done. */
const sentOn = signal<TripDate | undefined>(readSent());

function noteSent(date: TripDate): void {
  sentOn.value = date;
  try {
    localStorage.setItem(SENT_KEY, date);
  } catch {
    // Storage can be blocked. The tick then lasts until the app is closed.
  }
}

/**
 * The daily "we're fine" message to someone at home, on Today during the trip. One tap opens WhatsApp, or SMS without internet, with the words typed in.
 */
export function FineMessage() {
  const online = useOnline();
  const status = tripStatus(now.value);
  if (!isPlanner.value || status.phase !== 'during') return null;

  const { backup } = contacts.value;
  if (backup === undefined) {
    return (
      <p class="fine fine--empty">
        <T
          gu='દરરોજના "અમે મજામાં છીએ" સંદેશ માટે, સંપર્કોમાં ઘરની એક વ્યક્તિ ઉમેરો.'
          en={'For the daily "we\'re fine" message, add a person at home on Contacts.'}
        />{' '}
        <a class="row__link" href="/manage/contacts">
          <T gu="ઉમેરો" en="Add" />
        </a>
      </p>
    );
  }

  const today = currentDate(now.value);
  const text = fineMessage(language.value, status.stop);
  const sent = sentOn.value === today;
  const link = online
    ? whatsAppMessage(backup.phone, text)
    : smsMessage(backup.phone, text, isApple(navigator.userAgent));

  return (
    <a
      class={sent ? 'fine fine--sent' : 'fine'}
      href={link}
      {...(online ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={() => noteSent(today)}
    >
      <span class="fine__icon">{sent ? <CheckIcon /> : <HomeIcon />}</span>
      <span class="fine__text">
        <span class="fine__title">
          {sent ? (
            <T gu="આજનો સંદેશ મોકલ્યો" en="Today's message is sent" />
          ) : (
            <T gu='"અમે મજામાં છીએ" મોકલો' en={'Send "we\'re fine"'} />
          )}
        </span>
        <span class="fine__sub">
          <span class="verbatim" translate={false}>
            {backup.name}
          </span>
          {', '}
          {online ? <T gu="વૉટ્સઍપ પર" en="on WhatsApp" /> : <T gu="એસએમએસથી" en="by SMS" />}
        </span>
      </span>
      <ChatIcon />
    </a>
  );
}

import { useState } from 'preact/hooks';
import { helpMessage, isApple, smsMessage, whatsAppMessage } from '../lib/alert';
import { locate, type Located } from '../lib/locate';
import { contacts } from '../state/contacts';
import { language } from '../state/language';
import { useOnline } from '../state/online';
import { ChatIcon, MapPinIcon } from './Icons';
import { T } from './Language';

/**
 * The help alert: finds where the phone is, then opens WhatsApp, or SMS without internet, to
 * someone in the family with "I need help" and the place already typed. The person only taps Send.
 */
export function SendLocation() {
  const online = useOnline();
  const [found, setFound] = useState<Located | 'finding' | undefined>(undefined);
  const { helpers } = contacts.value;
  if (helpers.length === 0) return null;

  if (found === undefined) {
    return (
      <button
        type="button"
        class="alert-button"
        onClick={() => {
          setFound('finding');
          void locate().then(setFound);
        }}
      >
        <span class="alert-button__icon">
          <MapPinIcon />
        </span>
        <span class="alert-button__text">
          <span class="alert-button__title">
            <T gu="પરિવારને મારું સ્થાન મોકલો" en="Send my location to the family" />
          </span>
          <span class="alert-button__sub">
            <T
              gu="વૉટ્સઍપ પર, કે ઇન્ટરનેટ વગર એસએમએસથી"
              en="On WhatsApp, or by SMS without internet"
            />
          </span>
        </span>
      </button>
    );
  }

  if (found === 'finding') {
    return (
      <p class="alert-status" role="status">
        <T gu="તમે ક્યાં છો તે શોધે છે…" en="Finding where you are…" />
      </p>
    );
  }

  const text = helpMessage(language.value, found);
  const apple = isApple(navigator.userAgent);

  return (
    <div class="alert-ready">
      <p class="alert-status" role="status">
        {found.ok ? (
          <T
            gu="સ્થાન મળી ગયું. હવે નીચે દબાવો, પછી મોકલો દબાવો."
            en="Found where you are. Tap below, then tap Send."
          />
        ) : (
          <T
            gu="ફોન તમે ક્યાં છો તે શોધી શક્યો નહીં. છતાં સંદેશ મોકલી શકાય, કે ફોન કરો."
            en="The phone couldn't find where you are. You can still send a message, or call."
          />
        )}
      </p>
      <ul class="alert-sends">
        {helpers.map((person) => (
          <li key={person.phone} class="alert-send">
            <p class="alert-send__who verbatim" translate={false}>
              {person.name}
            </p>
            <div class="alert-send__actions">
              {online && (
                <a
                  class="alert-send__chat"
                  href={whatsAppMessage(person.phone, text)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ChatIcon />
                  <T gu="વૉટ્સઍપ" en="WhatsApp" />
                </a>
              )}
              <a class="alert-send__sms" href={smsMessage(person.phone, text, apple)}>
                <ChatIcon />
                <T gu="એસએમએસ" en="SMS" />
              </a>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" class="alert-again" onClick={() => setFound(undefined)}>
        <T gu="ફરી શોધો" en="Find again" />
      </button>
    </div>
  );
}

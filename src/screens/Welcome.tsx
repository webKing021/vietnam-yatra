import { useState } from 'preact/hooks';
import { Door, Doors } from '../components/Door';
import { MapPinIcon, PlusIcon } from '../components/Icons';
import { T } from '../components/Language';
import { Screen, TopBar } from '../components/Layout';
import { SavedNote } from '../components/PlannerOnly';
import { SCENE_SKY, Scene } from '../components/Scenes';
import { dateInZone } from '../lib/trip';
import { now } from '../state/clock';
import { openExample } from '../state/trip';

/** The first screen on a new phone: plan a trip, look at the example, or open one. */
export function Welcome() {
  const [refused, setRefused] = useState(false);
  const here = new Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <Screen en="Welcome" theme={SCENE_SKY.departure}>
      <header class="hero hero--departure">
        <Scene name="departure" live />
        <TopBar />
        <div class="hero__text">
          <h1 class="hero__big hero__big--word">
            <T gu="યાત્રા" en="Yatra" />
          </h1>
          <p class="hero__label">
            <T gu="આખા પરિવારનો પ્રવાસ" en="A trip for the whole family" />
          </p>
        </div>
      </header>

      <div class="body">
        <p class="section__lead">
          <T
            gu="દરરોજનો પ્લાન, હોટેલ, પૈસા અને મદદ, ઇન્ટરનેટ વગર પણ. ખાતું નથી, અને જે લખો તે આ ફોનમાં જ રહે છે."
            en="The plan for each day, hotels, money and help, offline too. There is no account, and what you type stays on this phone."
          />
        </p>
        <a class="button button--primary" href="/trip/new">
          <PlusIcon />
          <T gu="તમારો પ્રવાસ બનાવો" en="Plan your trip" />
        </a>
        <button
          type="button"
          class="button"
          onClick={() => setRefused(!openExample(dateInZone(now.value, here)))}
        >
          <T gu="નમૂનો જુઓ: વિયેતનામ" en="See the example: Vietnam" />
        </button>
        {refused && <SavedNote saved={false} />}
        <Doors>
          <Door
            to="/trip/open"
            Icon={MapPinIcon}
            title={{ gu: 'પ્રવાસની ફાઇલ ખોલો', en: 'Open a trip file' }}
            about={{ gu: 'પરિવારમાંથી કોઈએ મોકલેલી', en: 'One the family sent you' }}
          />
        </Doors>
      </div>
    </Screen>
  );
}

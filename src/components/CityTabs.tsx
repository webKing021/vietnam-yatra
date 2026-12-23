import { GUIDE_CITY_NAMES, type GuideCity } from '../lib/trip';
import { guideCities, hereNow } from '../state/food';
import { T } from './Language';

interface CityTabsProps {
  city: GuideCity;
  onPick: (city: GuideCity) => void;
}

/** One tab per guide city on the trip. The city the family is in that day is marked. */
export function CityTabs({ city, onPick }: CityTabsProps) {
  const here = hereNow();
  const cities = guideCities();
  if (cities.length === 1) return null;
  return (
    <div class="city-tabs" role="group" style={{ '--cities': cities.length }}>
      {cities.map((id) => (
        <button
          key={id}
          type="button"
          class="city-tab"
          aria-pressed={id === city}
          onClick={() => onPick(id)}
        >
          <span class="city-tab__name">
            <T {...GUIDE_CITY_NAMES[id]} />
          </span>
          {id === here && (
            <span class="city-tab__here">
              <T gu="અત્યારે અહીં" en="You're here" />
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

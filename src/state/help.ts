import { signal } from '@preact/signals';
import { findCard, type Card } from '../content/cards';
import { TODAYS_HOSPITAL, hospitalCardId, mainHospital } from '../content/help';
import { currentDate, stopOn, type GuideCity } from '../lib/trip';
import { now } from './clock';
import { cityOn, guideCities } from './food';

/** The city tab picked on the Help screen. Until one is picked, it follows the date. */
export const pickedHelpCity = signal<GuideCity | undefined>(undefined);

/** The city Help shows: the one picked, or where the family is that day. */
export function helpCity(): GuideCity {
  const picked = pickedHelpCity.value;
  return picked && guideCities().includes(picked) ? picked : cityOn(currentDate(now.value));
}

/**
 * The card an answer leads to. "Today's hospital" is the first-choice hospital in the city the
 * family is in today, by the date, whatever tab was last looked at. In a town the guide doesn't
 * cover there is none, rather than one in another city.
 */
export function linkedCard(id: string | undefined): Card | undefined {
  if (id !== TODAYS_HOSPITAL) return findCard(id);
  const city = stopOn(currentDate(now.value)).guide;
  return city && findCard(hospitalCardId(mainHospital(city)));
}

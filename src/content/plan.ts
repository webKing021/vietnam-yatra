import type { ComponentType } from 'preact';
import {
  CarIcon,
  GroupIcon,
  HotelIcon,
  MapPinIcon,
  PlateIcon,
  RainIcon,
  SunIcon,
} from '../components/Icons';
import { guDigits } from '../lib/gujarati';
import type { Words } from '../lib/language';
import {
  dayPart,
  type Comfort,
  type DayPart,
  type PlanKind,
  type Weather,
  type WhichPlan,
} from '../lib/plan';

/** The words around each day's plan. */

export const KINDS: Record<PlanKind, Words & { Icon: ComponentType }> = {
  place: { gu: 'જોવાની જગ્યા', en: 'Place to see', Icon: MapPinIcon },
  food: { gu: 'જમવાનું', en: 'Meal', Icon: PlateIcon },
  ride: { gu: 'મુસાફરી', en: 'Travel', Icon: CarIcon },
  tour: { gu: 'ટૂર', en: 'Tour', Icon: GroupIcon },
  rest: { gu: 'આરામ, હોટેલ', en: 'Rest, hotel', Icon: HotelIcon },
};

/** How hard a place is for older people, shown by colour as well as words. */
export const COMFORT_WORDS: Record<Comfort, Words> = {
  easy: { gu: 'સહેલું', en: 'Easy' },
  medium: { gu: 'મધ્યમ', en: 'Medium' },
  hard: { gu: 'અઘરું', en: 'Hard' },
};

export const STEPS_WORDS: Words = { gu: 'ઘણાં પગથિયાં કે ઢાળ', en: 'Lots of steps or slopes' };
export const TOILETS_WORDS: Words = { gu: 'શૌચાલય છે', en: 'Toilets there' };

export const WEATHER_PLANS: Record<Weather, Words & { Icon: ComponentType }> = {
  clear: { gu: 'ચોખ્ખા હવામાનનો કાર્યક્રમ', en: 'Clear-weather plan', Icon: SunIcon },
  rain: { gu: 'વરસાદ કે ધુમ્મસનો કાર્યક્રમ', en: 'Rain or fog plan', Icon: RainIcon },
};

/** On Manage: which plan an item is part of. */
export const WHICH_WORDS: Record<WhichPlan, Words> = {
  both: { gu: 'બંને કાર્યક્રમમાં', en: 'In both plans' },
  clear: { gu: 'ફક્ત ચોખ્ખા હવામાનમાં', en: 'Clear weather only' },
  rain: { gu: 'ફક્ત વરસાદ કે ધુમ્મસમાં', en: 'Rain or fog only' },
};

const GU_PARTS: Record<DayPart, string> = {
  morning: 'સવારે',
  afternoon: 'બપોરે',
  evening: 'સાંજે',
  night: 'રાત્રે',
};

/** "14:30" as the family reads it: "2:30 pm", or "બપોરે ૨:૩૦", which says the part of the day. */
export function timeWords(time: string): Words {
  const part: DayPart = dayPart(time);
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const hour = hours % 12 === 0 ? 12 : hours % 12;
  const minute = String(minutes).padStart(2, '0');
  return {
    gu: `${GU_PARTS[part]} ${guDigits(hour)}:${guDigits(minute)}`,
    en: `${hour}:${minute} ${hours < 12 ? 'am' : 'pm'}`,
  };
}

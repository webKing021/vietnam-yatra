import type { Words } from '../lib/language';
import type { Weather } from '../lib/plan';
import { stopOn, type GuideCity, type TripDate } from '../lib/trip';

/*
 * What to wear in the guide's cities in winter, December to February, for the clear-weather plan and the rain or fog plan.
 * From December averages in docs/RESEARCH.md, "Weather and clothes": Da Nang is warm, at the
 * end of its rainy season. Sapa is cold and often foggy, colder still at night. Hanoi is cool
 * and mostly dry.
 */

export interface WearAdvice {
  /** How it feels, in a few words. */
  feel: Words;
  /** What to wear and carry. */
  items: readonly Words[];
}

export const WEAR: Record<GuideCity, Record<Weather, WearAdvice>> = {
  'da-nang': {
    clear: {
      feel: { gu: 'હૂંફાળું, લગભગ ૨૦ થી ૨૫ ડિગ્રી', en: 'Warm, about 20 to 25 degrees' },
      items: [
        { gu: 'સુતરાઉ હળવાં કપડાં', en: 'Light cotton clothes' },
        { gu: 'સાંજ માટે પાતળું જૅકેટ', en: 'A thin jacket for the evening' },
        { gu: 'ટોપી અને સનસ્ક્રીન', en: 'A hat and sunscreen' },
      ],
    },
    rain: {
      feel: { gu: 'વરસાદ, ઠંડક લાગી શકે', en: 'Rain, and it can feel cool' },
      items: [
        { gu: 'રેઇનકોટ કે છત્રી', en: 'A raincoat or umbrella' },
        {
          gu: 'ભીનાં થાય તો વાંધો નહીં એવાં ચંપલ કે બૂટ',
          en: "Sandals or shoes that don't mind getting wet",
        },
        { gu: 'બૅગમાં એક જોડ કોરાં કપડાં', en: 'A dry set of clothes in the bag' },
      ],
    },
  },
  sapa: {
    clear: {
      feel: {
        gu: 'ઠંડી, લગભગ ૫ થી ૧૫ ડિગ્રી, રાત્રે વધુ ઠંડી',
        en: 'Cold, about 5 to 15 degrees, colder at night',
      },
      items: [
        { gu: 'અંદર થર્મલ, ઉપર ગરમ જૅકેટ', en: 'Thermals under a warm jacket' },
        { gu: 'ટોપી, હાથનાં મોજાં અને ગરમ પગનાં મોજાં', en: 'A cap, gloves and warm socks' },
        { gu: 'પકડ વાળા બૂટ, ઢાળ લપસણા હોય છે', en: 'Shoes with grip, as slopes are slippery' },
        {
          gu: 'બપોરે તડકો હોય તો એક પડ ઉતારી શકાય',
          en: 'Layers, to take one off in the midday sun',
        },
      ],
    },
    rain: {
      feel: { gu: 'ધુમ્મસ કે ઝરમર, ભીની ઠંડી', en: 'Fog or drizzle, a damp cold' },
      items: [
        { gu: 'અંદર થર્મલ, ઉપર ગરમ જૅકેટ', en: 'Thermals under a warm jacket' },
        { gu: 'જૅકેટ ઉપર રેઇનકોટ', en: 'A raincoat over the jacket' },
        { gu: 'ટોપી, હાથનાં મોજાં અને ગરમ પગનાં મોજાં', en: 'A cap, gloves and warm socks' },
        { gu: 'પકડ વાળા બૂટ, રસ્તા લપસણા હોય છે', en: 'Shoes with grip, as paths are slippery' },
      ],
    },
  },
  hanoi: {
    clear: {
      feel: { gu: 'ઠંડક, લગભગ ૧૫ થી ૨૨ ડિગ્રી', en: 'Cool, about 15 to 22 degrees' },
      items: [
        { gu: 'સ્વેટર કે હળવું જૅકેટ', en: 'A sweater or light jacket' },
        { gu: 'ચાલવામાં આરામદાયક બૂટ', en: 'Comfortable walking shoes' },
        { gu: 'સાંજ માટે શાલ કે મફલર', en: 'A shawl or scarf for the evening' },
      ],
    },
    rain: {
      feel: { gu: 'ઝરમર અને ઠંડક', en: 'Drizzle, and cool' },
      items: [
        { gu: 'હળવું જૅકેટ અને છત્રી', en: 'A light jacket and an umbrella' },
        { gu: 'ભીનાં થાય તો વાંધો નહીં એવાં બૂટ', en: "Shoes that don't mind getting wet" },
      ],
    },
  },
};

const WINTER_MONTHS = ['12', '01', '02'];

/** What to wear on that day. Nothing outside the guide's cities, or in other seasons. */
export function wearOn(date: TripDate, weather: Weather): WearAdvice | undefined {
  const city = stopOn(date).guide;
  if (city === undefined || !WINTER_MONTHS.includes(date.slice(5, 7))) return undefined;
  return WEAR[city][weather];
}

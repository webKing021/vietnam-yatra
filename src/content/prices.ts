import type { ComponentType } from 'preact';
import {
  BottleIcon,
  BreadIcon,
  CoconutIcon,
  CupIcon,
  FoodIcon,
  FruitIcon,
  PlaneIcon,
  ShirtIcon,
  ThaliIcon,
  ToiletIcon,
} from '../components/Icons';
import type { Words } from '../lib/language';
import type { CategoryId } from '../lib/spend';
import type { Tone } from './cards';

/**
 * What something usually costs, for the fair-price check. Each range was checked against at
 * least two sources, listed in docs/RESEARCH.md under "Usual prices".
 */
export interface UsualPrice {
  /** Short, for the address: /show/price?d=30000&for=coffee */
  id: string;
  gu: string;
  en: string;
  /** What the price is for, when it isn't one item. */
  per?: Words;
  /** The usual range, in dong. */
  low: number;
  high: number;
  Icon: ComponentType;
  /** Where the spend log files it, when added from the price pad. */
  spendAs: CategoryId;
}

const PER_PERSON: Words = { gu: 'એક જણના', en: 'per person' };
const PER_KG: Words = { gu: 'એક કિલોના', en: 'per kg' };
/** A family of four with bags needs a 7-seater, which costs more than a small car. */
const SEVEN_SEATER: Words = { gu: '૭ સીટની ગાડી', en: '7-seater' };

export const USUAL_PRICES: readonly UsualPrice[] = [
  {
    id: 'water',
    gu: 'પાણીની બૉટલ',
    en: 'Bottle of water',
    low: 5_000,
    high: 15_000,
    Icon: BottleIcon,
    spendAs: 'food',
  },
  {
    id: 'coffee',
    gu: 'કૉફી કે ચા',
    en: 'Coffee or tea',
    low: 15_000,
    high: 50_000,
    Icon: CupIcon,
    spendAs: 'food',
  },
  {
    id: 'coconut',
    gu: 'નાળિયેર કે જ્યૂસ',
    en: 'Coconut or juice',
    low: 15_000,
    high: 45_000,
    Icon: CoconutIcon,
    spendAs: 'food',
  },
  {
    id: 'banh-mi',
    gu: 'બ્રેડ સેન્ડવિચ કે નાસ્તો',
    en: 'Bánh mì or a snack',
    low: 15_000,
    high: 35_000,
    Icon: BreadIcon,
    spendAs: 'food',
  },
  {
    id: 'local-meal',
    gu: 'વિયેતનામી શાકાહારી ભોજન',
    en: 'Vietnamese vegetarian meal',
    per: PER_PERSON,
    low: 25_000,
    high: 60_000,
    Icon: FoodIcon,
    spendAs: 'food',
  },
  {
    id: 'indian-meal',
    gu: 'ભારતીય રેસ્ટોરન્ટમાં ભોજન',
    en: 'Indian restaurant meal',
    per: PER_PERSON,
    low: 120_000,
    high: 250_000,
    Icon: ThaliIcon,
    spendAs: 'food',
  },
  {
    id: 'fruit',
    gu: 'ફળ',
    en: 'Fruit',
    per: PER_KG,
    low: 15_000,
    high: 80_000,
    Icon: FruitIcon,
    spendAs: 'food',
  },
  {
    id: 'laundry',
    gu: 'લૉન્ડ્રીની દુકાને કપડાં',
    en: 'Laundry at a shop',
    per: PER_KG,
    low: 20_000,
    high: 40_000,
    Icon: ShirtIcon,
    spendAs: 'other',
  },
  {
    id: 'toilet',
    gu: 'જાહેર ટોઇલેટ',
    en: 'Public toilet',
    low: 2_000,
    high: 5_000,
    Icon: ToiletIcon,
    spendAs: 'other',
  },
  {
    id: 'taxi-da-nang',
    gu: 'ટૅક્સી: દા નાંગ એરપોર્ટથી હોટેલ',
    en: 'Taxi: Da Nang airport to the hotel',
    per: SEVEN_SEATER,
    low: 120_000,
    high: 250_000,
    Icon: PlaneIcon,
    spendAs: 'travel',
  },
  {
    id: 'taxi-hanoi',
    gu: 'ટૅક્સી: હનોઈના જૂના શહેરથી એરપોર્ટ',
    en: 'Taxi: Hanoi Old Quarter to the airport',
    per: SEVEN_SEATER,
    low: 250_000,
    high: 400_000,
    Icon: PlaneIcon,
    spendAs: 'travel',
  },
];

export function findUsualPrice(id: string | undefined): UsualPrice | undefined {
  return USUAL_PRICES.find((item) => item.id === id);
}

/** Up to the usual top is fine. Up to half as much again is a bit high. More is too much. */
export const A_BIT_HIGH = 1.5;

/** What a price means for the family, in the colours the cards use. */
export function judgePrice(dong: number, item: UsualPrice): Tone {
  if (dong <= item.high) return 'yes';
  return dong <= item.high * A_BIT_HIGH ? 'check' : 'no';
}

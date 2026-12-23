import type { ComponentType } from 'preact';
import { BagIcon, DotsIcon, HotelIcon, PlateIcon, TaxiIcon, TicketIcon } from '../components/Icons';
import type { Words } from '../lib/language';
import type { CategoryId } from '../lib/spend';
import type { GuideCity } from '../lib/trip';

export interface Category extends Words {
  id: CategoryId;
  Icon: ComponentType;
}

/** What a spend was for, in the order the form shows them. */
export const CATEGORIES: readonly Category[] = [
  { id: 'food', gu: 'ખાવાનું', en: 'Food', Icon: PlateIcon },
  { id: 'travel', gu: 'ગાડી અને ટેક્સી', en: 'Travel', Icon: TaxiIcon },
  { id: 'tickets', gu: 'ટિકિટ અને ટૂર', en: 'Tickets and tours', Icon: TicketIcon },
  { id: 'shopping', gu: 'ખરીદી', en: 'Shopping', Icon: BagIcon },
  { id: 'hotel', gu: 'હોટેલ', en: 'Hotel', Icon: HotelIcon },
  { id: 'other', gu: 'બીજું', en: 'Other', Icon: DotsIcon },
];

export function findCategory(id: string | undefined): Category | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

/**
 * Cash a day for each person in Vietnam, until the log has two full days of its own. Mid-range
 * guides put spending at about 1 to 1.5 million dong a person a day, much of it by card at
 * hotels, Indian restaurants and big sights. Street food, markets, taxis, toilets and tips
 * are cash. See docs/RESEARCH.md, "Cash for each city".
 */
export const ESTIMATED_CASH_PER_PERSON = 500_000;

export interface CashTip {
  city: GuideCity;
  /** Where to get cash for this city. */
  where: Words;
  /** Have this city's cash before getting there, because getting it there is unreliable. */
  bringIn: boolean;
}

/** Where to get cash in each city. See docs/RESEARCH.md, "Cash for each city". */
export const CASH_TIPS: readonly CashTip[] = [
  {
    city: 'da-nang',
    where: {
      gu: 'એરપોર્ટના આગમન હૉલમાં બેંકના કાઉન્ટર પર થોડા ડૉલર બદલાવો. દા નાંગમાં બેંકના એટીએમ કે બેંકની શાખા વાપરો. બા ના હિલ્સમાં કાર્ડ ચાલે છે.',
      en: "Change a few dollars at a bank counter in the airport's arrivals hall. In Da Nang, use a bank ATM or a bank branch. Ba Na Hills takes cards.",
    },
    bringIn: false,
  },
  {
    city: 'sapa',
    where: {
      gu: 'સાપાના બધા પૈસા સાથે લઈને જાઓ. ત્યાંનાં એટીએમ ઘણી વાર ખાલી હોય છે, ખાસ કરીને શનિ-રવિ. એક વારમાં ૨૦ થી ૩૦ લાખ ડોંગ જ આપે છે, અને અમુક વિદેશી કાર્ડ નથી લેતાં.',
      en: "Bring all of Sapa's cash with you. Its ATMs often run out, especially at weekends, give only 2 to 3 million dong at a time, and some refuse foreign cards.",
    },
    bringIn: true,
  },
  {
    city: 'hanoi',
    where: {
      gu: 'ડૉલર બેંકમાં, કે પરવાનાવાળા કાઉન્ટર પર જ બદલાવો. હા ત્રુંગ સ્ટ્રીટની સોનાની દુકાનો પાસે પરવાનો નથી, અને ત્યાં પૈસા બદલાવવા બદલ દંડ થઈ શકે છે.',
      en: 'Change dollars only at a bank, or at a counter showing its exchange licence. The gold shops on Hà Trung street have no licence, and changing money there can be fined.',
    },
    bringIn: false,
  },
];

/** Tips for handling cash in Vietnam. `from` is for families from India, or from elsewhere. */
export const CASH_HABITS: readonly (Words & { from?: 'india' | 'elsewhere' })[] = [
  {
    from: 'elsewhere',
    gu: 'કાર્ડ મશીન તમારા દેશના ચલણમાં ભરવાનું પૂછે, તો ના પાડો અને ડોંગમાં ભરો.',
    en: 'If a card machine offers to charge you in your home currency, say no and pay in dong.',
  },
  {
    from: 'india',
    gu: 'કાર્ડ મશીન રૂપિયામાં ભરવાનું પૂછે, તો ના પાડો અને ડોંગમાં ભરો. ભારતીય કાર્ડથી બજારના દર કરતાં આશરે ૪% વધારે થાય, અને બૅંકમાં પૈસા બદલો તો ૧–૨% વધારે.',
    en: 'If a card machine offers to charge you in rupees, say no and pay in dong. Paying costs a little more than the market rate: about 4% more with most Indian cards, and 1–2% more when changing money at a bank.',
  },
  {
    from: 'india',
    gu: 'ભારતના રૂપિયા વિયેતનામમાં બદલાતા નથી. અમેરિકન ડૉલર લાવો, અથવા એટીએમ વાપરો.',
    en: "Rupees can't be changed in Vietnam. Bring US dollars, or use ATMs.",
  },
  {
    gu: 'એટીએમમાંથી એક વારમાં બને એટલા વધારે ઉપાડો, જેથી ફી ઓછી વાર લાગે.',
    en: 'Take out as much as an ATM allows at once, so its fee is paid fewer times.',
  },
  {
    gu: 'આશરે ૧૦ લાખ ડોંગ ૧,૦૦,૦૦૦ અને ૨,૦૦,૦૦૦ની નોટોમાં રાખો. નાના વેચનાર ૫,૦૦,૦૦૦નું છૂટું નથી આપી શકતા.',
    en: "Keep about 1 million dong in 100.000 and 200.000 notes. Small sellers can't change a 500.000.",
  },
  {
    from: 'india',
    gu: 'ગ્રેબમાં ભારતનું કાર્ડ કદાચ ન ચાલે, એટલે ટેક્સી માટે રોકડ રાખો.',
    en: 'Grab may not take an Indian card, so keep cash for taxis.',
  },
  {
    gu: '૨૦,૦૦૦ અને ૫,૦૦,૦૦૦ની નોટ બંને વાદળી છે. આપતાં પહેલાં શૂન્ય ગણો, અને છૂટા પૈસા વેચનારની સામે જ ગણો.',
    en: 'The 20.000 and 500.000 notes are both blue. Count the zeros before handing one over, and count your change in front of the seller.',
  },
];

import type { ComponentType } from 'preact';
import {
  AmbulanceIcon,
  BagIcon,
  CableCarIcon,
  CardIcon,
  FlameIcon,
  GroupIcon,
  MoneyIcon,
  PassportIcon,
  PharmacyIcon,
  PhoneIcon,
  PlaneIcon,
  RoadBlockIcon,
  ThermometerIcon,
  TicketIcon,
  WavesIcon,
} from '../components/Icons';
import type { Words } from '../lib/language';

/*
 * "If something goes wrong": a short guide for each thing that can. Each guide has a few steps
 * for everyone, in the order to do them, then the steps for whoever plans the trip, which the
 * simple view leaves out. The facts were checked against the sources in docs/RESEARCH.md, under
 * "If something goes wrong". The family's own numbers to block cards and SIMs are
 * typed on Manage. Steps marked `only` show just on trips to Vietnam, or just elsewhere.
 */

/** Something on a guide that helps: a card to show, a page, a number to call, or a website. */
export type GuideLink =
  | { kind: 'card'; id: string }
  | { kind: 'page'; to: string; Icon: ComponentType; title: Words; about: Words }
  | { kind: 'call'; number: string; words: Words; Icon: ComponentType }
  | { kind: 'web'; href: string; Icon: ComponentType; title: Words; about: Words };

/** A step, for every trip or only for some. */
export type Step = Words & { only?: 'vietnam' | 'elsewhere' };

export interface Guide {
  /** For its address: /help/whatif/passport */
  id: string;
  gu: string;
  en: string;
  /** What the guide covers, in a few words, for its door. */
  about: Words;
  Icon: ComponentType;
  /** Only about places in Vietnam. */
  vietnam?: true;
  /** What to do, for everyone, in order. */
  steps: readonly Step[];
  /** What helps with it, for everyone. */
  links?: readonly GuideLink[];
  /** For whoever plans the trip. The simple view leaves them out. */
  planner?: readonly Step[];
  plannerLinks?: readonly GuideLink[];
  /** Shows the family's numbers to block cards, bank accounts and SIMs from abroad. */
  blockNumbers?: boolean;
}

export const LOST_PHONE_GUIDE = 'phone';

const EMBASSY_PAGE: GuideLink = {
  kind: 'page',
  to: '/help/numbers',
  Icon: PassportIcon,
  title: { gu: 'દૂતાવાસ અને વીમો', en: 'Embassy and insurance' },
  about: { gu: 'ફોન નંબર અને સરનામું', en: 'Their numbers and address' },
};

const TELL_FAMILY: Words = {
  gu: 'તરત પરિવારને કહો.',
  en: 'Tell the family at once.',
};

export const GUIDES: readonly Guide[] = [
  {
    id: LOST_PHONE_GUIDE,
    gu: 'ફોન ખોવાઈ ગયો',
    en: 'Lost phone',
    about: {
      gu: 'સિમ અને બૅન્કનાં કાર્ડ બ્લૉક કરો',
      en: 'Block the SIM and the bank cards',
    },
    Icon: PhoneIcon,
    blockNumbers: true,
    steps: [
      {
        gu: 'પરિવારના બીજા ફોનથી તરત બધાને કહો.',
        en: 'Tell the family at once, from another phone.',
      },
      {
        gu: 'ખોવાયેલા ફોન પર ફોન કરો. કોઈ ઉપાડે, તો કોઈ સ્થાનિકને વાત કરવા આપો.',
        en: 'Call the lost phone. If someone answers, hand the call to a local to talk.',
      },
      {
        gu: 'કોઈને પણ પિન, પાસવર્ડ કે ઓટીપી ક્યારેય ન કહો.',
        en: 'Never tell anyone a PIN, a password or an OTP.',
      },
    ],
    planner: [
      {
        gu: 'ફોન શોધો કે લૉક કરો, એ વ્યક્તિના ગૂગલ કે ઍપલ ખાતાથી. નીચેના બટન ઇન્ટરનેટ સાથે ખૂલે છે.',
        en: 'Find or lock the phone, signed in as that person on Google or Apple. The buttons below need internet.',
      },
      {
        gu: 'ઉપરના નંબરથી સિમ, બૅન્ક અને પૈસાની એપ બ્લૉક કરો. ટોલ-ફ્રી નંબર ઘણી વાર વિદેશથી લાગતા નથી.',
        en: "Block the SIM, the bank and payment apps with the numbers above. Toll-free numbers often don't work from abroad.",
      },
      {
        gu: 'એ વ્યક્તિનો ગૂગલ કે ઍપલ પાસવર્ડ બદલો.',
        en: "Change that person's Google or Apple password.",
      },
      {
        gu: 'ચોરાયો હોય, તો વીમા માટે પોલીસ રિપોર્ટ લો.',
        en: 'If it was stolen, get a police report for the insurance.',
      },
      {
        gu: 'નવા ફોનમાં આ એપ ખોલો, અને બીજા ફોનમાંથી પ્રવાસની ફાઇલ મોકલીને તેમાં ખોલો.',
        en: 'On a new phone, open this app, then open a trip file sent from another phone.',
      },
    ],
    plannerLinks: [
      {
        kind: 'web',
        href: 'https://www.google.com/android/find',
        Icon: PhoneIcon,
        title: { gu: 'એન્ડ્રોઇડ ફોન શોધો', en: 'Find an Android phone' },
        about: { gu: 'ગૂગલનું ફાઇન્ડ માય ડિવાઇસ', en: "Google's Find My Device" },
      },
      {
        kind: 'web',
        href: 'https://www.icloud.com/find',
        Icon: PhoneIcon,
        title: { gu: 'આઇફોન શોધો', en: 'Find an iPhone' },
        about: { gu: 'ઍપલનું ફાઇન્ડ માય', en: "Apple's Find My" },
      },
    ],
  },
  {
    id: 'passport',
    gu: 'પાસપોર્ટ ખોવાઈ ગયો',
    en: 'Lost passport',
    about: {
      gu: 'પોલીસ રિપોર્ટ, પછી દૂતાવાસ',
      en: 'A police report, then your embassy',
    },
    Icon: PassportIcon,
    steps: [
      TELL_FAMILY,
      {
        gu: 'દરેક બૅગ અને ખિસ્સામાં જુઓ, અને હોટેલના રિસેપ્શન પર પૂછો. હોટેલો ઘણી વાર પાસપોર્ટ રાખે છે.',
        en: 'Look in every bag and pocket, and ask at the hotel reception. Hotels often keep passports.',
      },
      {
        gu: 'એકલા ક્યાંય ન જાઓ. કોઈને સાથે લઈ જાઓ.',
        en: "Don't go anywhere alone about it. Take someone with you.",
      },
    ],
    links: [EMBASSY_PAGE, { kind: 'card', id: 'call-police' }],
    planner: [
      {
        gu: 'જ્યાં ખોવાયો ત્યાંના પોલીસ સ્ટેશનથી સિક્કાવાળો પોલીસ રિપોર્ટ લો. દૂતાવાસ સામાન્ય રીતે પહેલાં તે માગે છે.',
        en: 'Get a stamped police report from the police station where it was lost. Embassies usually ask for it first.',
      },
      {
        gu: 'તમારા દેશના દૂતાવાસને ફોન કરો, અને ઘરે પાછા જવા માટે ઇમરજન્સી કાગળ માગો. પાસપોર્ટની નકલ અને પોલીસ રિપોર્ટ સાથે રાખો.',
        en: "Call your country's embassy, and ask for an emergency travel document to fly home. Have a copy of the passport and the police report ready.",
      },
      {
        only: 'vietnam',
        gu: 'પછી એ કાગળ લઈને વિયેતનામની ઇમિગ્રેશન ઑફિસમાંથી દેશ છોડવાની મંજૂરી લો. આમાં થોડા દિવસ લાગે છે, એટલે એરલાઇન અને હોટેલને જાણ કરો.',
        en: "Then take that document to Vietnam's immigration office for permission to leave the country. This takes some days, so tell the airline and the hotel.",
      },
      {
        gu: 'વીમાની હેલ્પલાઇનને જાણ કરો, અને દરેક રસીદ રાખો.',
        en: 'Tell the insurance helpline, and keep every receipt.',
      },
    ],
  },
  {
    id: 'group',
    gu: 'ટૂરના ગ્રુપથી છૂટા પડ્યા',
    en: 'Separated from a tour group',
    about: {
      gu: 'ત્યાં જ રહો, ફોન કરો, કાર્ડ બતાવો',
      en: 'Stay put, call, and show the card',
    },
    Icon: GroupIcon,
    steps: [
      {
        gu: 'જ્યાં ગ્રુપ છેલ્લે જોયું ત્યાં જ રહો. તેઓ શોધવા પાછા આવશે.',
        en: 'Stay where you last saw the group. They will come back to look for you.',
      },
      {
        gu: 'પરિવારને ફોન કરો. ફોન ન લાગે, તો ગેટ કે ટિકિટ બારીના કર્મચારીને ફોન કરવા કહો.',
        en: "Call the family. If you can't get through, ask someone at the gate or ticket office to call.",
      },
      {
        only: 'vietnam',
        gu: 'યુનિફૉર્મવાળા કર્મચારીને "રસ્તો ભૂલી ગયા" કાર્ડ બતાવો.',
        en: 'Show the "I\'m lost" card to staff in uniform.',
      },
      {
        gu: 'મળવાનો સમય થઈ ગયો હોય, તો બસ ઊભી રહે ત્યાં કે મળવાની જગ્યાએ જઈને રાહ જુઓ.',
        en: 'If the time to meet has come, go to where the bus waits, or to the meeting point, and wait there.',
      },
    ],
    links: [{ kind: 'card', id: 'lost' }],
    planner: [
      {
        gu: 'ગાઇડને ફોન કરીને કહો કે છેલ્લે ક્યાં હતા.',
        en: 'Call the guide and say where they were last seen.',
      },
      {
        gu: 'આયોજનમાં "જગ્યાઓ" પર મળવાની જગ્યા ગોઠવો, એટલે "પાછા ચાલો" ત્યાં લઈ જશે.',
        en: 'Set the meeting point on Manage, Places, so Walk back leads there.',
      },
    ],
  },
  {
    id: 'card',
    gu: 'કાર્ડ ન ચાલે',
    en: "Card doesn't work",
    about: {
      gu: 'રોકડ આપો, બીજું કાર્ડ વાપરો, બૅન્કને ફોન કરો',
      en: 'Pay cash, try the other card, call the bank',
    },
    Icon: CardIcon,
    blockNumbers: true,
    steps: [
      {
        gu: 'રોકડ આપો, અને થોડી રોકડ હંમેશાં સાથે રાખો.',
        en: 'Pay in cash, and always keep some with you.',
      },
      {
        gu: 'બીજી વ્યક્તિ પાસેનું બીજું કાર્ડ વાપરો.',
        en: 'Try the other card, which someone else carries.',
      },
      {
        gu: 'મશીન કાર્ડ રાખી લે, તો ત્યાં જ રહો અને પરિવારને ફોન કરો.',
        en: 'If a machine keeps the card, stay there and call the family.',
      },
    ],
    links: [
      {
        kind: 'page',
        to: '/money',
        Icon: MoneyIcon,
        title: { gu: 'રૂપિયા', en: 'Money' },
        about: { gu: 'આજનો દર અને ખર્ચ', en: "Today's rate and your spending" },
      },
    ],
    planner: [
      {
        gu: 'બૅન્કની એપમાં જુઓ કે વિદેશમાં વાપરવાનું ચાલુ છે, અને મર્યાદા પૂરતી છે.',
        en: 'In the bank app, check that use abroad is switched on and the limit is high enough.',
      },
      {
        gu: 'કાર્ડ મશીન પર તમારા દેશના નહીં, ત્યાંના ચલણમાં ચૂકવવાનું પસંદ કરો.',
        en: 'On a card machine, choose to pay in the local currency, not your own.',
      },
      {
        gu: 'બૅન્ક કે મૉલની અંદરનું એટીએમ, દિવસે વાપરો. એક ન ચાલે, તો બીજી બૅન્કનું અજમાવો.',
        en: "Use an ATM inside a bank or mall, by day. If one doesn't work, try another bank's.",
      },
      {
        gu: 'એટીએમે કાર્ડ રાખ્યું હોય કે બીજા કોઈએ વાપર્યું હોય, તો ઉપરના નંબરથી તરત બ્લૉક કરો.',
        en: 'If an ATM kept a card, or someone else used it, block it at once with the numbers above.',
      },
    ],
  },
  {
    id: 'bag',
    gu: 'બૅગ ખોવાઈ ગઈ',
    en: 'Lost bag',
    about: {
      gu: 'ઍરપોર્ટ પર, ટૅક્સીમાં કે દુકાનમાં',
      en: 'At the airport, in a taxi or a shop',
    },
    Icon: BagIcon,
    steps: [
      {
        gu: 'દવા, પાસપોર્ટ અને એક જોડી કપડાં હાથની બૅગમાં રાખો, ચેક-ઇન બૅગમાં ક્યારેય નહીં.',
        en: 'Keep medicines, passports and a change of clothes in the bag you carry, never in a checked bag.',
      },
      {
        gu: 'બેલ્ટ પર બૅગ ન આવે, તો બૅગેજ હૉલ છોડશો નહીં. પરિવારને કહો.',
        en: "If a bag doesn't come off the belt, don't leave the baggage hall. Tell the family.",
      },
      {
        gu: 'ટૅક્સી કે દુકાનમાં રહી ગઈ હોય, તો તરત પાછા જાઓ, કે પરિવારને ફોન કરો.',
        en: 'Left in a taxi or a shop: go back at once, or call the family.',
      },
    ],
    planner: [
      {
        gu: 'ઍરપોર્ટ પર બહાર જતાં પહેલાં એરલાઇનના બૅગેજ કાઉન્ટર પર ફરિયાદ લખાવો, અને તેની નકલ અને નંબર રાખો.',
        en: "At the airport, report it at the airline's baggage desk before going out, and keep the report and its number.",
      },
      {
        gu: 'બૅગ પહોંચાડવા હોટેલનું સરનામું આપો. જરૂરી વસ્તુ ખરીદો અને રસીદ રાખો, કારણ કે એરલાઇન કે વીમો પૈસા આપી શકે.',
        en: 'Give the hotel address for delivery. Buy what is needed and keep the receipts, as the airline or the insurance may pay.',
      },
      {
        gu: 'એપથી બોલાવેલી ગાડીમાં રહી ગઈ હોય, તો એ એપમાં એ સફર ખોલીને ખોવાયેલી વસ્તુની ફરિયાદ કરો. ટૅક્સીમાં, હોટેલ ટૅક્સી કંપનીને ફોન કરી આપશે.',
        en: 'Left in a car booked with an app: open that ride in the app and report a lost item. In a taxi, the hotel can call the taxi company.',
      },
      {
        gu: 'ચોરાઈ હોય, તો વીમા માટે પોલીસ રિપોર્ટ લો.',
        en: 'If it was stolen, get a police report for the insurance.',
      },
    ],
    links: [{ kind: 'card', id: 'call-police' }],
  },
  {
    id: 'flight',
    gu: 'ફ્લાઇટ છૂટી ગઈ',
    en: 'Missed a flight',
    about: {
      gu: 'આગળની ફ્લાઇટ કેવી રીતે શોધવી',
      en: 'How to get on the next one',
    },
    Icon: PlaneIcon,
    steps: [
      {
        gu: 'પરિવાર અને બૅગ સાથે જ રહો.',
        en: 'Stay with the family and the bags.',
      },
      {
        gu: 'પાસપોર્ટ અને બોર્ડિંગ પાસ હાથમાં રાખો.',
        en: 'Keep your passport and boarding pass in your hand.',
      },
      {
        gu: 'કંઈક ખાઓ અને આરામ કરો, ત્યાં સુધી એક જણ આગળની ફ્લાઇટ શોધે.',
        en: 'Eat something and rest, while one person finds the next flight.',
      },
    ],
    planner: [
      {
        only: 'vietnam',
        gu: 'હનોઈમાં ટર્મિનલ ૨ પર ઇમિગ્રેશન પછી બૅગ લો, અને મફત શટલ બસમાં ઘરેલુ ફ્લાઇટના ટર્મિનલ ૧ જાઓ. બંને ૧ કિમીથી વધુ દૂર છે.',
        en: 'In Hanoi, at Terminal 2, collect the bags after immigration and take the free shuttle bus to Terminal 1, for flights inside Vietnam. They are over 1 km apart.',
      },
      {
        gu: 'એરલાઇનના કાઉન્ટર પર જાઓ. બંને ફ્લાઇટ એક જ ટિકિટમાં હોય, તો એરલાઇન આગળની ફ્લાઇટમાં બેસાડશે. ટિકિટ અલગ હોય, તો કોઈ પણ એરલાઇનની જગ્યાવાળી આગળની ફ્લાઇટ પૂછો.',
        en: 'Go to the airline counter. With both flights on one ticket, the airline puts you on the next one. With separate tickets, ask for the next flight with seats, on any airline.',
      },
      {
        gu: 'ટ્રેન કે બસ પણ જુઓ. મોટાં શહેરો વચ્ચે ઘણી વાર એ જ દિવસે બીજો રસ્તો મળે છે.',
        en: 'Look at trains and buses too. Between big cities there is often another way the same day.',
      },
      {
        gu: 'આગળની હોટેલને નવો સમય જણાવો, અને વીમા માટે રસીદો રાખો.',
        en: 'Tell the next hotel the new arrival time, and keep receipts for the insurance.',
      },
    ],
  },
  {
    id: 'sapa',
    gu: 'સાપામાં તબિયત બગડે',
    en: 'Unwell in Sapa',
    about: {
      gu: 'સાપામાં એક નાની હૉસ્પિટલ છે, મોટી ૧ કલાક દૂર',
      en: 'One small hospital, and a big one 1 hour away',
    },
    Icon: ThermometerIcon,
    vietnam: true,
    steps: [
      {
        gu: 'નાનું લાગે તો પણ, તરત પરિવારને કહો.',
        en: 'Tell the family at once, even if it seems small.',
      },
      {
        gu: 'ગરમ કપડાં પહેરો, બોટલનું પાણી પીઓ અને આરામ કરો. સાપા ઠંડું છે અને ઊંચાઈ પર છે.',
        en: 'Keep warm, drink bottled water and rest. Sapa is cold and high up.',
      },
      {
        gu: 'છાતીમાં દુખાવો, શ્વાસમાં તકલીફ કે ખરાબ રીતે પડ્યા હો, તો ૧૧૫ પર ફોન કરો કે હમણાં જ હૉસ્પિટલ જાઓ.',
        en: 'Chest pain, trouble breathing or a bad fall: call 115, or go to hospital now.',
      },
    ],
    links: [
      {
        kind: 'page',
        to: '/help/doctor',
        Icon: ThermometerIcon,
        title: { gu: 'ડૉક્ટર', en: 'Doctor' },
        about: { gu: 'શું તકલીફ છે તે ડૉક્ટરને બતાવો', en: "Show the doctor what's wrong" },
      },
      {
        kind: 'page',
        to: '/help/hospital',
        Icon: AmbulanceIcon,
        title: { gu: 'હૉસ્પિટલ', en: 'Hospital' },
        about: { gu: 'સાપા અને લાઓ કાઈ', en: 'Sapa and Lao Cai' },
      },
      {
        kind: 'page',
        to: '/help/medicines',
        Icon: PharmacyIcon,
        title: { gu: 'અમારી દવાઓ', en: 'Our medicines' },
        about: { gu: 'દવાની દુકાન માટે, વિયેતનામીમાં', en: 'For the pharmacy, in Vietnamese' },
      },
      { kind: 'card', id: 'pharmacy' },
    ],
    planner: [
      {
        gu: 'પહેલાં વીમાની હેલ્પલાઇનને ફોન કરો. તેઓ ડૉક્ટર શોધી આપે છે, અને હૉસ્પિટલને સીધું ચૂકવી પણ શકે.',
        en: 'Call the insurance helpline first. They find a doctor, and may pay the hospital directly.',
      },
      {
        gu: 'ગંભીર હોય, તો લાઓ કાઈની મોટી હૉસ્પિટલ ગાડીમાં આશરે ૧ કલાક દૂર છે. હનોઈ ૫ થી ૬ કલાક દૂર છે.',
        en: "If it is serious, Lao Cai's big hospital is about 1 hour away by car. Hanoi is 5 to 6 hours.",
      },
      {
        gu: 'તબિયત ઠીક ન હોય તેને ફાનસીપાનના શિખરે ન લઈ જાઓ. તે ૩,૧૦૦ મીટરથી ઊંચું, ઠંડું અને ઓછી હવાવાળું છે.',
        en: "Don't take anyone unwell to the top of Fansipan. It is over 3,100 metres, cold, and the air is thin.",
      },
    ],
    plannerLinks: [EMBASSY_PAGE],
  },
  {
    id: 'flood',
    gu: 'દા નાંગમાં પૂર',
    en: 'Flooding in Da Nang',
    about: {
      gu: 'અંદર રહો, ઉપરના માળે રહો, પાણીથી દૂર રહો',
      en: 'Stay in, stay upstairs, stay out of the water',
    },
    Icon: WavesIcon,
    vietnam: true,
    steps: [
      {
        gu: 'પૂરના પાણીમાં ક્યારેય ચાલીને કે ગાડીમાં ન જાઓ. તેમાં ખુલ્લી ગટર અને વીજળીના તાર છુપાયેલા હોય છે.',
        en: 'Never walk or drive through flood water. It hides open drains and electric wires.',
      },
      {
        gu: 'હોટેલમાં, ઉપરના માળે રહો, અને હોટેલના લોકો કહે તેમ કરો.',
        en: 'Stay in the hotel, on an upper floor, and do what the hotel staff say.',
      },
      {
        gu: 'ફોન ચાર્જ રાખો. પાવર બૅન્ક, પાણી, જમવાનું અને રોકડ હાથવગાં રાખો.',
        en: 'Keep the phones charged, with power banks, water, food and cash at hand.',
      },
      {
        gu: 'જોખમ હોય, તો બચાવ માટે ૧૧૪, કે ઍમ્બ્યુલન્સ માટે ૧૧૫ પર ફોન કરો.',
        en: 'In danger, call 114 for rescue, or 115 for an ambulance.',
      },
    ],
    links: [
      {
        kind: 'call',
        number: '114',
        words: { gu: 'બચાવ અને ફાયર બ્રિગેડ', en: 'Rescue and fire brigade' },
        Icon: FlameIcon,
      },
      {
        kind: 'call',
        number: '115',
        words: { gu: 'ઍમ્બ્યુલન્સ', en: 'Ambulance' },
        Icon: AmbulanceIcon,
      },
    ],
    planner: [
      {
        gu: 'દરરોજ સવારે હોટેલમાં હવામાનની ચેતવણી અને રસ્તા વિશે પૂછો.',
        en: 'Each morning, ask the hotel about weather warnings and the roads.',
      },
      {
        gu: 'ઍરપોર્ટ જતાં પહેલાં એરલાઇન પાસે ફ્લાઇટ તપાસો.',
        en: 'Check the flight with the airline before leaving for the airport.',
      },
      {
        gu: 'હવામાનને કારણે રદ થયેલી ટૂરના પૈસા ઘણી વાર પાછા મળે છે. જ્યાંથી બુક કરી ત્યાં લેખિતમાં માગો.',
        en: 'Tours called off for weather are often refunded. Ask in writing, wherever it was booked.',
      },
    ],
  },
  {
    id: 'road',
    gu: 'રસ્તો બંધ',
    en: 'Road closed',
    about: {
      gu: 'ધુમ્મસ, ભેખડ ધસી પડે કે રસ્તાનું કામ',
      en: 'Fog, a landslide or roadworks',
    },
    Icon: RoadBlockIcon,
    steps: [
      {
        gu: 'ગાડીમાં કે કૅફેમાં રહો, રસ્તાની બાજુએ ક્યારેય નહીં.',
        en: 'Wait in the car or a café, never by the roadside.',
      },
      {
        gu: 'પહાડી રસ્તે ગાડીમાં ગરમ કપડાં, પાણી અને જમવાનું રાખો.',
        en: 'On mountain roads, keep warm clothes, water and food in the car.',
      },
      {
        gu: 'રાહ જોવી કે પાછા જવું, તે સાથે મળીને નક્કી કરો.',
        en: 'Decide together whether to wait or turn back.',
      },
    ],
    planner: [
      {
        gu: 'ડ્રાઇવર અને હોટેલને પૂછો કે કેટલો સમય લાગશે. પહાડી રસ્તે ગાઢ ધુમ્મસમાં આગળ ન વધો.',
        en: "Ask the driver and the hotel how long it may take. Don't push on in thick fog on mountain roads.",
      },
      {
        gu: 'આગળની હોટેલને જણાવો કે મોડું થશે.',
        en: "Tell the next hotel you'll be late.",
      },
      {
        only: 'vietnam',
        gu: 'હનોઈ અને સાપા વચ્ચે રસ્તો બંધ હોય, તો લાઓ કાઈ સુધીની ટ્રેન બીજો રસ્તો છે.',
        en: 'If the road between Hanoi and Sapa is shut, the train to Lao Cai is another way.',
      },
      {
        gu: 'દિવસ બગડે, તો એ દિવસનો બીજો પ્લાન અપનાવો, અને વીમા માટે રસીદો રાખો.',
        en: "If the day is lost, switch to that day's backup plan, and keep receipts for the insurance.",
      },
    ],
  },
  {
    id: 'cable-car',
    gu: 'કેબલ કાર બંધ',
    en: 'Cable car closed',
    about: {
      gu: 'બા ના હિલ્સ કે ફાનસીપાન, પવન કે ધુમ્મસમાં',
      en: 'Ba Na Hills or Fansipan, in wind or fog',
    },
    Icon: CableCarIcon,
    vietnam: true,
    steps: [
      {
        gu: 'ચિંતા ન કરો. એક જણ પૂછે ત્યાં સુધી અંદર, ગરમ જગ્યાએ રાહ જુઓ.',
        en: "Don't worry. Wait inside, somewhere warm, while one person asks.",
      },
      {
        gu: 'અજાણ્યા લોકો બીજી સવારી કે બીજો રસ્તો બતાવે, તો તેમની સાથે ન જાઓ.',
        en: "Don't go with strangers who offer another ride or another way up.",
      },
    ],
    planner: [
      {
        gu: 'પૂછો કે આજે ફરી ચાલુ થશે કે નહીં. ભારે પવન કે તોફાનમાં કેબલ કાર બંધ રહે છે, અને ધુમ્મસમાં ઉપરથી કંઈ દેખાતું નથી.',
        en: 'Ask whether it reopens today. Cable cars stop in strong wind or storms, and in fog there is nothing to see at the top.',
      },
      {
        gu: 'જ્યાંથી બુક કરી ત્યાં કે ટિકિટ બારી પર પૈસા પાછા કે બીજી તારીખ માંગો.',
        en: 'Ask for a refund or another date, where it was booked or at the ticket desk.',
      },
      {
        gu: 'એ જ શહેરમાં બીજા સાફ દિવસે જાઓ, અને આજનો બીજો પ્લાન અપનાવો.',
        en: "Go on another clear day in the same city, and switch to today's backup plan.",
      },
    ],
  },
  {
    id: 'tour',
    gu: 'ટૂર રદ થઈ',
    en: 'Tour cancelled',
    about: {
      gu: 'પૈસા પાછા, બીજી તારીખ કે બીજો પ્લાન',
      en: 'A refund, another date or the backup plan',
    },
    Icon: TicketIcon,
    steps: [
      {
        gu: 'હોટેલમાં આરામ કરો, ત્યાં સુધી એક જણ દિવસ ગોઠવે.',
        en: 'Rest at the hotel, while one person sorts out the day.',
      },
    ],
    planner: [
      {
        gu: 'રદ થયાનું લેખિતમાં લો, એપમાં કે મેસેજથી.',
        en: 'Get the cancellation in writing, in the app or by message.',
      },
      {
        gu: 'પૂરા પૈસા પાછા કે બીજી તારીખ માંગો. હવામાનને કારણે રદ થાય, તો ઘણી વાર પૈસા પાછા મળે છે.',
        en: 'Ask for a full refund or another date. Cancellations for weather are often refunded.',
      },
      {
        gu: 'એ દિવસનો બીજો પ્લાન અપનાવો.',
        en: "Switch to that day's backup plan.",
      },
    ],
  },
];

/** Whether a card, step or guide belongs on this trip. */
function fits(only: Step['only'], vietnam: boolean): boolean {
  return only === undefined || (only === 'vietnam') === vietnam;
}

/** The cards are in Vietnamese, so other trips get the rest of the links. */
function linksFor(links: readonly GuideLink[], vietnam: boolean): GuideLink[] {
  return links.filter((link) => vietnam || link.kind !== 'card');
}

/** The guides for this trip, each with only the steps and links that apply there. */
export function guidesFor(vietnam: boolean): Guide[] {
  return GUIDES.filter((guide) => vietnam || guide.vietnam !== true).map((guide) => ({
    ...guide,
    steps: guide.steps.filter((step) => fits(step.only, vietnam)),
    ...(guide.links ? { links: linksFor(guide.links, vietnam) } : {}),
    ...(guide.planner ? { planner: guide.planner.filter((step) => fits(step.only, vietnam)) } : {}),
  }));
}

export function findGuide(id: string, vietnam: boolean): Guide | undefined {
  return guidesFor(vietnam).find((guide) => guide.id === id);
}

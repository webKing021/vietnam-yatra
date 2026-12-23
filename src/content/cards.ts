import type { ComponentType } from 'preact';
import type { Words } from '../lib/language';
import { FOOD_CARDS } from './food';
import { HELP_CARDS } from './help';
import {
  BillIcon,
  CameraIcon,
  CarsickIcon,
  ChilliIcon,
  DishCheckIcon,
  FoodIcon,
  HotelIcon,
  HotWaterIcon,
  KettleIcon,
  LiftIcon,
  MenuIcon,
  MicrowaveIcon,
  PassportIcon,
  PharmacyIcon,
  PriceIcon,
  ShirtIcon,
  ShowerIcon,
  SlowIcon,
  SnowflakeIcon,
  TaxiIcon,
  TiffinIcon,
  ToiletIcon,
  WalkIcon,
} from '../components/Icons';

/**
 * What an answer means for the family, shown by colour and symbol as well as words:
 * - yes: go ahead (green tick)
 * - no: don't (red cross)
 * - check: not settled yet, so don't go ahead (amber question mark)
 * - info: neither yes nor no, such as a time or a way to go (blue clock, or an arrow)
 */
export type Tone = 'yes' | 'no' | 'check' | 'info';

export const ANSWER_COLOURS: Record<Tone, { colour: string; onColour: string }> = {
  yes: { colour: '#1B6E38', onColour: '#FFF8EA' },
  no: { colour: '#B3261E', onColour: '#FFF8EA' },
  check: { colour: '#F0A81C', onColour: '#1D1A16' },
  info: { colour: '#1C4D8C', onColour: '#FFF8EA' },
};

/** Which way to go, drawn as one huge arrow on the answer. */
export type Arrow = 'ahead' | 'left' | 'right' | 'up' | 'down';

/** One button a local can tap, and what the family then sees. */
export interface Answer {
  /** Short, for the address: /show/dish?a=none */
  id: string;
  /** What the local taps, in Vietnamese. */
  vi: string;
  tone: Tone;
  /** For "where is…?" answers: the way to go. */
  arrow?: Arrow;
  /** A symbol in place of the tone's, where a tick or cross would mislead. */
  mark?: ComponentType;
  /** The answer in large words, in the family's language. */
  result: Words;
  /** What to do next. */
  next: Words;
  /** Another card that helps with the next step, opened with one tap. */
  card?: string;
}

/** A word to look for on a sign, with what it means. */
export interface SignWord {
  vi: string;
  gu: string;
  en: string;
}

export type Group = 'food' | 'out' | 'car' | 'hotel';

/** The Show screen's headings, in order. Food comes first. */
export const GROUPS: readonly ({ id: Group } & Words)[] = [
  { id: 'food', gu: 'ખાવાનું', en: 'Food' },
  { id: 'out', gu: 'બહાર ફરતાં', en: 'Out and about' },
  { id: 'car', gu: 'ગાડીમાં', en: 'In the car' },
  { id: 'hotel', gu: 'હોટેલમાં', en: 'At the hotel' },
];

/** Where a driver should take the family, written for the driver. */
export interface Address {
  /** The name on the sign. */
  name: string;
  /** The street address, then the area, in Vietnamese. */
  lines: readonly string[];
  /** A number the driver can call if they can't find it. */
  phone?: string;
}

/** A card that fills the phone, for a local to read. */
export interface Card {
  id: string;
  gu: string;
  en: string;
  /** The sentence a local reads. */
  vi: string;
  viDetail?: string;
  /** A question for the local, after the sentence, when the card has answers. */
  question?: string;
  answers?: readonly Answer[];
  /** A note for the family, shown small under the meaning. */
  note?: Words;
  /** Words on signs that lead there, shown with an arrow answer. */
  lookFor?: readonly SignWord[];
  /** For a driver: where to go, shown large under the sentence. */
  address?: Address;
  /** A number pad the local types a price on, instead of answer buttons. */
  pad?: boolean;
  /** For the family, at the top of the card: this can be serious, so don't wait. */
  urgent?: Words;
  /** The "I'm lost" card, which shows the family's own numbers. */
  lost?: boolean;
  /** The medicine card, which shows one of the family's medicines. */
  medicine?: boolean;
  colour: string;
  onColour: string;
  Icon: ComponentType;
}

/** A card on the Show screen, under one of its headings. */
export interface ShowCard extends Card {
  group: Group;
}

/** "Take me to the hotel", which shows today's hotel. */
export const HOTEL_CARD_ID = 'hotel';

/** Shown above the answer buttons, so the local knows to tap one. */
export const TAP_AN_ANSWER = 'Xin bấm vào câu trả lời.';

/** The Vietnamese on the price pad. */
export const PRICE_PAD = {
  ask: 'Vui lòng nhập giá vào đây.',
  done: 'Xong',
  delete: 'Xóa',
  /** Shown when Done is tapped on less than 1.000 đ, which no price is. */
  tooSmall: 'Vui lòng nhập đủ giá, ví dụ 50.000 (không phải 50).',
} as const;

const SHOW_AGAIN: Words = {
  gu: 'ન મળે, તો રસ્તામાં કાર્ડ ફરી બતાવો.',
  en: "If you can't find it, show the card again on the way.",
};

/**
 * The answers to "where is…?": straight ahead, left, right and, inside a building,
 * upstairs and downstairs. The last answer says there isn't one.
 */
function directions(none: Answer, floors: boolean): readonly Answer[] {
  const ways: Answer[] = [
    {
      id: 'ahead',
      vi: 'Đi thẳng',
      tone: 'info',
      arrow: 'ahead',
      result: { gu: 'સીધા જાઓ', en: 'Straight ahead' },
      next: SHOW_AGAIN,
    },
    {
      id: 'left',
      vi: 'Bên trái',
      tone: 'info',
      arrow: 'left',
      result: { gu: 'ડાબી બાજુ', en: 'On the left' },
      next: SHOW_AGAIN,
    },
    {
      id: 'right',
      vi: 'Bên phải',
      tone: 'info',
      arrow: 'right',
      result: { gu: 'જમણી બાજુ', en: 'On the right' },
      next: SHOW_AGAIN,
    },
  ];
  if (floors) {
    ways.push(
      {
        id: 'up',
        vi: 'Ở tầng trên',
        tone: 'info',
        arrow: 'up',
        result: { gu: 'ઉપરના માળે', en: 'Upstairs' },
        next: SHOW_AGAIN,
      },
      {
        id: 'down',
        vi: 'Ở tầng dưới',
        tone: 'info',
        arrow: 'down',
        result: { gu: 'નીચેના માળે', en: 'Downstairs' },
        next: SHOW_AGAIN,
      },
    );
  }
  return [...ways, none];
}

const WAIT_IN_ROOM: Words = { gu: 'રૂમમાં રાહ જુઓ.', en: 'Wait in your room.' };

const LAUNDRY_READY: Words = {
  gu: 'આ હોટેલ છોડો તે પહેલાં મળી જશે, તે જોઈ લો. ભાવ આગળના કાર્ડથી પૂછો.',
  en: 'Check that this is before you leave this hotel. Ask the price with the next card.',
};

export const CARDS: readonly ShowCard[] = [
  {
    id: 'vegetarian',
    group: 'food',
    gu: 'શાકાહારી ભોજન',
    en: 'Vegetarian food',
    vi: 'Gia đình chúng tôi ăn chay trường.',
    viDetail:
      'Không ăn thịt, cá, hải sản, trứng, nước mắm, mắm tôm, dầu hào, nước dùng thịt, mỡ lợn. Hành, tỏi thì được.',
    question: 'Ở đây có thể nấu món chay cho chúng tôi không?',
    answers: [
      {
        id: 'yes',
        vi: 'Được',
        tone: 'yes',
        result: { gu: 'હા, બનાવી આપશે', en: 'Yes, they can cook for you' },
        next: {
          gu: 'ઑર્ડર આપો. વાનગી આવે ત્યારે આગળનું કાર્ડ બતાવીને પૂછો.',
          en: 'Order. When a dish comes, ask with the next card.',
        },
        card: 'dish',
      },
      {
        id: 'few',
        vi: 'Chỉ có vài món',
        tone: 'check',
        result: { gu: 'થોડી જ વાનગીઓ બને છે', en: 'Only a few dishes' },
        next: {
          gu: 'આગળનું કાર્ડ બતાવો, એટલે તેઓ મેનુમાં એ વાનગીઓ બતાવશે.',
          en: 'Show the next card, so they point to those dishes on the menu.',
        },
        card: 'menu',
      },
      {
        id: 'no',
        vi: 'Không được',
        tone: 'no',
        result: { gu: 'ના, અહીં નહીં બને', en: "No, they can't" },
        next: {
          gu: 'બીજી જગ્યાએ જાઓ. શાકાહારી બોર્ડ કેવું હોય, તે "ખાવાનું"માં જુઓ.',
          en: 'Go somewhere else. The Food screen shows the vegetarian signs to look for.',
        },
      },
    ],
    colour: '#0F5C4A',
    onColour: '#FFF8EA',
    Icon: FoodIcon,
  },
  {
    id: 'dish',
    group: 'food',
    gu: 'આમાં માંસ કે ઈંડું છે?',
    en: 'Meat or egg in this dish?',
    vi: 'Món này có thịt, cá, hải sản, trứng, nước mắm hoặc nước dùng thịt không?',
    answers: [
      {
        id: 'none',
        vi: 'Không có',
        tone: 'yes',
        result: { gu: 'ખાઈ શકાય', en: 'Safe to eat' },
        next: {
          gu: 'તેમાં માંસ, માછલી, ઈંડું કે ફિશ સૉસ નથી.',
          en: 'No meat, fish, egg or fish sauce in it.',
        },
      },
      {
        id: 'has',
        vi: 'Có',
        tone: 'no',
        result: { gu: 'ન ખાશો', en: "Don't eat it" },
        next: {
          gu: 'તેમાં માંસ, માછલી, ઈંડું કે ફિશ સૉસ છે. બીજી વાનગી પસંદ કરો.',
          en: 'It has meat, fish, egg or fish sauce. Choose another dish.',
        },
      },
      {
        id: 'unsure',
        vi: 'Không chắc',
        tone: 'check',
        result: { gu: 'ખાતરી નથી, ન ખાશો', en: "Not sure, so don't eat it" },
        next: {
          gu: 'બીજી વાનગી પસંદ કરો, અથવા સાથે લાવેલું ખાવાનું ખાઓ.',
          en: 'Choose another dish, or eat the food you brought.',
        },
      },
    ],
    colour: '#0F5C4A',
    onColour: '#FFF8EA',
    Icon: DishCheckIcon,
  },
  {
    id: 'menu',
    group: 'food',
    gu: 'મેનુમાં શાકાહારી વાનગી બતાવો',
    en: 'Point to vegetarian dishes',
    vi: 'Xin chỉ cho chúng tôi các món chay trong thực đơn.',
    note: {
      gu: 'તેઓ મેનુમાં આંગળીથી બતાવશે. શાકાહારી કંઈ ન હોય, તો બટન દબાવશે.',
      en: "They'll point on the menu, or tap the button if there's nothing vegetarian.",
    },
    answers: [
      {
        id: 'none',
        vi: 'Không có món chay',
        tone: 'no',
        result: { gu: 'અહીં શાકાહારી નથી', en: 'Nothing vegetarian here' },
        next: {
          gu: 'બીજી જગ્યાએ જાઓ, અથવા સાથે લાવેલું ખાવાનું અહીં ખાવા માટે પૂછો.',
          en: 'Go somewhere else, or ask to eat the food you brought here.',
        },
        card: 'own-food',
      },
    ],
    colour: '#0F5C4A',
    onColour: '#FFF8EA',
    Icon: MenuIcon,
  },
  {
    id: 'own-food',
    group: 'food',
    gu: 'અમારું ખાવાનું ખાઈ શકીએ?',
    en: 'May we eat our own food?',
    vi: 'Chúng tôi có thể ăn đồ ăn tự mang theo ở đây không?',
    viDetail: 'Chúng tôi sẽ gọi đồ uống.',
    answers: [
      {
        id: 'yes',
        vi: 'Được',
        tone: 'yes',
        result: { gu: 'હા, અહીં ખાઈ શકાય', en: 'Yes, you can eat it here' },
        next: {
          gu: 'કંઈક પીવાનું મંગાવો. ગરમ પાણી જોઈએ, તો આગળનું કાર્ડ બતાવો.',
          en: 'Order some drinks. If you need hot water, show the next card.',
        },
        card: 'water',
      },
      {
        id: 'no',
        vi: 'Không được',
        tone: 'no',
        result: { gu: 'ના, અહીં નહીં', en: 'No, not here' },
        next: { gu: 'બીજી જગ્યાએ ખાઓ.', en: 'Eat somewhere else.' },
      },
    ],
    colour: '#0E6E78',
    onColour: '#FFF8EA',
    Icon: TiffinIcon,
  },
  {
    id: 'water',
    group: 'food',
    gu: 'ઊકળતું પાણી',
    en: 'Boiling water',
    vi: 'Xin cho chúng tôi nước sôi.',
    viDetail: 'Để hâm nóng đồ ăn chúng tôi mang theo.',
    answers: [
      {
        id: 'yes',
        vi: 'Được',
        tone: 'yes',
        result: { gu: 'હા, લાવી આપશે', en: "Yes, they'll bring it" },
        next: {
          gu: 'બંધ પાઉચ ગરમ પાણીમાં મૂકો, પેકેટ પર લખ્યું હોય એટલી વાર.',
          en: 'Put the sealed pouch in the hot water for as long as its packet says.',
        },
      },
      {
        id: 'paid',
        vi: 'Được, nhưng có tính tiền',
        tone: 'check',
        result: { gu: 'હા, પણ પૈસા લાગશે', en: 'Yes, but it costs money' },
        next: {
          gu: 'પહેલાં આગળના કાર્ડથી ભાવ પૂછો.',
          en: 'Ask the price first, with the next card.',
        },
        card: 'price',
      },
      {
        id: 'no',
        vi: 'Không có',
        tone: 'no',
        result: { gu: 'અહીં ગરમ પાણી નથી', en: 'No boiling water here' },
        next: {
          gu: 'હોટેલમાં પૂછો, અથવા સર્કલ કે જેવી દુકાનમાં. ત્યાં ઘણી વાર ગરમ પાણી મળે છે.',
          en: 'Ask at the hotel, or at a convenience store such as Circle K. They often have hot water.',
        },
      },
    ],
    colour: '#0E6E78',
    onColour: '#FFF8EA',
    Icon: HotWaterIcon,
  },
  {
    id: 'microwave',
    group: 'food',
    gu: 'માઇક્રોવેવમાં ગરમ કરો',
    en: 'Heat this in a microwave',
    vi: 'Xin hâm nóng món này bằng lò vi sóng.',
    viDetail: 'Xin dùng một cái đĩa sạch. Đây là đồ chay.',
    answers: [
      {
        id: 'yes',
        vi: 'Được',
        tone: 'yes',
        result: { gu: 'હા, ગરમ કરી આપશે', en: "Yes, they'll heat it" },
        next: {
          gu: 'ખાવાનું આપો. સાફ ડિશમાં પાછું આવે, તે જોજો.',
          en: 'Hand over the food. Check it comes back on a clean plate.',
        },
      },
      {
        id: 'no',
        vi: 'Không có lò vi sóng',
        tone: 'no',
        result: { gu: 'માઇક્રોવેવ નથી', en: 'No microwave' },
        next: {
          gu: 'આગળના કાર્ડથી ઊકળતું પાણી માગો.',
          en: 'Ask for boiling water instead, with the next card.',
        },
        card: 'water',
      },
    ],
    colour: '#0E6E78',
    onColour: '#FFF8EA',
    Icon: MicrowaveIcon,
  },
  {
    id: 'chilli',
    group: 'food',
    gu: 'મરચું, લીંબુ, મીઠું',
    en: 'Chilli, lime and salt',
    vi: 'Xin cho thêm ớt, chanh và muối.',
    colour: '#0F5C4A',
    onColour: '#FFF8EA',
    Icon: ChilliIcon,
  },
  {
    id: 'bill',
    group: 'food',
    gu: 'બિલ લાવો',
    en: 'The bill, please',
    vi: 'Xin tính tiền.',
    colour: '#0F5C4A',
    onColour: '#FFF8EA',
    Icon: BillIcon,
  },
  {
    id: 'toilet',
    group: 'out',
    gu: 'ટોઇલેટ ક્યાં છે?',
    en: 'Where is the toilet?',
    vi: 'Nhà vệ sinh ở đâu ạ?',
    answers: directions(
      {
        id: 'none',
        vi: 'Không có',
        tone: 'no',
        result: { gu: 'અહીં ટોઇલેટ નથી', en: "There isn't one here" },
        next: {
          gu: 'નજીકના કાફે, હોટેલ કે મૉલમાં પૂછો.',
          en: 'Ask at a café, hotel or shopping mall nearby.',
        },
      },
      true,
    ),
    lookFor: [
      { vi: 'Nam', gu: 'પુરુષ', en: 'Men' },
      { vi: 'Nữ', gu: 'સ્ત્રી', en: 'Women' },
      { vi: 'WC', gu: 'ટોઇલેટ', en: 'Toilet' },
    ],
    colour: '#1E4F8A',
    onColour: '#FFF8EA',
    Icon: ToiletIcon,
  },
  {
    id: 'lift',
    group: 'out',
    gu: 'લિફ્ટ ક્યાં છે?',
    en: 'Where is the lift?',
    vi: 'Thang máy ở đâu ạ?',
    viDetail: 'Chúng tôi có người lớn tuổi.',
    answers: directions(
      {
        id: 'none',
        vi: 'Không có thang máy',
        tone: 'no',
        result: { gu: 'અહીં લિફ્ટ નથી', en: 'No lift here' },
        next: {
          gu: 'ધીમે ધીમે સીડી ચડો, વચ્ચે આરામ કરતાં.',
          en: 'Take the stairs slowly, with rests on the way.',
        },
      },
      true,
    ),
    lookFor: [{ vi: 'Thang máy', gu: 'લિફ્ટ', en: 'Lift' }],
    colour: '#1E4F8A',
    onColour: '#FFF8EA',
    Icon: LiftIcon,
  },
  {
    id: 'photo',
    group: 'out',
    gu: 'અમારો ફોટો પાડશો?',
    en: 'Please take our photo',
    vi: 'Xin chụp giúp chúng tôi một tấm ảnh.',
    viDetail: 'Xin chụp cả cảnh phía sau.',
    note: {
      gu: 'કાર્ડ બતાવો, પછી કૅમેરા ખોલીને ફોન આપો.',
      en: 'Show the card, then open the camera and hand over the phone.',
    },
    colour: '#1E4F8A',
    onColour: '#FFF8EA',
    Icon: CameraIcon,
  },
  {
    id: 'pharmacy',
    group: 'out',
    gu: 'દવાની દુકાન ક્યાં છે?',
    en: 'Where is a pharmacy?',
    vi: 'Hiệu thuốc gần nhất ở đâu ạ?',
    answers: directions(
      {
        id: 'none',
        vi: 'Không có ở gần đây',
        tone: 'no',
        result: { gu: 'નજીકમાં નથી', en: 'None nearby' },
        next: {
          gu: 'હોટેલમાં પૂછો. ગંભીર લાગે, તો "મદદ" ખોલો.',
          en: 'Ask at the hotel. If it feels serious, open Help.',
        },
      },
      false,
    ),
    lookFor: [
      { vi: 'Nhà thuốc', gu: 'દવાની દુકાન', en: 'Pharmacy' },
      { vi: 'Hiệu thuốc', gu: 'દવાની દુકાન', en: 'Pharmacy' },
    ],
    colour: '#1E4F8A',
    onColour: '#FFF8EA',
    Icon: PharmacyIcon,
  },
  {
    id: 'walking',
    group: 'out',
    gu: 'બહુ ચાલવાનું છે?',
    en: 'Lots of walking or steps?',
    vi: 'Ở đó có phải đi bộ nhiều không ạ?',
    viDetail: 'Có phải leo nhiều bậc thang không? Chúng tôi có người lớn tuổi.',
    answers: [
      {
        id: 'little',
        vi: 'Không nhiều',
        tone: 'yes',
        result: { gu: 'બહુ ચાલવાનું નથી', en: 'Not much walking' },
        next: { gu: 'જઈ શકાય. પાણી સાથે રાખો.', en: 'Fine to go. Take water.' },
      },
      {
        id: 'some',
        vi: 'Khá nhiều',
        tone: 'check',
        result: { gu: 'ઠીક ઠીક ચાલવાનું છે', en: 'Quite a lot of walking' },
        next: {
          gu: 'ધીમે ચાલો અને વચ્ચે આરામ કરો. થાકી જાઓ તો પાછા વળો.',
          en: 'Go slowly and rest on the way. Turn back if you get tired.',
        },
      },
      {
        id: 'lots',
        vi: 'Rất nhiều, nhiều bậc thang',
        tone: 'no',
        result: { gu: 'બહુ ચાલવાનું અને પગથિયાં છે', en: 'A lot of walking and steps' },
        next: {
          gu: 'ન જવાનું વિચારો, અથવા ગાડી કે કેબલ કાર છે કે નહીં તે પૂછો.',
          en: "Think about skipping it, or ask if there's a buggy or cable car.",
        },
      },
      {
        id: 'ride',
        vi: 'Có xe điện hoặc cáp treo',
        tone: 'yes',
        result: { gu: 'ગાડી કે કેબલ કાર છે', en: "There's a buggy or cable car" },
        next: {
          gu: 'તે ક્યાંથી ઊપડે છે તે પૂછો. ભાવ આગળના કાર્ડથી પૂછો.',
          en: 'Ask where it starts, and the price with the next card.',
        },
        card: 'price',
      },
    ],
    colour: '#1E4F8A',
    onColour: '#FFF8EA',
    Icon: WalkIcon,
  },
  {
    id: 'price',
    group: 'out',
    gu: 'કેટલા પૈસા?',
    en: 'How much?',
    vi: 'Bao nhiêu tiền?',
    viDetail: PRICE_PAD.ask,
    pad: true,
    note: {
      gu: 'ફોન વેચનારને આપો. તેઓ ભાવ લખશે, પછી તમને રૂપિયામાં દેખાશે.',
      en: 'Hand the phone to the seller. They type the price, then you see it in rupees.',
    },
    colour: '#F0A81C',
    onColour: '#1D1A16',
    Icon: PriceIcon,
  },
  {
    id: 'carsick',
    group: 'car',
    gu: 'ઊલટી જેવું થાય છે, ગાડી રોકો',
    en: 'Carsick, please stop',
    vi: 'Tôi bị say xe. Xin dừng xe một chút.',
    answers: [
      {
        id: 'now',
        vi: 'Dừng ngay',
        tone: 'yes',
        result: { gu: 'હમણાં રોકે છે', en: "They're stopping now" },
        next: {
          gu: 'ધીમેથી ઊતરો, તાજી હવા લો અને થોડું પાણી પીઓ.',
          en: 'Get out slowly, breathe fresh air and sip some water.',
        },
      },
      {
        id: 'soon',
        vi: 'Vài phút nữa',
        tone: 'info',
        result: { gu: 'થોડી મિનિટમાં રોકશે', en: 'Stopping in a few minutes' },
        next: {
          gu: 'સલામત જગ્યાએ રોકશે. ત્યાં સુધી દૂર સામે જુઓ અને બારી ખોલો.',
          en: "They'll stop somewhere safe. Until then, look far ahead and open a window.",
        },
      },
    ],
    colour: '#5A2E6E',
    onColour: '#FFF8EA',
    Icon: CarsickIcon,
  },
  {
    id: 'slower',
    group: 'car',
    gu: 'ધીમે ચલાવો',
    en: 'Please drive slower',
    vi: 'Xin lái chậm hơn.',
    viDetail: 'Chúng tôi có người lớn tuổi.',
    colour: '#5A2E6E',
    onColour: '#FFF8EA',
    Icon: SlowIcon,
  },
  {
    id: 'hotel',
    group: 'car',
    gu: 'હોટેલ પર લઈ જાઓ',
    en: 'Take me to the hotel',
    vi: 'Xin đưa tôi về khách sạn này.',
    colour: '#5A2E6E',
    onColour: '#FFF8EA',
    Icon: HotelIcon,
  },
  {
    id: 'meter',
    group: 'car',
    gu: 'મીટર ચાલુ કરો',
    en: 'Turn on the meter',
    vi: 'Xin bật đồng hồ tính tiền.',
    answers: [
      {
        id: 'yes',
        vi: 'Được',
        tone: 'yes',
        result: { gu: 'હા, મીટર ચાલુ છે', en: 'Yes, the meter is on' },
        next: { gu: 'રસ્તામાં મીટર જોતા રહો.', en: 'Keep an eye on the meter as you go.' },
      },
      {
        id: 'fixed',
        vi: 'Giá cố định',
        tone: 'check',
        result: { gu: 'નક્કી ભાડું', en: 'A fixed price' },
        next: {
          gu: 'બેસતાં પહેલાં આગળના કાર્ડથી ભાડું નક્કી કરો.',
          en: 'Agree the price before you get in, with the next card.',
        },
        card: 'price',
      },
      {
        id: 'no',
        vi: 'Không',
        tone: 'no',
        result: { gu: 'આ ટૅક્સી ન લો', en: "Don't take this taxi" },
        next: {
          gu: 'બીજી ટૅક્સી લો, અથવા ગ્રેબ બુક કરો.',
          en: 'Take another taxi, or book a Grab.',
        },
      },
    ],
    colour: '#5A2E6E',
    onColour: '#FFF8EA',
    Icon: TaxiIcon,
  },
  {
    id: 'kettle',
    group: 'hotel',
    gu: 'રૂમ માટે કીટલી',
    en: 'A kettle for our room',
    vi: 'Xin cho phòng chúng tôi một ấm siêu tốc.',
    viDetail: 'Để đun nước nóng.',
    answers: [
      {
        id: 'bring',
        vi: 'Sẽ mang lên',
        tone: 'yes',
        result: { gu: 'લાવી આપશે', en: "They'll bring one up" },
        next: {
          gu: 'પાણી ઉકાળીને સાથે લાવેલું ખાવાનું ગરમ કરો.',
          en: 'Boil water in it to heat the food you brought.',
        },
      },
      {
        id: 'room',
        vi: 'Có sẵn trong phòng',
        tone: 'yes',
        result: { gu: 'રૂમમાં જ છે', en: "There's one in your room" },
        next: {
          gu: 'કબાટ, ખાનામાં કે ફ્રિજ પાસે જુઓ.',
          en: 'Look in the cupboard, a drawer or near the fridge.',
        },
      },
      {
        id: 'none',
        vi: 'Không có',
        tone: 'no',
        result: { gu: 'કીટલી નથી', en: 'No kettle' },
        next: {
          gu: 'આગળના કાર્ડથી ઊકળતું પાણી માગો.',
          en: 'Ask for boiling water instead, with the next card.',
        },
        card: 'water',
      },
    ],
    colour: '#A8461A',
    onColour: '#FFF8EA',
    Icon: KettleIcon,
  },
  {
    id: 'cold',
    group: 'hotel',
    gu: 'રૂમ બહુ ઠંડો છે',
    en: 'Our room is too cold',
    vi: 'Phòng chúng tôi lạnh quá.',
    viDetail: 'Xin cho thêm chăn hoặc máy sưởi.',
    answers: [
      {
        id: 'bring',
        vi: 'Sẽ mang lên',
        tone: 'yes',
        result: { gu: 'લાવી આપશે', en: "They'll bring it up" },
        next: WAIT_IN_ROOM,
      },
      {
        id: 'none',
        vi: 'Không có',
        tone: 'no',
        result: { gu: 'વધારે કંઈ નથી', en: 'Nothing extra' },
        next: {
          gu: 'ગરમ કપડાં અને મોજાં પહેરીને સૂઓ. બારીઓ બંધ રાખો.',
          en: 'Sleep in warm layers and socks, and keep the windows shut.',
        },
      },
    ],
    colour: '#A8461A',
    onColour: '#FFF8EA',
    Icon: SnowflakeIcon,
  },
  {
    id: 'shower',
    group: 'hotel',
    gu: 'રૂમમાં ગરમ પાણી નથી',
    en: 'No hot water in our room',
    vi: 'Phòng chúng tôi không có nước nóng.',
    answers: [
      {
        id: 'switch',
        vi: 'Bật bình nóng lạnh rồi chờ một lúc',
        tone: 'info',
        result: { gu: 'ગીઝર ચાલુ કરીને રાહ જુઓ', en: 'Turn on the water heater, then wait' },
        next: {
          gu: 'તેની સ્વિચ ઘણી વાર બાથરૂમના દરવાજા પાસે હોય છે. પાણી ગરમ થતાં થોડી વાર લાગે છે.',
          en: 'Its switch is often by the bathroom door. The water takes a while to heat.',
        },
      },
      {
        id: 'fix',
        vi: 'Sẽ có người lên sửa',
        tone: 'yes',
        result: { gu: 'કોઈ રિપેર કરવા આવશે', en: 'Someone will come to fix it' },
        next: WAIT_IN_ROOM,
      },
    ],
    colour: '#A8461A',
    onColour: '#FFF8EA',
    Icon: ShowerIcon,
  },
  {
    id: 'laundry',
    group: 'hotel',
    gu: 'કપડાં ધોવડાવવા છે',
    en: 'Laundry, please',
    vi: 'Xin giặt giúp chúng tôi số đồ này.',
    question: 'Khi nào xong ạ?',
    answers: [
      {
        id: 'tonight',
        vi: 'Tối nay',
        tone: 'info',
        result: { gu: 'આજે રાત્રે મળશે', en: 'Ready tonight' },
        next: LAUNDRY_READY,
        card: 'price',
      },
      {
        id: 'morning',
        vi: 'Sáng mai',
        tone: 'info',
        result: { gu: 'કાલે સવારે મળશે', en: 'Ready tomorrow morning' },
        next: LAUNDRY_READY,
        card: 'price',
      },
      {
        id: 'afternoon',
        vi: 'Chiều mai',
        tone: 'info',
        result: { gu: 'કાલે બપોર પછી મળશે', en: 'Ready tomorrow afternoon' },
        next: LAUNDRY_READY,
        card: 'price',
      },
      {
        id: 'no',
        vi: 'Không giặt được',
        tone: 'no',
        result: { gu: 'અહીં નહીં ધોવાય', en: "They can't wash them" },
        next: {
          gu: 'હોટેલના કાઉન્ટર પર પૂછો, અથવા નજીકની લૉન્ડ્રી શોધો.',
          en: 'Ask at reception, or find a laundry shop nearby.',
        },
      },
    ],
    colour: '#A8461A',
    onColour: '#FFF8EA',
    Icon: ShirtIcon,
  },
  {
    id: 'passports',
    group: 'hotel',
    gu: 'પાસપોર્ટ પાછા આપો',
    en: 'Our passports back, please',
    vi: 'Xin trả lại hộ chiếu cho chúng tôi.',
    answers: [
      {
        id: 'here',
        vi: 'Đây ạ',
        tone: 'yes',
        result: { gu: 'આ રહ્યા', en: 'Here they are' },
        next: {
          gu: 'દરેક પાસપોર્ટ ખોલીને જુઓ કે તમારો જ છે, અને બધા ગણો.',
          en: 'Open each one to check it is yours, and count them all.',
        },
      },
      {
        id: 'checkout',
        vi: 'Khi trả phòng',
        tone: 'info',
        result: { gu: 'રૂમ છોડતી વખતે મળશે', en: 'At check-out' },
        next: {
          gu: 'રૂમ છોડતી વખતે ફરી માગો. તેના વગર હોટેલ ન છોડો.',
          en: 'Ask again at check-out. Never leave the hotel without them.',
        },
      },
    ],
    colour: '#A8461A',
    onColour: '#FFF8EA',
    Icon: PassportIcon,
  },
];

/** Every card that can fill the phone: the Show cards, the Food cards and the Help cards. */
export const ALL_CARDS: readonly Card[] = [...CARDS, ...FOOD_CARDS, ...HELP_CARDS];

export function findCard(id: string | undefined): Card | undefined {
  return ALL_CARDS.find((card) => card.id === id);
}

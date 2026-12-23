import { CarIcon, PlateIcon } from '../components/Icons';
import type { Words } from '../lib/language';
import type { GuideCity } from '../lib/trip';
import type { Answer, Card } from './cards';

/** The cities the guide covers. */
export type City = GuideCity;

/**
 * A place to eat. Every detail was checked against several sources, listed in
 * docs/RESEARCH.md under "Places to eat", in late 2026. Places close and move, so call first.
 */
export interface Place {
  /** Short, for the driver card's address: /show/go-anjana */
  id: string;
  city: City;
  /** The name on the sign, as written there. */
  name: string;
  /** True only for places that cook no meat or fish at all. Any egg is in the note. */
  vegetarian: boolean;
  /** What kind of food, such as "Indian, Gujarati". */
  kind: Words;
  /** The street address, then the area, in Vietnamese, for the driver. */
  address: readonly string[];
  phone?: string;
  /** Opening hours, such as "10:00–22:00". */
  hours?: string;
  /** Which part of town it is in. */
  near: Words;
  /** Anything to know before going, such as what to ask for. */
  note?: Words;
}

/** Da Nang's ward was renamed in July 2025. Drivers may know either name. */
const DA_NANG_AREA = 'Phường Ngũ Hành Sơn (cũ: Mỹ An), Đà Nẵng';

/** Sapa's six central wards became one in July 2025, so every address is in it. */
const SAPA_AREA = 'Phường Sa Pa, Lào Cai';

const AN_THUONG: Words = {
  gu: 'અન થુઓંગ વિસ્તારમાં, મી ખે બીચ પાસે',
  en: 'In the An Thượng area, near Mỹ Khê beach',
};

const SAPA_TOWN: Words = { gu: 'સાપા શહેરમાં', en: 'In Sapa town' };

const ASK_EGG: Words = {
  gu: 'ઈંડા વગરનું માગો, ખાસ કરીને મીઠાઈ અને નાનમાં.',
  en: 'Ask for no egg, especially in sweets and naan.',
};

/** Restaurants, in order: fully vegetarian first, then those that also cook meat. */
export const PLACES: readonly Place[] = [
  {
    id: 'gujarat',
    city: 'da-nang',
    name: 'Gujarat Indian Restaurant 3',
    vegetarian: true,
    kind: {
      gu: 'ભારતીય, ગુજરાતી અને કાઠિયાવાડી થાળી, જૈન પણ',
      en: 'Indian: Gujarati and Kathiyawadi thalis, Jain too',
    },
    address: ['39-41 Đỗ Bá', DA_NANG_AREA],
    phone: '0395 528 747',
    hours: '8:00–23:00',
    near: AN_THUONG,
    note: ASK_EGG,
  },
  {
    id: 'anjana',
    city: 'da-nang',
    name: 'Anjana Pure Veg',
    vegetarian: true,
    kind: { gu: 'ભારતીય, જૈન પણ', en: 'Indian, Jain too' },
    address: ['07 An Thượng 20', DA_NANG_AREA],
    phone: '0905 841 069',
    near: AN_THUONG,
    note: { gu: 'લખીને કહે છે: ક્યારેય ઈંડું નહીં.', en: 'Says in writing: never any egg.' },
  },
  {
    id: 'loving-vegan',
    city: 'da-nang',
    name: 'Loving Vegan',
    vegetarian: true,
    kind: { gu: 'વિયેતનામી, પૂરેપૂરું વીગન', en: 'Vietnamese, fully vegan' },
    address: ['61 Lê Quang Đạo', DA_NANG_AREA],
    phone: '0934 969 461',
    hours: '9:00–21:00',
    near: AN_THUONG,
    note: {
      gu: 'ઈંડું, દૂધ કે ફિશ સૉસ નહીં. અમુક વાનગી માંસ જેવી દેખાય છે, પણ માંસ નથી.',
      en: "No egg, milk or fish sauce. Some dishes look like meat, but aren't.",
    },
  },
  {
    id: 'himalaya',
    city: 'da-nang',
    name: 'Himalaya Indian Restaurant',
    vegetarian: true,
    kind: { gu: 'ભારતીય, જૈન પણ', en: 'Indian, Jain too' },
    address: ['41 An Thượng 4', DA_NANG_AREA],
    phone: '0376 665 925',
    hours: '11:00–1:00',
    near: AN_THUONG,
    note: {
      gu: 'એક જગ્યાએ લખ્યું છે કે ઈંડું વપરાય છે. ઈંડા વિશે પૂછો.',
      en: 'One listing says egg may be used. Ask about egg.',
    },
  },
  {
    id: 'rasoi',
    city: 'da-nang',
    name: 'Rasoi Indian',
    vegetarian: true,
    kind: { gu: 'ભારતીય, જૈન મેનુ પણ', en: 'Indian, with a Jain menu' },
    address: ['201 Lê Quang Đạo', DA_NANG_AREA],
    phone: '0379 969 559',
    hours: '11:30–16:30, 18:30–23:00',
    near: AN_THUONG,
    note: {
      gu: 'બપોરે બંધ રહે છે. એક વાર ખુલ્લું કહ્યા પછી બંધ મળ્યું હતું, એટલે જતાં પહેલાં ફોન કરો.',
      en: 'Closed in the afternoon. Once found shut after saying it was open, so call first.',
    },
  },
  {
    id: 'gujarat-sapa',
    city: 'sapa',
    name: 'Gujarat Indian Restaurant Sapa',
    vegetarian: true,
    kind: { gu: 'ભારતીય, ગુજરાતી થાળી, જૈન પણ', en: 'Indian: Gujarati thalis, Jain too' },
    address: ['14 Thác Bạc', SAPA_AREA],
    phone: '0328 673 089',
    hours: '8:00–23:00',
    near: SAPA_TOWN,
    note: ASK_EGG,
  },
  {
    id: 'thong-dong',
    city: 'sapa',
    name: 'Thong Dong Vegan Kitchen & Cafe',
    vegetarian: true,
    kind: {
      gu: 'વિયેતનામી અને પશ્ચિમી, પૂરેપૂરું વીગન',
      en: 'Vietnamese and Western, fully vegan',
    },
    address: ['08B Hoàng Diệu', SAPA_AREA],
    phone: '0858 250 522',
    hours: '8:00–16:00, 17:30–20:30',
    near: SAPA_TOWN,
    note: {
      gu: 'મંગળવારે બંધ. એની બીજી શાખામાં માંસ બને છે, એટલે આ જ સરનામે જાઓ.',
      en: 'Closed on Tuesdays. Its second branch cooks meat, so go to this address only.',
    },
  },
  {
    id: 'anhly',
    city: 'sapa',
    name: 'Anhly Vegan',
    vegetarian: true,
    kind: { gu: 'વિયેતનામી, પૂરેપૂરું વીગન', en: 'Vietnamese, fully vegan' },
    address: ['397 Điện Biên Phủ', SAPA_AREA],
    phone: '0398 439 825',
    hours: '11:00–20:00',
    near: SAPA_TOWN,
    note: {
      gu: 'નાની જગ્યા. અમુક વાનગી માંસ જેવી દેખાય છે, પણ માંસ નથી.',
      en: "A small place. Some dishes look like meat, but aren't.",
    },
  },
  {
    id: 'indian-kitchen',
    city: 'sapa',
    name: 'Indian Kitchen Sapa',
    vegetarian: false,
    kind: { gu: 'ભારતીય: દાળ, રાજમા, શાક', en: 'Indian: dal, rajma, sabzi' },
    address: ['59 Thạch Sơn', SAPA_AREA],
    phone: '0982 825 744',
    near: SAPA_TOWN,
    note: {
      gu: 'નવું છે અને સમય લખેલો નથી, એટલે પહેલાં ફોન કરો. નાનમાં ઈંડું હોઈ શકે, સાદી રોટલી માગો.',
      en: 'New, with no hours listed, so call first. Naan may have egg, so ask for plain roti.',
    },
  },
  {
    id: 'ram-krishna',
    city: 'hanoi',
    name: 'Ram Krishna Vegetarian Indian Cuisine',
    vegetarian: true,
    kind: { gu: 'ભારતીય, જૈન પણ', en: 'Indian, Jain too' },
    address: ['26 Hàng Buồm', 'Phường Hoàn Kiếm (cũ: Hàng Buồm), Hà Nội'],
    phone: '0969 815 066',
    hours: '10:30–22:30',
    near: { gu: 'જૂના શહેરમાં', en: 'In the Old Quarter' },
    note: {
      gu: 'જૂની યાદીઓમાં બાજુની ગલીનું સરનામું છે. ઈંડા વગરનું માગો.',
      en: 'Older listings give an address round the corner. Ask for no egg.',
    },
  },
  {
    id: 'southern-delights',
    city: 'hanoi',
    name: 'Southern Delights',
    vegetarian: true,
    kind: { gu: 'દક્ષિણ ભારતીય: ઢોસા, ઈડલી, થાળી', en: 'South Indian: dosa, idli, thali' },
    address: ['12 Hàng Gà', 'Phường Hoàn Kiếm (cũ: Hàng Bồ), Hà Nội'],
    phone: '0878 043 523',
    hours: '10:00–15:30, 18:00–22:00',
    near: { gu: 'જૂના શહેરમાં', en: 'In the Old Quarter' },
    note: { gu: 'બપોરે બંધ રહે છે.', en: 'Closed in the afternoon.' },
  },
  {
    id: 'katze',
    city: 'hanoi',
    name: 'Katze Vegan & Vegetarian',
    vegetarian: true,
    kind: { gu: 'વિયેતનામી, પૂરેપૂરું વીગન', en: 'Vietnamese, fully vegan' },
    address: ['Ngõ 26B Cầu Gỗ', 'Phường Hoàn Kiếm (cũ: Hàng Bạc), Hà Nội'],
    phone: '0936 688 353',
    hours: '11:00–22:00',
    near: { gu: 'જૂના શહેરમાં, નાની ગલીમાં', en: 'In the Old Quarter, down a small alley' },
    note: {
      gu: 'ઈંડું, દૂધ કે ફિશ સૉસ નહીં. ઘણી વાનગી માંસ જેવી દેખાય છે, પણ માંસ નથી.',
      en: "No egg, milk or fish sauce. Many dishes look like meat, but aren't.",
    },
  },
  {
    id: 'uu-dam',
    city: 'hanoi',
    name: 'Ưu Đàm Chay',
    vegetarian: true,
    kind: {
      gu: 'વિયેતનામી શાકાહારી, મોંઘું અને ખાસ',
      en: 'Vietnamese vegetarian, upscale and special',
    },
    address: ['55 Nguyễn Du', 'Phường Cửa Nam, Hà Nội'],
    phone: '0981 349 898',
    hours: '10:30–21:30',
    near: {
      gu: 'હોઆન કિએમ તળાવથી ૧ કિમી દક્ષિણે, ટૅક્સી લો',
      en: 'About 1 km south of Hoàn Kiếm Lake, so take a taxi',
    },
    note: {
      gu: 'એક જણના આશરે ૩,૦૦,૦૦૦ ડોંગ. મેનુમાં ઈંડું નથી, અમુક વાનગીમાં ચીઝ છે.',
      en: 'About 300,000 dong each. No egg on the menu; some dishes have cheese.',
    },
  },
];

export function placesIn(city: City): readonly Place[] {
  return PLACES.filter((place) => place.city === city);
}

/** Opens a place or a hospital in Google Maps, which needs internet. */
export function mapLink(place: { name: string; address: readonly string[] }): string {
  const query = [place.name, ...place.address].join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function driverCardId(place: Place): string {
  return `go-${place.id}`;
}

/** A dish to order: its Vietnamese name, and what it is. */
export interface Dish {
  id: string;
  /** As written on menus. A second common name follows in brackets. */
  vi: string;
  gu: string;
  en: string;
  about: Words;
}

export const DISHES: readonly Dish[] = [
  {
    id: 'fried-rice',
    vi: 'Cơm rang chay (cơm chiên chay)',
    gu: 'શાકાહારી ફ્રાઇડ રાઇસ',
    en: 'Vegetarian fried rice',
    about: {
      gu: 'શાકભાજી સાથે તળેલા ભાત. કાર્ડ ઈંડા વગર માગે છે.',
      en: 'Fried rice with vegetables. The card asks for no egg.',
    },
  },
  {
    id: 'pho',
    vi: 'Phở chay',
    gu: 'શાકાહારી ફો',
    en: 'Vegetarian pho',
    about: {
      gu: 'શાકભાજીના સૂપમાં ચોખાના ચપટા નૂડલ્સ.',
      en: 'Flat rice noodles in vegetable soup.',
    },
  },
  {
    id: 'bun',
    vi: 'Bún chay',
    gu: 'શાકાહારી બુન',
    en: 'Vegetarian bún',
    about: {
      gu: 'ટોફુ અને શાકભાજી સાથે ચોખાના પાતળા નૂડલ્સ.',
      en: 'Thin rice noodles with tofu and vegetables.',
    },
  },
  {
    id: 'tofu',
    vi: 'Đậu phụ sốt cà chua',
    gu: 'ટામેટાંની ગ્રેવીમાં ટોફુ',
    en: 'Tofu in tomato sauce',
    about: {
      gu: 'ટામેટાંની ગ્રેવીમાં ટોફુ, ભાત સાથે ખવાય.',
      en: 'Tofu in tomato sauce, eaten with rice.',
    },
  },
  {
    id: 'greens',
    vi: 'Rau muống xào tỏi',
    gu: 'લસણવાળી ભાજી',
    en: 'Greens with garlic',
    about: {
      gu: 'લસણ સાથે સાંતળેલી પાલક જેવી લીલી ભાજી.',
      en: 'Spinach-like greens stir-fried with garlic.',
    },
  },
  {
    id: 'vegetables',
    vi: 'Rau củ xào chay',
    gu: 'સાંતળેલાં શાકભાજી',
    en: 'Stir-fried vegetables',
    about: { gu: 'મિક્સ શાકભાજી, સાંતળેલાં.', en: 'Mixed vegetables, stir-fried.' },
  },
  {
    id: 'soup',
    vi: 'Canh chay',
    gu: 'શાકભાજીનો સૂપ',
    en: 'Vegetable soup',
    about: {
      gu: 'શાકભાજીનો પાતળો સૂપ, ભાત સાથે ખવાય.',
      en: 'A light vegetable soup, eaten with rice.',
    },
  },
  {
    id: 'spring-rolls',
    vi: 'Nem rán chay (chả giò chay)',
    gu: 'તળેલા સ્પ્રિંગ રોલ',
    en: 'Fried spring rolls',
    about: { gu: 'શાકભાજી ભરેલા તળેલા રોલ.', en: 'Crispy rolls filled with vegetables.' },
  },
  {
    id: 'fresh-rolls',
    vi: 'Gỏi cuốn chay',
    gu: 'તાજા રોલ',
    en: 'Fresh rolls',
    about: {
      gu: 'ચોખાના પાનમાં વીંટેલાં શાકભાજી અને ટોફુ, તળ્યા વગર.',
      en: 'Vegetables and tofu wrapped in rice paper, not fried.',
    },
  },
  {
    id: 'hot-pot',
    vi: 'Lẩu nấm chay',
    gu: 'મશરૂમ હોટ પોટ',
    en: 'Mushroom hot pot',
    about: {
      gu: 'ટેબલ પર ઊકળતો મશરૂમનો સૂપ, બધા સાથે ખાય. સાપાની ઠંડીમાં સારો.',
      en: "Mushroom soup kept boiling on the table, to share. Good in Sapa's cold.",
    },
  },
  {
    id: 'banh-mi',
    vi: 'Bánh mì chay',
    gu: 'શાકાહારી બ્રેડ સેન્ડવિચ',
    en: 'Vegetarian bread roll',
    about: {
      gu: 'શાકભાજી ભરેલી બ્રેડ. સાદીમાં માંસ કે ઈંડું હોય છે.',
      en: 'A bread roll filled with vegetables. The usual one has meat or egg.',
    },
  },
];

/** What the card asks for every dish. */
const COOK_VEGETARIAN =
  'Xin cho chúng tôi món này, nấu chay: không thịt, cá, hải sản, trứng, nước mắm, dầu hào, nước dùng thịt.';

const DISH_ANSWERS: readonly Answer[] = [
  {
    id: 'yes',
    vi: 'Có, nấu chay được',
    tone: 'yes',
    result: { gu: 'શાકાહારી બનાવી આપશે', en: "They'll make it vegetarian" },
    next: {
      gu: 'કેટલી પ્લેટ જોઈએ તે આંગળીથી બતાવો.',
      en: 'Show with your fingers how many plates you want.',
    },
  },
  {
    id: 'cannot',
    vi: 'Không nấu chay được',
    tone: 'no',
    result: { gu: 'શાકાહારી નહીં બને', en: "They can't make it vegetarian" },
    next: { gu: 'આ ન મંગાવો. બીજી વાનગી પસંદ કરો.', en: "Don't order it. Choose another dish." },
  },
  {
    id: 'none',
    vi: 'Không có món này',
    tone: 'no',
    result: { gu: 'આ વાનગી અહીં નથી', en: "They don't have it" },
    next: {
      gu: 'આગળનું કાર્ડ બતાવો, એટલે તેઓ મેનુમાં શાકાહારી વાનગીઓ બતાવશે.',
      en: 'Show the next card, so they point to vegetarian dishes on the menu.',
    },
    card: 'menu',
  },
];

export function dishCardId(dish: Dish): string {
  return `dish-${dish.id}`;
}

/** The colour of a menu board, for every dish card. */
export const DISH_COLOUR = '#1E3A2F';

const DISH_CARDS: readonly Card[] = DISHES.map((dish) => ({
  id: dishCardId(dish),
  gu: dish.gu,
  en: dish.en,
  vi: dish.vi,
  viDetail: COOK_VEGETARIAN,
  question: 'Ở đây có món này không?',
  answers: DISH_ANSWERS,
  note: dish.about,
  colour: DISH_COLOUR,
  onColour: '#FFF8EA',
  Icon: PlateIcon,
}));

function driverCard(place: Place): Card {
  return {
    id: driverCardId(place),
    gu: 'આ રેસ્ટોરન્ટ પર લઈ જાઓ',
    en: `Take us to ${place.name}`,
    vi: 'Xin đưa chúng tôi đến địa chỉ này.',
    address: {
      name: place.name,
      lines: place.address,
      ...(place.phone === undefined ? {} : { phone: place.phone }),
    },
    note: {
      gu: 'ડ્રાઇવરને બતાવો. પહેલાં ભાવ નક્કી કરો, અથવા મીટર ચાલુ કરાવો.',
      en: 'Show this to the driver. Agree the price first, or ask for the meter.',
    },
    colour: '#B3261E',
    onColour: '#FFF8EA',
    Icon: CarIcon,
  };
}

/** Cards opened from the Food screen. Their Back link returns there. */
export const FOOD_CARDS: readonly Card[] = [...DISH_CARDS, ...PLACES.map(driverCard)];

/** A word to recognise on menus and labels, with what it means. */
export interface FoodWord {
  vi: string;
  gu: string;
  en: string;
  /** What to ask for instead, in Vietnamese. */
  ask?: string;
}

/** Hidden in sauces, soups and fillings, so easy to miss. */
export const HIDDEN: readonly FoodWord[] = [
  { vi: 'nước mắm', gu: 'ફિશ સૉસ', en: 'Fish sauce' },
  { vi: 'mắm tôm', gu: 'ઝીંગાની પેસ્ટ', en: 'Shrimp paste' },
  { vi: 'dầu hào', gu: 'ઓઇસ્ટર સૉસ', en: 'Oyster sauce' },
  { vi: 'nước dùng', gu: 'સૂપ, મોટે ભાગે માંસ કે માછલીનો', en: 'Broth, usually meat or fish' },
  { vi: 'trứng', gu: 'ઈંડું', en: 'Egg' },
  { vi: 'mỡ lợn, mỡ heo', gu: 'ડુક્કરની ચરબી', en: 'Pork fat' },
  { vi: 'pa tê', gu: 'માંસની પેસ્ટ, બ્રેડમાં', en: 'Meat paste, in bread rolls' },
  { vi: 'ruốc, chà bông', gu: 'માંસનો ભૂકો, ભાત પર', en: 'Meat floss, on sticky rice' },
];

/** Meat and fish, as they appear in dish names. */
export const MEAT: readonly FoodWord[] = [
  { vi: 'thịt', gu: 'માંસ', en: 'Meat' },
  { vi: 'gà', gu: 'મરઘી', en: 'Chicken' },
  { vi: 'bò', gu: 'ગૌમાંસ', en: 'Beef' },
  { vi: 'heo, lợn', gu: 'ડુક્કરનું માંસ', en: 'Pork' },
  { vi: 'cá', gu: 'માછલી', en: 'Fish' },
  { vi: 'tôm', gu: 'ઝીંગા', en: 'Shrimp' },
  { vi: 'hải sản', gu: 'દરિયાઈ ખોરાક', en: 'Seafood' },
  { vi: 'chả', gu: 'માંસ કે માછલીની બનાવટ', en: 'Meat or fish cake' },
];

/** Foods that look safe but usually aren't. */
export const WATCH_OUT: readonly FoodWord[] = [
  {
    vi: 'Cà phê trứng',
    gu: 'ઈંડાની કૉફી, હનોઈમાં જાણીતી. તેમાં ઈંડાની જરદી હોય છે.',
    en: 'Egg coffee, famous in Hanoi. It is made with egg yolk.',
  },
  {
    vi: 'Bánh flan',
    gu: 'કૅરેમલ પુડિંગ. ઈંડાથી બને છે.',
    en: 'Caramel custard. It is made with egg.',
  },
  {
    vi: 'Bánh ngọt, bánh bông lan',
    gu: 'કેક. મોટે ભાગે ઈંડું હોય છે.',
    en: 'Cakes. They usually have egg.',
  },
  {
    vi: 'Mì',
    gu: 'ઘઉંના નૂડલ્સ, ઘણી વાર ઈંડાવાળા. ફો, બુન કે મિએન લો: તે ચોખા કે સ્ટાર્ચના છે.',
    en: 'Wheat noodles, often made with egg. Choose phở, bún or miến: rice or starch noodles.',
  },
  {
    vi: 'Cơm rang, cơm chiên',
    gu: 'તળેલા ભાત. મોટે ભાગે ઈંડું હોય છે, એટલે વાનગીનું કાર્ડ બતાવો.',
    en: 'Fried rice. It usually has egg, so show the dish card.',
  },
  {
    vi: 'Bánh mì',
    gu: 'બ્રેડ. મોટે ભાગે માંસની પેસ્ટ, માંસ કે ઈંડું હોય છે. શાકાહારી માટે વાનગીનું કાર્ડ બતાવો.',
    en: 'Bread rolls. Usually meat paste, meat or egg. Show the dish card for a vegetarian one.',
  },
  {
    vi: 'Xôi',
    gu: 'ચીકણા ભાત. ઉપર મોટે ભાગે માંસ હોય છે. શાકાહારી જ માગો.',
    en: 'Sticky rice. Often topped with meat or meat floss. Ask for a vegetarian one.',
  },
  {
    vi: 'Nước chấm',
    gu: 'બોળવાની ચટણી, મોટે ભાગે ફિશ સૉસની. તેના બદલે સોયા સૉસ માગો.',
    en: 'Dipping sauce, usually made with fish sauce. Ask for soy sauce instead.',
    ask: 'Nước tương (xì dầu)',
  },
];

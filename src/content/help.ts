import type { ComponentType } from 'preact';
import {
  AmbulanceIcon,
  BandageIcon,
  BreathIcon,
  CarIcon,
  CoughIcon,
  DizzyIcon,
  DropIcon,
  FlameIcon,
  GaugeIcon,
  HeartIcon,
  LostIcon,
  ShieldIcon,
  StomachIcon,
  ThermometerIcon,
  ToiletIcon,
  VomitIcon,
  WalkIcon,
} from '../components/Icons';
import type { Words } from '../lib/language';
import type { Answer, Card } from './cards';
import type { City } from './food';
import { MEDICINE_CARD } from './medicines';

/*
 * The Help screen's public facts: hospitals, the embassy, and the cards for a doctor, for a
 * local who can call for help, and for being lost. Every fact was checked against the sources
 * listed in docs/RESEARCH.md under "Help screen", in late 2026. The family's own numbers are
 * typed on Manage and stay on the phone.
 */

/** Stands in for the main hospital in the city the family is in today. */
export const TODAYS_HOSPITAL = 'todays-hospital';

/** A hospital, with what a driver needs to get there. */
export interface Hospital {
  /** Short, for the driver card's address: /show/go-viet-phap */
  id: string;
  city: City;
  /** A short name for the family. */
  gu: string;
  en: string;
  /** The name on the sign, in Vietnamese. */
  name: string;
  /** The street address, then the area, in Vietnamese, for the driver. */
  address: readonly string[];
  /** The number to call in an emergency, from any phone. Missing when no source agrees. */
  emergency?: string;
  /** The main number, for a driver who can't find it. */
  phone?: string;
  /** What kind of hospital it is, and whether staff speak English. */
  about: Words;
  /** How far it is from where most visitors stay. */
  near: Words;
  /** Shown above the name, for a hospital that isn't the first choice. */
  label?: Words;
}

/** Where to go in each city, the first choice first. */
export const HOSPITALS: readonly Hospital[] = [
  {
    id: 'vinmec-da-nang',
    city: 'da-nang',
    gu: 'વિનમેક હૉસ્પિટલ',
    en: 'Vinmec Da Nang',
    name: 'Bệnh viện Đa khoa Quốc tế Vinmec Đà Nẵng',
    address: ['Đường 30 Tháng 4, Khu dân cư số 4', 'Phường Hòa Cường, Đà Nẵng'],
    emergency: '+84 931 121 261',
    phone: '0236 3711 111',
    about: {
      gu: 'આંતરરાષ્ટ્રીય હૉસ્પિટલ. ઇમરજન્સી ૨૪ કલાક ખુલ્લી. અંગ્રેજી બોલે છે.',
      en: 'International hospital. Emergency open 24 hours. Staff speak English.',
    },
    near: {
      gu: 'બીચ વિસ્તારથી ગાડીમાં આશરે ૧૫ મિનિટ',
      en: 'About 15 minutes by car from the beach area',
    },
  },
  {
    id: 'sapa',
    city: 'sapa',
    gu: 'સાપાની હૉસ્પિટલ',
    en: 'Sapa hospital',
    name: 'Bệnh viện Đa khoa số 4 tỉnh Lào Cai',
    address: ['Đường Điện Biên Phủ', 'Phường Sa Pa, Lào Cai', '(cũ: Bệnh viện Đa khoa Sa Pa)'],
    about: {
      gu: 'સાપાની એકમાત્ર સરકારી હૉસ્પિટલ, નાની તકલીફ માટે. અંગ્રેજી બહુ ઓછું બોલે છે.',
      en: "Sapa's only hospital, run by the province, for smaller problems. Little English.",
    },
    near: { gu: 'સાપા શહેરમાં', en: 'In Sapa town' },
  },
  {
    id: 'lao-cai',
    city: 'sapa',
    gu: 'લાઓ કાઈની મોટી હૉસ્પિટલ',
    en: 'Lao Cai hospital',
    name: 'Bệnh viện Đa khoa số 2 tỉnh Lào Cai',
    address: [
      'Đường Võ Nguyên Giáp',
      'Phường Cam Đường, Lào Cai',
      '(cũ: Bệnh viện Đa khoa tỉnh Lào Cai)',
    ],
    about: {
      gu: 'પ્રાંતની મોટી હૉસ્પિટલ, ગંભીર તકલીફ માટે. હનોઈની આંતરરાષ્ટ્રીય હૉસ્પિટલો રસ્તે ૫ થી ૬ કલાક દૂર છે.',
      en: "The province's big hospital, for serious problems. Hanoi's international hospitals are 5 to 6 hours away by road.",
    },
    near: { gu: 'સાપાથી ગાડીમાં આશરે ૧ કલાક', en: 'About 1 hour by car from Sapa' },
    label: { gu: 'ગંભીર હોય તો', en: 'If it is serious' },
  },
  {
    id: 'viet-phap',
    city: 'hanoi',
    gu: 'ફ્રેન્ચ હૉસ્પિટલ, હનોઈ',
    en: 'Hanoi French Hospital',
    name: 'Bệnh viện Việt Pháp Hà Nội',
    address: ['1 Phương Mai', 'Phường Kim Liên, Hà Nội'],
    emergency: '+84 24 3574 1111',
    phone: '024 3577 1100',
    about: {
      gu: 'આંતરરાષ્ટ્રીય હૉસ્પિટલ. ઇમરજન્સી ૨૪ કલાક ખુલ્લી. અંગ્રેજી બોલે છે.',
      en: 'International hospital. Emergency open 24 hours. Staff speak English.',
    },
    near: {
      gu: 'જૂના શહેરથી ગાડીમાં આશરે ૨૦ મિનિટ, ભીડના સમયે વધુ',
      en: 'About 20 minutes by car from the Old Quarter, more in rush hour',
    },
  },
  {
    id: 'viet-duc',
    city: 'hanoi',
    gu: 'વિયેત ડુક હૉસ્પિટલ',
    en: 'Viet Duc Hospital',
    name: 'Bệnh viện Hữu nghị Việt Đức',
    address: ['40 Tràng Thi', 'Hà Nội'],
    emergency: '+84 24 3825 3531',
    about: {
      gu: 'ઈજા અને ઑપરેશન માટેની મોટી સરકારી હૉસ્પિટલ. બહુ ભીડ રહે છે, અને અંગ્રેજી ઓછું બોલે છે.',
      en: 'Big public hospital for injuries and operations. Very busy, and little English.',
    },
    near: {
      gu: 'જૂના શહેરથી ગાડીમાં આશરે ૧૦ મિનિટ',
      en: 'About 10 minutes by car from the Old Quarter',
    },
    label: { gu: 'જૂના શહેરની નજીક, ઈજા માટે', en: 'Near the Old Quarter, for an injury' },
  },
];

export function hospitalsIn(city: City): readonly Hospital[] {
  return HOSPITALS.filter((hospital) => hospital.city === city);
}

/** The first choice in a city. Every city has one. */
export function mainHospital(city: City): Hospital {
  return hospitalsIn(city)[0] ?? (HOSPITALS[0] as Hospital);
}

export function hospitalCardId(hospital: Hospital): string {
  return `go-${hospital.id}`;
}

/** For a hospital with no checked number: an ambulance instead. */
export const NO_NUMBER: Words = {
  gu: 'આ હૉસ્પિટલનો પાકો નંબર મળ્યો નથી. ગંભીર હોય, તો ૧૧૫ પર ઍમ્બ્યુલન્સ બોલાવો.',
  en: 'No checked number for this hospital. If it is serious, call an ambulance on 115.',
};

/** The Embassy of India in Hanoi, from its own website. */
export const EMBASSY = {
  /** Answers day and night, and also on WhatsApp. */
  emergency: '+84 913 089 165',
  /** The embassy's office, on weekdays. */
  office: '+84 24 3824 4989',
  address: ['58-60 Trần Hưng Đạo', 'Phường Cửa Nam, Hà Nội'],
} as const;

/** The numbers to call. The people answering speak only Vietnamese. */
export const EMERGENCY_NUMBERS = [
  { number: '115', gu: 'ઍમ્બ્યુલન્સ', en: 'Ambulance', Icon: AmbulanceIcon },
  { number: '113', gu: 'પોલીસ', en: 'Police', Icon: ShieldIcon },
  { number: '114', gu: 'ફાયર બ્રિગેડ', en: 'Fire brigade', Icon: FlameIcon },
] as const;

const WE_ARE_TOURISTS = 'Chúng tôi là khách du lịch và không nói được tiếng Việt.';

const STAY_HERE: Words = {
  gu: 'અહીં જ રહો અને રાહ જુઓ. કાર્ડ ખુલ્લું રાખો.',
  en: 'Stay here and wait. Keep the card open.',
};

/** Cards a local reads, then calls for the family. */
const CALL_CARDS: readonly Card[] = [
  {
    id: 'call-ambulance',
    gu: 'ઍમ્બ્યુલન્સ બોલાવી આપો',
    en: 'Please call an ambulance',
    vi: 'Xin hãy gọi xe cấp cứu 115 giúp chúng tôi.',
    viDetail: `${WE_ARE_TOURISTS} Xin hãy cho họ biết chúng tôi đang ở đâu.`,
    question: 'Bạn có thể gọi giúp không?',
    answers: [
      {
        id: 'called',
        vi: 'Tôi đã gọi. Xe đang đến.',
        tone: 'yes',
        result: { gu: 'ઍમ્બ્યુલન્સ આવે છે', en: 'The ambulance is coming' },
        next: STAY_HERE,
      },
      {
        id: 'taxi',
        vi: 'Đi taxi đến bệnh viện sẽ nhanh hơn.',
        tone: 'info',
        mark: CarIcon,
        result: { gu: 'ટૅક્સીમાં જવું વધુ ઝડપી છે', en: 'A taxi is faster' },
        next: {
          gu: 'ટૅક્સી બોલાવો. નીચે કાર્ડ હોય, તો તે ડ્રાઇવરને બતાવો.',
          en: 'Get a taxi. If there is a card below, show it to the driver.',
        },
        card: TODAYS_HOSPITAL,
      },
    ],
    note: {
      gu: 'કોઈ સ્થાનિકને બતાવો. ૧૧૫ પર ફક્ત વિયેતનામી બોલાય છે.',
      en: 'Show a local. The people at 115 speak only Vietnamese.',
    },
    colour: '#B3261E',
    onColour: '#FFF8EA',
    Icon: AmbulanceIcon,
  },
  {
    id: 'call-police',
    gu: 'પોલીસ બોલાવી આપો',
    en: 'Please call the police',
    vi: 'Xin hãy gọi công an 113 giúp chúng tôi.',
    viDetail: `${WE_ARE_TOURISTS} Xin hãy cho họ biết chúng tôi đang ở đâu.`,
    question: 'Bạn có thể gọi giúp không?',
    answers: [
      {
        id: 'called',
        vi: 'Tôi đã gọi. Công an đang đến.',
        tone: 'yes',
        result: { gu: 'પોલીસ આવે છે', en: 'The police are coming' },
        next: STAY_HERE,
      },
      {
        id: 'station',
        vi: 'Hãy đến đồn công an gần đây.',
        tone: 'info',
        mark: WalkIcon,
        result: { gu: 'નજીકના પોલીસ સ્ટેશને જાઓ', en: 'Go to the police station nearby' },
        next: {
          gu: 'રસ્તો બતાવવા કહો. જતાં પહેલાં પરિવારને ફોન કરો.',
          en: 'Ask them to show you the way. Call the family before you go.',
        },
      },
    ],
    note: {
      gu: 'કોઈ સ્થાનિકને બતાવો. ૧૧૩ પર ફક્ત વિયેતનામી બોલાય છે.',
      en: 'Show a local. The people at 113 speak only Vietnamese.',
    },
    colour: '#222C63',
    onColour: '#FFF8EA',
    Icon: ShieldIcon,
  },
];

export const CALL_CARD_IDS: readonly string[] = CALL_CARDS.map((card) => card.id);

/** What the doctor taps. Green: rest. Amber: a test or a pharmacy. Red: hospital now. */
const DOCTOR_ANSWERS: readonly Answer[] = [
  {
    id: 'rest',
    vi: 'Không nghiêm trọng. Nghỉ ngơi và uống thuốc.',
    tone: 'yes',
    result: { gu: 'ગંભીર નથી', en: 'Not serious' },
    next: {
      gu: 'આરામ કરો અને દવા લો. દવાનું નામ ડૉક્ટર પાસે લખાવી લો.',
      en: 'Rest and take the medicine. Ask the doctor to write its name down.',
    },
  },
  {
    id: 'test',
    vi: 'Cần xét nghiệm, hoặc mua thuốc ở nhà thuốc.',
    tone: 'check',
    result: { gu: 'તપાસ કે દવા જોઈએ', en: 'Needs a test or medicine' },
    next: {
      gu: 'ડૉક્ટર કહે તે તપાસ કરાવો, કે દવાની દુકાને જાઓ. દવાનું નામ લખાવી લો.',
      en: 'Have the test the doctor asks for, or go to a pharmacy. Ask for the medicine in writing.',
    },
    card: 'pharmacy',
  },
  {
    id: 'hospital',
    vi: 'Nghiêm trọng. Cần đi bệnh viện ngay.',
    tone: 'no',
    // A cross would read as "don't go". The medical cross says hospital.
    mark: AmbulanceIcon,
    result: { gu: 'હમણાં જ હૉસ્પિટલ જાઓ', en: 'Go to hospital now' },
    next: {
      gu: 'નીચે કાર્ડ હોય, તો તે ડ્રાઇવરને બતાવો. બહુ ગંભીર હોય, તો ૧૧૫ પર ઍમ્બ્યુલન્સ બોલાવો.',
      en: 'If there is a card below, show it to a driver. If it is very serious, call an ambulance on 115.',
    },
    card: TODAYS_HOSPITAL,
  },
];

/** For chest pain and trouble breathing: don't wait for a doctor's answer. */
const URGENT: Words = {
  gu: 'આ ગંભીર હોઈ શકે. રાહ ન જુઓ: હમણાં જ હૉસ્પિટલ જાઓ, કે ૧૧૫ પર ફોન કરો.',
  en: "This can be serious. Don't wait: go to hospital now, or call 115.",
};

interface Symptom {
  id: string;
  gu: string;
  en: string;
  vi: string;
  urgent?: boolean;
  Icon: ComponentType;
}

/** What's wrong, in the order a family would look for it. */
const SYMPTOMS: readonly Symptom[] = [
  { id: 'fever', gu: 'તાવ', en: 'Fever', vi: 'Tôi bị sốt.', Icon: ThermometerIcon },
  {
    id: 'stomach',
    gu: 'પેટમાં દુખાવો',
    en: 'Stomach pain',
    vi: 'Tôi bị đau bụng.',
    Icon: StomachIcon,
  },
  { id: 'diarrhoea', gu: 'ઝાડા', en: 'Diarrhoea', vi: 'Tôi bị tiêu chảy.', Icon: ToiletIcon },
  { id: 'vomiting', gu: 'ઊલટી', en: 'Vomiting', vi: 'Tôi bị nôn.', Icon: VomitIcon },
  {
    id: 'chest',
    gu: 'છાતીમાં દુખાવો',
    en: 'Chest pain',
    vi: 'Tôi bị đau ngực.',
    urgent: true,
    Icon: HeartIcon,
  },
  {
    id: 'breathing',
    gu: 'શ્વાસ લેવામાં તકલીફ',
    en: 'Trouble breathing',
    vi: 'Tôi bị khó thở.',
    urgent: true,
    Icon: BreathIcon,
  },
  { id: 'dizzy', gu: 'ચક્કર', en: 'Dizziness', vi: 'Tôi bị chóng mặt.', Icon: DizzyIcon },
  {
    id: 'cough',
    gu: 'શરદી અને ઉધરસ',
    en: 'Cold and cough',
    vi: 'Tôi bị cảm lạnh và ho.',
    Icon: CoughIcon,
  },
  {
    id: 'injury',
    gu: 'પડી ગયા કે વાગ્યું',
    en: 'A fall or injury',
    vi: 'Tôi bị ngã và bị thương.',
    Icon: BandageIcon,
  },
  {
    id: 'pressure',
    gu: 'બ્લડ પ્રેશર વધી ગયું',
    en: 'High blood pressure',
    vi: 'Tôi bị huyết áp cao và thấy không khỏe.',
    Icon: GaugeIcon,
  },
  {
    id: 'diabetes',
    gu: 'ડાયાબિટીસ',
    en: 'Diabetes',
    vi: 'Tôi bị bệnh tiểu đường và thấy không khỏe.',
    Icon: DropIcon,
  },
];

export function doctorCardId(symptom: { id: string }): string {
  return `doctor-${symptom.id}`;
}

const DOCTOR_CARDS: readonly Card[] = SYMPTOMS.map((symptom) => ({
  id: doctorCardId(symptom),
  gu: symptom.gu,
  en: symptom.en,
  vi: symptom.vi,
  viDetail: WE_ARE_TOURISTS,
  question: 'Thưa bác sĩ, tôi nên làm gì?',
  answers: DOCTOR_ANSWERS,
  ...(symptom.urgent ? { urgent: URGENT } : {}),
  note: {
    gu: 'ફોન ડૉક્ટર કે દવાવાળાને આપો. તેઓ જવાબ દબાવશે, પછી તમને અહીં દેખાશે.',
    en: 'Hand the phone to the doctor or pharmacist. They tap an answer, then you see it here.',
  },
  colour: symptom.urgent ? '#B3261E' : '#0F5C4A',
  onColour: '#FFF8EA',
  Icon: symptom.Icon,
}));

export const DOCTOR_CARD_IDS: readonly string[] = DOCTOR_CARDS.map((card) => card.id);

/** The "I'm lost" card. It shows the family's numbers, so it has its own screen. */
export const LOST_CARD_ID = 'lost';

export const LOST = {
  callFamily: 'Xin hãy giúp tôi gọi điện cho gia đình tôi.',
  /** Next to each name: family. */
  family: 'Gia đình',
  steps: [
    { gu: 'જ્યાં છો ત્યાં જ રહો. ગભરાશો નહીં.', en: "Stay where you are. Don't worry." },
    { gu: 'નીચેના નંબર પર પરિવારને ફોન કરો.', en: 'Call the family on a number below.' },
    {
      gu: 'ફોન ન લાગે, તો કોઈ દુકાન, કૅફે કે હોટેલમાં જઈને આ કાર્ડ બતાવો.',
      en: "If you can't get through, go into a shop, café or hotel and show this card.",
    },
  ],
  meaning: {
    gu: 'મારો રસ્તો ખોવાઈ ગયો છે. હું પ્રવાસી છું અને મને વિયેતનામી આવડતી નથી. મારા પરિવારને ફોન કરવામાં મદદ કરો.',
    en: "I'm lost. I'm a tourist and don't speak Vietnamese. Please help me call my family.",
  },
} as const;

const LOST_CARD: Card = {
  id: LOST_CARD_ID,
  gu: 'રસ્તો ભૂલી ગયા',
  en: "I'm lost",
  vi: 'Tôi bị lạc. Tôi là khách du lịch và không nói được tiếng Việt.',
  viDetail: LOST.callFamily,
  lost: true,
  colour: '#F0A81C',
  onColour: '#1D1A16',
  Icon: LostIcon,
};

function hospitalCard(hospital: Hospital): Card {
  return {
    id: hospitalCardId(hospital),
    gu: `${hospital.gu} પર લઈ જાઓ`,
    en: `Take us to ${hospital.en}`,
    vi: 'Xin đưa chúng tôi đến bệnh viện này ngay.',
    address: {
      name: hospital.name,
      lines: hospital.address,
      ...(hospital.phone === undefined ? {} : { phone: hospital.phone }),
    },
    note: {
      gu: 'ડ્રાઇવરને બતાવો. બહુ ગંભીર હોય, તો ૧૧૫ પર ઍમ્બ્યુલન્સ બોલાવો.',
      en: 'Show this to the driver. If it is very serious, call an ambulance on 115.',
    },
    colour: '#B3261E',
    onColour: '#FFF8EA',
    Icon: CarIcon,
  };
}

/** Cards opened from the Help screen. Their Back link returns there. */
export const HELP_CARDS: readonly Card[] = [
  LOST_CARD,
  ...CALL_CARDS,
  ...DOCTOR_CARDS,
  MEDICINE_CARD,
  ...HOSPITALS.map(hospitalCard),
];

import { PharmacyIcon } from '../components/Icons';
import type { Words } from '../lib/language';
import type { MedicineUse } from '../lib/medicines';
import type { Card } from './cards';

/*
 * The medicine card. A pharmacist in Vietnam won't know another country's brand names, so it
 * shows each medicine's generic name, its strength and what it is for, in Vietnamese. The
 * medicines themselves are typed on Manage and stay on the phone.
 */

/** What a medicine is for: for the family, and in Vietnamese for the pharmacist. */
export const USE_WORDS: Record<MedicineUse, Words & { vi?: string }> = {
  diabetes: { gu: 'ડાયાબિટીસ', en: 'Diabetes', vi: 'Tiểu đường' },
  'blood-pressure': { gu: 'બ્લડ પ્રેશર', en: 'Blood pressure', vi: 'Huyết áp cao' },
  cholesterol: { gu: 'કોલેસ્ટ્રોલ', en: 'Cholesterol', vi: 'Mỡ máu cao' },
  thyroid: { gu: 'થાઇરૉઇડ', en: 'Thyroid', vi: 'Tuyến giáp' },
  heart: { gu: 'હૃદય', en: 'Heart', vi: 'Bệnh tim' },
  'blood-thinner': { gu: 'લોહી પાતળું કરવા', en: 'Blood thinner', vi: 'Chống đông máu' },
  stomach: { gu: 'ઍસિડિટી, પેટ', en: 'Acidity, stomach', vi: 'Dạ dày, trào ngược axit' },
  pain: { gu: 'દુખાવો, સાંધા', en: 'Pain, joints', vi: 'Giảm đau, đau khớp' },
  allergy: { gu: 'ઍલર્જી', en: 'Allergy', vi: 'Dị ứng' },
  asthma: { gu: 'દમ', en: 'Asthma', vi: 'Hen suyễn' },
  vitamin: { gu: 'વિટામિન', en: 'Vitamin', vi: 'Vitamin' },
  other: { gu: 'બીજું', en: 'Something else' },
};

/** The words on the card around the medicine, for the pharmacist. */
export const MEDICINE_WORDS = {
  name: 'Hoạt chất',
  dose: 'Hàm lượng',
  use: 'Dùng để điều trị',
};

/** The card's address. Which medicine it shows comes after it: /show/medicine?m=2 */
export const MEDICINE_CARD_ID = 'medicine';

export const MEDICINE_CARD: Card = {
  id: MEDICINE_CARD_ID,
  gu: 'મને આ દવા જોઈએ છે',
  en: 'I need this medicine',
  vi: 'Xin chào. Tôi cần mua thuốc có hoạt chất này.',
  viDetail: 'Ở nước tôi thuốc có tên khác, nhưng hoạt chất giống nhau.',
  question: 'Ở đây có thuốc này không ạ?',
  answers: [
    {
      id: 'yes',
      vi: 'Có',
      tone: 'yes',
      result: { gu: 'તેમની પાસે છે', en: 'They have it' },
      next: {
        gu: 'ડબ્બા પર નામ અને પાવર સરખાં છે તે જુઓ, પછી પૈસા આપો.',
        en: 'Check the name and the strength on the box match, then pay.',
      },
    },
    {
      id: 'strength',
      vi: 'Có, nhưng hàm lượng khác',
      tone: 'check',
      result: { gu: 'ફક્ત જુદા પાવરની છે', en: 'Only in another strength' },
      next: {
        gu: 'હમણાં ન લો. પહેલાં તમારા ડૉક્ટરને પૂછો.',
        en: "Don't buy it yet. Ask your own doctor first.",
      },
    },
    {
      id: 'prescription',
      vi: 'Cần đơn thuốc của bác sĩ',
      tone: 'check',
      result: { gu: 'ડૉક્ટરની ચિઠ્ઠી જોઈએ', en: "A doctor's prescription is needed" },
      next: {
        gu: 'ઘરની ચિઠ્ઠી કે દવાનું પત્તું બતાવો. ન ચાલે, તો હૉસ્પિટલમાં ડૉક્ટરને મળો.',
        en: "Show your prescription from home, or the medicine's strip. If that doesn't do, see a doctor at a hospital.",
      },
    },
    {
      id: 'none',
      vi: 'Không có',
      tone: 'no',
      result: { gu: 'તેમની પાસે નથી', en: "They don't have it" },
      next: {
        gu: 'બીજી દવાની દુકાનમાં પૂછો.',
        en: 'Ask at another pharmacy.',
      },
      card: 'pharmacy',
    },
  ],
  note: {
    gu: 'ફોન દવાવાળાને આપો. તેઓ જવાબ દબાવશે, પછી તમને અહીં દેખાશે.',
    en: 'Hand the phone to the pharmacist. They tap an answer, then you see it here.',
  },
  medicine: true,
  colour: '#1E4F8A',
  onColour: '#FFF8EA',
  Icon: PharmacyIcon,
};

const DIGITS = '૦૧૨૩૪૫૬૭૮૯';

/** Replaces 0-9 with Gujarati digits and leaves everything else as it is. */
export function guDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (digit) => DIGITS.charAt(Number(digit)));
}

export const GU_WEEKDAYS = [
  'રવિવાર',
  'સોમવાર',
  'મંગળવાર',
  'બુધવાર',
  'ગુરુવાર',
  'શુક્રવાર',
  'શનિવાર',
] as const;

export const GU_MONTHS = [
  'જાન્યુઆરી',
  'ફેબ્રુઆરી',
  'માર્ચ',
  'એપ્રિલ',
  'મે',
  'જૂન',
  'જુલાઈ',
  'ઑગસ્ટ',
  'સપ્ટેમ્બર',
  'ઑક્ટોબર',
  'નવેમ્બર',
  'ડિસેમ્બર',
] as const;

import { guDigits } from './gujarati';
import type { Lang } from './language';
import type { Located } from './locate';
import type { Spot } from './places';

/*
 * The help alert and the daily "we're fine" message. Both go from the phone's own WhatsApp or
 * SMS, with the words already typed: the person only taps Send. The location is in the
 * message itself, so nothing is stored or sent anywhere else.
 */

/** A link that opens the place in Google Maps on any phone. */
export function mapsLink(spot: Spot): string {
  return `https://maps.google.com/?q=${spot.lat.toFixed(6)},${spot.lng.toFixed(6)}`;
}

/** GPS is rarely better than 5 metres, so it rounds to tens. */
function roughMetres(accuracy: number): number {
  return Math.max(10, Math.round(accuracy / 10) * 10);
}

/** "I need help", with where the phone is, or a line saying it couldn't tell. */
export function helpMessage(language: Lang, found: Located): string {
  if (found.ok) {
    const metres = roughMetres(found.accuracyMetres);
    const link = mapsLink(found.spot);
    return language === 'gu'
      ? `મને મદદ જોઈએ છે. હું અહીં છું: ${link} (આશરે ${guDigits(metres)} મીટરમાં)`
      : `I need help. I am here: ${link} (to within about ${metres} m)`;
  }
  return language === 'gu'
    ? 'મને મદદ જોઈએ છે. મારો ફોન હું ક્યાં છું તે શોધી શક્યો નથી. મને ફોન કરો.'
    : "I need help. My phone couldn't find where I am. Please call me.";
}

/** The daily message to someone at home. */
export function fineMessage(language: Lang, city: { gu: string; en: string } | undefined): string {
  if (language === 'gu') {
    return city === undefined
      ? 'અમે બધાં મજામાં છીએ.'
      : `અમે બધાં મજામાં છીએ. આજે અમે ${city.gu}માં છીએ.`;
  }
  return city === undefined ? 'We are all fine.' : `We are all fine. Today we are in ${city.en}.`;
}

function digitsOf(phone: string): string {
  return phone.replace(/\D/g, '');
}

/** Opens WhatsApp on a chat with that number, the message typed in. Needs internet. */
export function whatsAppMessage(phone: string, text: string): string {
  return `https://wa.me/${digitsOf(phone)}?text=${encodeURIComponent(text)}`;
}

/**
 * Opens the phone's own messages with the text typed in. An SMS needs only a mobile signal,
 * not internet. The iPhone and Android write the link slightly differently.
 */
export function smsMessage(phone: string, text: string, apple: boolean): string {
  return `sms:+${digitsOf(phone)}${apple ? '&' : '?'}body=${encodeURIComponent(text)}`;
}

/** True on an iPhone or iPad, which want their own kind of SMS link. */
export function isApple(userAgent: string): boolean {
  return /iPhone|iPad|iPod/.test(userAgent);
}

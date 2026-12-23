import { computed } from '@preact/signals';
import type { Address } from '../content/cards';
import type { Words } from '../lib/language';
import {
  hotelsDocument,
  meetingDocument,
  meetingIsOn,
  readHotels,
  readMeeting,
  type Hotel,
  type HotelsForm,
  type Meeting,
} from '../lib/places';
import { currentDate, stopOn } from '../lib/trip';
import { now } from './clock';
import { stored } from './store';
import { isPlanner } from './view';

/*
 * The hotels and the meeting point on this phone.
 */

const savedHotels = stored('hotels');
const savedMeeting = stored('meeting');

export const hotelsData = savedHotels.data;

/** The hotel where the family is today, by the date. */
export const todaysHotel = computed<Hotel | undefined>(
  () => readHotels(savedHotels.data.value)[stopOn(currentDate(now.value)).id],
);

/** The meeting point, until it clears itself at 4 in the morning. */
export const currentMeeting = computed<Meeting | undefined>(() => {
  const meeting = readMeeting(savedMeeting.data.value);
  return meeting !== undefined && meetingIsOn(meeting, now.value) ? meeting : undefined;
});

/**
 * What the "Take me to the hotel" card shows: today's hotel for the driver, or a line for the
 * family saying how the address gets there.
 */
export function hotelForCard(): { address?: Address; note: Words } {
  const hotel = todaysHotel.value;
  if (hotel?.name !== undefined || hotel?.address !== undefined) {
    return {
      address: { name: hotel.name ?? '', lines: hotel.address ?? [] },
      note: { gu: 'ડ્રાઇવરને આ કાર્ડ બતાવો.', en: 'Show this card to the driver.' },
    };
  }
  return {
    note: isPlanner.value
      ? {
          gu: 'આયોજનમાં "જગ્યાઓ" પર હોટેલનું સરનામું ઉમેરો, પછી અહીં દેખાશે.',
          en: "Add the hotel's address on Manage, Places, and it shows here.",
        }
      : {
          gu: 'આ ફોનમાં હોટેલનું સરનામું હજી નથી.',
          en: "The hotel's address isn't on this phone yet.",
        },
  };
}

export function saveHotels(form: HotelsForm): boolean {
  return savedHotels.save(hotelsDocument(form));
}

/** Sets the meeting point, from where someone is standing or from typed coordinates. */
export function saveMeeting(name: string, spot: string): boolean {
  const document = meetingDocument(name, spot, new Date());
  return document !== undefined && savedMeeting.save(document);
}

export function clearMeeting(): boolean {
  return savedMeeting.save(undefined);
}

import { digits, type Lang, type Words } from '../lib/language';
import { formatMoney, toHome } from '../lib/money';
import { freshness } from '../lib/rate';
import { currentTrip, formatDayEn, formatDayGu } from '../lib/trip';
import { now } from '../state/clock';
import { rate, type CurrentRate } from '../state/rate';

/** How fresh the rate is, in words, and whether it may be out of date. */
export function rateWords(current: CurrentRate, at: Date): { words: Words; outOfDate: boolean } {
  const state = freshness(current, current.checkedAt, at.getTime());
  if (state.kind === 'live') {
    const { minutes } = state;
    if (minutes < 2) {
      return {
        words: { gu: 'તાજો દર, હમણાં જ મળ્યો', en: 'Live rate, just updated' },
        outOfDate: false,
      };
    }
    if (minutes < 60) {
      return {
        words: {
          gu: `તાજો દર, ${digits('gu', minutes)} મિનિટ પહેલાં મળ્યો`,
          en: `Live rate, updated ${minutes} minutes ago`,
        },
        outOfDate: false,
      };
    }
    const hours = Math.floor(minutes / 60);
    return {
      words: {
        gu: `તાજો દર, ${digits('gu', hours)} કલાક પહેલાં મળ્યો`,
        en: `Live rate, updated ${hours} ${hours === 1 ? 'hour' : 'hours'} ago`,
      },
      outOfDate: false,
    };
  }
  const from: Words = {
    gu: `${formatDayGu(current.date)}નો દર`,
    en: `Rate from ${formatDayEn(current.date)}`,
  };
  if (!state.outOfDate) return { words: from, outOfDate: false };
  return {
    words: {
      gu: `${from.gu}. ઇન્ટરનેટ ચાલુ કરીને ખોલો, એટલે નવો દર આવશે.`,
      en: `${from.en}. Open the app with internet to update it.`,
    },
    outOfDate: true,
  };
}

/** The current rate's words, kept up to date as time passes and new rates arrive. */
export function useRateWords() {
  return rateWords(rate.value, now.value);
}

/** A range of dong in home money at today's rate, such as ₹18–55. */
export function homeRange(low: number, high: number, lang: Lang): string {
  const { home } = currentTrip();
  const from = formatMoney(toHome(low, rate.value, home), home, lang);
  const to = formatMoney(toHome(high, rate.value, home), home, lang);
  // The second one without its sign: the first already says which money it is.
  return `${from}–${to.replace(/^[^\d૦-૯]+/, '')}`;
}

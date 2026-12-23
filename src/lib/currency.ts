/*
 * The currencies the app can convert between, and what one US dollar bought on the day this
 * version was made. A phone that has never reached the rate service still has a rough rate for
 * every pair, and Money says how old it is.
 */

export interface Currency {
  code: string;
  name: string;
  /** What one US dollar bought on BUILT_IN_DATE. */
  perDollar: number;
  /** Digits after the point in everyday prices. */
  decimals: 0 | 2;
}

/** The day the built-in rates are from, from the same free rate service the app uses. */
export const BUILT_IN_DATE = '2026-12-23';

export const CURRENCIES: readonly Currency[] = [
  { code: 'AED', name: 'UAE dirham', perDollar: 3.6725, decimals: 2 },
  { code: 'AUD', name: 'Australian dollar', perDollar: 1.541, decimals: 2 },
  { code: 'BDT', name: 'Bangladeshi taka', perDollar: 125.14, decimals: 0 },
  { code: 'BRL', name: 'Brazilian real', perDollar: 5.6595, decimals: 2 },
  { code: 'CAD', name: 'Canadian dollar', perDollar: 1.4362, decimals: 2 },
  { code: 'CHF', name: 'Swiss franc', perDollar: 0.86581, decimals: 2 },
  { code: 'CNY', name: 'Chinese yuan', perDollar: 6.7073, decimals: 2 },
  { code: 'CZK', name: 'Czech koruna', perDollar: 22.895, decimals: 0 },
  { code: 'DKK', name: 'Danish krone', perDollar: 6.9979, decimals: 2 },
  { code: 'EGP', name: 'Egyptian pound', perDollar: 53.801, decimals: 2 },
  { code: 'EUR', name: 'Euro', perDollar: 0.93612, decimals: 2 },
  { code: 'GBP', name: 'British pound', perDollar: 0.78342, decimals: 2 },
  { code: 'HKD', name: 'Hong Kong dollar', perDollar: 7.837, decimals: 2 },
  { code: 'HUF', name: 'Hungarian forint', perDollar: 344.26, decimals: 0 },
  { code: 'IDR', name: 'Indonesian rupiah', perDollar: 18433, decimals: 0 },
  { code: 'INR', name: 'Indian rupee', perDollar: 92.86, decimals: 0 },
  { code: 'JPY', name: 'Japanese yen', perDollar: 161.68, decimals: 0 },
  { code: 'KES', name: 'Kenyan shilling', perDollar: 130.27, decimals: 0 },
  { code: 'KHR', name: 'Cambodian riel', perDollar: 4073.7, decimals: 0 },
  { code: 'KRW', name: 'South Korean won', perDollar: 1338.9, decimals: 0 },
  { code: 'LAK', name: 'Lao kip', perDollar: 22573, decimals: 0 },
  { code: 'LKR', name: 'Sri Lankan rupee', perDollar: 333.56, decimals: 0 },
  { code: 'MVR', name: 'Maldivian rufiyaa', perDollar: 15.442, decimals: 2 },
  { code: 'MXN', name: 'Mexican peso', perDollar: 19.979, decimals: 2 },
  { code: 'MYR', name: 'Malaysian ringgit', perDollar: 4.1768, decimals: 2 },
  { code: 'NOK', name: 'Norwegian krone', perDollar: 9.9556, decimals: 2 },
  { code: 'NPR', name: 'Nepalese rupee', perDollar: 148.65, decimals: 0 },
  { code: 'NZD', name: 'New Zealand dollar', perDollar: 1.8641, decimals: 2 },
  { code: 'PHP', name: 'Philippine peso', perDollar: 64.258, decimals: 2 },
  { code: 'PKR', name: 'Pakistani rupee', perDollar: 276.26, decimals: 0 },
  { code: 'PLN', name: 'Polish zloty', perDollar: 4.1584, decimals: 2 },
  { code: 'QAR', name: 'Qatari riyal', perDollar: 3.64, decimals: 2 },
  { code: 'SAR', name: 'Saudi riyal', perDollar: 3.75, decimals: 2 },
  { code: 'SEK', name: 'Swedish krona', perDollar: 10.541, decimals: 2 },
  { code: 'SGD', name: 'Singapore dollar', perDollar: 1.3019, decimals: 2 },
  { code: 'THB', name: 'Thai baht', perDollar: 34.151, decimals: 2 },
  { code: 'TRY', name: 'Turkish lira', perDollar: 51.492, decimals: 2 },
  { code: 'TWD', name: 'New Taiwan dollar', perDollar: 33.125, decimals: 0 },
  { code: 'USD', name: 'US dollar', perDollar: 1, decimals: 2 },
  { code: 'VND', name: 'Vietnamese dong', perDollar: 26108, decimals: 0 },
  { code: 'ZAR', name: 'South African rand', perDollar: 17.865, decimals: 2 },
];

export function findCurrency(code: unknown): Currency | undefined {
  return CURRENCIES.find((currency) => currency.code === code);
}

export function decimalsOf(code: string): 0 | 2 {
  return findCurrency(code)?.decimals ?? 2;
}

/** How much local money one unit of the home currency bought when this version was made. */
export function builtInPerHome(home: string, local: string): number {
  return (findCurrency(local)?.perDollar ?? 1) / (findCurrency(home)?.perDollar ?? 1);
}

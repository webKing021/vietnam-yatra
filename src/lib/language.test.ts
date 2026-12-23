import { describe, expect, it } from 'vitest';
import { digits, nights, pick } from './language';

describe('language', () => {
  const words = { gu: 'મદદ', en: 'Help' };

  it('picks the words for the chosen language', () => {
    expect(pick('en', words)).toBe('Help');
    expect(pick('gu', words)).toBe('મદદ');
  });

  it('uses Gujarati digits only in Gujarati', () => {
    expect(digits('en', 115)).toBe('115');
    expect(digits('gu', 115)).toBe('૧૧૫');
  });

  it('counts nights in both languages', () => {
    expect(nights('en', 1)).toBe('1 night');
    expect(nights('en', 4)).toBe('4 nights');
    expect(nights('gu', 4)).toBe('૪ રાત');
  });
});

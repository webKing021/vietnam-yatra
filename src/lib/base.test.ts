import { describe, expect, it } from 'vitest';
import { toApp, toSite } from './base';

const FOLDER = '/vietnam-yatra';

describe('an app in a folder of a site', () => {
  it('puts the folder in front of its own screens only', () => {
    expect(toSite('/', FOLDER)).toBe('/vietnam-yatra/');
    expect(toSite('/spend/add?d=5', FOLDER)).toBe('/vietnam-yatra/spend/add?d=5');
    for (const other of ['tel:115', 'https://wa.me/1', '//example.com', 'sms:1']) {
      expect(toSite(other, FOLDER)).toBe(other);
    }
  });

  it('takes the folder off the browser address', () => {
    expect(toApp('/vietnam-yatra/', FOLDER)).toBe('/');
    expect(toApp('/vietnam-yatra', FOLDER)).toBe('/');
    expect(toApp('/vietnam-yatra?a=1', FOLDER)).toBe('/?a=1');
    expect(toApp('/vietnam-yatra/help/doctor', FOLDER)).toBe('/help/doctor');
    expect(toApp('/vietnam-yatra-old/help', FOLDER)).toBe('/vietnam-yatra-old/help');
  });

  it('changes nothing at the root of a site', () => {
    expect(toSite('/help', '')).toBe('/help');
    expect(toApp('/help?x=1', '')).toBe('/help?x=1');
  });
});

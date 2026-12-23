import { describe, expect, it } from 'vitest';
import { fineMessage, helpMessage, isApple, mapsLink, smsMessage, whatsAppMessage } from './alert';
import { readContacts } from './contacts';

// A made-up spot in Da Nang.
const HERE = { ok: true as const, spot: { lat: 16.0544, lng: 108.2022 }, accuracyMetres: 14 };

describe('the help alert', () => {
  it('says where the phone is, as a link Google Maps opens', () => {
    expect(mapsLink(HERE.spot)).toBe('https://maps.google.com/?q=16.054400,108.202200');
    expect(helpMessage('en', HERE)).toBe(
      'I need help. I am here: https://maps.google.com/?q=16.054400,108.202200 (to within about 10 m)',
    );
  });

  it('keeps the link in ordinary digits in Gujarati, so it still opens', () => {
    const text = helpMessage('gu', { ...HERE, accuracyMetres: 47 });
    expect(text).toContain('https://maps.google.com/?q=16.054400,108.202200');
    expect(text).toContain('આશરે ૫૦ મીટરમાં');
  });

  it("still asks for help when the phone can't tell where it is", () => {
    expect(helpMessage('en', { ok: false, why: 'denied' })).toBe(
      "I need help. My phone couldn't find where I am. Please call me.",
    );
  });

  it('opens WhatsApp, or SMS without internet, with the words typed in', () => {
    expect(whatsAppMessage('+91 98765 43210', 'I need help.')).toBe(
      'https://wa.me/919876543210?text=I%20need%20help.',
    );
    expect(smsMessage('+91 98765 43210', 'Hi', false)).toBe('sms:+919876543210?body=Hi');
    expect(smsMessage('+91 98765 43210', 'Hi', true)).toBe('sms:+919876543210&body=Hi');
  });

  it('knows an iPhone from an Android phone', () => {
    expect(isApple('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')).toBe(true);
    expect(isApple('Mozilla/5.0 (Linux; Android 15; Pixel 9)')).toBe(false);
  });
});

describe('the daily "we\'re fine" message', () => {
  it("names the day's city during the trip", () => {
    expect(fineMessage('en', { gu: 'સાપા', en: 'Sapa' })).toBe(
      'We are all fine. Today we are in Sapa.',
    );
    expect(fineMessage('gu', { gu: 'સાપા', en: 'Sapa' })).toBe(
      'અમે બધાં મજામાં છીએ. આજે અમે સાપામાં છીએ.',
    );
    expect(fineMessage('en', undefined)).toBe('We are all fine.');
  });

  it('goes to the person at home saved in the contacts', () => {
    expect(readContacts({ backupName: 'Kaka', backupPhone: '+91 90000 33333' }).backup).toEqual({
      name: 'Kaka',
      phone: '+91 90000 33333',
    });
    // Without the country code, or without a name, there is no one to send it to.
    expect(readContacts({ backupName: 'Kaka', backupPhone: '90000 33333' }).backup).toBeUndefined();
    expect(readContacts({ backupPhone: '+91 90000 33333' }).backup).toBeUndefined();
  });
});

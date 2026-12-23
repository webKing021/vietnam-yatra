import { describe, expect, it } from 'vitest';
import {
  EMPTY_PERSON,
  MOST_PEOPLE,
  checkContacts,
  contactsDocument,
  contactsFormFrom,
  isPhone,
  isShortPhone,
  readContacts,
  telLink,
  whatsAppLink,
  withEmptyPerson,
  type ContactsForm,
} from './contacts';

const ASHA = { name: 'Asha', phone: '+91 90000 11111', helper: true };
const DEV = { name: 'Dev', phone: '+91 90000 22222', helper: false };

function form(change: Partial<ContactsForm['details']> = {}, people = [ASHA, DEV]): ContactsForm {
  const { details } = contactsFormFrom(undefined);
  return { people, details: { ...details, ...change } };
}

describe('phone numbers', () => {
  it('need the country code, so they work from abroad', () => {
    for (const good of ['+91 90000 11111', '+84 (24) 1234-5678']) expect(isPhone(good)).toBe(true);
    for (const bad of ['90000 11111', '+12', '+91 9000x 11111', `+${'1'.repeat(16)}`, ''])
      expect(isPhone(bad), bad).toBe(false);
  });

  it('can be short only for emergency services', () => {
    expect(isShortPhone('112')).toBe(true);
    expect(isShortPhone('+39 06 1234567')).toBe(true);
    expect(isShortPhone('1')).toBe(false);
    expect(isShortPhone('help')).toBe(false);
  });

  it('open the dialler and WhatsApp', () => {
    expect(telLink('+91 90000 11111')).toBe('tel:+919000011111');
    expect(telLink('115')).toBe('tel:115');
    expect(whatsAppLink('+91 90000 11111')).toBe('https://wa.me/919000011111');
  });
});

describe('the contacts', () => {
  it('come back as they were saved, with empty rows and boxes left out', () => {
    const typed = form({ insurer: ' Example Cover ', ambulance: '112' }, [ASHA, DEV, EMPTY_PERSON]);
    const saved = contactsDocument(typed);
    expect(saved).toEqual({ people: [ASHA, DEV], insurer: 'Example Cover', ambulance: '112' });
    expect(readContacts(saved)).toEqual({
      people: [ASHA, DEV],
      helpers: [ASHA],
      insurer: 'Example Cover',
      ambulance: '112',
    });
    expect(contactsDocument(form({}, []))).toEqual({});
  });

  it('leave out a number that cannot be dialled, rather than show it wrong', () => {
    const read = readContacts({
      people: [{ name: 'Asha', phone: '12345' }, 'Dev', { phone: '+91 90000 22222' }],
      embassyPhone: 'ask the hotel',
      backupPhone: '+91 90000 33333',
    });
    expect(read).toEqual({ people: [], helpers: [] });
    expect(readContacts('contacts')).toEqual({ people: [], helpers: [] });
  });

  it('say what to fix before saving', () => {
    const problems = checkContacts(
      form({ police: 'x', embassyPhone: '0123', backupPhone: '+91 90000 33333' }, [
        { ...ASHA, phone: '90000 11111' },
        { ...DEV, name: ' ' },
        EMPTY_PERSON,
      ]),
    );
    expect([...problems]).toEqual([
      [0, 'phone'],
      [1, 'name'],
      ['embassyPhone', 'phone'],
      ['police', 'short'],
      ['backupName', 'name'],
    ]);
    expect(checkContacts(form()).size).toBe(0);
  });

  it('always have one empty row to type in, up to the most people', () => {
    expect(withEmptyPerson([])).toEqual([EMPTY_PERSON]);
    expect(withEmptyPerson([ASHA, EMPTY_PERSON, EMPTY_PERSON])).toEqual([ASHA, EMPTY_PERSON]);
    expect(withEmptyPerson(Array(MOST_PEOPLE).fill(ASHA))).toHaveLength(MOST_PEOPLE);
  });
});

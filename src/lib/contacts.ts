/*
 * The people and numbers a family needs on a trip: who to call when someone is lost, the travel
 * insurance, the embassy, and one person at home who gets the daily "we're fine" message. They
 * are typed on Manage and stay in this phone's storage.
 */

export const MOST_PEOPLE = 8;
export const PERSON_LIMIT = 40;
export const PHONE_LIMIT = 24;

export const DETAIL_FIELDS = [
  'insurer',
  'insurancePhone',
  'policy',
  'embassyPhone',
  'ambulance',
  'police',
  'backupName',
  'backupPhone',
] as const;
export type DetailField = (typeof DETAIL_FIELDS)[number];

export const DETAIL_LIMITS: Record<DetailField, number> = {
  insurer: 60,
  insurancePhone: PHONE_LIMIT,
  policy: 40,
  embassyPhone: PHONE_LIMIT,
  ambulance: PHONE_LIMIT,
  police: PHONE_LIMIT,
  backupName: PERSON_LIMIT,
  backupPhone: PHONE_LIMIT,
};

/** Numbers for calling from any country. */
export const PHONE_FIELDS: readonly DetailField[] = [
  'insurancePhone',
  'embassyPhone',
  'backupPhone',
];
/** Short local numbers, such as 112, which have no country code. */
export const SHORT_FIELDS: readonly DetailField[] = ['ambulance', 'police'];

export interface Contact {
  name: string;
  phone: string;
}

/** Someone in the family. `helper` puts them on the "I'm lost" card and the help message. */
export interface Person extends Contact {
  helper: boolean;
}

export interface ContactsForm {
  people: Person[];
  details: Record<DetailField, string>;
}

export interface Contacts {
  people: readonly Person[];
  helpers: readonly Person[];
  insurer?: string;
  insurancePhone?: string;
  policy?: string;
  embassyPhone?: string;
  ambulance?: string;
  police?: string;
  backup?: Contact;
}

export const EMPTY_PERSON: Person = { name: '', phone: '', helper: true };

/**
 * A number anyone can dial from any phone: a + and the country code, then the number, 8 to 15
 * digits in all. Spaces, dashes and brackets are fine.
 */
export function isPhone(text: string): boolean {
  const trimmed = text.trim();
  if (!/^\+[\d\s()-]+$/.test(trimmed)) return false;
  const count = trimmed.replace(/\D/g, '').length;
  return count >= 8 && count <= 15;
}

/** An emergency number such as 112 or 999, or a full one. */
export function isShortPhone(text: string): boolean {
  return /^\d{2,6}$/.test(text.trim()) || isPhone(text);
}

/** For the phone's dialler. Short local numbers such as 115 stay as they are. */
export function telLink(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return phone.trim().startsWith('+') ? `tel:+${digits}` : `tel:${digits}`;
}

/** Opens a chat in WhatsApp, which needs the country code and internet. */
export function whatsAppLink(phone: string): string {
  return `https://wa.me/${phone.replace(/\D/g, '')}`;
}

function recordOf(data: unknown): Record<string, unknown> {
  return typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : {};
}

function text(value: unknown, limit: number): string {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

/** The form, filled in from what the phone has. */
export function contactsFormFrom(data: unknown): ContactsForm {
  const record = recordOf(data);
  const people = (Array.isArray(record.people) ? record.people : [])
    .slice(0, MOST_PEOPLE)
    .map((item): Person => {
      const person = recordOf(item);
      return {
        name: text(person.name, PERSON_LIMIT),
        phone: text(person.phone, PHONE_LIMIT),
        helper: person.helper !== false,
      };
    })
    .filter((person) => !isEmpty(person));
  const details = Object.fromEntries(
    DETAIL_FIELDS.map((field) => [field, text(record[field], DETAIL_LIMITS[field])]),
  ) as Record<DetailField, string>;
  return { people, details };
}

/**
 * The contacts as Help shows them. A number that can't be dialled, or has no name, is left out
 * rather than shown wrong.
 */
export function readContacts(data: unknown): Contacts {
  const { people: typed, details } = contactsFormFrom(data);
  const people = typed.filter((person) => person.name !== '' && isPhone(person.phone));
  const contacts: Contacts = { people, helpers: people.filter((person) => person.helper) };
  if (details.insurer !== '') contacts.insurer = details.insurer;
  if (details.policy !== '') contacts.policy = details.policy;
  if (isPhone(details.insurancePhone)) contacts.insurancePhone = details.insurancePhone;
  if (isPhone(details.embassyPhone)) contacts.embassyPhone = details.embassyPhone;
  if (isShortPhone(details.ambulance)) contacts.ambulance = details.ambulance;
  if (isShortPhone(details.police)) contacts.police = details.police;
  if (details.backupName !== '' && isPhone(details.backupPhone)) {
    contacts.backup = { name: details.backupName, phone: details.backupPhone };
  }
  return contacts;
}

function isEmpty(person: Person): boolean {
  return person.name.trim() === '' && person.phone.trim() === '';
}

/** The rows to show: those typed so far, and one empty row to add another. */
export function withEmptyPerson(rows: readonly Person[]): Person[] {
  let end = rows.length;
  while (end > 0 && isEmpty(rows[end - 1] ?? EMPTY_PERSON)) end -= 1;
  const typed = rows.slice(0, end);
  return typed.length >= MOST_PEOPLE ? typed : [...typed, EMPTY_PERSON];
}

/** What to fix before saving. Rows are named by their number, details by their field. */
export type ContactProblem = 'phone' | 'short' | 'name';

export function checkContacts(form: ContactsForm): Map<number | DetailField, ContactProblem> {
  const problems = new Map<number | DetailField, ContactProblem>();
  form.people.forEach((person, index) => {
    if (isEmpty(person)) return;
    if (!isPhone(person.phone)) problems.set(index, 'phone');
    else if (person.name.trim() === '') problems.set(index, 'name');
  });
  for (const field of PHONE_FIELDS) {
    const value = form.details[field].trim();
    if (value !== '' && !isPhone(value)) problems.set(field, 'phone');
  }
  for (const field of SHORT_FIELDS) {
    const value = form.details[field].trim();
    if (value !== '' && !isShortPhone(value)) problems.set(field, 'short');
  }
  if (form.details.backupPhone.trim() !== '' && form.details.backupName.trim() === '') {
    problems.set('backupName', 'name');
  }
  return problems;
}

/** What is saved: each field trimmed, and empty ones left out. */
export function contactsDocument(form: ContactsForm): Record<string, unknown> {
  const document: Record<string, unknown> = {};
  const people = form.people
    .filter((person) => !isEmpty(person))
    .map((person) => ({
      name: text(person.name, PERSON_LIMIT),
      phone: text(person.phone, PHONE_LIMIT),
      helper: person.helper,
    }))
    .slice(0, MOST_PEOPLE);
  if (people.length > 0) document.people = people;
  for (const field of DETAIL_FIELDS) {
    const value = text(form.details[field], DETAIL_LIMITS[field]);
    if (value !== '') document[field] = value;
  }
  return document;
}

import { computed } from '@preact/signals';
import { contactsDocument, readContacts, type ContactsForm } from '../lib/contacts';
import { stored } from './store';

const saved = stored('contacts');

export const contactsData = saved.data;
export const contacts = computed(() => readContacts(saved.data.value));

export function saveContacts(form: ContactsForm): boolean {
  return saved.save(contactsDocument(form));
}

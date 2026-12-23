import { useState } from 'preact/hooks';
import { FormGroup, TextField } from '../components/Fields';
import { T, n } from '../components/Language';
import { Masthead, Screen, TONES } from '../components/Layout';
import { PlannerOnly, SavedNote } from '../components/PlannerOnly';
import {
  DETAIL_LIMITS,
  PERSON_LIMIT,
  PHONE_FIELDS,
  PHONE_LIMIT,
  SHORT_FIELDS,
  checkContacts,
  contactsFormFrom,
  withEmptyPerson,
  type ContactProblem,
  type ContactsForm,
  type DetailField,
  type Person,
} from '../lib/contacts';
import type { Words } from '../lib/language';
import { hasGuide } from '../lib/trip';
import { contactsData, saveContacts } from '../state/contacts';

const PROBLEMS: Record<ContactProblem, Words> = {
  phone: {
    gu: 'નંબર + અને દેશના કોડથી શરૂ કરો, જેમ કે +91',
    en: 'Start with + and the country code, like +91',
  },
  short: { gu: '૧૧૨ જેવો નંબર લખો', en: 'Write a number like 112' },
  name: { gu: 'આ નંબર માટે નામ લખો', en: 'Add a name for this number' },
};

const LABELS: Record<DetailField, Words> = {
  insurer: { gu: 'વીમા કંપની', en: 'Insurance company' },
  insurancePhone: { gu: 'વીમાની હેલ્પલાઇન', en: 'Insurance helpline' },
  policy: { gu: 'પૉલિસી નંબર', en: 'Policy number' },
  embassyPhone: { gu: 'તમારા દેશના દૂતાવાસનો ફોન', en: "Your country's embassy, phone" },
  ambulance: { gu: 'ત્યાંની ઍમ્બ્યુલન્સ', en: 'Ambulance there' },
  police: { gu: 'ત્યાંની પોલીસ', en: 'Police there' },
  backupName: { gu: 'નામ', en: 'Name' },
  backupPhone: { gu: 'વૉટ્સઍપ નંબર', en: 'WhatsApp number' },
};

function Details({ start }: { start: ContactsForm }) {
  const [form, setForm] = useState<ContactsForm>({
    ...start,
    people: withEmptyPerson(start.people),
  });
  const [problems, setProblems] = useState<Map<number | DetailField, ContactProblem>>(new Map());
  const [saved, setSaved] = useState<boolean | undefined>(undefined);

  const changePerson = (index: number, change: Partial<Person>) => {
    setForm((now) => ({
      ...now,
      people: withEmptyPerson(
        now.people.map((person, at) => (at === index ? { ...person, ...change } : person)),
      ),
    }));
    setSaved(undefined);
  };

  const save = (event: Event) => {
    event.preventDefault();
    const found = checkContacts(form);
    setProblems(found);
    setSaved(found.size > 0 ? undefined : saveContacts(form));
  };

  const field = (name: DetailField) => {
    const problem = problems.get(name);
    return (
      <TextField
        key={name}
        id={`contact-${name}`}
        label={LABELS[name]}
        value={form.details[name]}
        limit={DETAIL_LIMITS[name]}
        inputMode={[...PHONE_FIELDS, ...SHORT_FIELDS].includes(name) ? 'tel' : 'text'}
        problem={problem && PROBLEMS[problem]}
        onChange={(value) => {
          setForm((now) => ({ ...now, details: { ...now.details, [name]: value } }));
          setSaved(undefined);
        }}
      />
    );
  };

  return (
    <form class="form" onSubmit={save} noValidate>
      {form.people.map((person, index) => {
        const problem = problems.get(index);
        return (
          <FormGroup
            key={index}
            legend={{ gu: `વ્યક્તિ ${n(index + 1)}`, en: `Person ${index + 1}` }}
          >
            <TextField
              id={`person-${index}-name`}
              label={{ gu: 'નામ', en: 'Name' }}
              value={person.name}
              limit={PERSON_LIMIT}
              problem={problem === 'name' ? PROBLEMS.name : undefined}
              onChange={(name) => changePerson(index, { name })}
            />
            <TextField
              id={`person-${index}-phone`}
              label={{ gu: 'ફોન, દેશના કોડ સાથે', en: 'Phone, with the country code' }}
              value={person.phone}
              limit={PHONE_LIMIT}
              inputMode="tel"
              problem={problem === 'phone' ? PROBLEMS.phone : undefined}
              onChange={(phone) => changePerson(index, { phone })}
            />
            <label class="sheet__check">
              <input
                id={`person-${index}-helper`}
                type="checkbox"
                checked={person.helper}
                onChange={(event) => changePerson(index, { helper: event.currentTarget.checked })}
              />
              <T gu="કોઈ ખોવાય ત્યારે આમને ફોન કરવો" en="Someone to call when a person is lost" />
            </label>
          </FormGroup>
        );
      })}

      <FormGroup legend={{ gu: 'પ્રવાસ વીમો', en: 'Travel insurance' }}>
        {field('insurer')}
        {field('insurancePhone')}
        {field('policy')}
      </FormGroup>
      <FormGroup legend={{ gu: 'ત્યાંના નંબર', en: 'Numbers over there' }}>
        {/* The guide already has Vietnam's emergency numbers. */}
        {!hasGuide() && field('ambulance')}
        {!hasGuide() && field('police')}
        {field('embassyPhone')}
      </FormGroup>
      <FormGroup
        legend={{ gu: 'ઘરે એક વ્યક્તિ', en: 'A person at home' }}
        hint={{
          gu: 'દરરોજ "અમે મજામાં છીએ" સંદેશ માટે, જે "આજે" પરથી એક ટૅપથી મોકલી શકાય છે.',
          en: 'For the daily "we\'re fine" message, which Today sends with one tap.',
        }}
      >
        {field('backupName')}
        {field('backupPhone')}
      </FormGroup>

      <button type="submit" class="button button--primary">
        <T gu="સાચવો" en="Save" />
      </button>
      <SavedNote saved={saved} />
    </form>
  );
}

/** /manage/contacts: the family's numbers, the insurance, and someone at home. */
export function ContactsScreen() {
  return (
    <Screen en="Contacts" theme={TONES.manage}>
      <Masthead tone="manage" gu="સંપર્કો" en="Contacts" />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            <T
              gu="આ નંબર મદદ પર દેખાય છે, ઇન્ટરનેટ વગર પણ. તે આ ફોનમાં જ રહે છે."
              en="These numbers show on Help, offline too. They stay on this phone."
            />
          </p>
          <Details start={contactsFormFrom(contactsData.value)} />
        </div>
      </PlannerOnly>
    </Screen>
  );
}

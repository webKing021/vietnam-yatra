import { useState } from 'preact/hooks';
import { T, n, t } from '../components/Language';
import { Masthead, Screen, TONES } from '../components/Layout';
import { PlannerOnly, SavedNote } from '../components/PlannerOnly';
import { USE_WORDS } from '../content/medicines';
import type { Words } from '../lib/language';
import {
  DOSE_LIMIT,
  MEDICINE_USES,
  NAME_LIMIT,
  WHO_LIMIT,
  checkMedicines,
  medicinesFormFrom,
  withEmptyMedicine,
  type MedicineProblem,
  type MedicineRow,
  type MedicineUse,
} from '../lib/medicines';
import { medicinesData, saveMedicines } from '../state/medicines';

const PROBLEMS: Record<MedicineProblem, Words> = {
  name: { gu: 'દવાનું મૂળ નામ લખો', en: "Write the medicine's generic name" },
  who: { gu: 'કોની દવા છે તે લખો', en: 'Say whose medicine it is' },
};

function MedicineRows({ start }: { start: MedicineRow[] }) {
  const [rows, setRows] = useState(() => withEmptyMedicine(start));
  const [problems, setProblems] = useState<Map<number, MedicineProblem>>(new Map());
  const [saved, setSaved] = useState<boolean | undefined>(undefined);

  const change = <K extends keyof MedicineRow>(index: number, key: K, value: MedicineRow[K]) => {
    setRows((current) =>
      withEmptyMedicine(current.map((row, at) => (at === index ? { ...row, [key]: value } : row))),
    );
    setSaved(undefined);
  };

  const save = (event: Event) => {
    event.preventDefault();
    const found = checkMedicines(rows);
    setProblems(found);
    if (found.size > 0) {
      setSaved(undefined);
      return;
    }
    setSaved(saveMedicines(rows));
  };

  return (
    <form class="form" onSubmit={save} noValidate>
      {rows.map((row, index) => {
        const problem = problems.get(index);
        const id = `medicine-${index}`;
        return (
          <fieldset key={index} class="form__group" data-row={index}>
            <legend class="form__legend">
              <T gu={`દવા ${n(index + 1)}`} en={`Medicine ${index + 1}`} />
            </legend>
            <div class="field">
              <label class="field__label" for={`${id}-who`}>
                <T gu="કોની દવા" en="Whose it is" />
              </label>
              <input
                id={`${id}-who`}
                class="field__input"
                type="text"
                autoComplete="off"
                maxLength={WHO_LIMIT}
                value={row.who}
                aria-invalid={problem === 'who' ? 'true' : undefined}
                onInput={(event) => change(index, 'who', event.currentTarget.value)}
              />
            </div>
            <div class="field">
              <label class="field__label" for={`${id}-name`}>
                <T
                  gu="મૂળ નામ, પત્તા પર નાના અક્ષરે છપાયેલું"
                  en="Generic name, printed small on the strip"
                />
              </label>
              <input
                id={`${id}-name`}
                class="field__input"
                type="text"
                autoComplete="off"
                autoCapitalize="words"
                maxLength={NAME_LIMIT}
                value={row.name}
                aria-invalid={problem === 'name' ? 'true' : undefined}
                onInput={(event) => change(index, 'name', event.currentTarget.value)}
              />
            </div>
            <div class="field">
              <label class="field__label" for={`${id}-dose`}>
                <T gu="પાવર, જેમ કે ૫૦૦ મિલિગ્રામ" en="Strength, like 500 mg" />
              </label>
              <input
                id={`${id}-dose`}
                class="field__input"
                type="text"
                autoComplete="off"
                maxLength={DOSE_LIMIT}
                value={row.dose}
                onInput={(event) => change(index, 'dose', event.currentTarget.value)}
              />
            </div>
            <div class="field">
              <label class="field__label" for={`${id}-use`}>
                <T gu="શેના માટે" en="What it is for" />
              </label>
              <select
                id={`${id}-use`}
                class="field__input field__select"
                value={row.use}
                onChange={(event) => change(index, 'use', event.currentTarget.value as MedicineUse)}
              >
                {MEDICINE_USES.map((use) => (
                  <option key={use} value={use}>
                    {t(USE_WORDS[use])}
                  </option>
                ))}
              </select>
            </div>
            {problem !== undefined && (
              <span class="field__problem">
                <T {...PROBLEMS[problem]} />
              </span>
            )}
          </fieldset>
        );
      })}

      <button type="submit" class="button button--primary">
        <T gu="સાચવો" en="Save" />
      </button>
      <SavedNote saved={saved} />
    </form>
  );
}

/**
 * /manage/medicines: each person's daily medicines by their generic names. Help's "Our
 * medicines" shows them, and in Vietnam makes each a card for the pharmacist.
 */
export function MedicinesScreen() {
  return (
    <Screen en="Medicines" theme={TONES.manage}>
      <Masthead tone="manage" gu="દવાઓ" en="Medicines" />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            <T
              gu="દરેક જણની રોજની દરેક દવા માટે એક હરોળ. બ્રાન્ડ નામ નહીં, પત્તા પર નાના અક્ષરે છપાયેલું મૂળ નામ લખો, અંગ્રેજી અક્ષરોમાં. બીજા દેશમાં દવાવાળા એ જ નામ ઓળખે છે."
              en="One row for each daily medicine of each person. Write the generic name printed small on the strip, not the brand name. Pharmacists abroad know that name."
            />
          </p>
          <MedicineRows start={medicinesFormFrom(medicinesData.value)} />
        </div>
      </PlannerOnly>
    </Screen>
  );
}

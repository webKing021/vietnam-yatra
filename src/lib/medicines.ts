/*
 * The family's medicines, by their generic names, for a pharmacist in Vietnam who won't know
 * the brand names from home. They are typed on Manage and stay in this phone's storage.
 */

/** Room for every daily medicine of a family. */
export const MOST_MEDICINES = 20;
export const WHO_LIMIT = 30;
export const NAME_LIMIT = 60;
export const DOSE_LIMIT = 30;

/** What a medicine is for. The card says it in Vietnamese, so the pharmacist can check. */
export const MEDICINE_USES = [
  'diabetes',
  'blood-pressure',
  'cholesterol',
  'thyroid',
  'heart',
  'blood-thinner',
  'stomach',
  'pain',
  'allergy',
  'asthma',
  'vitamin',
  'other',
] as const;
export type MedicineUse = (typeof MEDICINE_USES)[number];

export interface Medicine {
  /** Whose it is, as typed: "Asha". */
  who: string;
  /** The generic name, as printed small on the strip: "Metformin". */
  name: string;
  /** The strength: "500 mg". May be empty. */
  dose: string;
  use: MedicineUse;
}

/** One row of the form on Manage, as typed. */
export type MedicineRow = Medicine;

export const EMPTY_MEDICINE: MedicineRow = { who: '', name: '', dose: '', use: 'other' };

function isUse(value: unknown): value is MedicineUse {
  return typeof value === 'string' && (MEDICINE_USES as readonly string[]).includes(value);
}

function rowsIn(data: unknown): readonly unknown[] {
  if (typeof data !== 'object' || data === null) return [];
  const rows = (data as Record<string, unknown>).rows;
  return Array.isArray(rows) ? rows.slice(0, MOST_MEDICINES) : [];
}

function text(record: Record<string, unknown>, key: string, limit: number): string {
  const value = record[key];
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

function rowFrom(item: unknown): MedicineRow {
  if (typeof item !== 'object' || item === null) return EMPTY_MEDICINE;
  const record = item as Record<string, unknown>;
  return {
    who: text(record, 'who', WHO_LIMIT),
    name: text(record, 'name', NAME_LIMIT),
    dose: text(record, 'dose', DOSE_LIMIT),
    use: isUse(record.use) ? record.use : 'other',
  };
}

/** The medicines as the cards show them. One without a name or an owner is left out. */
export function readMedicines(data: unknown): Medicine[] {
  return rowsIn(data)
    .map(rowFrom)
    .filter((row) => row.name !== '' && row.who !== '');
}

/** The medicines in groups, one for each person, in the order they were first typed. */
export function byPerson(
  medicines: readonly Medicine[],
): { who: string; items: { medicine: Medicine; index: number }[] }[] {
  const groups: { who: string; items: { medicine: Medicine; index: number }[] }[] = [];
  medicines.forEach((medicine, index) => {
    const key = medicine.who.toLocaleLowerCase();
    const group = groups.find((item) => item.who.toLocaleLowerCase() === key);
    if (group === undefined) groups.push({ who: medicine.who, items: [{ medicine, index }] });
    else group.items.push({ medicine, index });
  });
  return groups;
}

/** The form, filled in from what the phone has. */
export function medicinesFormFrom(data: unknown): MedicineRow[] {
  return rowsIn(data)
    .map(rowFrom)
    .filter((row) => !isEmpty(row));
}

function isEmpty(row: MedicineRow): boolean {
  return row.who.trim() === '' && row.name.trim() === '' && row.dose.trim() === '';
}

/** The rows to show: those typed so far, and one empty row to add another. */
export function withEmptyMedicine(rows: readonly MedicineRow[]): MedicineRow[] {
  let end = rows.length;
  while (end > 0 && isEmpty(rows[end - 1] ?? EMPTY_MEDICINE)) end -= 1;
  const typed = rows.slice(0, end);
  return typed.length >= MOST_MEDICINES ? typed : [...typed, EMPTY_MEDICINE];
}

/** What to fix in a row before saving. */
export type MedicineProblem = 'name' | 'who';

export function checkMedicines(rows: readonly MedicineRow[]): Map<number, MedicineProblem> {
  const problems = new Map<number, MedicineProblem>();
  rows.forEach((row, index) => {
    if (isEmpty(row)) return;
    if (row.name.trim() === '') problems.set(index, 'name');
    else if (row.who.trim() === '') problems.set(index, 'who');
  });
  return problems;
}

/** What is saved: each filled row, trimmed, in the order typed. */
export function medicinesDocument(rows: readonly MedicineRow[]): { rows: Medicine[] } {
  return {
    rows: rows
      .filter((row) => !isEmpty(row))
      .map((row) => ({
        who: row.who.trim().slice(0, WHO_LIMIT),
        name: row.name.trim().slice(0, NAME_LIMIT),
        dose: row.dose.trim().slice(0, DOSE_LIMIT),
        use: isUse(row.use) ? row.use : 'other',
      }))
      .slice(0, MOST_MEDICINES),
  };
}

/** The medicine a card's address points at (?m=2), if this phone has it. */
export function medicineAt(
  medicines: readonly Medicine[],
  which: string | undefined,
): { medicine: Medicine; index: number } | undefined {
  if (which === undefined || !/^\d{1,2}$/.test(which)) return undefined;
  const index = Number(which);
  const medicine = medicines[index];
  return medicine === undefined ? undefined : { medicine, index };
}

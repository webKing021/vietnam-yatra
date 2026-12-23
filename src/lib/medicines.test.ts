import { describe, expect, it } from 'vitest';
import {
  EMPTY_MEDICINE,
  MOST_MEDICINES,
  byPerson,
  checkMedicines,
  medicineAt,
  medicinesDocument,
  medicinesFormFrom,
  readMedicines,
  withEmptyMedicine,
  type MedicineRow,
} from './medicines';

// Made-up medicines and people. The family's own are typed on Manage, never in the code.
const FIRST: MedicineRow = {
  who: 'Person A',
  name: 'Examplamine',
  dose: '500 mg',
  use: 'diabetes',
};
const SECOND: MedicineRow = {
  who: 'Person B',
  name: 'Testolol',
  dose: '5 mg',
  use: 'blood-pressure',
};
const THIRD: MedicineRow = { who: 'person a', name: 'Sampleprazole', dose: '', use: 'stomach' };

describe('readMedicines', () => {
  it('reads the rows the phone has', () => {
    expect(readMedicines({ rows: [FIRST, SECOND] })).toEqual([FIRST, SECOND]);
  });

  it('leaves out a medicine without a name or an owner, and anything that is not one', () => {
    const rows = [{ ...FIRST, name: ' ' }, { ...SECOND, who: '' }, 'Testolol', null, THIRD];
    expect(readMedicines({ rows })).toEqual([THIRD]);
    expect(readMedicines(undefined)).toEqual([]);
    expect(readMedicines({ rows: 'Examplamine' })).toEqual([]);
  });

  it('takes an unknown use as something else, and trims what is too long', () => {
    const [read] = readMedicines({ rows: [{ ...FIRST, use: 'magic', name: 'x'.repeat(99) }] });
    expect(read?.use).toBe('other');
    expect(read?.name).toHaveLength(60);
  });

  it(`keeps at most ${MOST_MEDICINES}`, () => {
    expect(readMedicines({ rows: Array(30).fill(FIRST) })).toHaveLength(MOST_MEDICINES);
  });
});

describe('byPerson', () => {
  it("puts each person's medicines together, in the order first typed", () => {
    const groups = byPerson([FIRST, SECOND, THIRD]);
    expect(groups.map((group) => group.who)).toEqual(['Person A', 'Person B']);
    // The index is where the medicine is in the list, for the card's address.
    expect(groups[0]?.items.map((item) => item.index)).toEqual([0, 2]);
  });
});

describe('the form on Manage', () => {
  it('starts with one empty row, and adds another as each is filled in', () => {
    expect(withEmptyMedicine([])).toEqual([EMPTY_MEDICINE]);
    expect(withEmptyMedicine([FIRST])).toEqual([FIRST, EMPTY_MEDICINE]);
    expect(withEmptyMedicine([FIRST, EMPTY_MEDICINE, EMPTY_MEDICINE])).toEqual([
      FIRST,
      EMPTY_MEDICINE,
    ]);
    expect(withEmptyMedicine(Array(MOST_MEDICINES).fill(FIRST))).toHaveLength(MOST_MEDICINES);
  });

  it('fills in from the phone, without empty rows', () => {
    expect(medicinesFormFrom({ rows: [FIRST, EMPTY_MEDICINE, SECOND] })).toEqual([FIRST, SECOND]);
  });

  it('asks for the name, then whose it is, and lets empty rows be', () => {
    const problems = checkMedicines([
      { ...FIRST, name: '' },
      { ...SECOND, who: ' ' },
      EMPTY_MEDICINE,
      THIRD,
    ]);
    expect([...problems]).toEqual([
      [0, 'name'],
      [1, 'who'],
    ]);
  });

  it('saves each filled row, trimmed', () => {
    const typed = { ...FIRST, who: ' Person A ', dose: ' 500 mg ' };
    expect(medicinesDocument([typed, EMPTY_MEDICINE, SECOND])).toEqual({ rows: [FIRST, SECOND] });
  });
});

describe('medicineAt', () => {
  it("finds the medicine in the card's address", () => {
    expect(medicineAt([FIRST, SECOND], '1')).toEqual({ medicine: SECOND, index: 1 });
  });

  it('finds nothing for a number the phone does not have, or not a number at all', () => {
    for (const which of [undefined, '', '2', '-1', '1.5', 'x', '007']) {
      expect(medicineAt([FIRST, SECOND], which), String(which)).toBeUndefined();
    }
  });
});

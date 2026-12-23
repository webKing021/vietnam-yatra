import { computed } from '@preact/signals';
import {
  medicinesDocument,
  readMedicines,
  type Medicine,
  type MedicineRow,
} from '../lib/medicines';
import { stored } from './store';

const saved = stored('medicines');

export const medicinesData = saved.data;
export const medicines = computed<readonly Medicine[]>(() => readMedicines(saved.data.value));

export function saveMedicines(rows: readonly MedicineRow[]): boolean {
  return saved.save(medicinesDocument(rows));
}

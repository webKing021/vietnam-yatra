import { computed } from '@preact/signals';
import { blockingDocument, readBlocking, type BlockNumber, type BlockRow } from '../lib/blocking';
import { stored } from './store';

const saved = stored('blocking');

/** The numbers to block cards and SIMs from abroad. */
export const blockingData = saved.data;
export const blockNumbers = computed<readonly BlockNumber[]>(() => readBlocking(saved.data.value));

export function saveBlocking(rows: readonly BlockRow[]): boolean {
  return saved.save(blockingDocument(rows));
}

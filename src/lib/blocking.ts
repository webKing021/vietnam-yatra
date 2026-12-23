import { isPhone } from './contacts';

/*
 * The numbers to call from abroad to block a card, a bank account or a SIM, when a phone,
 * a wallet or a card is lost. They are typed on Manage and stay in this phone's storage.
 */

/** Room for each card, each SIM and a payment app or two. */
export const MOST_NUMBERS = 10;
export const WHAT_LIMIT = 60;
export const PHONE_LIMIT = 24;

/** One number, and what it blocks: "Bank card, Asha". */
export interface BlockNumber {
  what: string;
  phone: string;
}

/** One row of the form on Manage, as typed. */
export type BlockRow = BlockNumber;

export const EMPTY_ROW: BlockRow = { what: '', phone: '' };

function rowsIn(data: unknown): readonly unknown[] {
  if (typeof data !== 'object' || data === null) return [];
  const rows = (data as Record<string, unknown>).rows;
  return Array.isArray(rows) ? rows.slice(0, MOST_NUMBERS) : [];
}

function text(record: Record<string, unknown>, key: keyof BlockRow, limit: number): string {
  const value = record[key];
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

function rowFrom(item: unknown): BlockRow {
  if (typeof item !== 'object' || item === null) return EMPTY_ROW;
  const record = item as Record<string, unknown>;
  return { what: text(record, 'what', WHAT_LIMIT), phone: text(record, 'phone', PHONE_LIMIT) };
}

/**
 * The numbers as the lost phone page shows them. One that can't be dialled from abroad, or
 * doesn't say what it blocks, is left out rather than shown wrong.
 */
export function readBlocking(data: unknown): BlockNumber[] {
  return rowsIn(data)
    .map(rowFrom)
    .filter((row) => row.what !== '' && isPhone(row.phone));
}

/** The form, filled in from what the phone has. */
export function blockingFormFrom(data: unknown): BlockRow[] {
  return rowsIn(data)
    .map(rowFrom)
    .filter((row) => row.what !== '' || row.phone !== '');
}

/** The rows to show: those typed so far, and one empty row to add another. */
export function withEmptyRow(rows: readonly BlockRow[]): BlockRow[] {
  let end = rows.length;
  while (end > 0 && isEmpty(rows[end - 1] ?? EMPTY_ROW)) end -= 1;
  const typed = rows.slice(0, end);
  return typed.length >= MOST_NUMBERS ? typed : [...typed, EMPTY_ROW];
}

function isEmpty(row: BlockRow): boolean {
  return row.what.trim() === '' && row.phone.trim() === '';
}

/** What to fix in a row before saving. */
export type BlockProblem = 'phone' | 'what';

export function checkBlocking(rows: readonly BlockRow[]): Map<number, BlockProblem> {
  const problems = new Map<number, BlockProblem>();
  rows.forEach((row, index) => {
    const what = row.what.trim();
    const phone = row.phone.trim();
    if (what === '' && phone === '') return;
    if (!isPhone(phone)) problems.set(index, 'phone');
    else if (what === '') problems.set(index, 'what');
  });
  return problems;
}

/** What is saved: each filled row, trimmed, in the order typed. */
export function blockingDocument(rows: readonly BlockRow[]): { rows: BlockNumber[] } {
  return {
    rows: rows
      .map((row) => ({
        what: row.what.trim().slice(0, WHAT_LIMIT),
        phone: row.phone.trim().slice(0, PHONE_LIMIT),
      }))
      .filter((row) => row.what !== '' || row.phone !== '')
      .slice(0, MOST_NUMBERS),
  };
}

import { useState } from 'preact/hooks';
import { T, n } from '../components/Language';
import { Masthead, Screen, TONES } from '../components/Layout';
import { PlannerOnly, SavedNote } from '../components/PlannerOnly';
import {
  PHONE_LIMIT,
  WHAT_LIMIT,
  blockingFormFrom,
  checkBlocking,
  withEmptyRow,
  type BlockProblem,
  type BlockRow,
} from '../lib/blocking';
import type { Words } from '../lib/language';
import { blockingData, saveBlocking } from '../state/blocking';

const PROBLEMS: Record<BlockProblem, Words> = {
  phone: {
    gu: 'વિદેશથી લાગતો નંબર લખો: + અને દેશના કોડથી, જેમ કે +91',
    en: 'Write the number for calling from abroad: + and the country code, like +91',
  },
  what: { gu: 'આ નંબર શું બ્લૉક કરે છે તે લખો', en: 'Say what this number blocks' },
};

function NumbersForm({ start }: { start: BlockRow[] }) {
  const [rows, setRows] = useState(() => withEmptyRow(start));
  const [problems, setProblems] = useState<Map<number, BlockProblem>>(new Map());
  const [saved, setSaved] = useState<boolean | undefined>(undefined);

  const change = (index: number, key: keyof BlockRow, value: string) => {
    setRows((current) =>
      withEmptyRow(current.map((row, at) => (at === index ? { ...row, [key]: value } : row))),
    );
    setSaved(undefined);
  };

  const save = (event: Event) => {
    event.preventDefault();
    const found = checkBlocking(rows);
    setProblems(found);
    if (found.size > 0) {
      setSaved(undefined);
      return;
    }
    setSaved(saveBlocking(rows));
  };

  return (
    <form class="form" onSubmit={save} noValidate>
      {rows.map((row, index) => {
        const problem = problems.get(index);
        const id = `block-${index}`;
        return (
          <fieldset key={index} class="form__group" data-row={index}>
            <legend class="form__legend">
              <T gu={`નંબર ${n(index + 1)}`} en={`Number ${index + 1}`} />
            </legend>
            <div class="field">
              <label class="field__label" for={`${id}-what`}>
                <T gu="શું બ્લૉક કરે છે, કોનું" en="What it blocks, and whose" />
              </label>
              <input
                id={`${id}-what`}
                class="field__input"
                type="text"
                autoComplete="off"
                maxLength={WHAT_LIMIT}
                value={row.what}
                aria-invalid={problem === 'what' ? 'true' : undefined}
                onInput={(event) => change(index, 'what', event.currentTarget.value)}
              />
            </div>
            <div class="field">
              <label class="field__label" for={`${id}-phone`}>
                <T gu="વિદેશથી લાગતો નંબર" en="Number for calling from abroad" />
              </label>
              <input
                id={`${id}-phone`}
                class="field__input"
                type="text"
                // The phone keypad for numbers, with + on it.
                inputMode="tel"
                autoComplete="off"
                maxLength={PHONE_LIMIT}
                value={row.phone}
                aria-invalid={problem === 'phone' ? 'true' : undefined}
                onInput={(event) => change(index, 'phone', event.currentTarget.value)}
              />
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
 * /manage/blocking: the numbers that block each card, bank account and SIM from abroad. The
 * "Lost phone" and "Card doesn't work" guides show them.
 */
export function BlockingScreen() {
  return (
    <Screen en="Numbers to block" theme={TONES.manage}>
      <Masthead tone="manage" gu="બ્લૉક કરવાના નંબર" en="Numbers to block" />
      <PlannerOnly>
        <div class="body">
          <p class="section__lead">
            <T
              gu="દરેક કાર્ડની બૅન્ક, દરેક ફોનનું સિમ અને પૈસાની એપ માટે એક નંબર. કાર્ડની પાછળ કે બૅન્કની વેબસાઇટ પર + થી શરૂ થતો નંબર લખો. ટોલ-ફ્રી નંબર ઘણી વાર વિદેશથી લાગતા નથી. કાર્ડનો નંબર કે પિન અહીં ક્યારેય ન લખો."
              en="One number for each card's bank, each phone's SIM, and payment apps. Copy the one starting with + from the back of the card or the bank's website. Toll-free numbers often don't work from abroad. Never write a card number or a PIN here."
            />
          </p>
          <NumbersForm start={blockingFormFrom(blockingData.value)} />
        </div>
      </PlannerOnly>
    </Screen>
  );
}

import type { ComponentChildren } from 'preact';
import type { Words } from '../lib/language';
import { T, t } from './Language';

interface TextFieldProps {
  id: string;
  label: Words;
  value: string;
  onChange: (value: string) => void;
  limit: number;
  type?: 'text' | 'date' | 'number';
  inputMode?: 'text' | 'tel' | 'numeric';
  problem?: Words | undefined;
  hint?: Words;
  min?: string;
  list?: string;
}

/** One labelled box to type in, with what is wrong with it underneath. */
export function TextField(props: TextFieldProps) {
  const { id, label, value, onChange, limit, type = 'text', inputMode, problem, hint } = props;
  return (
    <div class="field">
      <label class="field__label" for={id}>
        <T {...label} />
      </label>
      <input
        id={id}
        class="field__input"
        type={type}
        inputMode={inputMode}
        autoComplete="off"
        maxLength={limit}
        min={props.min}
        list={props.list}
        value={value}
        aria-invalid={problem === undefined ? undefined : 'true'}
        aria-describedby={problem === undefined ? undefined : `${id}-problem`}
        onInput={(event) => onChange(event.currentTarget.value)}
      />
      {hint !== undefined && (
        <span class="field__hint">
          <T {...hint} />
        </span>
      )}
      {problem !== undefined && (
        <span id={`${id}-problem`} class="field__problem">
          <T {...problem} />
        </span>
      )}
    </div>
  );
}

interface SelectFieldProps<V extends string> {
  id: string;
  label: Words;
  value: V;
  options: readonly { value: V; words: Words }[];
  onChange: (value: V) => void;
  disabled?: boolean;
}

export function SelectField<V extends string>(props: SelectFieldProps<V>) {
  const { id, label, value, options, onChange, disabled = false } = props;
  return (
    <div class="field">
      <label class="field__label" for={id}>
        <T {...label} />
      </label>
      <select
        id={id}
        class="field__input field__select"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value as V)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.words)}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FormGroup({
  legend,
  hint,
  children,
}: {
  legend: Words;
  hint?: Words;
  children: ComponentChildren;
}) {
  return (
    <fieldset class="form__group">
      <legend class="form__legend">
        <T {...legend} />
      </legend>
      {hint !== undefined && (
        <p class="form__hint">
          <T {...hint} />
        </p>
      )}
      {children}
    </fieldset>
  );
}

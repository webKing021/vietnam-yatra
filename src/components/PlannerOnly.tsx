import type { ComponentChildren } from 'preact';
import { isPlanner } from '../state/view';
import { T } from './Language';

/** A page for whoever plans the trip. The simple view says where it went instead. */
export function PlannerOnly({ children }: { children: ComponentChildren }) {
  if (isPlanner.value) return <>{children}</>;
  return (
    <div class="body">
      <p class="section__lead">
        <T
          gu="આ ફોન સાદા દેખાવમાં છે, જેમાં આ પાનું નથી. બદલવા માટે મદદના છેડે જાઓ."
          en="This phone is in the simple view, which leaves this page out. Change that at the end of Help."
        />
      </p>
      <a class="button" href="/help">
        <T gu="મદદ પર જાઓ" en="Go to Help" />
      </a>
    </div>
  );
}

/** Under a form: saved, or the phone refused. */
export function SavedNote({ saved }: { saved: boolean | undefined }) {
  if (saved === undefined) return null;
  return saved ? (
    <p class="form__saved" role="status">
      <T gu="આ ફોનમાં સચવાઈ ગયું." en="Saved on this phone." />
    </p>
  ) : (
    <p class="field__problem" role="alert">
      <T
        gu="સચવાયું નહીં. ફોનમાં જગ્યા નથી, કે બ્રાઉઝર સાચવવા નથી દેતું."
        en="Not saved. The phone is out of space, or the browser doesn't allow saving."
      />
    </p>
  );
}

import {
  DestroyRef,
  ElementRef,
  HostAttributeToken,
  inject,
  linkedSignal,
  untracked,
} from '@angular/core';
import { ɵfieldLabelledBy, ɵregisterFieldControl } from './field-context';

/**
 * Called in the constructor of a button that opens a picker and shows its
 * value (a date picker's): in a field, it is the field's control. Named by
 * the field's label and its own text — the label alone, which its `for` would
 * give, leaves the value out of its name: a screen reader never says the date
 * picked — and described by the field's description and errors. Yours win,
 * however you write them (`x`, `[x]`, `[attr.x]`): `id`, `aria-labelledby`,
 * `aria-describedby`, an `aria-label`. While `when` is false (beside a typed
 * input, which is then the control): only yours.
 *
 * What it returns is for the host's bindings, called at each check: functions,
 * not signals, as they read the element.
 */
export function ɵfieldTrigger(options: {
  when: () => boolean;
  id: () => string | null | undefined;
  labelledBy: () => string | null | undefined;
  describedBy: () => string | null | undefined;
}) {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const registered = ɵregisterFieldControl({
    when: options.when,
    id: () => labelFor(),
    labelFor: () => labelFor(),
  });
  const field = () => (options.when() ? registered : null);
  const id = keepYours(element, 'id');
  const labelledBy = keepYours(element, 'aria-labelledby');
  const describedBy = keepYours(element, 'aria-describedby');

  const ownId = () => options.id() || field()?.id() || null;
  /** The label's `for`: the id it has, an `[attr.id]` of yours too. */
  const labelFor = linkedSignal(ownId);

  return {
    id: () => {
      const actual = id(ownId());
      // While rendering, not after: the server's HTML has it too. A label
      // already rendered is rendered again.
      untracked(() => labelFor.set(actual));
      return actual;
    },
    // After `id`: the label's `for` is the element's.
    labelledBy: () => {
      const labels = ɵfieldLabelledBy(field());
      const named = !!element.getAttribute('aria-label');
      return labelledBy(
        options.labelledBy() ||
          (labels && !named ? `${labels} ${labelFor()}` : null),
      );
    },
    describedBy: () =>
      describedBy(
        options.describedBy() || field()?.descriptionIds().join(' ') || null,
      ),
  };
}

/**
 * An attribute the host binds, and you may too: `[attr.x]` writes yours on the
 * element just before the host's bindings run, which would drop it. Returns
 * what to bind: yours if it is there (not empty), else the value given.
 */
function keepYours(element: HTMLElement, name: string) {
  // Hydrated: the server's HTML has the one written there, yours or not.
  if (inject(new HostAttributeToken(name), { optional: true }) === null)
    element.removeAttribute(name);
  let yours = !!element.getAttribute(name);
  /** What the host's binding wrote last. */
  let bound: string | null | undefined;
  /** How many of the writes to come are the host's. */
  let own = 0;
  const writes = countWrites(element, name);
  return (value: string | null): string | null => {
    const current = element.getAttribute(name);
    // Counted, not compared: yours may say the same. (The server can't count.)
    const written = writes ? writes() > own : current !== (bound ?? null);
    if (written) yours = !!current;
    const next = yours ? current : value;
    if (next !== bound) {
      // Angular writes it, once this returns (nothing to remove: no write).
      own = next === null && current === null ? 0 : 1;
    } else {
      // Yours is gone, and to Angular nothing has changed: it won't.
      own = next === current ? 0 : 1;
      if (next === null) element.removeAttribute(name);
      else if (own) element.setAttribute(name, next);
    }
    return (bound = next);
  };
}

/** How many times an attribute was written since the last call, the same value too. */
function countWrites(element: HTMLElement, name: string) {
  if (typeof MutationObserver === 'undefined') return null;
  let count = 0;
  const observer = new MutationObserver((records) => (count += records.length));
  observer.observe(element, { attributeFilter: [name] });
  inject(DestroyRef).onDestroy(() => observer.disconnect());
  return () => {
    const total = count + observer.takeRecords().length;
    count = 0;
    return total;
  };
}

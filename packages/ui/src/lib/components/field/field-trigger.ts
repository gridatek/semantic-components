import {
  ElementRef,
  HostAttributeToken,
  afterEveryRender,
  inject,
  linkedSignal,
} from '@angular/core';
import { ɵregisterFieldControl } from './field-context';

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
  id: () => string;
  labelledBy: () => string;
  describedBy: () => string;
}) {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const registered = ɵregisterFieldControl({
    when: options.when,
    labelFor: () => labelFor(),
  });
  const field = () => (options.when() ? registered : null);
  const id = keepYours(element, 'id');
  const labelledBy = keepYours(element, 'aria-labelledby');
  const describedBy = keepYours(element, 'aria-describedby');

  const ownId = () => options.id() || field()?.id() || null;
  /** The label's `for`: the id it has — an `[attr.id]` of yours is seen once rendered. */
  const labelFor = linkedSignal(ownId);
  afterEveryRender({ read: () => labelFor.set(element.id || null) });

  return {
    id: () => id(ownId()),
    // After `id`: the element has its own.
    labelledBy: () => {
      const labels = field()
        ?.ɵlabelIds()
        .map((labelId) => labelId())
        .filter(Boolean);
      const named = !!element.getAttribute('aria-label');
      return labelledBy(
        options.labelledBy() ||
          (labels?.length && !named ? [...labels, element.id].join(' ') : null),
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
 * what to bind: yours if it is there, else the value given. The one thing it
 * can't see: yours written over the very same value, already there.
 */
function keepYours(element: HTMLElement, name: string) {
  // Hydrated: the server's HTML has the one written there, yours or not.
  if (inject(new HostAttributeToken(name), { optional: true }) === null)
    element.removeAttribute(name);
  /** The value given, while it is the one there. */
  let written: string | null = null;
  return (value: string | null): string | null => {
    const current = element.getAttribute(name);
    if (current !== null && current !== written) {
      written = null;
      return current;
    }
    // Yours was the same, and is gone: to Angular nothing has changed.
    if (current === null && value !== null) element.setAttribute(name, value);
    return (written = value);
  };
}

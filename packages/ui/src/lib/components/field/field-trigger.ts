import { ElementRef, inject } from '@angular/core';
import { bindFieldId, keepYours } from './field-attribute';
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
    id: () => id.actual(),
    labelFor: () => id.actual(),
  });
  const field = () => (options.when() ? registered : null);
  const id = bindFieldId(element, () => options.id() || field()?.id() || null);
  const labelledBy = keepYours(element, 'aria-labelledby');
  const describedBy = keepYours(element, 'aria-describedby');

  return {
    id: id.bind,
    // After `id`: the label's `for` is the element's.
    labelledBy: () => {
      const labels = ɵfieldLabelledBy(field());
      const named = !!element.getAttribute('aria-label');
      return labelledBy(
        options.labelledBy() ||
          (labels && !named ? `${labels} ${id.actual()}` : null),
      );
    },
    describedBy: () =>
      describedBy(
        options.describedBy() || field()?.descriptionIds().join(' ') || null,
      ),
  };
}

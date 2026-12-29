import {
  HostAttributeToken,
  type Signal,
  computed,
  inject,
} from '@angular/core';
import { type ScFieldContext, ɵregisterFieldControl } from './field-context';

/**
 * Called in the constructor of a button that opens a picker and shows its
 * value (a date picker's): in a field, it is the field's control. Named by
 * the field's label and its own text — the label alone, which its `for` would
 * give, leaves the value out of its name: a screen reader never says the date
 * picked — and described by the field's description and errors. Yours win:
 * `id`, `aria-labelledby`, `aria-describedby`, an `aria-label`. `when` false
 * (beside a typed input, which is then the control): only yours.
 */
export function ɵfieldTrigger(options: {
  when: boolean;
  id: () => string;
  labelledBy: () => string;
  describedBy: () => string;
}) {
  const field: ScFieldContext | null = options.when
    ? ɵregisterFieldControl({ labelFor: () => id() })
    : null;
  const labelled = inject(new HostAttributeToken('aria-label'), {
    optional: true,
  });
  const id: Signal<string | null> = computed(
    () => options.id() || field?.id() || null,
  );
  return {
    id,
    labelledBy: computed(
      () =>
        options.labelledBy() ||
        (field && !labelled ? `${field.id()}-label ${id()}` : null),
    ),
    describedBy: computed(
      () => options.describedBy() || field?.descriptionIds().join(' ') || null,
    ),
  };
}

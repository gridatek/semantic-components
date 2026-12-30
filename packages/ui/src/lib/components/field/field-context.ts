import {
  DestroyRef,
  ElementRef,
  InjectionToken,
  type Signal,
  type WritableSignal,
  effect,
  inject,
  untracked,
} from '@angular/core';
import type { FormField } from '@angular/forms/signals';
import { ɵinDocumentOrder } from '../../utils';

// What every control reads of its field, apart from `ScField` itself: bundlers
// split code by file, so a control in an app's first load would bring the
// field there, and signal forms with it. Only types from signal forms here.

export interface ScFieldContext {
  id: () => string;
  descriptionIds: WritableSignal<string[]>;
  formField: Signal<FormField<unknown> | undefined>;
  /**
   * The control that registered itself here (a Number Group): for a part of
   * the field outside it — the scrub area around the label — to reach it.
   */
  control: WritableSignal<unknown>;
  /**
   * A custom control named by the field's label (`aria-labelledby`): a
   * group, a listbox, a slider, a trigger. The label's `for` is its
   * `labelFor` (a native element in it: a trigger button, a date's first
   * part), or none; a click on the label focuses it.
   */
  customControl: WritableSignal<ScFieldCustomControl | null>;
  /** The labels in it, each registered by itself (see `ɵfieldLabelIds`). */
  readonly ɵlabels: WritableSignal<readonly ScFieldLabel[]>;
}

/** A label in a field (see `ScFieldContext.ɵlabels`). */
export interface ScFieldLabel {
  element: HTMLElement;
  /** Its id, if it has one of yours. */
  ownId: () => string;
  /** The field's label — not one whose `for` is at something else in it. */
  isFieldLabel: () => boolean;
}

/** A field's custom control (see `ScFieldContext.customControl`). */
export interface ScFieldCustomControl {
  element: HTMLElement;
  /** Its id: the field's, or one of yours. */
  id: () => string | null;
  /** The id of the native element the label's `for` points to, if any. */
  labelFor: () => string | null;
}

export const SC_FIELD = new InjectionToken<ScFieldContext>('SC_FIELD');

/**
 * The ids of a field's labels, as they come in the page: yours, or
 * `<field id>-label` — then `<field id>-label-2`… for more than one, or when
 * that one is taken (the control's, another label's): never the same twice.
 */
export function ɵfieldLabelIds(
  field: ScFieldContext,
): Map<ScFieldLabel, string> {
  // Sorted here, not as they register: one made with a new view (an `@if`) is
  // not in the page yet then.
  const labels = [...field.ɵlabels()].sort((a, b) =>
    ɵinDocumentOrder(a.element, b.element),
  );
  const control = field.customControl();
  const taken = new Set([
    control?.id(),
    control?.labelFor(),
    ...labels.map((label) => label.ownId()),
  ]);
  let count = 0;
  const next = (): string => {
    const id = `${field.id()}-label${++count === 1 ? '' : `-${count}`}`;
    return taken.has(id) ? next() : id;
  };
  return new Map(
    labels
      .filter((label) => label.isFieldLabel())
      .map((label) => [label, label.ownId() || next()]),
  );
}

/** What names a field's custom control (`aria-labelledby`): its labels, if any. */
export function ɵfieldLabelledBy(field: ScFieldContext | null): string | null {
  return (field && [...ɵfieldLabelIds(field).values()].join(' ')) || null;
}

/**
 * Called in a custom control's constructor: in a field, registers its element
 * as the field's custom control — named by the field's label, which, clicked,
 * focuses it. `id`: its id, when it can have one of yours (the field's
 * otherwise). `labelFor`: the id of a native element in it for the label's
 * `for` (a trigger button, a date's first part) — none for a group or a
 * listbox, which a `for` can't reach. `when`: only while it holds (a
 * combobox trigger beside an input, a date input that is a range's end, are
 * not the ones named). Returns the field.
 */
export function ɵregisterFieldControl(
  options: {
    when?: () => boolean;
    id?: () => string | null;
    labelFor?: () => string | null;
  } = {},
): ScFieldContext | null {
  const field = inject(SC_FIELD, { optional: true });
  if (!field) return null;
  const control: ScFieldCustomControl = {
    element: inject<ElementRef<HTMLElement>>(ElementRef).nativeElement,
    id: options.id ?? (() => field.id()),
    labelFor: options.labelFor ?? (() => null),
  };
  const release = () => {
    if (untracked(field.customControl) === control)
      field.customControl.set(null);
  };
  const when = options.when;
  if (when)
    effect(() => (when() ? field.customControl.set(control) : release()));
  else field.customControl.set(control);
  inject(DestroyRef).onDestroy(release);
  return field;
}

/**
 * A checkbox, a radio or a switch: a horizontal field around one lays itself
 * out as a grid (the control at the start or the end, the text beside it).
 */
export const SC_FIELD_CHOICE = new InjectionToken<unknown>('SC_FIELD_CHOICE');

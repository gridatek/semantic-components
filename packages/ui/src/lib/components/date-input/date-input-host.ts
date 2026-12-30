import {
  DestroyRef,
  InjectionToken,
  type Signal,
  type WritableSignal,
  inject,
} from '@angular/core';
import type { ScCalendarValue } from '../calendar';

/**
 * What a date input belongs to, and writes into: a Date Picker, or a Date
 * Range Input — its value (a day, or a range whose end the input is), its
 * limits, its state.
 */
export interface ScDateInputHost {
  /** Its value: written by the input (a range's end with `part`). */
  readonly value: Signal<ScCalendarValue> & {
    set(value: ScCalendarValue): void;
  };
  readonly disabled: Signal<boolean>;
  /** Read-only: its inputs too. */
  readonly readonlyState?: Signal<boolean>;
  /** Required: its inputs say so. */
  readonly requiredState?: Signal<boolean>;
  /** Invalid, shown (once touched). */
  readonly showInvalid: Signal<boolean>;
  /** A day within its limits, not unavailable. */
  canPick(date: Temporal.PlainDate): boolean;
  /** An input left. */
  readonly touch: { emit(): void };
  /**
   * A range’s: its id. The first part of its start has `<id>-first`, which the
   * field’s label points to; the start itself has none.
   */
  readonly ɵrangeId?: Signal<string | null>;
  /**
   * A picker’s: how many inputs type into it. While there is one, it is the
   * field’s control, not the picker’s trigger.
   */
  readonly ɵtypedInputs?: WritableSignal<number>;
}

/** The Date Picker or Date Range Input a date input belongs to. */
export const SC_DATE_INPUT_HOST = new InjectionToken<ScDateInputHost>(
  'SC_DATE_INPUT_HOST',
);

/** Called in an input's constructor: its picker knows it is there. */
export function ɵtypeInto(host: ScDateInputHost | null): void {
  const inputs = host?.ɵtypedInputs;
  if (!inputs) return;
  inputs.update((count) => count + 1);
  inject(DestroyRef).onDestroy(() => inputs.update((count) => count - 1));
}

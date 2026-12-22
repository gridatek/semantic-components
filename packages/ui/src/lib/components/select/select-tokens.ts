import type { Combobox } from '@angular/aria/combobox';
import { type ElementRef, InjectionToken } from '@angular/core';
import type { ScSelect } from './select';

export const SC_SELECT = new InjectionToken<ScSelect<unknown>>('SC_SELECT');

export interface ScSelectTriggerContext {
  readonly combobox: Combobox;
  readonly elementRef: ElementRef<HTMLElement>;
  /** The trigger's id, which the field label points to. */
  readonly id: () => string;
  /** Your `aria-labelledby`: it names the list too. */
  readonly labelledByInput: () => string;
}

export const SC_SELECT_TRIGGER = new InjectionToken<ScSelectTriggerContext>(
  'SC_SELECT_TRIGGER',
);

/** A `{ value, label }` pair: the label shown for a value before the list has opened. */
export interface ScSelectItemData<T = string> {
  value: T;
  label: string;
}

/** Where the popup opened: below the trigger, or above it. */
export type ScSelectSide = 'bottom' | 'top';

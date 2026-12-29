import {
  InjectionToken,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import type { ScToastData } from './toast-types';

/** Where a toast sits in its stack — given by the stack, read by `scToast`. */
export interface ScToastLayout {
  /** 0 for the newest (in front), then 1, 2… behind it. */
  readonly index: Signal<number>;
  /** Spread out (hovered or focused), or stacked behind the front one. */
  readonly expanded: Signal<boolean>;
  /** From the stack's edge, when spread out: the heights of those in front, and the gaps. */
  readonly offset: Signal<number>;
  /** How many show, stacked. */
  readonly visible: number;
  /** The front toast's height, which those behind it take while stacked. */
  readonly frontHeight: Signal<number>;
  /** Whether the stack grows up from the bottom of the screen. */
  readonly fromBottom: boolean;
  /** Beside its `anchor`, in an overlay of its own: no stack. */
  readonly anchored: boolean;
  /** Its title's and its description's id, from those parts: they name it. */
  readonly titleId: WritableSignal<string | null>;
  readonly descriptionId: WritableSignal<string | null>;
  /** Its own height, as it would be spread out. */
  measure(height: number): void;
}

export const SC_TOAST_LAYOUT = new InjectionToken<ScToastLayout>(
  'SC_TOAST_LAYOUT',
);

/** How far each toast behind the front one shows, stacked (shadcn's 0.75rem). */
export const SC_TOAST_PEEK = 12;
/** Between toasts, spread out (shadcn's 0.75rem). */
export const SC_TOAST_GAP = 12;
/** Between a toast and the element it shows beside (the Tooltip's is 4: no arrow here). */
export const SC_TOAST_ANCHOR_GAP = 8;
/** How much smaller each toast behind the front one is, stacked (shadcn's 10%). */
export const SC_TOAST_SHRINK = 0.1;

/** The toasts held together, hovered or focused: a position's, or one beside its element. */
export const toastGroup = (toast: ScToastData): string =>
  toast.anchor ? toast.id : toast.position;

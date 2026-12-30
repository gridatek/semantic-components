import type { ScOverlayLogicalSide } from '../../utils/overlay-positions';

export type ScToastPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end';

export type ScToastType =
  'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';

/** How soon a screen reader says it: `low` waits its turn, `high` interrupts. */
export type ScToastPriority = 'low' | 'high';

/** A toast, as your `scToastTemplate` gets it. */
export interface ScToastData {
  id: string;
  title?: string;
  description?: string;
  type: ScToastType;
  /** What its `scToastAction` does. */
  action?: {
    label: string;
    onClick: () => void;
  };
  /** How long it stays, in ms; 0 keeps it. The toaster's when left out (a loading toast: 0). */
  timeout: number;
  /** `high`: said at once by a screen reader, for what can't wait (an error). Default `low`. */
  priority: ScToastPriority;
  /** Where it shows. The toaster's when left out. */
  position: ScToastPosition;
  /** An element it shows beside, out of the stack ("Copied", by its button). */
  anchor?: Element;
  /** Which side of `anchor`; the other where there is no room. Default `top`. */
  side?: ScOverlayLogicalSide;
}

/**
 * A toast to show: all optional. With the `id` of one that shows, that toast
 * changes instead.
 */
export type ScToastConfig = Partial<ScToastData>;

/** The toasts `ScToaster.promise` shows: while it runs, then when it settles. */
export interface ScToastPromiseConfig<T> {
  loading: Omit<ScToastConfig, 'type'>;
  success:
    Omit<ScToastConfig, 'type'> | ((value: T) => Omit<ScToastConfig, 'type'>);
  error:
    | Omit<ScToastConfig, 'type'>
    | ((error: unknown) => Omit<ScToastConfig, 'type'>);
}

/** How a position's toasts are laid out. */
export type ScToasterLayout = 'stacked' | 'list';

/** The toaster's settings, in `provideSemanticComponents({ toaster })`. */
export interface ScToasterConfig {
  /**
   * Where toasts show when `add` gives no `position`. Default `bottom-end`.
   * How far from the window's edge is a CSS variable: `--sc-toast-offset`.
   */
  position?: ScToastPosition;
  /** How long a toast stays, in ms, when `add` gives no `timeout`; 0 keeps it. Default 5000. */
  timeout?: number;
  /** How many show at a position; the older ones wait, out of reach (inert). Default 3. */
  visibleToasts?: number;
  /** How many are kept; the oldest goes past it. Default 5. */
  maxToasts?: number;
  /**
   * `stacked`: the newest in front, the others behind it, spread out while
   * hovered or focused. `list`: always spread out. Default `stacked`.
   */
  layout?: ScToasterLayout;
  /**
   * The keys that move focus to the toasts: `KeyboardEvent` codes and
   * modifiers, e.g. `['altKey', 'KeyT']`. Write them in your template's
   * `label`. None by default.
   */
  hotkey?: readonly string[];
}

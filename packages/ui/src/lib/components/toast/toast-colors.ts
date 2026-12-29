import type { ScToastType } from './toast-types';

/**
 * Each type's text colour, for its title, description and icon (the Alert's
 * way: the whole message in the colour); `info` and the rest keep the
 * popover's, their icon telling them apart.
 */
export const toastColors: Partial<Record<ScToastType, string>> = {
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-destructive',
};

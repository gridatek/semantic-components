import {
  type Signal,
  afterNextRender,
  computed,
  effect,
  linkedSignal,
  signal,
} from '@angular/core';
import { cn } from 'cn';

/** A panel's opening and closing, for its host to bind. */
export interface ɵPanelAnimation {
  /** Its classes: the animation, and what goes with it. */
  readonly class: Signal<string>;
  /** Closed, and its animation over: hide it. */
  readonly closed: Signal<boolean>;
  /** For its `(animationend)`. */
  readonly end: (event: AnimationEvent) => void;
}

/**
 * How a panel opens and closes: shadcn's animation, its height to and from
 * auto (tw-animate's collapsible-down / -up, with the global
 * `interpolate-size: allow-keywords`). In an injection context.
 */
export function ɵinjectPanelAnimation(open: Signal<boolean>): ɵPanelAnimation {
  /** After its first render: what is open or closed then doesn't animate. */
  const rendered = signal(false);
  afterNextRender(() => rendered.set(true));

  /**
   * Just closed: its height on the way to nothing. Hiding it waits for the
   * end — it would go at once (display: none, or the size containment of
   * hidden="until-found").
   */
  const closing = linkedSignal<boolean, boolean>({
    source: open,
    computation: (isOpen, previous) =>
      !isOpen && previous?.source === true && rendered(),
  });

  /** Just opened: its height on the way to its content's. */
  const opening = linkedSignal<boolean, boolean>({
    source: open,
    computation: (isOpen, previous) =>
      isOpen && previous?.source === false && rendered(),
  });

  // No animation to end it (reduced motion, yours off): done anyway.
  effect((onCleanup) => {
    if (!opening() && !closing()) return;
    const timer = setTimeout(() => {
      opening.set(false);
      closing.set(false);
    }, 400);
    onCleanup(() => clearTimeout(timer));
  });

  return {
    class: computed(() =>
      cn(
        // Clipped while its height changes only: at rest, its content's rings,
        // shadows and focus rings show (shadcn's panel clips nothing).
        (opening() || closing()) && 'overflow-hidden',
        rendered() &&
          (open()
            ? 'animate-collapsible-down'
            : // It keeps its last frame (no height) until it is hidden — not
              // its full height for a frame in between.
              'animate-collapsible-up fill-mode-forwards'),
        'motion-reduce:animate-none',
      ),
    ),
    closed: computed(() => !open() && !closing()),
    end: (event) => {
      if (event.target !== event.currentTarget) return;
      if (open()) opening.set(false);
      else closing.set(false);
    },
  };
}

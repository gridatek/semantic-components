import type { CdkConnectedOverlay } from '@angular/cdk/overlay';
import { DestroyRef, afterRenderEffect, inject } from '@angular/core';

/**
 * Places an open overlay again whenever its size changes. The CDK picks a
 * position (and its fallback, the flip) when the overlay attaches — for a menu,
 * before its items are rendered, while it is nearly empty and fits anywhere.
 * Once the items make it taller, it would stay below a trigger at the bottom of
 * the window instead of flipping up. In an injection context.
 */
export function followOverlaySize(
  overlay: () => CdkConnectedOverlay | undefined,
  open: () => boolean,
): void {
  let observer: ResizeObserver | undefined;
  let frame: number | undefined;
  const stop = () => {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    observer?.disconnect();
    observer = undefined;
  };
  afterRenderEffect(() => {
    stop();
    const ref = open() ? overlay()?.overlayRef : undefined;
    if (!ref?.hasAttached() || typeof ResizeObserver === 'undefined') return;
    // Flipping can change the available width and resize the pane again.
    // Reposition outside this resize delivery, at most once per frame.
    observer = new ResizeObserver(() => {
      if (frame !== undefined) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        if (ref.hasAttached()) ref.updatePosition();
      });
    });
    observer.observe(ref.overlayElement);
  });
  inject(DestroyRef).onDestroy(stop);
}

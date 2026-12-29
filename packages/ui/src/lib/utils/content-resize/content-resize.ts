import { DestroyRef, afterNextRender, inject } from '@angular/core';

/**
 * Calls `changed` when what overflows a scrolling element may have: its size,
 * or its content's — content put in later (an `@if`, a lazy block) too. In
 * the browser, from the first render on. In an injection context.
 */
export function ɵonContentResize(
  element: HTMLElement,
  changed: () => void,
): void {
  let resize: ResizeObserver | undefined;
  let mutation: MutationObserver | undefined;
  afterNextRender(() => {
    resize = new ResizeObserver(changed);
    const watch = () => {
      resize?.disconnect();
      resize?.observe(element);
      for (const child of Array.from(element.children)) resize?.observe(child);
    };
    watch();
    mutation = new MutationObserver(() => {
      watch();
      changed();
    });
    mutation.observe(element, { childList: true });
    changed();
  });
  inject(DestroyRef).onDestroy(() => {
    resize?.disconnect();
    mutation?.disconnect();
  });
}

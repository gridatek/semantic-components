import { Injector, afterNextRender, inject } from '@angular/core';

/**
 * For a list kept in the page's order: an item made with a new view (an `@for`
 * row, a page switched, results arrived) registers before the view is in the
 * page, where it has no order yet. Call what this returns then: it runs `sort`
 * once rendered — once, however many items came. In an injection context.
 */
export function ɵsortOnceRendered(sort: () => void): () => void {
  const injector = inject(Injector);
  let pending = false;
  return () => {
    if (pending) return;
    pending = true;
    afterNextRender(
      () => {
        pending = false;
        sort();
      },
      { injector },
    );
  };
}

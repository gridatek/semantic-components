import {
  DestroyRef,
  HostAttributeToken,
  inject,
  linkedSignal,
  untracked,
} from '@angular/core';

/** A label or trigger's host binding and the id other parts reference. */
export function bindFieldId(
  element: HTMLElement,
  fallback: () => string | null,
) {
  const keepId = keepYours(element, 'id');
  const actual = linkedSignal(fallback);
  return {
    actual: actual.asReadonly(),
    bind: () => {
      const id = keepId(fallback());
      // Publish during render so earlier bindings update on the server too.
      untracked(() => actual.set(id));
      return id;
    },
  };
}

/**
 * An attribute the host binds, and you may too: `[attr.x]` writes yours on the
 * element just before the host's bindings run, which would drop it. Returns
 * what to bind: yours if it is there (not empty), else the value given.
 */
export function keepYours(element: HTMLElement, name: string) {
  // Hydrated: the server's HTML has the one written there, yours or not.
  if (inject(new HostAttributeToken(name), { optional: true }) === null)
    element.removeAttribute(name);
  let yours = !!element.getAttribute(name);
  /** What the host's binding wrote last. */
  let bound: string | null | undefined;
  /** How many of the writes to come are the host's. */
  let own = 0;
  const writes = countWrites(element, name);
  return (value: string | null): string | null => {
    const current = element.getAttribute(name);
    // Counted, not compared: yours may say the same. (The server can't count.)
    const written = writes ? writes() > own : current !== (bound ?? null);
    if (written) yours = !!current;
    const next = yours ? current : value;
    if (next !== bound) {
      // Angular writes it, once this returns (nothing to remove: no write).
      own = next === null && current === null ? 0 : 1;
    } else {
      // Yours is gone, and to Angular nothing has changed: it won't.
      own = next === current ? 0 : 1;
      if (next === null) element.removeAttribute(name);
      else if (own) element.setAttribute(name, next);
    }
    return (bound = next);
  };
}

/** How many times an attribute was written since the last call, the same value too. */
function countWrites(element: HTMLElement, name: string) {
  if (typeof MutationObserver === 'undefined') return null;
  let count = 0;
  const observer = new MutationObserver((records) => (count += records.length));
  observer.observe(element, { attributeFilter: [name] });
  inject(DestroyRef).onDestroy(() => observer.disconnect());
  return () => {
    const total = count + observer.takeRecords().length;
    count = 0;
    return total;
  };
}

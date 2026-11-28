/**
 * Sorts elements as they come in the page. Not yet in it (still being
 * created: a view not attached yet), their order is the browser's whim —
 * WebKit answers at random, Chromium and Firefox by memory address — so
 * they keep the order they came in: sort again once they are placed.
 */
export function ɵinDocumentOrder(a: Element, b: Element): number {
  if (a === b || !a.isConnected || !b.isConnected) return 0;
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1;
}

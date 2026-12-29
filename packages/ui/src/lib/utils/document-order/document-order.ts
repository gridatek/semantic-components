/**
 * Sorts elements as they come in the page. Two that share no tree (one in a
 * view still being created, not attached yet) have no order — WebKit answers at
 * random, Chromium and Firefox by memory address — so they keep the order they
 * came in: sort again once they are placed (`ɵsortOnceRendered`).
 */
export function ɵinDocumentOrder(a: Element, b: Element): number {
  if (a === b) return 0;
  // Bits of Node.DOCUMENT_POSITION_…, by number: no Node global on the server.
  const position = a.compareDocumentPosition(b);
  if (position & 1) return 0; // DISCONNECTED
  return position & 4 ? -1 : 1; // FOLLOWING: b comes after a
}

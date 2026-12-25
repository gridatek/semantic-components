import { LiveAnnouncer } from '@angular/cdk/a11y';
import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';

/** Items by container id, in order. */
export type ScSortableEngineValue<T> = Record<string, readonly T[]>;

/** How a container lays out its items — and so which arrows move in it. */
export type ScSortableEngineOrientation = 'vertical' | 'horizontal' | 'grid';

/** A step of a keyboard move, for the consumer to put into words. */
export interface ScSortableEngineAnnouncement<T> {
  readonly type: 'lift' | 'move' | 'drop' | 'cancel';
  readonly item: T;
  /** The container it is in (after a cancel, back in). */
  readonly container: string;
  /** Its place there, from 1. */
  readonly position: number;
  /** How many items that container has. */
  readonly count: number;
}

/** A container, as the engine sees it. */
export interface ScSortableEngineContainerRef {
  id(): string;
  readonly element: HTMLElement;
  orientation(): ScSortableEngineOrientation;
}

/** An item, as the engine sees it. */
export interface ScSortableEngineItemRef<T> {
  item(): T;
  readonly element: HTMLElement;
  /** The container it is in. */
  containerId(): string | undefined;
}

/** What a component gives the engine. */
export interface ScSortableEngineOptions<T> {
  value(): ScSortableEngineValue<T>;
  setValue(value: ScSortableEngineValue<T>): void;
  containers(): readonly ScSortableEngineContainerRef[];
  items(): readonly ScSortableEngineItemRef<T>[];
  announce(event: ScSortableEngineAnnouncement<T>): string;
  disabled(): boolean;
}

/** What scrolls round an item, and which ways. */
interface ScSortableEngineScroller {
  readonly element: Element;
  readonly across: boolean;
  readonly down: boolean;
}

/** How far a mouse or pen moves before a press becomes a drag. */
const DISTANCE = 4;
/** How long a touch holds still before it drags (shorter: a scroll). */
const HOLD = 250;
/** How near an edge the pointer scrolls. */
const EDGE = 48;

/**
 * Sorting items, within and between containers: dragged by the pointer
 * (mouse, touch, pen), or lifted by the keyboard — Space, arrows, Space,
 * Escape — each keyboard step announced in the consumer's words. The value
 * is replaced on each move, never changed. Made in an injection context.
 * Internal: the kanban board and the sortable list are built on it.
 */
export class ScSortableEngine<T> {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly announcer = inject(LiveAnnouncer);

  /** The arrangement while an item is moved, before it is dropped. */
  private readonly preview = signal<ScSortableEngineValue<T> | null>(null);
  /** What is shown: the moving arrangement, or the value. */
  readonly arrangement = computed(() => this.preview() ?? this.options.value());

  /** The item being moved, and how. */
  readonly active = signal<T | null>(null);
  private readonly mode = signal<'pointer' | 'keyboard' | null>(null);
  /** The item just dropped — for a moment (the drop shown, as Atlassian's flash). */
  readonly dropped = signal<T | null>(null);
  private droppedTimer: ReturnType<typeof setTimeout> | undefined;
  readonly dragging = computed(() => this.mode() === 'pointer');
  readonly lifted = computed(() => this.mode() === 'keyboard');
  /** The container a dragged item is over. */
  readonly over = signal<string | null>(null);

  constructor(private readonly options: ScSortableEngineOptions<T>) {
    inject(DestroyRef).onDestroy(() => this.stopPointer());
  }

  /** A container's items, as shown. */
  items(container: string): readonly T[] {
    return this.arrangement()[container] ?? [];
  }

  /** Moves `item` to `container`, at `index`, at once. */
  move(item: T, container: string, index: number): void {
    this.options.setValue(place(this.options.value(), item, container, index));
  }

  // ── Pointer ──────────────────────────────────────────────────────────

  private press: {
    item: T;
    id: number;
    x: number;
    y: number;
    grabX: number;
    grabY: number;
    timer: ReturnType<typeof setTimeout> | null;
  } | null = null;
  private pointer = { x: 0, y: 0 };
  private frame = 0;

  /** A press on an item: a drag, once it moves far enough (or holds, by touch). */
  pointerDown(event: PointerEvent, item: T, element: HTMLElement): void {
    if (this.options.disabled() || this.mode() || !event.isPrimary) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest('button, a, input, textarea, select, [contenteditable]'))
      return;
    const rect = element.getBoundingClientRect();
    this.press = {
      item,
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      grabX: event.clientX - rect.left,
      grabY: event.clientY - rect.top,
      timer:
        event.pointerType === 'touch'
          ? setTimeout(() => this.startDrag(), HOLD)
          : null,
    };
    this.pointer = { x: event.clientX, y: event.clientY };
    const view = this.document.defaultView;
    view?.addEventListener('pointermove', this.onPointerMove);
    view?.addEventListener('pointerup', this.onPointerUp);
    view?.addEventListener('pointercancel', this.onPointerCancel);
    view?.addEventListener('keydown', this.onEscape, true);
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    const press = this.press;
    if (!press || event.pointerId !== press.id) return;
    this.pointer = { x: event.clientX, y: event.clientY };
    if (this.dragging()) {
      this.update();
      return;
    }
    const far =
      Math.hypot(event.clientX - press.x, event.clientY - press.y) > DISTANCE;
    if (!far) return;
    if (press.timer) {
      // A touch that moves before it holds: a scroll, not a drag.
      this.stopPointer();
    } else {
      this.startDrag();
    }
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (!this.press || event.pointerId !== this.press.id) return;
    if (this.dragging()) {
      this.options.setValue(this.arrangement());
      this.landed(this.press.item);
      this.swallowClick();
    }
    this.endDrag();
  };

  private readonly onPointerCancel = (): void => this.endDrag();

  /** While an item is dragged by touch, the page holds still. */
  private readonly holdStill = (event: TouchEvent): void => {
    if (this.dragging()) event.preventDefault();
  };

  private readonly onEscape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.dragging()) return;
    event.preventDefault();
    event.stopPropagation();
    this.endDrag();
  };

  /** Something scrolled under the pointer (the wheel, the page): placed again. */
  private readonly onScroll = (): void => {
    if (this.dragging()) this.update();
  };

  private startDrag(): void {
    const press = this.press;
    if (!press) return;
    if (press.timer) clearTimeout(press.timer);
    press.timer = null;
    this.preview.set(this.options.value());
    this.active.set(press.item);
    this.mode.set('pointer');
    this.document.addEventListener('touchmove', this.holdStill, {
      passive: false,
    });
    this.document.addEventListener('scroll', this.onScroll, true);
    this.update();
    this.scroll();
  }

  /** The place under the pointer: the arrangement follows, the item too. */
  private update(): void {
    const press = this.press;
    if (!press) return;
    const target = this.hit(press.item);
    if (!target) return;
    this.over.set(target.container);
    const at = locate(this.arrangement(), press.item);
    if (at?.container !== target.container || at.index !== target.index) {
      this.preview.set(
        place(this.arrangement(), press.item, target.container, target.index),
      );
      // Once it has moved there; until then (a frame, maybe), from where it is.
      afterNextRender(() => this.follow(), { injector: this.injector });
    }
    this.follow();
  }

  /** The dragged item, where the pointer holds it. */
  private follow(): void {
    const press = this.press;
    if (!press || !this.dragging()) return;
    const element = this.elementOf(press.item);
    if (!element) return;
    element.style.translate = '';
    const rect = element.getBoundingClientRect();
    element.style.translate = `${this.pointer.x - press.grabX - rect.left}px ${this.pointer.y - press.grabY - rect.top}px`;
  }

  /**
   * Where a dragged item would go. The container: the nearest across its
   * flow (a column, anywhere down it). The place: before the first item the
   * pointer is before — down a list, along a row, in reading order in a grid.
   */
  private hit(item: T): { container: string; index: number } | null {
    const { x, y } = this.pointer;
    let best: {
      container: ScSortableEngineContainerRef;
      distance: number;
    } | null = null;
    for (const container of this.options.containers()) {
      const rect = container.element.getBoundingClientRect();
      const dx = x < rect.left ? rect.left - x : Math.max(0, x - rect.right);
      const dy = y < rect.top ? rect.top - y : Math.max(0, y - rect.bottom);
      const orientation = container.orientation();
      const distance =
        orientation === 'vertical'
          ? dx * 1e4 + dy
          : orientation === 'horizontal'
            ? dy * 1e4 + dx
            : Math.hypot(dx, dy);
      if (!best || distance < best.distance) best = { container, distance };
    }
    if (!best) return null;
    const { container } = best;
    const id = container.id();
    const orientation = container.orientation();
    const rtl = getComputedStyle(container.element).direction === 'rtl';
    const before = (rect: DOMRect) => {
      const alongX = rtl
        ? x > rect.left + rect.width / 2
        : x < rect.left + rect.width / 2;
      if (orientation === 'vertical') return y < rect.top + rect.height / 2;
      if (orientation === 'horizontal') return alongX;
      return y < rect.top || (y <= rect.bottom && alongX);
    };
    const others = this.options
      .items()
      .filter((ref) => ref.containerId() === id && ref.item() !== item);
    // Where each has settled — not where it glides from (its running transform).
    const index = others.findIndex((ref) => before(settled(ref.element)));
    return { container: id, index: index < 0 ? others.length : index };
  }

  /**
   * Near an edge of what scrolls — the container it is over, a box round it,
   * the page — that is scrolled: each way, by the innermost that still can.
   * No further than the items, or the containers, go: the page may be much
   * longer, and an item held past the end makes its list seem longer.
   */
  private scroll(): void {
    if (!this.dragging()) return;
    const { x, y } = this.pointer;
    const over = this.options.containers().find((c) => c.id() === this.over());
    let across = false;
    let down = false;
    for (const scroller of over ? scrollers(over.element) : []) {
      const { element } = scroller;
      const edges = visibleBox(element);
      const boxes = () =>
        element === over?.element ? this.itemBoxes(over) : this.listBoxes();
      const { scrollLeft, scrollTop } = element;
      element.scrollBy({
        left:
          scroller.across && !across
            ? speed(x, edges, 'left', 'right', boxes)
            : 0,
        top:
          scroller.down && !down ? speed(y, edges, 'top', 'bottom', boxes) : 0,
        behavior: 'instant',
      });
      across ||= element.scrollLeft !== scrollLeft;
      down ||= element.scrollTop !== scrollTop;
    }
    if (across || down) this.update();
    this.frame = requestAnimationFrame(() => this.scroll());
  }

  private listBoxes(): DOMRect[] {
    return this.options
      .containers()
      .map((container) => container.element.getBoundingClientRect());
  }

  /** Where a container's items are laid out, the dragged one's place too. */
  private itemBoxes(container: ScSortableEngineContainerRef): DOMRect[] {
    return this.options
      .items()
      .filter((ref) => ref.containerId() === container.id())
      .map((ref) => settled(ref.element));
  }

  private endDrag(): void {
    const press = this.press;
    if (press && this.dragging()) {
      const element = this.elementOf(press.item);
      if (element) element.style.translate = '';
    }
    if (this.mode() === 'pointer') {
      this.preview.set(null);
      this.active.set(null);
      this.mode.set(null);
      this.over.set(null);
    }
    this.stopPointer();
  }

  private stopPointer(): void {
    if (this.press?.timer) clearTimeout(this.press.timer);
    this.press = null;
    // A frame only if one was asked for — never on the server, which has none.
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    const view = this.document.defaultView;
    view?.removeEventListener('pointermove', this.onPointerMove);
    view?.removeEventListener('pointerup', this.onPointerUp);
    view?.removeEventListener('pointercancel', this.onPointerCancel);
    view?.removeEventListener('keydown', this.onEscape, true);
    this.document.removeEventListener('touchmove', this.holdStill);
    this.document.removeEventListener('scroll', this.onScroll, true);
  }

  /** The click that ends a drag is not a click on the item. */
  private swallowClick(): void {
    const view = this.document.defaultView;
    const swallow = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    view?.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => view?.removeEventListener('click', swallow, true));
  }

  // ── Keyboard ─────────────────────────────────────────────────────────

  /**
   * Space or Enter lifts an item; the arrows move it — along its container
   * (by a row too, in a grid), or to the container before or after; Home and
   * End to its container's ends. Space or Enter drops it, Escape puts it back.
   */
  keydown(event: KeyboardEvent, item: T, element: HTMLElement): void {
    if (this.options.disabled() || this.dragging()) return;
    const lift = event.key === ' ' || event.key === 'Enter';
    if (!this.lifted() || this.active() !== item) {
      // Keys of the item's own buttons and links are theirs.
      if (!lift || event.target !== element || this.lifted()) return;
      event.preventDefault();
      this.preview.set(this.options.value());
      this.active.set(item);
      this.mode.set('keyboard');
      this.say('lift', item);
      return;
    }
    if (lift) {
      this.options.setValue(this.arrangement());
      this.landed(item);
      this.say('drop', item);
      this.stopKeyboard();
    } else if (event.key === 'Escape') {
      this.stopKeyboard();
      this.say('cancel', item);
      this.refocus(item);
    } else if (!this.step(event.key, item, element) && event.key !== 'Tab') {
      return;
    }
    // Tab, while lifted, stays: drop or cancel first.
    event.preventDefault();
  }

  /** An arrow, Home or End on a lifted item: moved, if it can go. */
  private step(key: string, item: T, element: HTMLElement): boolean {
    const at = locate(this.arrangement(), item);
    if (!at) return false;
    const containers = this.options.containers();
    const container = containers.find((c) => c.id() === at.container);
    if (!container) return false;
    const orientation = container.orientation();
    const rtl = getComputedStyle(element).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const length = this.items(at.container).length;
    // Along the container: ±1 (or a row, in a grid), or its ends.
    const along: Record<string, number | undefined> =
      orientation === 'vertical'
        ? { ArrowDown: 1, ArrowUp: -1 }
        : orientation === 'horizontal'
          ? { [forward]: 1, [back]: -1 }
          : {
              [forward]: 1,
              [back]: -1,
              ArrowDown: this.perRow(at.container),
              ArrowUp: -this.perRow(at.container),
            };
    if (key === 'Home' || key === 'End') {
      const index = key === 'Home' ? 0 : length - 1;
      return this.shiftTo(item, at.container, index);
    }
    const by = along[key];
    if (by !== undefined) {
      const index = at.index + by;
      if (index < 0 || index >= length) return true;
      return this.shiftTo(item, at.container, index);
    }
    // Across: to the container before or after — beside for columns,
    // above or below for rows.
    const across: Record<string, number | undefined> =
      orientation === 'horizontal'
        ? { ArrowDown: 1, ArrowUp: -1 }
        : orientation === 'vertical'
          ? { [forward]: 1, [back]: -1 }
          : {};
    const to = across[key];
    if (to === undefined) return false;
    const ids = containers.map((c) => c.id());
    const target = ids[ids.indexOf(at.container) + to];
    if (!target) return true;
    return this.shiftTo(
      item,
      target,
      Math.min(at.index, this.items(target).length),
    );
  }

  private shiftTo(item: T, container: string, index: number): boolean {
    this.preview.set(place(this.arrangement(), item, container, index));
    this.say('move', item);
    this.refocus(item);
    return true;
  }

  /**
   * How many items a grid container shows on its first row — by layout, not
   * transforms: an item still gliding into the row (just after a move) is in
   * it already.
   */
  private perRow(container: string): number {
    const refs = this.options
      .items()
      .filter((ref) => ref.containerId() === container);
    if (!refs.length) return 1;
    const top = refs[0].element.offsetTop;
    const row = refs.filter((ref) => Math.abs(ref.element.offsetTop - top) < 2);
    return Math.max(1, row.length);
  }

  private stopKeyboard(): void {
    this.preview.set(null);
    this.active.set(null);
    this.mode.set(null);
  }

  /** Marks the item just dropped, for a moment. */
  private landed(item: T): void {
    clearTimeout(this.droppedTimer);
    this.dropped.set(item);
    this.droppedTimer = setTimeout(() => this.dropped.set(null), 700);
  }

  private say(type: ScSortableEngineAnnouncement<T>['type'], item: T): void {
    const at = locate(this.arrangement(), item);
    if (!at) return;
    this.announcer.announce(
      this.options.announce({
        type,
        item,
        container: at.container,
        position: at.index + 1,
        count: this.items(at.container).length,
      }),
    );
  }

  /** Its element may be a new one, in another container: focused again. */
  private refocus(item: T): void {
    afterNextRender(() => this.elementOf(item)?.focus(), {
      injector: this.injector,
    });
  }

  private elementOf(item: T): HTMLElement | undefined {
    return this.options.items().find((ref) => ref.item() === item)?.element;
  }
}

/** Where `item` is: its container and place. */
function locate<T>(
  value: ScSortableEngineValue<T>,
  item: T,
): { container: string; index: number } | null {
  for (const [container, items] of Object.entries(value)) {
    const index = items.indexOf(item);
    if (index >= 0) return { container, index };
  }
  return null;
}

/** `value` with `item` taken out and put in `container` at `index`: a new one. */
function place<T>(
  value: ScSortableEngineValue<T>,
  item: T,
  container: string,
  index: number,
): ScSortableEngineValue<T> {
  const next: Record<string, readonly T[]> = {};
  for (const [id, items] of Object.entries(value)) {
    next[id] = items.includes(item) ? items.filter((i) => i !== item) : items;
  }
  const target = [...(next[container] ?? [])];
  target.splice(Math.max(0, Math.min(index, target.length)), 0, item);
  next[container] = target;
  return next;
}

/**
 * How fast to scroll one way, from how near the pointer is to an edge: no
 * faster past it; 0 away from both, and where none of the boxes goes on past
 * it.
 */
function speed(
  at: number,
  edges: DOMRect,
  start: 'left' | 'top',
  end: 'right' | 'bottom',
  boxes: () => DOMRect[],
): number {
  const before = edges[start] + EDGE - at;
  if (before > 0)
    return boxes().some((box) => box[start] < edges[start])
      ? -Math.ceil(Math.min(before, EDGE) / 4)
      : 0;
  const after = at - edges[end] + EDGE;
  return after > 0 && boxes().some((box) => box[end] > edges[end])
    ? Math.ceil(Math.min(after, EDGE) / 4)
    : 0;
}

/** What scrolls round `element`: itself first, the page last. */
function scrollers(element: HTMLElement): ScSortableEngineScroller[] {
  const { body, documentElement, scrollingElement } = element.ownerDocument;
  // The page scrolls as html says, or body where html says nothing.
  const page =
    getComputedStyle(documentElement).overflowY === 'visible'
      ? body
      : documentElement;
  const found: ScSortableEngineScroller[] = [];
  for (
    let node: HTMLElement | null = element;
    node && node !== page;
    node = node.parentElement
  ) {
    const { overflowX, overflowY, position } = getComputedStyle(node);
    const across = /auto|scroll/.test(overflowX);
    const down = /auto|scroll/.test(overflowY);
    if (across || down) found.push({ element: node, across, down });
    // Fixed to the window (a dialog): the page behind doesn't move it.
    if (position === 'fixed') return found;
  }
  if (scrollingElement) {
    const { overflowX, overflowY } = getComputedStyle(page);
    found.push({
      element: scrollingElement,
      across: !/hidden|clip/.test(overflowX),
      down: !/hidden|clip/.test(overflowY),
    });
  }
  return found;
}

/** Where a scroller is seen: its box, or the window for the page. */
function visibleBox(element: Element): DOMRect {
  const { documentElement, scrollingElement } = element.ownerDocument;
  return element === scrollingElement
    ? new DOMRect(
        0,
        0,
        documentElement.clientWidth,
        documentElement.clientHeight,
      )
    : element.getBoundingClientRect();
}

/** An element's box without its transform and translate: where it is laid out, not where an animation, or the pointer, shows it. */
function settled(element: HTMLElement): DOMRect {
  const rect = element.getBoundingClientRect();
  const { transform, translate } = getComputedStyle(element);
  const { e, f } = new DOMMatrixReadOnly(
    transform && transform !== 'none' ? transform : undefined,
  );
  const [x = 0, y = 0] = translate.split(' ').map((by) => parseFloat(by) || 0);
  return new DOMRect(rect.x - e - x, rect.y - f - y, rect.width, rect.height);
}

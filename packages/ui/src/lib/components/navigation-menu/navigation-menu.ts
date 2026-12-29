import {
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import {
  ɵinDocumentOrder,
  ɵsortOnceRendered,
} from '../../utils/document-order';
import { onNavigationEnd } from '../../utils/navigation-end';
import {
  SC_NAVIGATION_MENU_LINK_HOST,
  type ScNavigationMenuLinkHost,
} from './navigation-menu-link-host';

/** Where a panel lines up along its trigger. */
export type ScNavigationMenuAlign = 'start' | 'center' | 'end';

/** The items in a row, panels under them; or in a column, panels at their side. */
export type ScNavigationMenuOrientation = 'horizontal' | 'vertical';

/** An item of the menu, as the menu knows it. */
export interface ScNavigationMenuItemRef {
  readonly value: () => string;
  readonly element: HTMLElement;
  /** Its trigger, if it has a panel. */
  readonly trigger: () => HTMLElement | null;
  /** Its panel, if it has one. */
  readonly content: () => HTMLElement | null;
}

/** The shared box's place and size, in px from the menu's top left. */
interface ScNavigationMenuBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

const FOCUSABLE = 'a[href], button:not([disabled])';

/** As they come in the page: an `@for`'s are made after those written beside it. */
const inOrder = (items: readonly ScNavigationMenuItemRef[]) =>
  [...items].sort((a, b) => ɵinDocumentOrder(a.element, b.element));

/**
 * Site navigation with panels (a WAI-ARIA disclosure navigation, not a
 * `menu`): a trigger opens its item's panel on hover, click, Enter or Space.
 * One panel at a time, `[(value)]`; with `viewport` (default) they share one
 * box that moves and resizes from item to item, lined up by `align`. Tab
 * follows the page (a trigger, then its links); ← → move between the
 * top-level items (mirrored right to left), Home and End; ↓ goes into the open
 * panel, ↑ ↓ within it, Escape closes it. With `orientation="vertical"`, ↑ ↓
 * move between the items, → goes into the panel at their side and ← back. A
 * click outside, or the focus leaving, closes it too. Name it (`aria-label`).
 *
 * A menu goes inside a panel too, on a `div` (one `nav` is enough), vertical:
 * its own panels open at its side.
 */
@Component({
  selector: 'nav[scNavigationMenu], div[scNavigationMenu]',
  exportAs: 'scNavigationMenu',
  // Its links tell it when one is followed: it closes its panel.
  providers: [
    { provide: SC_NAVIGATION_MENU_LINK_HOST, useExisting: ScNavigationMenu },
  ],
  template: `
    @if (viewport()) {
      <div
        aria-hidden="true"
        [attr.data-state]="value() === null ? 'closed' : 'open'"
        [class]="viewportClass"
        [style.left.px]="box()?.left"
        [style.top.px]="box()?.top"
        [style.width.px]="box()?.width"
        [style.height.px]="box()?.height"
      ></div>
    }
    <ng-content />
  `,
  host: {
    '[attr.data-viewport]': 'viewport()',
    '[class]': 'class()',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusout($event)',
    '(document:pointerdown)': 'onOutsidePointer($event)',
    '(mouseleave)': 'hoverClose()',
  },
  encapsulation: ViewEncapsulation.None,
})
export class ScNavigationMenu implements ScNavigationMenuLinkHost {
  /** The style's look, for the parts. */
  readonly styles = injectStyle().navigationMenu;
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly classInput = input<string>('', { alias: 'class' });
  /** The open item's `value`; `null`: none. */
  readonly value = model<string | null>(null);
  /** ms the pointer rests on a trigger before its panel opens (at once when another is open). */
  readonly delay = input(50, { transform: numberAttribute });
  /** ms after the pointer leaves before the panel closes. */
  readonly closeDelay = input(50, { transform: numberAttribute });
  /** One shared box for the panels, moving from item to item; `false`: each panel its own. */
  readonly viewport = input(true, { transform: booleanAttribute });
  /** Its items in a row (default), panels under them; or in a column, panels at their side. */
  readonly orientation = input<ScNavigationMenuOrientation>('horizontal');
  /** Where a panel lines up along its trigger: its start (default), centre or end. */
  readonly alignment = input<ScNavigationMenuAlign>('start');

  /** The menu whose panel this one is in. */
  private readonly parent = inject(ScNavigationMenu, {
    optional: true,
    skipSelf: true,
  });
  readonly nested = !!this.parent;
  readonly vertical = computed(() => this.orientation() === 'vertical');

  private readonly itemsSignal = signal<readonly ScNavigationMenuItemRef[]>([]);
  readonly items = this.itemsSignal.asReadonly();
  private readonly sortItems = ɵsortOnceRendered(() =>
    this.itemsSignal.update(inOrder),
  );

  /** Where the open item is: the others' panels rest before or after it. */
  readonly openIndex = computed(() =>
    this.items().findIndex((item) => item.value() === this.value()),
  );

  /** An item whose panel focuses its first link once shown (↓ on its trigger). */
  readonly focusOnOpen = signal<string | null>(null);

  private readonly box = signal<ScNavigationMenuBox | null>(null);
  /** Opened by the pointer resting: a click then keeps it open. */
  private openedByHover = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  private readonly class = computed(() =>
    cn(
      'group/navigation-menu relative flex flex-1 items-center justify-center',
      !this.nested && 'max-w-max',
      this.classInput(),
    ),
  );

  private readonly viewportClass = cn(
    this.styles.popup,
    'pointer-events-none absolute z-40',
    'transition-[left,top,width,height,opacity,scale,visibility] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
    'data-[state=closed]:invisible data-[state=closed]:scale-90 data-[state=closed]:opacity-0 data-[state=closed]:duration-150',
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    // A navigation over (a link elsewhere, Back…): the panel closes.
    onNavigationEnd(() => this.close());

    // The shared box follows the open panel: lined up as the panel is, its size.
    afterRenderEffect({
      read: () => {
        const open = this.items().find((item) => item.value() === this.value());
        const content = open?.content();
        if (!open || !content || !this.viewport()) return;
        const li = open.element;
        const width = content.offsetWidth;
        const height = content.offsetHeight;
        const centred = this.alignment() === 'center';
        const vertical = this.vertical();
        const next: ScNavigationMenuBox = {
          left:
            li.offsetLeft +
            (centred && !vertical
              ? (li.offsetWidth - width) / 2
              : content.offsetLeft),
          top:
            li.offsetTop +
            content.offsetTop -
            (centred && vertical ? height / 2 : 0),
          width,
          height,
        };
        const box = this.box();
        if (
          !box ||
          box.left !== next.left ||
          box.top !== next.top ||
          box.width !== next.width ||
          box.height !== next.height
        )
          this.box.set(next);
      },
    });
  }

  /** @internal An item, from its directive: until it goes. */
  register(item: ScNavigationMenuItemRef): () => void {
    this.itemsSignal.update((items) => inOrder([...items, item]));
    this.sortItems();
    return () =>
      this.itemsSignal.update((items) => items.filter((i) => i !== item));
  }

  /** A trigger pressed (click, Enter, Space): open, or close when open by a press. */
  toggle(value: string): void {
    clearTimeout(this.timer);
    if (this.value() === value && !this.openedByHover) this.value.set(null);
    else this.value.set(value);
    this.openedByHover = false;
  }

  /** The pointer on an item: its panel, after `delay` — at once if one is open. */
  hoverOpen(value: string | null): void {
    clearTimeout(this.timer);
    if (value === this.value()) return;
    if (value === null) {
      this.hoverClose();
      return;
    }
    const open = () => {
      this.openedByHover = true;
      this.value.set(value);
    };
    if (this.value() !== null) open();
    else this.timer = setTimeout(open, this.delay());
  }

  hoverClose(): void {
    clearTimeout(this.timer);
    if (this.value() === null) return;
    this.timer = setTimeout(() => this.close(), this.closeDelay());
  }

  /** Keeps the panel open: the pointer came back. */
  cancelClose(): void {
    clearTimeout(this.timer);
  }

  /** One of its links was followed: the panel closes, and those it is in. */
  linkFollowed(): void {
    this.close();
    this.parent?.linkFollowed();
  }

  close(focusTrigger = false): void {
    clearTimeout(this.timer);
    const open = this.items().find((item) => item.value() === this.value());
    this.value.set(null);
    this.openedByHover = false;
    if (focusTrigger) open?.trigger()?.focus();
  }

  private onKeydown(keydown: Event): void {
    const event = keydown as KeyboardEvent;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // A menu in its panel did it.
    if (event.defaultPrevented) return;
    const target = event.target as HTMLElement;
    const item = this.items().find((i) => i.element.contains(target));
    const content = item?.content();
    const inContent = !!content?.contains(target);
    const rtl = getComputedStyle(this.element).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const vertical = this.vertical();
    const next = vertical ? 'ArrowDown' : forward;
    const previous = vertical ? 'ArrowUp' : back;
    const into = vertical ? forward : 'ArrowDown';

    if (event.key === 'Escape') {
      if (this.value() === null) return;
      this.close(true);
      event.preventDefault();
      return;
    }

    if (inContent && content) {
      // In a panel: ↓/↑ between its links — not those of a menu's panel in it.
      const links = [
        ...content.querySelectorAll<HTMLElement>(FOCUSABLE),
      ].filter((link) => link.closest('[scNavigationMenuContent]') === content);
      const index = links.indexOf(target);
      if (vertical && event.key === back && index !== -1) {
        this.close(true);
        event.preventDefault();
        return;
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      links[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
      event.preventDefault();
      return;
    }

    // On a top-level trigger or link.
    const tops = this.items()
      .map((i) =>
        i.element.querySelector<HTMLElement>(':scope > a, :scope > button'),
      )
      .filter((el): el is HTMLElement => !!el);
    const index = tops.indexOf(target);
    if (index === -1) return;
    switch (event.key) {
      case next:
      case previous: {
        const top = tops[index + (event.key === next ? 1 : -1)];
        // Past its ends, a menu in a panel leaves it to that panel.
        if (!top && this.nested) return;
        top?.focus();
        break;
      }
      case 'Home':
        tops[0]?.focus();
        break;
      case 'End':
        tops[tops.length - 1]?.focus();
        break;
      case into: {
        if (!item || !content) return;
        if (this.value() !== item.value()) this.toggle(item.value());
        // Its panel takes the focus once shown (see scNavigationMenuContent).
        this.focusOnOpen.set(item.value());
        break;
      }
      default:
        return;
    }
    event.preventDefault();
  }

  /** The focus left the menu, or went to another item: the panel closes. */
  private onFocusout(event: Event): void {
    const to = (event as FocusEvent).relatedTarget as Node | null;
    if (this.value() === null) return;
    const open = this.items().find((item) => item.value() === this.value());
    if (!to || !open?.element.contains(to)) this.close();
  }

  private onOutsidePointer(event: Event): void {
    if (this.value() !== null && !this.element.contains(event.target as Node))
      this.close();
  }
}

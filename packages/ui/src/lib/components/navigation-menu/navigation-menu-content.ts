import {
  DestroyRef,
  Directive,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
} from '@angular/core';
import { cn } from 'cn';
import { ScNavigationMenu } from './navigation-menu';
import { ScNavigationMenuItem } from './navigation-menu-item';

/**
 * An item's panel, inside the item after its trigger: shown under it while
 * open (at its side in a vertical menu), lined up by the menu's `alignment`. Always in the page (the Tab order,
 * and crawlers); closed, it is `invisible` — out of the tab order and the
 * accessibility tree. Between items it slides in from the side you came
 * from. Lay out its inside as you like (a grid of
 * `scNavigationMenuLink`s).
 */
@Directive({
  selector: 'div[scNavigationMenuContent]',
  host: {
    '[id]': 'item.contentId',
    '[attr.data-state]': 'item.open() ? "open" : "closed"',
    '[attr.data-side]': 'item.side()',
    '[class]': 'class()',
    '(mouseenter)': 'menu.cancelClose()',
  },
})
export class ScNavigationMenuContent {
  private readonly menu = inject(ScNavigationMenu);
  private readonly item = inject(ScNavigationMenuItem);
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() => {
    const align = this.menu.alignment();
    const vertical = this.menu.vertical();
    return cn(
      'text-popover-foreground absolute z-50 w-max',
      this.menu.styles.content,
      // Lined up along its trigger. Centred by `transform`, apart from the
      // slide's `translate`. `before`: a bridge over the gap, the pointer
      // crossing it stays on the item. In a panel, past that panel's padding.
      vertical
        ? cn(
            'start-full before:absolute before:inset-y-0',
            this.menu.nested
              ? 'ms-4 before:-start-4 before:w-4'
              : 'ms-2 before:-start-2 before:w-2',
            align === 'start' && 'top-0',
            align === 'end' && 'bottom-0',
            align === 'center' && 'top-1/2 [transform:translateY(-50%)]',
          )
        : cn(
            'top-full mt-2 before:absolute before:inset-x-0 before:-top-2 before:h-2',
            align === 'start' && 'start-0',
            align === 'end' && 'end-0',
            align === 'center' &&
              'start-1/2 [transform:translateX(-50%)] rtl:[transform:translateX(50%)]',
          ),
      'transition-[opacity,translate,scale,visibility] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
      // Shown at once when it opens (its links can take the focus right
      // away); hidden only once faded out when it closes.
      'data-[state=open]:transition-[opacity,translate,scale] motion-reduce:data-[state=open]:transition-none',
      'data-[state=closed]:pointer-events-none data-[state=closed]:invisible data-[state=closed]:opacity-0',
      // Resting before or after the open one; on its own, a little smaller.
      vertical
        ? 'data-[state=closed]:data-[side=start]:-translate-y-12 data-[state=closed]:data-[side=end]:translate-y-12'
        : 'data-[state=closed]:data-[side=start]:-translate-x-12 data-[state=closed]:data-[side=end]:translate-x-12 rtl:data-[state=closed]:data-[side=start]:translate-x-12 rtl:data-[state=closed]:data-[side=end]:-translate-x-12',
      !this.item.side() && 'data-[state=closed]:scale-95',
      // Without the shared box: its own.
      !this.menu.viewport() && this.menu.styles.popup,
      // Its links show focus by their background (shadcn's).
      '**:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none',
      this.classInput(),
    );
  });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    this.item.setContent(element);
    // ↓ on the trigger: the first link, once this panel is shown.
    afterRenderEffect(() => {
      if (!this.item.open() || this.menu.focusOnOpen() !== this.item.value())
        return;
      this.menu.focusOnOpen.set(null);
      element
        .querySelector<HTMLElement>('a[href], button:not([disabled])')
        ?.focus();
    });
    inject(DestroyRef).onDestroy(() => this.item.setContent(null));
  }
}

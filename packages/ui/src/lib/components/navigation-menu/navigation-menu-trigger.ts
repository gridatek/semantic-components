import {
  DestroyRef,
  Directive,
  ElementRef,
  computed,
  inject,
  input,
} from '@angular/core';
import { cn } from 'cn';
import { ScNavigationMenu } from './navigation-menu';
import { ScNavigationMenuItem } from './navigation-menu-item';

/**
 * Opens its item's panel: on hover, or pressed (click, Enter, Space) — a
 * disclosure, `aria-expanded` and `aria-controls`. The style's trigger. Your
 * text, then your chevron (`svg[scNavigationMenuTriggerIcon]`). In a menu that
 * is in a panel, the look of the panel's links.
 */
@Directive({
  selector: 'button[scNavigationMenuTrigger]',
  host: {
    type: 'button',
    // The panel it is in styles it as its links.
    '[attr.data-slot]': 'menu.nested ? "navigation-menu-link" : null',
    '[attr.aria-expanded]': 'item.open()',
    '[attr.aria-controls]': 'item.contentId',
    '[class]': 'class()',
    '(click)': 'menu.toggle(item.value())',
  },
})
export class ScNavigationMenuTrigger {
  private readonly menu = inject(ScNavigationMenu);
  private readonly item = inject(ScNavigationMenuItem);
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(
      this.menu.nested
        ? cn(
            this.menu.styles.link,
            'w-full transition-[color,background-color,box-shadow] aria-expanded:bg-muted/50 aria-expanded:hover:bg-muted',
          )
        : this.menu.styles.trigger,
      this.menu.vertical() && 'w-full justify-start',
      this.classInput(),
    ),
  );

  constructor() {
    this.item.setTrigger(inject(ElementRef).nativeElement);
    inject(DestroyRef).onDestroy(() => this.item.setTrigger(null));
  }
}

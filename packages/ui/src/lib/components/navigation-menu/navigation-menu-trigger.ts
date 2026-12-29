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
 * text, then your chevron (`svg[scNavigationMenuTriggerIcon]`).
 */
@Directive({
  selector: 'button[scNavigationMenuTrigger]',
  host: {
    type: 'button',
    '[attr.aria-expanded]': 'item.open()',
    '[attr.aria-controls]': 'contentId',
    '[class]': 'class()',
    '(click)': 'menu.toggle(item.value())',
  },
})
export class ScNavigationMenuTrigger {
  private readonly menu = inject(ScNavigationMenu);
  private readonly item = inject(ScNavigationMenuItem);
  private readonly contentId = this.item.ɵcontentId;
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.menu.styles.trigger, this.classInput()),
  );

  constructor() {
    this.item.ɵsetTrigger(inject(ElementRef).nativeElement);
    inject(DestroyRef).onDestroy(() => this.item.ɵsetTrigger(null));
  }
}

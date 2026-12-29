import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { ScNavigationMenu } from './navigation-menu';
import { ScNavigationMenuItem } from './navigation-menu-item';

/**
 * Your chevron after the trigger's text, hidden from screen readers: pointing
 * down, turned over while open. In a vertical menu, pointing right: at the end
 * of the row, mirrored right to left.
 */
@Directive({
  selector: 'svg[scNavigationMenuTriggerIcon]',
  host: {
    'aria-hidden': 'true',
    '[class]': 'class()',
  },
})
export class ScNavigationMenuTriggerIcon {
  private readonly menu = inject(ScNavigationMenu);
  private readonly item = inject(ScNavigationMenuItem);
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(
      'size-3 shrink-0',
      this.menu.vertical()
        ? 'ms-auto rtl:rotate-180'
        : 'relative top-px ms-1 transition duration-300 motion-reduce:transition-none',
      !this.menu.vertical() && this.item.open() && 'rotate-180',
      this.classInput(),
    ),
  );
}

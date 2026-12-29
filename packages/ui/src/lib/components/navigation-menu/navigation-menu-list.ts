import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { ScNavigationMenu } from './navigation-menu';

/** The items, in a row; in a column in a vertical menu. */
@Directive({
  selector: 'ul[scNavigationMenuList]',
  host: {
    '[class]': 'class()',
  },
})
export class ScNavigationMenuList {
  private readonly menu = inject(ScNavigationMenu);
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(
      'group flex flex-1 list-none justify-center gap-0',
      this.menu.vertical() ? 'flex-col items-stretch' : 'items-center',
      this.classInput(),
    ),
  );
}

import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';

@Directive({
  selector: 'div[scItemActions]',
  host: {
    '[class]': 'class()',
  },
})
export class ScItemActions {
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(
      'gap-2 flex items-center',
      "[&>svg:not([class*='size-'])]:size-4",
      this.classInput(),
    ),
  );
}

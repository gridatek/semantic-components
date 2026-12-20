import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';

@Directive({
  selector: 'th[scTableRowHeader]',
  host: {
    scope: 'row',
    '[class]': 'class()',
  },
})
export class ScTableRowHeader {
  private readonly styles = injectStyle().table;

  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.cell, 'text-start font-medium', this.classInput()),
  );
}

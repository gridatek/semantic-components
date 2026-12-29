import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ScDialog } from './dialog';

@Directive({
  selector: 'p[scDialogDescription]',
  host: {
    '[id]': 'id',
    '[class]': 'class()',
  },
})
export class ScDialogDescription {
  private readonly styles = injectStyle().dialog;
  private readonly id = inject(ScDialog).ɵdescriptionId;
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.description, this.classInput()),
  );
}

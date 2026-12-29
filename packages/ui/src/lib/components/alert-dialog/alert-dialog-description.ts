import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ScAlertDialog } from './alert-dialog';

@Directive({
  selector: 'p[scAlertDialogDescription]',
  host: {
    '[id]': 'id',
    '[class]': 'class()',
  },
})
export class ScAlertDialogDescription {
  private readonly styles = injectStyle().alertDialog;

  private readonly id = inject(ScAlertDialog).ɵdescriptionId;
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.description, this.classInput()),
  );
}

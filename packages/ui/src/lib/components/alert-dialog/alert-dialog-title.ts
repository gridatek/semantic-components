import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ScAlertDialog } from './alert-dialog';

@Directive({
  selector: 'h2[scAlertDialogTitle]',
  host: {
    '[id]': 'id',
    '[class]': 'class()',
  },
})
export class ScAlertDialogTitle {
  private readonly styles = injectStyle().alertDialog;

  private readonly id = inject(ScAlertDialog).ɵtitleId;
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.title, this.classInput()),
  );
}

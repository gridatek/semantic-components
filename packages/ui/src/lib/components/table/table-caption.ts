import { _IdGenerator } from '@angular/cdk/a11y';
import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';

@Directive({
  selector: 'caption[scTableCaption]',
  host: {
    '[id]': 'id()',
    '[class]': 'class()',
  },
})
export class ScTableCaption {
  private readonly styles = injectStyle().table;

  private readonly fallbackId = inject(_IdGenerator).getId('sc-table-caption-');

  readonly idInput = input('', { alias: 'id' });
  readonly classInput = input<string>('', { alias: 'class' });

  /** Yours, or one of its own: it names the table's container too. */
  readonly id = computed(() => this.idInput() || this.fallbackId);

  private readonly class = computed(() =>
    cn(this.styles.caption, this.classInput()),
  );
}

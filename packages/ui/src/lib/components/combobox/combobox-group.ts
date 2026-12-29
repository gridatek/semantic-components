import { Directive, computed, input, signal } from '@angular/core';
import { cn } from 'cn';

/** Options together: a `group`, named by its label. */
@Directive({
  selector: 'div[scComboboxGroup]',
  host: {
    'data-slot': 'combobox-group',
    role: 'group',
    '[attr.aria-labelledby]': 'labelledByInput() || labelId()',
    '[class]': 'class()',
  },
})
export class ScComboboxGroup {
  readonly classInput = input<string>('', { alias: 'class' });
  readonly labelledByInput = input('', { alias: 'aria-labelledby' });
  /** Set by its label. */
  readonly ɵlabelId = signal<string | null>(null);
  private readonly labelId = this.ɵlabelId.asReadonly();

  private readonly class = computed(() => cn(this.classInput()));
}

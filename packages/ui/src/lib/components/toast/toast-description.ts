import { _IdGenerator } from '@angular/cdk/a11y';
import { DestroyRef, Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { toastColors } from './toast-colors';
import { SC_TOAST_CONTEXT } from './toast-context';
import { SC_TOAST_LAYOUT } from './toast-layout';

/** The toast's description: muted, or in its type's colour (success, warning, error). */
@Directive({
  selector: '[scToastDescription]',
  host: {
    '[id]': 'id',
    '[class]': 'class()',
  },
})
export class ScToastDescription {
  private readonly context = inject(SC_TOAST_CONTEXT);
  private readonly id = inject(_IdGenerator).getId('sc-toast-description-');
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(
      'text-sm text-muted-foreground',
      toastColors[this.context.toast().type],
      this.classInput(),
    ),
  );

  constructor() {
    const descriptionId = inject(SC_TOAST_LAYOUT).descriptionId;
    descriptionId.set(this.id);
    inject(DestroyRef).onDestroy(() => descriptionId.set(null));
  }
}

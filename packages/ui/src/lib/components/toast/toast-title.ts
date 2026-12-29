import { _IdGenerator } from '@angular/cdk/a11y';
import { DestroyRef, Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { toastColors } from './toast-colors';
import { SC_TOAST_CONTEXT } from './toast-context';
import { SC_TOAST_LAYOUT } from './toast-layout';

/** The toast's title: in its type's colour (success, warning, error). */
@Directive({
  selector: '[scToastTitle]',
  host: {
    '[id]': 'id',
    '[class]': 'class()',
  },
})
export class ScToastTitle {
  private readonly context = inject(SC_TOAST_CONTEXT);
  private readonly id = inject(_IdGenerator).getId('sc-toast-title-');
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(
      'text-sm font-medium',
      toastColors[this.context.toast().type],
      this.classInput(),
    ),
  );

  constructor() {
    const titleId = inject(SC_TOAST_LAYOUT).titleId;
    titleId.set(this.id);
    inject(DestroyRef).onDestroy(() => titleId.set(null));
  }
}

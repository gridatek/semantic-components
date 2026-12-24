import { _IdGenerator } from '@angular/cdk/a11y';
import {
  Component,
  DestroyRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { SC_FIELD } from './field-context';

@Component({
  selector: '[scFieldErrors]',
  template: `
    @if (errors().length === 1) {
      {{ errors()[0].message }}
    } @else if (errors().length > 1) {
      <ul class="ms-4 flex list-disc flex-col gap-1">
        @for (error of errors(); track error.message) {
          <li>{{ error.message }}</li>
        }
      </ul>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'alert',
    '[attr.aria-live]': 'ariaLive()',
    '[attr.aria-atomic]': 'ariaAtomic()',
    '[attr.id]': 'id()',
    '[class]': 'class()',
    '[hidden]': '!errors().length',
  },
})
export class ScFieldErrors {
  private readonly styles = injectStyle().field;
  private readonly field = inject(SC_FIELD, { optional: true });
  private readonly fallbackId = inject(_IdGenerator).getId('sc-field-errors-');

  readonly classInput = input<string>('', { alias: 'class' });
  readonly idInput = input('', { alias: 'id' });
  readonly ariaLive = input('polite', { alias: 'aria-live' });
  readonly ariaAtomic = input('true', { alias: 'aria-atomic' });

  // Priority: explicit id > own fallback id
  private readonly id = computed(() => this.idInput() || this.fallbackId);

  private readonly errors = computed(() => {
    const formField = this.field?.formField();
    if (!formField) return [];

    const state = formField.state();
    if (state.touched() && state.invalid()) {
      return state.errors();
    }

    return [];
  });

  constructor() {
    // Once rendered: a control in a block (@if…) is found before its
    // formField is set, and reading it then throws.
    afterRenderEffect(() => {
      const id = this.id();
      const hasErrors = this.errors().length > 0;

      this.field?.descriptionIds.update((ids) => {
        if (ids.includes(id) === hasErrors) return ids;
        return hasErrors ? [...ids, id] : ids.filter((i) => i !== id);
      });
    });

    inject(DestroyRef).onDestroy(() => {
      const id = this.id();
      this.field?.descriptionIds.update((ids) => ids.filter((i) => i !== id));
    });
  }

  private readonly class = computed(() =>
    cn(this.styles.error, this.classInput()),
  );
}

import { ComboboxWidget } from '@angular/aria/combobox';
import { Listbox } from '@angular/aria/listbox';
import {
  Directive,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { bindInput } from '../../utils';
import { SC_SELECT } from './select-tokens';

/**
 * The options: a listbox, named as the trigger. Focus stays on the
 * trigger; the active option is announced through `aria-activedescendant`,
 * and only Enter, Space or a click selects.
 */
@Directive({
  selector: 'div[scSelectList]',
  hostDirectives: [Listbox, ComboboxWidget],
  host: {
    '[attr.aria-labelledby]': 'select.labelId()',
    // Radix's popper position: the style's list classes read it.
    'data-position': 'popper',
    '[class]': 'class()',
  },
})
export class ScSelectList {
  private readonly select = inject(SC_SELECT);
  private readonly listbox = inject<Listbox<unknown>>(Listbox);
  private readonly widget = inject(ComboboxWidget);
  private readonly styles = injectStyle().select;

  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn('outline-none', this.styles.viewport, this.classInput()),
  );

  constructor() {
    bindInput(this.listbox.focusMode, 'activedescendant');
    bindInput(this.listbox.selectionMode, 'explicit');
    bindInput(this.widget.activeDescendant, this.listbox.activeDescendant);

    // Named by the trigger's `aria-label` when nothing labels them: read from
    // the element, so a bound or a translated one counts too.
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    effect(() => {
      if (this.select.labelId() || host.hasAttribute('aria-label')) return;
      const label = this.select
        .trigger()
        ?.elementRef.nativeElement.getAttribute('aria-label');
      if (label) host.setAttribute('aria-label', label);
    });

    // select → listbox
    effect(() => {
      const value = this.select.value();
      untracked(() =>
        this.listbox.value.set(this.select.hasValue() ? [value] : []),
      );
    });

    // listbox → select
    effect(() => {
      const [value] = this.listbox.value();
      untracked(() => {
        if (value !== undefined) {
          if (value !== this.select.value()) this.select.select(value);
        } else if (this.select.hasValue()) {
          // Picking the current option toggles it off in a single-select
          // listbox; a select keeps its value instead.
          this.listbox.value.set([this.select.value()]);
          this.select.close();
        }
      });
    });
  }
}

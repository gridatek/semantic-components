import { Option } from '@angular/aria/listbox';
import {
  Directive,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { setInput, useActiveOption } from '../../utils';
import { ScComboboxBase } from './combobox-base';

/** An option (Angular Aria's Option): its `value`; its label is `label`, or its text. */
@Directive({
  selector: 'div[scComboboxItem]',
  hostDirectives: [
    {
      directive: Option,
      inputs: ['value', 'label', 'disabled'],
    },
  ],
  host: {
    'data-slot': 'combobox-item',
    '[class]': 'class()',
    '(pointermove)': 'root.highlightItemOnHover() && onPointerMove()',
  },
})
export class ScComboboxItem<T = unknown> {
  private readonly styles = injectStyle().combobox;
  private readonly root = inject<ScComboboxBase<T>>(ScComboboxBase);
  private readonly option = inject<Option<T>>(Option);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly onPointerMove = useActiveOption(this.option);

  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.item, this.classInput()),
  );

  constructor() {
    afterNextRender(() => {
      if (this.option.label()) return;
      const text = this.element.textContent?.trim();
      if (text) setInput(this.option.label, text);
    });

    effect(() => {
      const label =
        this.option.label() || this.element.textContent?.trim() || '';
      this.root.ɵregisterLabel(this.option.value(), label);
    });

    // Highlighted: its label, for an Autocomplete's inline completion.
    effect(() => {
      if (!this.option.active()) return;
      const label =
        this.option.label() || this.element.textContent?.trim() || '';
      untracked(() => this.root.ɵactiveLabel.set(label));
    });

    effect((onCleanup) => {
      const value = this.option.value();
      this.root.ɵsetRendered(value, true);
      onCleanup(() => this.root.ɵsetRendered(value, false));
    });
  }
}

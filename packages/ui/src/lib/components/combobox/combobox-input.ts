import { Combobox } from '@angular/aria/combobox';
import {
  DestroyRef,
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
import { bindInput } from '../../utils';
import { SC_FIELD } from '../field';
import { ScInput } from '../input/input';
import { ScComboboxBase } from './combobox-base';
import { ScComboboxChips } from './combobox-chips';
import { ScComboboxPopup } from './combobox-popup';

/**
 * The combobox's input (Angular Aria's Combobox): typing opens the list and
 * gives the text to filter by (`query()`), the arrows move the highlight,
 * Enter picks. In an input group it is the field; after the chips, the
 * field of several values; inside the popup, the search a trigger opens.
 */
@Directive({
  selector: 'input[scComboboxInput]',
  hostDirectives: [Combobox],
  host: {
    autocomplete: 'off',
    '[class]': 'class()',
    '(input)': 'onInput()',
    '(click)': 'onClick()',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusout()',
  },
})
export class ScComboboxInput {
  private readonly styles = injectStyle().combobox;
  private readonly root = inject(ScComboboxBase);
  readonly combobox = inject(Combobox);
  readonly element =
    inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  /** Inside the popup: the search a trigger opens. */
  private readonly inPopup = !!inject(ScComboboxPopup, { optional: true });
  /** After the chips. */
  private readonly inChips = !!inject(ScComboboxChips, { optional: true });

  readonly classInput = input<string>('', { alias: 'class' });
  readonly ariaDescribedByInput = input('', { alias: 'aria-describedby' });

  private readonly class = computed(() =>
    cn(this.inChips && this.styles.chipsInput, this.classInput()),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    const field = inject(SC_FIELD, { optional: true });
    const scInput = inject(ScInput, { optional: true, self: true });

    // Described by you, or by its field: through the scInput on the same
    // input, or by hand without one (after chips).
    if (!scInput) {
      effect((onCleanup) => {
        const description =
          this.ariaDescribedByInput() || field?.descriptionIds().join(' ');
        if (!description) return;
        this.element.setAttribute('aria-describedby', description);
        onCleanup(() => this.element.removeAttribute('aria-describedby'));
      });
    }

    if (this.inPopup) {
      // Always open: the popup it is in is what opens and closes.
      bindInput(this.combobox.alwaysExpanded, true);
      this.root.search.set(this);
      destroyRef.onDestroy(() => this.root.search.set(undefined));
      // Each opening starts with an empty search — or what was typed on the
      // trigger to open it — and focus in it.
      afterNextRender(() => {
        const typed = this.root.ɵtyped() ?? '';
        this.root.ɵtyped.set(null);
        this.root.query.set(typed);
        this.combobox.value.set(typed);
        this.element.value = typed;
        this.element.focus();
      });
      return;
    }

    this.root.field.set(this);
    destroyRef.onDestroy(() => this.root.field.set(undefined));
    bindInput(this.combobox.disabled, this.root.disabled);
    bindInput(this.combobox.readonly, this.root.readonly);

    // The text, both ways — and into the input itself: Aria writes it only in
    // its own key handling, so a value set from code (a pick by a comma, a
    // clear) would leave the old text showing.
    effect(() => {
      const text = this.root.inputValue();
      untracked(() => {
        if (this.combobox.value() !== text) this.combobox.value.set(text);
        if (this.element.value !== text) this.element.value = text;
      });
    });
    effect(() => {
      const text = this.combobox.value();
      untracked(() => {
        if (this.root.inputValue() !== text) this.root.inputValue.set(text);
      });
    });

    // Invalid, from the root's form field: through the scInput on the same
    // input (it writes aria-invalid), or by hand without one (after chips).
    if (scInput) {
      bindInput(scInput.invalid, this.root.invalid);
      bindInput(scInput.touched, this.root.touched);
    } else {
      effect(() => this.setAttribute('aria-invalid', this.root.showInvalid()));
    }
    effect(() => this.setAttribute('aria-required', this.root.required()));

    // In a field, after the chips (no scInput there): the field's id, for its
    // label.
    if (field && !scInput) {
      effect(() => {
        this.element.id = field.id();
      });
    }
  }

  /** Typed: the text to filter by; emptied, one value is cleared. */
  private onInput(): void {
    const text = this.element.value;
    this.root.query.set(text);
    if (!this.inPopup && !this.root.multiple && !text && this.root.hasValue()) {
      this.root.setSelected([]);
    }
  }

  private onClick(): void {
    if (this.inPopup || !this.root.openOnInputClick()) return;
    if (!this.root.open()) this.root.show();
  }

  private onKeydown(event: KeyboardEvent): void {
    if (this.inPopup) {
      // Aria's combobox, always open here, keeps Escape to itself: the popup
      // never hears it.
      if (event.key === 'Escape') this.root.close();
      return;
    }
    if (!this.root.multiple) return;
    // At the start of the text only. An email input tells no caret (null):
    // empty, it is at the start; with a text, the keys stay the browser's.
    const { value, selectionStart, selectionEnd } = this.element;
    if (value && (selectionStart !== 0 || selectionEnd !== 0)) return;
    const selected = this.root.selected();
    if (event.key === 'Backspace' && selected.length) {
      // Nothing left to delete: the last chip goes.
      this.root.remove(selected[selected.length - 1]);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      // Towards the chips (the start: left, or right in right-to-left).
      const towardsChips =
        (getComputedStyle(this.element).direction === 'rtl') ===
        (event.key === 'ArrowRight');
      if (towardsChips) this.root.focusLastChip();
    }
  }

  private onFocusout(): void {
    if (!this.inPopup) this.root.touch.emit();
  }

  private setAttribute(name: string, on: boolean): void {
    if (on) this.element.setAttribute(name, 'true');
    else this.element.removeAttribute(name);
  }
}

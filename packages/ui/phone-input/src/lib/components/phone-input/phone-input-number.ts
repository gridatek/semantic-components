import { _IdGenerator } from '@angular/cdk/a11y';
import {
  Directive,
  ElementRef,
  HostAttributeToken,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { SC_FIELD, injectStyle } from '@semantic-components/ui';
import { cn } from 'cn';
import { type Examples, getExampleNumber } from 'libphonenumber-js';
import type { ScPhoneInput } from './phone-input';
import { PHONE_SEPARATOR } from './phone-input-text';
import { SC_PHONE_INPUT } from './phone-input-token';

/** A character that's part of the number (not formatting). */
const isSignificant = (char: string): boolean => /[\d+]/.test(char);

const countSignificant = (text: string): number =>
  [...text].filter(isSignificant).length;

/** The position just after the `count`-th significant character. */
function positionAfter(text: string, count: number): number {
  if (count === 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (isSignificant(text[i]) && ++seen === count) return i + 1;
  }
  return text.length;
}

/**
 * The number field of a `scPhoneInput`: formats as you type (the
 * country's format, or international after a `+`) and keeps the caret where
 * it was. Named by its field's label. With `examples` (libphonenumber-js'
 * `libphonenumber-js/mobile/examples`, imported by you: kept out of the
 * bundle otherwise), its placeholder is an example number of the country.
 */
@Directive({
  selector: 'input[scPhoneInputNumber]',
  host: {
    type: 'tel',
    inputmode: 'tel',
    autocomplete: 'tel',
    // A number reads left to right, in any language: its groups stay in order.
    dir: 'ltr',
    'data-slot': 'control',
    '[id]': 'id()',
    '[attr.placeholder]': 'placeholder()',
    '[attr.aria-invalid]': '(phone.touched() && phone.invalid()) || null',
    '[attr.aria-required]': 'phone.required() || null',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.disabled]': 'phone.disabled() || null',
    '[readOnly]': 'phone.readonly()',
    '[class]': 'class()',
    '(input)': 'onInput()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class ScPhoneInputNumber {
  private readonly inputStyles = injectStyle().input;
  private readonly phone: ScPhoneInput = inject(SC_PHONE_INPUT);
  private readonly field = inject(SC_FIELD, { optional: true });
  private readonly element =
    inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly fallbackId = inject(_IdGenerator).getId('sc-phone-input-');
  /** Your own placeholder, when there are no examples. */
  private readonly ownPlaceholder = inject(
    new HostAttributeToken('placeholder'),
    { optional: true },
  );

  readonly idInput = input('', { alias: 'id' });
  readonly classInput = input<string>('', { alias: 'class' });
  readonly ariaDescribedByInput = input('', { alias: 'aria-describedby' });
  /** Example numbers (libphonenumber-js' examples): the placeholder shows the country's. */
  readonly examples = input<Examples | null>(null);

  private readonly id = computed(
    () => this.idInput() || this.field?.id() || this.fallbackId,
  );
  private readonly describedBy = computed(
    () =>
      this.ariaDescribedByInput() ||
      this.field?.descriptionIds().join(' ') ||
      null,
  );

  /** An example number of the country, as it would be shown — or yours. */
  private readonly placeholder = computed(() => {
    const examples = this.examples();
    const country = this.phone.country();
    if (!examples || !country) return this.ownPlaceholder;
    const example = getExampleNumber(country, examples);
    return example
      ? this.phone.format(example.nationalNumber)
      : this.ownPlaceholder;
  });

  private readonly class = computed(() =>
    cn(this.inputStyles, 'rtl:text-end', this.classInput()),
  );

  constructor() {
    // Show the number when it's set from outside (initial value, reset).
    effect(() => {
      const text = this.phone.text();
      if (this.element.value !== text) this.element.value = text;
    });
  }

  focus(options?: FocusOptions): void {
    this.element.focus(options);
  }

  private onInput(): void {
    const { value, selectionStart } = this.element;
    const caret = selectionStart ?? value.length;
    // Ends with a separator (one just typed, or left by deleting the digit
    // after it): keep it if the format puts one there.
    const endsWithSeparator =
      caret === value.length && PHONE_SEPARATOR.test(value.slice(-1));
    this.apply(
      value,
      countSignificant(value.slice(0, caret)),
      endsWithSeparator,
    );
  }

  /**
   * Backspace/Delete next to a formatting character (a space, a bracket)
   * removes the digit beyond it — otherwise reformatting would put the
   * character straight back.
   */
  private onKeydown(event: KeyboardEvent): void {
    const forward = event.key === 'Delete';
    if ((event.key !== 'Backspace' && !forward) || event.ctrlKey) return;
    const { value, selectionStart, selectionEnd } = this.element;
    if (selectionStart === null || selectionStart !== selectionEnd) return;

    const caret = selectionStart;
    const next = forward ? value[caret] : value[caret - 1];
    if (next === undefined || isSignificant(next)) return;
    const removed = forward ? caret : caret - 1;
    const plain = value.slice(0, removed) + value.slice(removed + 1);
    if (this.phone.format(plain) !== value) return;

    let index = forward ? caret : caret - 1;
    while (index >= 0 && index < value.length && !isSignificant(value[index])) {
      index += forward ? 1 : -1;
    }
    if (index < 0 || index >= value.length) return;

    event.preventDefault();
    const raw = value.slice(0, index) + value.slice(index + 1);
    const before = forward ? value.slice(0, caret) : value.slice(0, index);
    this.apply(raw, countSignificant(before));
  }

  private apply(
    raw: string,
    significantBeforeCaret: number,
    keepSeparator = false,
  ): void {
    this.phone.type(raw, keepSeparator);
    const text = this.phone.text();
    this.element.value = text;
    const caret = keepSeparator
      ? text.length
      : positionAfter(text, significantBeforeCaret);
    this.element.setSelectionRange(caret, caret);
  }
}

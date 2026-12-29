import { _IdGenerator } from '@angular/cdk/a11y';
import {
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { SC_FIELD, SC_FIELD_CHOICE } from '../field';
import { ScRadioGroup } from './radio-group';

@Directive({
  selector: 'input[scRadio]',
  providers: [{ provide: SC_FIELD_CHOICE, useExisting: ScRadio }],
  host: {
    // Its own type: the markup needs none.
    type: 'radio',
    'data-slot': 'radio',
    '[attr.id]': 'id()',
    '[attr.aria-describedby]': 'ariaDescribedBy()',
    '[attr.aria-invalid]': 'ariaInvalid()',
    '[class]': 'class()',
    '[disabled]': 'disabled()',
    '[value]': 'nativeValue()',
    '(change)': 'onChange()',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class ScRadio {
  private readonly styles = injectStyle().radioGroup;
  private readonly element =
    inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly radioGroup = inject(ScRadioGroup, { optional: true });
  private readonly field = inject(SC_FIELD, { optional: true });
  private readonly fallbackId = inject(_IdGenerator).getId('sc-radio-');

  readonly idInput = input('', { alias: 'id' });
  readonly classInput = input<string>('', {
    alias: 'class',
  });
  readonly ariaDescribedByInput = input('', { alias: 'aria-describedby' });
  /** This radio's option: the group's value when it is picked. */
  readonly value = input<unknown>(undefined);
  readonly disabledInput = input(false, {
    alias: 'disabled',
    transform: booleanAttribute,
  });

  private readonly id = computed(
    () => this.idInput() || this.field?.id() || this.fallbackId,
  );

  private readonly ariaDescribedBy = computed(
    () =>
      this.ariaDescribedByInput() ||
      this.field?.descriptionIds().join(' ') ||
      null,
  );

  private readonly disabled = computed(
    () => this.disabledInput() || (this.radioGroup?.disabled() ?? false),
  );

  // Bound automatically by the Field directive (FormUiControl contract).
  // Value, checked and disabled already come from its native-input support;
  // aria-invalid does not, so it has to be surfaced here.
  readonly invalid = input<boolean>(false);
  readonly touched = input<boolean>(false);

  // Do not surface invalid until the control has been touched: its own
  // [formField] (the Angular way), or the group's.
  private readonly ariaInvalid = computed(
    () =>
      (this.touched() && this.invalid()) ||
      this.radioGroup?.showInvalid() ||
      null,
  );

  /** The native value: the option, as text. */
  private readonly nativeValue = computed(() => {
    const value = this.value();
    return value === undefined || value === null ? 'on' : String(value);
  });

  constructor() {
    // In a group holding the choice: checked when its option is the group's
    // value, named as the group (one Tab stop, the arrows move the choice).
    effect(() => {
      const group = this.radioGroup;
      if (!group?.ɵholdsChoice()) return;
      this.element.name = group.ɵradioName();
      this.element.checked = Object.is(group.value(), this.value());
    });
  }

  /** Read-only: a click (or Space, or its label's) leaves it as it was. */
  private onClick(event: MouseEvent): void {
    if (this.radioGroup?.readonly()) event.preventDefault();
  }

  /** Read-only: the arrows move the focus, not the choice. */
  private onKeydown(event: KeyboardEvent): void {
    const group = this.radioGroup;
    if (!group?.readonly()) return;
    // Sideways, the reading direction decides which way is next.
    const rtl = getComputedStyle(this.element).direction === 'rtl';
    const step = (
      {
        ArrowDown: 1,
        ArrowUp: -1,
        ArrowRight: rtl ? -1 : 1,
        ArrowLeft: rtl ? 1 : -1,
      } as Record<string, 1 | -1 | undefined>
    )[event.key];
    if (!step) return;
    event.preventDefault();
    group.ɵfocusSibling(this.element, step);
  }

  private onChange(): void {
    if (this.element.checked && this.radioGroup?.ɵholdsChoice()) {
      this.radioGroup.select(this.value());
    }
  }

  private readonly class = computed(() =>
    cn(
      "appearance-none before:content-['']",
      this.styles.item,
      this.styles.dot,
      this.classInput(),
    ),
  );
}

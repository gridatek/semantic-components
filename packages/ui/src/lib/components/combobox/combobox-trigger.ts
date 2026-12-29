import {
  DestroyRef,
  Directive,
  ElementRef,
  HostAttributeToken,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { type ScButtonVariants } from '../button/button';
import { ɵregisterFieldControl } from '../field';
import { ScComboboxBase } from './combobox-base';

/**
 * Opens and closes the list: the style's button. Beside the input, the
 * chevron at its end (ghost, icon-xs; not a tab stop — the input is). With no
 * input in the field, it is the field (outline, as wide as the combobox): it
 * shows the value and opens a popup with the search inside; in a `scField`,
 * named by the field's label and its value.
 */
@Directive({
  selector: 'button[scComboboxTrigger]',
  host: {
    'data-slot': 'combobox-trigger',
    type: 'button',
    '[attr.id]': 'fieldId()',
    '[attr.tabindex]': 'besideInput() ? -1 : null',
    '[attr.aria-haspopup]': 'besideInput() ? null : "dialog"',
    '[attr.aria-expanded]': 'besideInput() ? null : root.open()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-invalid]': '(!besideInput() && root.showInvalid()) || null',
    '[attr.data-placeholder]': 'root.hasValue() ? null : ""',
    '[disabled]': 'root.disabled()',
    '[class]': 'class()',
    '(mousedown)': 'besideInput() && $event.preventDefault()',
    '(click)': 'root.toggle()',
    '(keydown.arrowdown)': 'onArrowDown($event)',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusout()',
  },
})
export class ScComboboxTrigger {
  private readonly preset = injectStyle();
  private readonly root = inject(ScComboboxBase);

  readonly classInput = input<string>('', { alias: 'class' });
  /** Ghost beside the input, outline as the field. */
  readonly variant = input<ScButtonVariants['variant']>();
  /** icon-xs beside the input, default as the field. */
  readonly size = input<ScButtonVariants['size']>();
  readonly ariaDescribedByInput = input('', { alias: 'aria-describedby' });

  /** The input is the field: this is the chevron at its end. */
  private readonly besideInput = computed(() => !!this.root.field());
  /** Its field's, when named by it: the label's `for`. */
  private field: ReturnType<typeof ɵregisterFieldControl> = null;
  private readonly fieldId = computed(() =>
    !this.besideInput() && this.root.labelId() && this.field
      ? this.field.id()
      : null,
  );
  /** Yours; else, as the field, its description and errors. */
  private readonly describedBy = computed(
    () =>
      this.ariaDescribedByInput() ||
      (this.besideInput() ? null : this.root.descriptionIds()),
  );

  private readonly class = computed(() =>
    cn(
      this.preset.button({
        variant: this.variant() ?? (this.besideInput() ? 'ghost' : 'outline'),
        size: this.size() ?? (this.besideInput() ? 'icon-xs' : 'default'),
      }),
      this.besideInput()
        ? this.preset.inputGroupButton({ size: 'icon-xs' })
        : // The field: as wide as the combobox, its value at the start.
          'w-full justify-between font-normal',
      this.preset.combobox.trigger,
      this.preset.combobox.triggerIcon,
      // A clear button showing takes its place.
      this.besideInput() && this.root.clearVisible() && 'hidden',
      this.classInput(),
    ),
  );

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    this.root.triggerElement.set(element);
    const label = inject(new HostAttributeToken('aria-label'), {
      optional: true,
    });
    const labelledBy = inject(new HostAttributeToken('aria-labelledby'), {
      optional: true,
    });
    this.root.triggerLabel.set(label);

    // The field itself, in a scField, not named by you: a name made of the
    // field's label and the value it shows — the label alone would leave its
    // text out of its name.
    effect(() => {
      if (this.besideInput() || label || labelledBy) return;
      const name = [this.root.labelId(), this.root.valueId()]
        .filter(Boolean)
        .join(' ');
      if (this.root.labelId()) element.setAttribute('aria-labelledby', name);
    });

    // Named by its field's label (not beside an input, nor a part of
    // another control: the phone input's country picker): no `for` at it —
    // a label's click would press the button — and a click on the label
    // focuses it without opening it.
    this.field = ɵregisterFieldControl({
      when: () => !this.besideInput() && !!this.root.labelId(),
      labelFor: () => this.fieldId(),
    });
    inject(DestroyRef).onDestroy(() => this.root.triggerElement.set(undefined));
  }

  private onArrowDown(event: Event): void {
    if (this.besideInput() || this.root.open()) return;
    event.preventDefault();
    this.root.show();
  }

  /**
   * Type-ahead: a character on the closed trigger opens the popup, and goes in
   * its search — as those typed after it, until the search has focus.
   */
  private onKeydown(event: KeyboardEvent): void {
    if (this.besideInput()) return;
    if (event.key.length !== 1) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const typed = this.root.ɵtyped();
    if (typed === null) {
      // Space presses the button; open, the search has the keys.
      if (event.key === ' ' || this.root.open()) return;
      this.root.show();
      // Disabled, or read-only.
      if (!this.root.open()) return;
    }
    event.preventDefault();
    this.root.ɵtyped.set((typed ?? '') + event.key);
  }

  /** The field itself: touched when left, unless for its popup. */
  private onFocusout(): void {
    if (!this.besideInput() && !this.root.open()) this.root.touch.emit();
  }
}

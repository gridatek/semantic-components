import {
  DestroyRef,
  Directive,
  ElementRef,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { SC_FIELD, type ScFieldLabel, ɵfieldLabelIds } from '../field';

/**
 * A label, in the style's look: its text alone; in a field — inside one, or
 * around one as a choice card — the field's look too (border, corners,
 * padding, focus ring, checked tint). In a field it names the field's
 * control (`for`); a custom control — a group, a listbox, a slider, a
 * trigger, which registers itself with the field — is named by it
 * (`aria-labelledby` to `<field id>-label`), with a `for` only at a button
 * (a select's or a combobox's trigger: `for` ties only to a native element),
 * and a click on the label focuses that control (a group's first focusable
 * part) without pressing it.
 *
 * A control with no native element to tie to (a listbox) takes a `div`: a
 * `<label>` there would be orphaned (WAVE). It keeps the label's pattern —
 * the same id, and a `for` at the control (the field's id), though a `div`'s
 * `for` does nothing: the control is named by its `aria-labelledby`.
 */
@Directive({
  selector: 'label[scLabel], div[scLabel]',
  host: {
    'data-slot': 'label',
    '[attr.id]': 'id()',
    '[attr.for]': 'for()',
    '[class]': 'class()',
    '(click)': 'focusCustomControl($event)',
  },
})
export class ScLabel {
  private readonly styles = injectStyle().label;
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** A `div`, for a control with no native element to tie to. */
  private readonly div = this.element.tagName === 'DIV';
  private readonly field = inject(SC_FIELD, { optional: true });
  /** A field it wraps: a choice card. */
  private readonly wrapped = contentChild(SC_FIELD);
  readonly idInput = input<string>('', { alias: 'id' });
  readonly forInput = input<string>('', { alias: 'for' });
  readonly classInput = input<string>('', { alias: 'class' });

  /** The field's label: no `for` of yours, or one at the field's control. */
  private readonly isFieldLabel = computed(() => {
    const own = this.forInput();
    const control = this.field?.customControl();
    return (
      !own ||
      own === this.field?.id() ||
      own === control?.id() ||
      own === control?.labelFor()
    );
  });
  /** The field's custom control, if it is this label's. */
  private readonly customControl = computed(() =>
    this.isFieldLabel() ? this.field?.customControl() : null,
  );
  /** What its field knows of it. */
  private readonly entry: ScFieldLabel = {
    element: this.element,
    ownId: this.idInput,
    isFieldLabel: this.isFieldLabel,
  };

  /** In a field, `<field id>-label`: what names a control that is not an input (a group). */
  private readonly id = computed(
    () =>
      this.idInput() ||
      (this.field && ɵfieldLabelIds(this.field).get(this.entry)) ||
      null,
  );

  /**
   * Its own `for`, else the field's control: a native one (the field's id),
   * or the native element a custom one names (its trigger button, its first
   * part) — none for a group or a listbox, which a `for` can't reach.
   */
  private readonly for = computed(() => {
    if (this.forInput()) return this.forInput();
    if (!this.field) return null;
    const control = this.field.customControl();
    if (!control) return this.field.id();
    // A div keeps the pattern: at the control, the field's id.
    return control.labelFor() ?? (this.div ? this.field.id() : null);
  });

  constructor() {
    const labels = this.field?.ɵlabels;
    if (!labels) return;
    labels.update((all) => [...all, this.entry]);
    inject(DestroyRef).onDestroy(() =>
      labels.update((all) => all.filter((other) => other !== this.entry)),
    );
  }

  /**
   * A field's custom control: focused on a click, as a native label's — what
   * a `for` passes on (a press on a trigger, opening its list) cancelled.
   */
  private focusCustomControl(event: Event): void {
    const control = this.customControl()?.element;
    if (!control) return;
    event.preventDefault();
    const focusable = (element: HTMLElement) =>
      element.tabIndex >= 0 && !element.matches(':disabled');
    const target = focusable(control)
      ? control
      : [
          ...control.querySelectorAll<HTMLElement>(
            'input, button, select, textarea, [tabindex]',
          ),
        ].find(focusable);
    target?.focus();
  }

  private readonly class = computed(() =>
    cn(
      this.styles.label,
      (this.field || this.wrapped()) && this.styles.field,
      this.classInput(),
    ),
  );
}

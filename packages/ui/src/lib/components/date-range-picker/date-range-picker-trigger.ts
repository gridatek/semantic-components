import { CdkOverlayOrigin } from '@angular/cdk/overlay';
import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { ɵfieldTrigger } from '../field';
import { ScInputGroup } from '../input-group';
import { ScPopoverProvider } from '../popover';
import { ScDateRangePicker } from './date-range-picker';

/**
 * Opens the calendar. Behaviour only: put it on your button, which brings
 * the look — `scInputButton` (a field's look; muted while
 * `data-placeholder`, set here while nothing is picked), or
 * `scInputGroupButton` beside a typed input. Write its icon and text:
 * `{{ formatDate(range()) || 'Pick dates' }}` (`injectFormatDate()`, or
 * your own format); icon only, name it.
 */
@Directive({
  selector: 'button[scDateRangePickerTrigger]',
  exportAs: 'scDateRangePickerTrigger',
  hostDirectives: [CdkOverlayOrigin],
  host: {
    'data-slot': 'date-range-picker-trigger',
    type: 'button',
    '[attr.id]': 'aria.id()',
    '[attr.aria-labelledby]': 'aria.labelledBy()',
    '[attr.aria-describedby]': 'aria.describedBy()',
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'popover.open()',
    '[attr.data-placeholder]': '!picker.hasValue() || null',
    '[attr.aria-invalid]': '(isControl() && picker.showInvalid()) || null',
    '[disabled]': 'picker.disabled()',
    '[class]': 'class()',
    '(click)': 'popover.open.update((open) => !open)',
  },
})
export class ScDateRangePickerTrigger {
  private readonly popover = inject(ScPopoverProvider);
  private readonly picker = inject(ScDateRangePicker);
  private readonly group = inject(ScInputGroup, { optional: true });
  readonly overlayOrigin = inject(CdkOverlayOrigin);

  readonly classInput = input<string>('', { alias: 'class' });
  // Missing values too: what a plain button takes.
  readonly idInput = input<string | null | undefined>('', { alias: 'id' });
  readonly labelledByInput = input<string | null | undefined>('', {
    alias: 'aria-labelledby',
  });
  readonly ariaDescribedByInput = input<string | null | undefined>('', {
    alias: 'aria-describedby',
  });

  /** What takes the date — not a typed input beside it, nor its input group’s. */
  private readonly isControl = computed(
    () => !this.group && !this.picker.ɵtypedInputs(),
  );
  /** In a field, then: its control. */
  private readonly aria = ɵfieldTrigger({
    when: this.isControl,
    id: this.idInput,
    labelledBy: this.labelledByInput,
    describedBy: this.ariaDescribedByInput,
  });

  private readonly class = computed(() => cn(this.classInput()));
}

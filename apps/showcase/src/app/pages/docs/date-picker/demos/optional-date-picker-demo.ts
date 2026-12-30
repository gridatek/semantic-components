import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScDatePicker,
  ScDatePickerTrigger,
  ScDateRangePicker,
  ScDateRangePickerTrigger,
  ScField,
  ScFieldDescription,
  ScInputButton,
  ScLabel,
  ScPopover,
  ScPopoverPortal,
  ScPopoverProvider,
} from '@semantic-components/ui';

/**
 * For the tests only (not on the docs page): values that may be missing,
 * bound on the two pickers' triggers — as on any button.
 */
@Component({
  selector: 'app-optional-date-picker-demo',
  imports: [
    ScDatePicker,
    ScDatePickerTrigger,
    ScDateRangePicker,
    ScDateRangePickerTrigger,
    ScField,
    ScFieldDescription,
    ScInputButton,
    ScLabel,
    ScPopover,
    ScPopoverPortal,
    ScPopoverProvider,
  ],
  template: `
    <div scField>
      <label scLabel>Arrival</label>
      <div scDatePicker>
        <div scPopoverProvider [origin]="trigger.overlayOrigin">
          <button
            scInputButton
            scDatePickerTrigger
            #trigger="scDatePickerTrigger"
            [id]="missing"
            [aria-labelledby]="missing"
            [aria-describedby]="none"
          >
            Tomorrow
          </button>
          <ng-template scPopoverPortal>
            <div scPopover aria-label="Choose a date">A calendar</div>
          </ng-template>
        </div>
      </div>
      <p scFieldDescription>Your first night.</p>
    </div>
    <div scField>
      <label scLabel>Stay</label>
      <div scDateRangePicker>
        <div scPopoverProvider [origin]="rangeTrigger.overlayOrigin">
          <button
            scInputButton
            scDateRangePickerTrigger
            #rangeTrigger="scDateRangePickerTrigger"
            [id]="missing"
            [aria-labelledby]="missing"
            [aria-describedby]="none"
          >
            This week
          </button>
          <ng-template scPopoverPortal>
            <div scPopover aria-label="Choose dates">A calendar</div>
          </ng-template>
        </div>
      </div>
      <p scFieldDescription>All your nights.</p>
    </div>
  `,
  host: { class: 'grid w-full max-w-64 gap-4' },
  encapsulation: ViewEncapsulation.None,
})
export class OptionalDatePickerDemo {
  protected readonly missing: string | undefined = undefined;
  protected readonly none: string | null = null;
}

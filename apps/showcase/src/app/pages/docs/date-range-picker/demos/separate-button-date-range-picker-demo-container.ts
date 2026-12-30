import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { SeparateButtonDateRangePickerDemo } from './separate-button-date-range-picker-demo';

@Component({
  selector: 'app-separate-button-date-range-picker-demo-container',
  imports: [DemoContainer, SeparateButtonDateRangePickerDemo],
  template: `
    <app-demo-container
      title="Typed, with a separate button"
      [code]="code"
      demoUrl="/demos/date-range-picker/separate-button-date-range-picker-demo"
    >
      <app-separate-button-date-range-picker-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class SeparateButtonDateRangePickerDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScButton,
  ScCalendar,
  ScCalendarHeader,
  ScCalendarNext,
  ScCalendarPrevious,
  type ScCalendarRange,
  ScDateInput,
  ScDateRangeInput,
  ScDateRangePicker,
  ScDateRangePickerTrigger,
  ScField,
  ScLabel,
  ScPopover,
  ScPopoverPortal,
  ScPopoverProvider,
  injectFormatDate,
} from '@semantic-components/ui';
import {
  SiCalendarIcon,
  SiChevronLeftIcon,
  SiChevronRightIcon,
} from '@semantic-icons/lucide-icons';

/** The typed range in its own box, the calendar’s button beside it: in a field, the label names the range and, clicked, goes to its first part. */
@Component({
  selector: 'app-separate-button-date-range-picker-demo',
  imports: [
    ScField,
    ScLabel,
    ScButton,
    ScDateRangePicker,
    ScDateRangePickerTrigger,
    ScPopoverProvider,
    ScPopoverPortal,
    ScPopover,
    ScCalendar,
    ScCalendarHeader,
    ScCalendarPrevious,
    ScCalendarNext,
    ScDateInput,
    ScDateRangeInput,
    SiCalendarIcon,
    SiChevronLeftIcon,
    SiChevronRightIcon,
  ],
  template: \`
    <div scField class="w-full max-w-80">
      <label scLabel>Stay</label>
      <div scDateRangePicker #dp="scDateRangePicker" [(value)]="range">
        <div
          scPopoverProvider
          [origin]="trigger.overlayOrigin"
          alignment="end"
          class="flex w-full items-center gap-2"
        >
          <div scDateRangeInput>
            <div scDateInput part="start" aria-label="Check-in"></div>
            <span aria-hidden="true" class="text-muted-foreground">–</span>
            <div scDateInput part="end" aria-label="Check-out"></div>
          </div>
          <button
            scButton
            variant="outline"
            size="icon"
            scDateRangePickerTrigger
            #trigger="scDateRangePickerTrigger"
          >
            <svg siCalendarIcon></svg>
            <span class="sr-only">Choose dates</span>
          </button>
          <ng-template scPopoverPortal>
            <div scPopover class="w-auto p-0" aria-label="Choose dates">
              <div
                scCalendar
                initialFocus
                aria-label="Choose dates"
                mode="range"
                [numberOfMonths]="2"
                [value]="dp.draft()"
                (valueChange)="dp.pick($event)"
              >
                <div scCalendarHeader>
                  <button scCalendarPrevious>
                    <svg siChevronLeftIcon></svg>
                    <span class="sr-only">Previous month</span>
                  </button>
                  <button scCalendarNext>
                    <svg siChevronRightIcon></svg>
                    <span class="sr-only">Next month</span>
                  </button>
                </div>
              </div>
            </div>
          </ng-template>
        </div>
      </div>
    </div>
    <p class="text-muted-foreground text-sm" data-testid="picked">
      {{ formatDate(range()) || 'Nothing picked.' }}
    </p>
  \`,
  host: { class: 'flex w-full flex-col items-center gap-3' },
  encapsulation: ViewEncapsulation.None,
})
export class SeparateButtonDateRangePickerDemo {
  // The value as written: Intl's, in the user's digits — or your own format.
  private readonly formatDate = injectFormatDate();
  private readonly range = signal<ScCalendarRange | null>({
    from: Temporal.PlainDate.from('2026-10-14'),
    to: Temporal.PlainDate.from('2026-10-18'),
  });
}`;
}

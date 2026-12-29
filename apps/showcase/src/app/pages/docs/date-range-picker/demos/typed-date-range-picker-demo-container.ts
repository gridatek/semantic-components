import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { TypedDateRangePickerDemo } from './typed-date-range-picker-demo';

@Component({
  selector: 'app-typed-date-range-picker-demo-container',
  imports: [DemoContainer, TypedDateRangePickerDemo],
  template: `
    <app-demo-container
      title="Typed"
      [code]="code"
      demoUrl="/demos/date-range-picker/typed-date-range-picker-demo"
    >
      <app-typed-date-range-picker-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class TypedDateRangePickerDemoContainer {
  private readonly code = `import { CdkOverlayOrigin } from '@angular/cdk/overlay';
import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScCalendar,
  ScCalendarHeader,
  ScCalendarNext,
  ScCalendarPrevious,
  type ScCalendarRange,
  ScDateInput,
  ScDateRangeInput,
  ScDateRangePicker,
  ScDateRangePickerTrigger,
  ScInputGroup,
  ScInputGroupAddon,
  ScInputGroupButton,
  ScLabelText,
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

/** Typed in a scDateRangeInput — its two ends part by part, in one input group: the picker’s value and limits; an end before the start is marked. The button in the field opens the calendar. */
@Component({
  selector: 'app-typed-date-range-picker-demo',
  imports: [
    ScInputGroupButton,
    CdkOverlayOrigin,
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
    ScInputGroup,
    ScInputGroupAddon,
    ScLabelText,
    SiCalendarIcon,
    SiChevronLeftIcon,
    SiChevronRightIcon,
  ],
  template: \`
    <div class="grid w-full max-w-80 gap-2">
      <p scLabelText id="stay-label">Stay</p>
      <div scDateRangePicker #dp="scDateRangePicker" [(value)]="range">
        <div scPopoverProvider [origin]="anchor" alignment="start">
          <div scInputGroup cdkOverlayOrigin #anchor="cdkOverlayOrigin">
            <div scDateRangeInput aria-labelledby="stay-label">
              <div scDateInput rangeDay="start" aria-label="Check-in"></div>
              <span aria-hidden="true" class="text-muted-foreground">–</span>
              <div scDateInput rangeDay="end" aria-label="Check-out"></div>
            </div>
            <div scInputGroupAddon side="inline-end">
              <button
                scInputGroupButton
                size="icon-xs"
                scDateRangePickerTrigger
                #trigger="scDateRangePickerTrigger"
              >
                <svg siCalendarIcon></svg>
                <span class="sr-only">Choose dates</span>
              </button>
            </div>
          </div>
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
export class TypedDateRangePickerDemo {
  // The value as written: Intl's, in the user's digits — or your own format.
  private readonly formatDate = injectFormatDate();
  private readonly range = signal<ScCalendarRange | null>({
    from: Temporal.PlainDate.from('2026-10-14'),
    to: Temporal.PlainDate.from('2026-10-18'),
  });
}`;
}

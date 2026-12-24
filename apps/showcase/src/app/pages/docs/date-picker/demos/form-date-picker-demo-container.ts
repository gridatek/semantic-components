import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { FormDatePickerDemo } from './form-date-picker-demo';

@Component({
  selector: 'app-form-date-picker-demo-container',
  imports: [DemoContainer, FormDatePickerDemo],
  template: `
    <app-demo-container
      title="In a form"
      description="A [formField]: required, from the schema; marked once the calendar has closed — the trigger, then its field."
      [code]="code"
      demoUrl="/demos/date-picker/form-date-picker-demo"
    >
      <app-form-date-picker-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class FormDatePickerDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import {
  ScButton,
  ScCalendar,
  ScCalendarHeader,
  ScCalendarNext,
  ScCalendarPrevious,
  type ScCalendarValue,
  ScDatePicker,
  ScDatePickerTrigger,
  ScField,
  ScFieldErrors,
  ScInputButton,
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

/** A [formField]: required, from the schema; marked once the calendar has closed — the trigger, then its field. */
@Component({
  selector: 'app-form-date-picker-demo',
  imports: [
    ScInputButton,
    FormField,
    FormRoot,
    ScDatePicker,
    ScDatePickerTrigger,
    ScPopoverProvider,
    ScPopoverPortal,
    ScPopover,
    ScCalendar,
    ScCalendarHeader,
    ScCalendarPrevious,
    ScCalendarNext,
    ScButton,
    ScField,
    ScFieldErrors,
    ScLabel,
    SiCalendarIcon,
    SiChevronLeftIcon,
    SiChevronRightIcon,
  ],
  template: \`
    <form [formRoot]="bookingForm" class="grid w-64 gap-3">
      <div scField>
        <label scLabel for="arrival">Arrival</label>
        <div scDatePicker #dp="scDatePicker" [formField]="bookingForm.arrival">
          <div
            scPopoverProvider
            [origin]="trigger.overlayOrigin"
            alignment="start"
          >
            <button
              scInputButton
              id="arrival"
              scDatePickerTrigger
              #trigger="scDatePickerTrigger"
            >
              <svg siCalendarIcon></svg>
              <span>{{
                formatDate(bookingForm.arrival().value()) || 'Pick a date'
              }}</span>
            </button>
            <ng-template scPopoverPortal>
              <div scPopover class="w-auto p-0" aria-label="Choose a date">
                <div
                  scCalendar
                  initialFocus
                  aria-label="Choose a date"
                  [mode]="dp.mode()"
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
        <div scFieldErrors></div>
      </div>
      <button scButton type="submit" class="justify-self-start">Book</button>
      @if (booked()) {
        <p class="text-sm" role="status">Booked from {{ booked() }}.</p>
      }
    </form>
  \`,
  host: { class: 'flex w-full flex-col items-center gap-3' },
  encapsulation: ViewEncapsulation.None,
})
export class FormDatePickerDemo {
  // The value as written: Intl's, in the user's digits — or your own format.
  private readonly formatDate = injectFormatDate();
  private readonly model = signal<{ arrival: ScCalendarValue }>({
    arrival: null,
  });
  private readonly booked = signal('');
  private readonly bookingForm = form(
    this.model,
    (s) => required(s.arrival, { message: 'Pick your arrival.' }),
    {
      submission: {
        // To the field to correct.
        onInvalid: (form) => form().focusBoundControl(),
        action: async () => {
          const day = this.model().arrival;
          if (day instanceof Temporal.PlainDate) {
            this.booked.set(day.toLocaleString('en-US', { dateStyle: 'long' }));
          }
        },
      },
    },
  );
}`;
}

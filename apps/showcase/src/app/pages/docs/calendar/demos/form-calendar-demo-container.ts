import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { FormCalendarDemo } from './form-calendar-demo';

@Component({
  selector: 'app-form-calendar-demo-container',
  imports: [DemoContainer, FormCalendarDemo],
  template: `
    <app-demo-container
      title="In a form"
      [code]="code"
      demoUrl="/demos/calendar/form-calendar-demo"
    >
      <app-form-calendar-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class FormCalendarDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import {
  ScButton,
  ScCalendar,
  ScCalendarHeader,
  ScCalendarNext,
  ScCalendarPrevious,
  type ScCalendarValue,
  ScField,
  ScFieldErrors,
  ScFrame,
} from '@semantic-components/ui';
import {
  SiChevronLeftIcon,
  SiChevronRightIcon,
} from '@semantic-icons/lucide-icons';

/** A [formField]: a required day, from the schema; marked once touched. */
@Component({
  selector: 'app-form-calendar-demo',
  imports: [
    ScFrame,
    FormField,
    FormRoot,
    ScCalendar,
    ScCalendarHeader,
    ScCalendarPrevious,
    ScCalendarNext,
    ScButton,
    ScField,
    ScFieldErrors,
    SiChevronLeftIcon,
    SiChevronRightIcon,
  ],
  template: \`
    <form [formRoot]="bookingForm" class="grid w-fit gap-3">
      <div scField>
        <p id="booking-day" class="text-sm font-medium">Day</p>
        <div
          scCalendar
          #cal="scCalendar"
          aria-labelledby="booking-day"
          [formField]="bookingForm.day"
          scFrame
        >
          <div scCalendarHeader>
            <button scCalendarPrevious>
              <svg siChevronLeftIcon></svg>
              <span class="sr-only">{{ previousLabel[cal.view()] }}</span>
            </button>
            <button scCalendarNext>
              <svg siChevronRightIcon></svg>
              <span class="sr-only">{{ nextLabel[cal.view()] }}</span>
            </button>
          </div>
        </div>
        <div scFieldErrors></div>
      </div>
      <button scButton type="submit" class="justify-self-start">Book</button>
      @if (booked()) {
        <p class="text-sm" role="status">Booked: {{ booked() }}</p>
      }
    </form>
  \`,
  host: { class: 'flex w-full flex-col items-center gap-3' },
  encapsulation: ViewEncapsulation.None,
})
export class FormCalendarDemo {
  private readonly model = signal<{ day: ScCalendarValue }>({ day: null });
  private readonly booked = signal('');
  private readonly bookingForm = form(
    this.model,
    (s) => required(s.day, { message: 'Pick a day.' }),
    {
      submission: {
        // To the field to correct.
        onInvalid: (form) => form().focusBoundControl(),
        action: async () => {
          const day = this.model().day;
          if (day instanceof Temporal.PlainDate)
            this.booked.set(this.long(day));
        },
      },
    },
  );
  private readonly long = (date: Temporal.PlainDate) =>
    date.toLocaleString('en-US', { dateStyle: 'long' });
  private readonly previousLabel = {
    day: 'Previous month',
    month: 'Previous year',
    year: 'Previous years',
  };
  private readonly nextLabel = {
    day: 'Next month',
    month: 'Next year',
    year: 'Next years',
  };
}`;
}

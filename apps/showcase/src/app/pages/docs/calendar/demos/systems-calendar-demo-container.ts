import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { SystemsCalendarDemo } from './systems-calendar-demo';

@Component({
  selector: 'app-systems-calendar-demo-container',
  imports: [DemoContainer, SystemsCalendarDemo],
  template: `
    <app-demo-container
      title="Other calendars"
      [code]="code"
      demoUrl="/demos/calendar/systems-calendar-demo"
    >
      <app-systems-calendar-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class SystemsCalendarDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, computed, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import {
  ScCalendar,
  ScCalendarHeader,
  ScCalendarNext,
  ScCalendarPrevious,
  type ScCalendarSystem,
  type ScCalendarValue,
  ScField,
  ScFrame,
  ScLabel,
  ScNativeSelect,
  ScNativeSelectContainer,
  ScNativeSelectOption,
} from '@semantic-components/ui';
import {
  SiChevronLeftIcon,
  SiChevronRightIcon,
} from '@semantic-icons/lucide-icons';

/** Another calendar's months and years (\`calendarSystem\`); the value stays the same day, an ISO date. */
@Component({
  selector: 'app-systems-calendar-demo',
  imports: [
    FormField,
    ScCalendar,
    ScCalendarHeader,
    ScCalendarNext,
    ScCalendarPrevious,
    ScField,
    ScFrame,
    ScLabel,
    ScNativeSelect,
    ScNativeSelectContainer,
    ScNativeSelectOption,
    SiChevronLeftIcon,
    SiChevronRightIcon,
  ],
  template: \`
    <div scField class="w-56">
      <label scLabel>Calendar</label>
      <div scNativeSelectContainer class="w-full">
        <select scNativeSelect [formField]="choice.system">
          @for (system of systems; track system.value) {
            <option scNativeSelectOption [value]="system.value">
              {{ system.name }}
            </option>
          }
        </select>
      </div>
    </div>
    <div
      scCalendar
      scFrame
      #cal="scCalendar"
      aria-label="Appointment"
      [calendarSystem]="system()"
      [(value)]="date"
    >
      <div scCalendarHeader>
        <button scCalendarPrevious>
          <svg siChevronLeftIcon></svg>
          <span class="sr-only">Previous {{ step[cal.view()] }}</span>
        </button>
        <button scCalendarNext>
          <svg siChevronRightIcon></svg>
          <span class="sr-only">Next {{ step[cal.view()] }}</span>
        </button>
      </div>
    </div>
    <p class="text-muted-foreground text-sm" data-testid="picked">
      {{ date() }}
    </p>
  \`,
  host: { class: 'flex w-full flex-col items-center gap-3' },
  encapsulation: ViewEncapsulation.None,
})
export class SystemsCalendarDemo {
  private readonly systems: { value: ScCalendarSystem; name: string }[] = [
    { value: 'islamic-umalqura', name: 'Hijri (Umm al-Qura)' },
    { value: 'persian', name: 'Persian' },
    { value: 'hebrew', name: 'Hebrew' },
    { value: 'buddhist', name: 'Buddhist' },
    { value: 'gregory', name: 'Gregorian' },
  ];
  private readonly model = signal<{ system: string }>({
    system: 'islamic-umalqura',
  });
  private readonly choice = form(this.model);
  private readonly system = computed(
    () => this.model().system as ScCalendarSystem,
  );
  private readonly date = signal<ScCalendarValue>(
    Temporal.PlainDate.from('2026-12-30'),
  );
  private readonly step = { day: 'month', month: 'year', year: 'years' };
}`;
}

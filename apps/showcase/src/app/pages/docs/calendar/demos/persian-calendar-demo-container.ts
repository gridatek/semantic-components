import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { PersianCalendarDemo } from './persian-calendar-demo';

@Component({
  selector: 'app-persian-calendar-demo-container',
  imports: [DemoContainer, PersianCalendarDemo],
  template: `
    <app-demo-container
      title="Persian"
      [code]="code"
      demoUrl="/demos/calendar/persian-calendar-demo"
    >
      <app-persian-calendar-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class PersianCalendarDemoContainer {
  private readonly code = `import { Dir } from '@angular/cdk/bidi';
import { Component, LOCALE_ID, ViewEncapsulation, signal } from '@angular/core';
import {
  ScCalendar,
  ScCalendarHeader,
  ScCalendarNext,
  ScCalendarPrevious,
  type ScCalendarValue,
  ScFrame,
} from '@semantic-components/ui';
import {
  SiChevronLeftIcon,
  SiChevronRightIcon,
} from '@semantic-icons/lucide-icons';

/** LOCALE_ID provided as 'fa': the calendar its locale uses, Persian, its week from Saturday. */
@Component({
  selector: 'app-persian-calendar-demo',
  imports: [
    Dir,
    ScCalendar,
    ScCalendarHeader,
    ScCalendarNext,
    ScCalendarPrevious,
    ScFrame,
    SiChevronLeftIcon,
    SiChevronRightIcon,
  ],
  template: \`
    <div dir="rtl" lang="fa" class="max-w-full">
      <div
        scCalendar
        #cal="scCalendar"
        aria-label="قرار"
        [(value)]="date"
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
    </div>
  \`,
  providers: [{ provide: LOCALE_ID, useValue: 'fa' }],
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class PersianCalendarDemo {
  private readonly date = signal<ScCalendarValue>(
    Temporal.PlainDate.from('2026-12-30'),
  );
  private readonly previousLabel = {
    day: 'ماه قبل',
    month: 'سال قبل',
    year: 'سال‌های قبل',
  };
  private readonly nextLabel = {
    day: 'ماه بعد',
    month: 'سال بعد',
    year: 'سال‌های بعد',
  };
}`;
}

import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { RtlDateRangeInputDemo } from './rtl-date-range-input-demo';

@Component({
  selector: 'app-rtl-date-range-input-demo-container',
  imports: [DemoContainer, RtlDateRangeInputDemo],
  template: `
    <app-demo-container
      title="RTL"
      [code]="code"
      demoUrl="/demos/date-range-input/rtl-date-range-input-demo"
    >
      <app-rtl-date-range-input-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlDateRangeInputDemoContainer {
  private readonly code = `import { Dir } from '@angular/cdk/bidi';
import { Component, LOCALE_ID, ViewEncapsulation, signal } from '@angular/core';
import {
  type ScCalendarRange,
  ScDateInput,
  ScDateRangeInput,
  ScField,
  ScLabel,
} from '@semantic-components/ui';

/** In a right-to-left page: each Arabic end reads right to left, the start at the right. */
@Component({
  selector: 'app-rtl-date-range-input-demo',
  imports: [Dir, ScDateInput, ScDateRangeInput, ScField, ScLabel],
  template: \`
    <div dir="rtl" lang="ar" class="flex w-full flex-col items-center gap-3">
      <div scField class="w-full max-w-80">
        <label scLabel>الإقامة</label>
        <div scDateRangeInput [(value)]="stay">
          <div scDateInput rangeDay="start" aria-label="الوصول"></div>
          <span aria-hidden="true" class="text-muted-foreground">–</span>
          <div scDateInput rangeDay="end" aria-label="المغادرة"></div>
        </div>
      </div>
    </div>
  \`,
  providers: [{ provide: LOCALE_ID, useValue: 'ar' }],
  host: { class: 'flex w-full flex-col items-center gap-3' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlDateRangeInputDemo {
  private readonly stay = signal<ScCalendarRange | null>({
    from: Temporal.PlainDate.from('2026-11-02'),
    to: Temporal.PlainDate.from('2026-11-06'),
  });
}`;
}

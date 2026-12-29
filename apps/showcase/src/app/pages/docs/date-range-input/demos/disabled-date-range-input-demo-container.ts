import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { DisabledDateRangeInputDemo } from './disabled-date-range-input-demo';

@Component({
  selector: 'app-disabled-date-range-input-demo-container',
  imports: [DemoContainer, DisabledDateRangeInputDemo],
  template: `
    <app-demo-container
      title="Disabled"
      [code]="code"
      demoUrl="/demos/date-range-input/disabled-date-range-input-demo"
    >
      <app-disabled-date-range-input-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class DisabledDateRangeInputDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  type ScCalendarRange,
  ScDateInput,
  ScDateRangeInput,
  ScField,
  ScLabel,
} from '@semantic-components/ui';

/** Disabled: both ends leave the tab order. */
@Component({
  selector: 'app-disabled-date-range-input-demo',
  imports: [ScDateInput, ScDateRangeInput, ScField, ScLabel],
  template: \`
    <div scField class="w-full max-w-80">
      <label scLabel>Stay</label>
      <div scDateRangeInput disabled [(value)]="stay">
        <div scDateInput rangeDay="start" aria-label="Check-in"></div>
        <span aria-hidden="true" class="text-muted-foreground">–</span>
        <div scDateInput rangeDay="end" aria-label="Check-out"></div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full flex-col items-center gap-3' },
  encapsulation: ViewEncapsulation.None,
})
export class DisabledDateRangeInputDemo {
  private readonly stay = signal<ScCalendarRange | null>({
    from: Temporal.PlainDate.from('2026-11-02'),
    to: Temporal.PlainDate.from('2026-11-06'),
  });
}`;
}

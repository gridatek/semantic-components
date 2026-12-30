import { Component, ViewEncapsulation, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  ScDateInput,
  ScDatePicker,
  ScDatePickerTrigger,
  ScField,
  ScFieldDescription,
  ScInputButton,
  ScLabel,
  ScPopover,
  ScPopoverPortal,
  ScPopoverProvider,
} from '@semantic-components/ui';

interface Bindings {
  id?: string;
  labelId?: string;
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  for?: string;
  secondFor?: string;
  more?: boolean;
  typed?: boolean;
}

/**
 * For the tests only (not on the docs page): what an app can bind on a date
 * picker's trigger and its label, given as JSON — `?bindings=` at first, then
 * typed in the box.
 */
@Component({
  selector: 'app-bindings-date-picker-demo',
  imports: [
    ScDateInput,
    ScDatePicker,
    ScDatePickerTrigger,
    ScField,
    ScFieldDescription,
    ScInputButton,
    ScLabel,
    ScPopover,
    ScPopoverPortal,
    ScPopoverProvider,
  ],
  template: `
    <input
      aria-label="Bindings"
      class="w-full border px-2"
      (input)="bindings.set(parse($any($event.target).value))"
    />
    <div scField id="arrival">
      <label
        scLabel
        [for]="bindings().for ?? ''"
        [attr.id]="bindings().labelId"
      >
        Arrival
      </label>
      @if (bindings().secondFor; as at) {
        <label scLabel [for]="at">Date</label>
      }
      <div scDatePicker>
        <div scPopoverProvider [origin]="trigger.overlayOrigin">
          @if (bindings().typed) {
            <div scDateInput></div>
          }
          <button
            scInputButton
            scDatePickerTrigger
            #trigger="scDatePickerTrigger"
            [attr.id]="bindings().id"
            [attr.aria-label]="bindings().label"
            [attr.aria-labelledby]="bindings().labelledBy"
            [attr.aria-describedby]="bindings().describedBy"
          >
            Tomorrow
          </button>
          <ng-template scPopoverPortal>
            <div scPopover aria-label="Choose a date">A calendar</div>
          </ng-template>
        </div>
      </div>
      <p scFieldDescription id="hint">Your first night.</p>
      @if (bindings().more) {
        <p scFieldDescription id="more">From 3 pm.</p>
      }
    </div>
  `,
  host: { class: 'grid w-full max-w-64 gap-4' },
  encapsulation: ViewEncapsulation.None,
})
export class BindingsDatePickerDemo {
  protected readonly bindings = signal<Bindings>(
    this.parse(inject(ActivatedRoute).snapshot.queryParams['bindings']),
  );

  protected parse(json: string | undefined): Bindings {
    return json ? (JSON.parse(json) as Bindings) : {};
  }
}

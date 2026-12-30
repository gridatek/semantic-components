import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScButton,
  ScCombobox,
  ScComboboxList,
  ScComboboxPopup,
  ScComboboxPortal,
  ScComboboxTrigger,
  ScComboboxValue,
  ScDateInput,
  ScField,
  ScInput,
  ScLabel,
} from '@semantic-components/ui';

/**
 * For the tests only (not on the docs page): a field's label that comes and
 * goes before another, two that change places, and one pointed at another
 * control.
 */
@Component({
  selector: 'app-changing-labels-label-demo',
  imports: [
    ScButton,
    ScCombobox,
    ScComboboxList,
    ScComboboxPopup,
    ScComboboxPortal,
    ScComboboxTrigger,
    ScComboboxValue,
    ScDateInput,
    ScField,
    ScInput,
    ScLabel,
  ],
  template: `
    <button scButton (click)="first.set(!first())">Toggle Birth</button>
    <button scButton (click)="order.set(['Trip', 'Return'])">Swap</button>
    <button scButton (click)="elsewhere.set(!elsewhere())">Move City</button>
    <div scField id="birth">
      @if (first()) {
        <label scLabel>Birth</label>
      }
      <label scLabel>Date</label>
      <div scDateInput></div>
    </div>
    <div scField id="trip">
      @for (text of order(); track text) {
        <label scLabel>{{ text }}</label>
      }
      <div scDateInput></div>
    </div>
    <div scField id="city">
      <label scLabel id="city-name" [for]="elsewhere() ? 'zip' : ''">
        City
      </label>
      <div scCombobox>
        <button scComboboxTrigger>
          <span scComboboxValue placeholder="Pick"></span>
        </button>
        <ng-template scComboboxPortal>
          <div scComboboxPopup><div scComboboxList></div></div>
        </ng-template>
      </div>
    </div>
    <div scField id="zip">
      <label scLabel>Zip code</label>
      <input scInput />
    </div>
  `,
  host: { class: 'grid w-full max-w-xs gap-6' },
  encapsulation: ViewEncapsulation.None,
})
export class ChangingLabelsLabelDemo {
  protected readonly first = signal(true);
  protected readonly order = signal(['Return', 'Trip']);
  protected readonly elsewhere = signal(false);
}
